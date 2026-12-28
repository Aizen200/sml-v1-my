import { Router } from 'express'

import { prisma } from '../../db.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { parseRequest } from '../../lib/validate.js'
import { listAuditLogsSchema } from '../../schemas/index.js'

/** Reading only: there is deliberately no route that changes or removes a line. */
export const auditLogsRouter = Router()

auditLogsRouter.get('/', async (req, res) => {
  const { page, limit, actorId, action, targetTable, from, to } = parseRequest(listAuditLogsSchema, req).query
  const where: Prisma.AuditLogWhereInput = {
    actorId,
    action,
    targetTable,
    createdAt: { gte: from && new Date(from), lt: to && new Date(to) },
  }
  const [items, total] = await prisma.$transaction([
    prisma.auditLog.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      include: { actor: { select: { id: true, fullName: true, email: true } } },
    }),
    prisma.auditLog.count({ where }),
  ])
  res.json({ items, page, limit, total })
})
