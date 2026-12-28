import { Router } from 'express'

import { prisma } from '../../db.js'
import { Prisma, type RoleName } from '../../generated/prisma/client.js'
import { audit } from '../../lib/audit.js'
import { HttpError } from '../../lib/errors.js'
import { hashPassword } from '../../lib/password.js'
import { revokeSessions } from '../../lib/sessions.js'
import { parseRequest } from '../../lib/validate.js'
import { actorOf, staffOf } from '../../middleware/requireStaff.js'
import {
  approveSignupSchema,
  createUserSchema,
  idParamSchema,
  listUsersSchema,
  updateUserRolesSchema,
} from '../../schemas/index.js'

export const usersRouter = Router()

/** everything but the password hash */
const publicFields = {
  id: true,
  email: true,
  fullName: true,
  isActive: true,
  roles: { select: { role: true } },
  createdAt: true,
} as const satisfies Prisma.UserSelect

type UserRow = Prisma.UserGetPayload<{ select: typeof publicFields }>
/** roles as a plain list, the way the API takes them */
const present = ({ roles, ...user }: UserRow) => ({ ...user, roles: roles.map((r) => r.role) })

/**
 * A signup waiting for a decision is an account that is off and has no role:
 * every other account has at least one, since no route can take the last away.
 */
const PENDING = { isActive: false, roles: { none: {} } } satisfies Prisma.UserWhereInput
const isPending = (user: { isActive: boolean; roles: unknown[] }) => !user.isActive && user.roles.length === 0

const unique = (roles: RoleName[]) => [...new Set(roles)]

usersRouter.get('/', async (req, res) => {
  const { page, limit, role, isActive, pending } = parseRequest(listUsersSchema, req).query
  const where: Prisma.UserWhereInput = {
    AND: [
      { isActive, ...(role && { roles: { some: { role } } }) },
      pending === undefined ? {} : pending ? PENDING : { NOT: PENDING },
    ],
  }
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: publicFields,
    }),
    prisma.user.count({ where }),
  ])
  res.json({ items: users.map(present), page, limit, total })
})

usersRouter.post('/', async (req, res) => {
  const { body } = parseRequest(createUserSchema, req)
  const data = {
    email: body.email.toLowerCase(),
    fullName: body.fullName,
    roles: { create: unique(body.roles).map((role) => ({ role })) },
    passwordHash: await hashPassword(body.password),
  }
  try {
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({ data, select: publicFields })
      await audit(tx, actorOf(req), 'user.create', { table: 'users', id: created.id }, {
        new: { email: created.email, roles: unique(body.roles) },
      })
      return created
    })
    res.status(201).json({ user: present(user) })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const message = 'Someone already uses this email'
      throw new HttpError(409, message, { fieldErrors: { email: [message] } })
    }
    throw error
  }
})

/**
 * Changes an account that exists. These run one at a time (the lock), so that
 * two admins demoting each other can't leave the panel without an admin.
 */
async function changeUser<T>(
  id: string,
  run: (tx: Prisma.TransactionClient, before: { roles: RoleName[]; isActive: boolean }) => Promise<T>,
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('sml:users'))`
    const before = await tx.user.findUnique({ where: { id }, select: publicFields })
    if (!before) throw new HttpError(404, 'User not found')
    const result = await run(tx, present(before))
    const admins = await tx.user.count({ where: { isActive: true, roles: { some: { role: 'ADMIN' } } } })
    if (admins === 0) throw new HttpError(409, 'There must be at least one active admin')
    return result
  })
}

const NOT_APPROVED = 'This signup has not been approved yet'

/** Lets a signup in, with the roles chosen for it. */
usersRouter.post('/:id/approve', async (req, res) => {
  const { params, body } = parseRequest(approveSignupSchema, req)
  const roles = unique(body.roles)
  const user = await changeUser(params.id, async (tx, before) => {
    if (!isPending(before)) throw new HttpError(409, 'This signup has already been decided')
    const updated = await tx.user.update({
      where: { id: params.id },
      data: { isActive: true, roles: { create: roles.map((role) => ({ role })) } },
      select: publicFields,
    })
    await audit(tx, actorOf(req), 'user.approve_signup', { table: 'users', id: params.id }, {
      new: { email: updated.email, roles },
    })
    return updated
  })
  res.json({ user: present(user) })
})

/** Turns a signup down. The account goes, so the person can ask again. */
usersRouter.post('/:id/decline', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  await changeUser(id, async (tx, before) => {
    if (!isPending(before)) throw new HttpError(409, 'This signup has already been decided')
    const { email, fullName } = await tx.user.delete({ where: { id } })
    await audit(tx, actorOf(req), 'user.decline_signup', { table: 'users', id }, { old: { email, fullName } })
  })
  res.status(204).end()
})

/** Signs someone out everywhere, leaving the account as it is. */
usersRouter.post('/:id/revoke-sessions', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  if (!(await prisma.user.findUnique({ where: { id }, select: { id: true } }))) throw new HttpError(404, 'User not found')
  await revokeSessions(id)
  await audit(prisma, actorOf(req), 'user.revoke_sessions', { table: 'users', id })
  res.status(204).end()
})

usersRouter.patch('/:id/roles', async (req, res) => {
  const { params, body } = parseRequest(updateUserRolesSchema, req)
  const roles = unique(body.roles)
  if (params.id === staffOf(req).id && !roles.includes('ADMIN')) {
    throw new HttpError(409, 'You cannot remove your own admin role')
  }
  const user = await changeUser(params.id, async (tx, before) => {
    if (isPending(before)) throw new HttpError(409, NOT_APPROVED)
    const updated = await tx.user.update({
      where: { id: params.id },
      data: { roles: { deleteMany: {}, create: roles.map((role) => ({ role })) } },
      select: publicFields,
    })
    await audit(tx, actorOf(req), 'user.update_roles', { table: 'users', id: params.id }, {
      old: { roles: before.roles },
      new: { roles },
    })
    return updated
  })
  res.json({ user: present(user) })
})

usersRouter.patch('/:id/disable', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  if (id === staffOf(req).id) throw new HttpError(409, 'You cannot disable your own account')
  const user = await changeUser(id, async (tx, before) => {
    const updated = await tx.user.update({ where: { id }, data: { isActive: false }, select: publicFields })
    if (before.isActive) await audit(tx, actorOf(req), 'user.disable', { table: 'users', id }, { old: { isActive: true }, new: { isActive: false } })
    return updated
  })
  // after the account is off, so a sign-in at this moment can't outlive it
  await revokeSessions(id)
  res.json({ user: present(user) })
})

usersRouter.patch('/:id/enable', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  const { isActive } = (await prisma.user.findUnique({ where: { id }, select: { isActive: true } })) ?? {}
  // in case Redis was down when the account was disabled: old sessions mustn't come back to life
  if (isActive === false) await revokeSessions(id)
  const user = await changeUser(id, async (tx, before) => {
    if (isPending(before)) throw new HttpError(409, NOT_APPROVED)
    const updated = await tx.user.update({ where: { id }, data: { isActive: true }, select: publicFields })
    if (!before.isActive) await audit(tx, actorOf(req), 'user.enable', { table: 'users', id }, { old: { isActive: false }, new: { isActive: true } })
    return updated
  })
  res.json({ user: present(user) })
})
