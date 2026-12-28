/**
 * Creates the first admin, who can then add everyone else from /portal/admin/users:
 *
 *   npm run admin:create -- you@example.com "Your Name"
 *
 * A role after the name makes that kind of account instead: BLOG_MANAGER or
 * PRODUCT_MANAGER.
 *
 * It asks for the password, or reads ADMIN_PASSWORD where there is no terminal.
 * For an email that already exists it sets a new password and makes sure the
 * account is active with that role, which is also the way back in after a lost one.
 */
import { createInterface } from 'node:readline/promises'

import { prisma } from '../src/db.js'
import { hashPassword } from '../src/lib/password.js'
import { closeSessions, revokeSessions } from '../src/lib/sessions.js'
import { createUserSchema, roleEnum } from '../src/schemas/index.js'

async function askPassword(): Promise<string> {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD
  const prompt = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await prompt.question('Password (at least 8 characters, shown as you type): ')
  prompt.close()
  return answer
}

async function main() {
  const [email, fullName, roleName = 'ADMIN'] = process.argv.slice(2)
  if (!email || !fullName) {
    throw new Error('Usage: npm run admin:create -- you@example.com "Your Name" [ADMIN | BLOG_MANAGER | PRODUCT_MANAGER]')
  }
  const role = roleEnum.safeParse(roleName).data
  if (!role) throw new Error(`Unknown role "${roleName}": use ${roleEnum.options.join(', ')}`)
  console.log(`${role} account for ${email}`)

  const parsed = createUserSchema.safeParse({
    body: { email, fullName, password: await askPassword(), roles: [role] },
  })
  if (!parsed.success) {
    throw new Error(parsed.error.issues.map((i) => `${String(i.path.at(-1))}: ${i.message}`).join('\n'))
  }
  const { body } = parsed.data
  const address = body.email.toLowerCase()
  const passwordHash = await hashPassword(body.password)

  const existing = await prisma.user.findUnique({ where: { email: address } })
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        passwordHash,
        isActive: true,
        roles: {
          connectOrCreate: {
            where: { userId_role: { userId: existing.id, role } },
            create: { role },
          },
        },
      },
    })
    console.log(`${address} already existed: password replaced, account active with the ${role} role`)
    await revokeSessions(existing.id).catch(() => {
      console.warn('Could not reach Redis, so sessions already open stay valid until they expire')
    })
  } else {
    await prisma.user.create({ data: { email: address, fullName: body.fullName, passwordHash, roles: { create: { role } } } })
    console.log(`Created ${role} ${address}`)
  }
}

main()
  .catch((error: Error) => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeSessions()
    await prisma.$disconnect()
  })
