import { Router } from 'express'

import { prisma } from '../db.js'
import { Prisma } from '../generated/prisma/client.js'
import { audit } from '../lib/audit.js'
import { HttpError } from '../lib/errors.js'
import { notifyRole } from '../lib/notify.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { clearAttempts, countAttempt, createSession, endSession } from '../lib/sessions.js'
import { parseRequest } from '../lib/validate.js'
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_MS,
  cookieOptions,
  requireStaff,
  sessionToken,
  staffOf,
} from '../middleware/requireStaff.js'
import { loginSchema, signupSchema } from '../schemas/index.js'

export const authRouter = Router()

const WINDOW_SECONDS = 15 * 60
const MAX_PER_VISITOR = 10
/** higher, because it lets a stranger lock someone out, but it stops guessing from many addresses */
const MAX_PER_ACCOUNT = 50

/** checked when there is no such user, so that the answer takes just as long */
const DECOY = hashPassword('no such user')

authRouter.post('/login', async (req, res) => {
  const { body } = parseRequest(loginSchema, req)
  const email = body.email.toLowerCase()

  // counted before the password is checked, so parallel guesses can't slip through
  const visitorKey = `${email}:${req.ip}`
  const [byVisitor, byAccount] = await Promise.all([
    countAttempt(visitorKey, WINDOW_SECONDS),
    countAttempt(email, WINDOW_SECONDS),
  ])
  if (byVisitor > MAX_PER_VISITOR || byAccount > MAX_PER_ACCOUNT) {
    throw new HttpError(429, 'Too many attempts. Please wait 15 minutes and try again.')
  }

  const user = await prisma.user.findUnique({ where: { email }, include: { roles: true } })
  const correct = await verifyPassword(body.password, user?.passwordHash ?? (await DECOY))
  // only someone with the right password gets to hear this
  if (user && correct && !user.isActive && user.roles.length === 0) {
    throw new HttpError(403, 'Your account is still waiting for an admin to approve it')
  }
  // one answer for all three, so it doesn't reveal which accounts exist
  if (!user || !correct || !user.isActive) throw new HttpError(401, 'Wrong email or password')

  const token = await createSession(user.id)
  await audit(prisma, { id: user.id, ip: req.ip }, 'auth.login', { table: 'users', id: user.id })
  await Promise.all([clearAttempts(visitorKey), clearAttempts(email)])

  res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_MAX_AGE_MS })
  res.status(204).end()
})

const SIGNUP_WINDOW_SECONDS = 60 * 60
/** generous, because a whole office can share one address */
const MAX_SIGNUPS = 20

/**
 * Asks for an account. It can't be used until an admin approves it and gives it
 * a role (routes/admin/users.ts). An email that is already taken gets the same
 * answer as a new one, so this doesn't reveal who has an account.
 */
authRouter.post('/signup', async (req, res) => {
  const { body } = parseRequest(signupSchema, req)
  if ((await countAttempt(`signup:${req.ip}`, SIGNUP_WINDOW_SECONDS)) > MAX_SIGNUPS) {
    throw new HttpError(429, 'Too many signups from here. Please try again in an hour.')
  }
  const email = body.email.toLowerCase()
  const passwordHash = await hashPassword(body.password)
  try {
    await prisma.$transaction(async (tx) => {
      await tx.user.create({ data: { email, fullName: body.fullName, passwordHash, isActive: false } })
      await notifyRole(tx, 'ADMIN', null, {
        title: 'New signup',
        message: `${body.fullName} (${email}) is asking for an account.`,
      })
    })
  } catch (error) {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error
  }
  res.status(202).json({ status: 'pending' })
})

authRouter.post('/logout', requireStaff, async (req, res) => {
  const token = sessionToken(req)
  if (token) await endSession(token, staffOf(req).id)
  res.clearCookie(SESSION_COOKIE, cookieOptions)
  res.status(204).end()
})

/** Who is signed in. Their roles decide which portals they can open. */
authRouter.get('/me', requireStaff, (req, res) => {
  res.json({ user: staffOf(req) })
})
