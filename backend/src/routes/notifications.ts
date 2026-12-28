import { Router } from 'express'

import { prisma } from '../db.js'
import { HttpError } from '../lib/errors.js'
import { parseRequest } from '../lib/validate.js'
import { requireStaff, staffOf } from '../middleware/requireStaff.js'
import { idParamSchema } from '../schemas/index.js'

/** The signed-in person's own notifications, whatever their role. */
export const notificationsRouter = Router()
notificationsRouter.use(requireStaff)

notificationsRouter.get('/', async (req, res) => {
  const userId = staffOf(req).id
  const [items, unread] = await prisma.$transaction([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: { id: true, title: true, message: true, isRead: true, createdAt: true },
    }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ])
  res.json({ items, unread })
})

notificationsRouter.post('/read-all', async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: staffOf(req).id, isRead: false }, data: { isRead: true } })
  res.status(204).end()
})

notificationsRouter.patch('/:id/read', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  const { count } = await prisma.notification.updateMany({
    where: { id, userId: staffOf(req).id },
    data: { isRead: true },
  })
  if (count === 0) throw new HttpError(404, 'Notification not found')
  res.status(204).end()
})
