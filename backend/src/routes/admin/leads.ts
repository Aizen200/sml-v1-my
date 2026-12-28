import { Router } from 'express'

import { prisma } from '../../db.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { audit } from '../../lib/audit.js'
import { HttpError } from '../../lib/errors.js'
import { parseRequest } from '../../lib/validate.js'
import { actorOf } from '../../middleware/requireStaff.js'
import { listLeadsSchema, updateLeadStatusSchema } from '../../schemas/index.js'

export const leadsRouter = Router()

leadsRouter.get('/', async (req, res) => {
  const { page, limit, type, status } = parseRequest(listLeadsSchema, req).query
  const where: Prisma.LeadWhereInput = { type, status }
  const [items, total] = await prisma.$transaction([
    prisma.lead.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.lead.count({ where }),
  ])
  res.json({ items, page, limit, total })
})

leadsRouter.patch('/:id/status', async (req, res) => {
  const { params, body } = parseRequest(updateLeadStatusSchema, req)
  const { id } = params
  const lead = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM leads WHERE id = ${id}::uuid FOR UPDATE`
    const before = await tx.lead.findUnique({ where: { id } })
    if (!before) throw new HttpError(404, 'Lead not found')
    if (before.status === body.status) return before
    const updated = await tx.lead.update({ where: { id }, data: { status: body.status } })
    await audit(tx, actorOf(req), 'lead.update_status', { table: 'leads', id }, {
      old: { status: before.status },
      new: { status: body.status },
    })
    return updated
  })
  res.json({ lead })
})
