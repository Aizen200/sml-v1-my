import { Router } from 'express'

import { prisma } from '../db.js'
import type { Prisma } from '../generated/prisma/client.js'
import { getContent, listContent } from '../lib/content.js'
import { parseRequest } from '../lib/validate.js'
import { decide, editAgronomy } from '../lib/workflow.js'
import { actorOf, requireRole, requireStaff } from '../middleware/requireStaff.js'
import {
  agronomyTypeEnum,
  approveRequestSchema,
  idParamSchema,
  listAgronomyContentSchema,
  listQueueSchema,
  rejectRequestSchema,
  updateAgronomyVersionSchema,
} from '../schemas/index.js'

export const agronomyRouter = Router()
agronomyRouter.use(requireStaff, requireRole('AGRONOMY'))

const TYPES = agronomyTypeEnum.options

/** Requests for agronomy: the longest-waiting first, or the latest decisions first. */
agronomyRouter.get('/queue', async (req, res) => {
  const { page, limit, status } = parseRequest(listQueueSchema, req).query
  const where: Prisma.ApprovalRequestWhereInput = { requiredRole: 'AGRONOMY', status }
  const [items, total] = await prisma.$transaction([
    prisma.approvalRequest.findMany({
      where,
      orderBy: [status === 'PENDING' ? { createdAt: 'asc' } : { decidedAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        status: true,
        comment: true,
        createdAt: true,
        decidedAt: true,
        reviewer: { select: { id: true, fullName: true } },
        contentVersion: {
          select: {
            id: true,
            versionNumber: true,
            languageCode: true,
            title: true,
            createdBy: { select: { id: true, fullName: true } },
            contentItem: { select: { id: true, type: true, slug: true, status: true } },
          },
        },
      },
    }),
    prisma.approvalRequest.count({ where }),
  ])
  res.json({ items, page, limit, total })
})

agronomyRouter.get('/content', async (req, res) => {
  res.json(await listContent(parseRequest(listAgronomyContentSchema, req).query, TYPES))
})

agronomyRouter.get('/content/:id', async (req, res) => {
  res.json({ content: await getContent(parseRequest(idParamSchema, req).params.id, TYPES) })
})

agronomyRouter.patch('/content/:id/versions/:versionId', async (req, res) => {
  const { params, body } = parseRequest(updateAgronomyVersionSchema, req)
  await editAgronomy(actorOf(req), params.id, params.versionId, body.payload)
  res.json({ content: await getContent(params.id, TYPES) })
})

agronomyRouter.post('/approvals/:approvalId/approve', async (req, res) => {
  const { params, body } = parseRequest(approveRequestSchema, req)
  await decide(actorOf(req), params.approvalId, 'APPROVED', body.comment)
  res.status(204).end()
})

agronomyRouter.post('/approvals/:approvalId/reject', async (req, res) => {
  const { params, body } = parseRequest(rejectRequestSchema, req)
  await decide(actorOf(req), params.approvalId, 'REJECTED', body.comment)
  res.status(204).end()
})
