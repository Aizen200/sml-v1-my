import type { Prisma, RoleName } from '../generated/prisma/client.js'

interface Message {
  title: string
  message: string
  contentVersionId?: string
}

/** Everyone active with `role`, except whoever caused the notification. */
export async function notifyRole(tx: Prisma.TransactionClient, role: RoleName, exceptId: string | null, data: Message) {
  const users = await tx.user.findMany({
    where: { isActive: true, ...(exceptId && { id: { not: exceptId } }), roles: { some: { role } } },
    select: { id: true },
  })
  await tx.notification.createMany({ data: users.map(({ id }) => ({ ...data, userId: id })) })
}

export async function notifyUser(tx: Prisma.TransactionClient, userId: string, exceptId: string, data: Message) {
  if (userId !== exceptId) await tx.notification.create({ data: { ...data, userId } })
}
