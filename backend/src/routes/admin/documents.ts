import { Router } from 'express'

import { prisma } from '../../db.js'
import type { Prisma } from '../../generated/prisma/client.js'
import { createDocument, replaceDocument, updateDocument } from '../../lib/documents.js'
import { HttpError } from '../../lib/errors.js'
import { downloadUrl, presignDocument } from '../../lib/media.js'
import { parseRequest } from '../../lib/validate.js'
import { actorOf } from '../../middleware/requireStaff.js'
import {
  createDocumentSchema,
  expiringDocumentsSchema,
  idParamSchema,
  listDocumentsSchema,
  presignDocumentSchema,
  replaceDocumentSchema,
  updateDocumentSchema,
} from '../../schemas/index.js'

export const documentsRouter = Router()

const DAY_MS = 24 * 60 * 60 * 1000

const fields = {
  id: true,
  title: true,
  type: true,
  version: true,
  expiryDate: true,
  uploadedBy: { select: { id: true, fullName: true } },
  items: { select: { contentItem: { select: { id: true, slug: true, type: true } } } },
} as const satisfies Prisma.DocumentSelect

const present = ({ items, ...document }: Prisma.DocumentGetPayload<{ select: typeof fields }>) => ({
  ...document,
  content: items.map((link) => link.contentItem),
})

const load = async (id: string) => present(await prisma.document.findUniqueOrThrow({ where: { id }, select: fields }))

/** The current version of every document, newest first. */
documentsRouter.get('/', async (req, res) => {
  const { page, limit, type } = parseRequest(listDocumentsSchema, req).query
  const where: Prisma.DocumentWhereInput = { isCurrent: true, type }
  const [items, total] = await prisma.$transaction([
    prisma.document.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: fields,
    }),
    prisma.document.count({ where }),
  ])
  res.json({ now: new Date(), items: items.map(present), page, limit, total })
})

/** Adding a file: presign, PUT it to S3 from the browser, then POST its key here. */
documentsRouter.post('/presign', async (req, res) => {
  const { mimeType, sizeBytes } = parseRequest(presignDocumentSchema, req).body
  res.json(await presignDocument(mimeType, sizeBytes))
})

documentsRouter.post('/', async (req, res) => {
  const id = await createDocument(actorOf(req), parseRequest(createDocumentSchema, req).body)
  res.status(201).json({ document: await load(id) })
})

documentsRouter.post('/:id/replace', async (req, res) => {
  const { params, body } = parseRequest(replaceDocumentSchema, req)
  const id = await replaceDocument(actorOf(req), params.id, body)
  res.status(201).json({ document: await load(id) })
})

documentsRouter.patch('/:id', async (req, res) => {
  const { params, body } = parseRequest(updateDocumentSchema, req)
  await updateDocument(actorOf(req), params.id, body)
  res.json({ document: await load(params.id) })
})

documentsRouter.get('/:id/download', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  const document = await prisma.document.findUnique({ where: { id }, select: { s3Key: true } })
  if (!document) throw new HttpError(404, 'Document not found')
  res.json({ url: await downloadUrl(document.s3Key) })
})

/**
 * Current documents that run out within `days`, soonest first. Ones that
 * already have are included: they need attention most.
 */
documentsRouter.get('/expiring', async (req, res) => {
  const { days } = parseRequest(expiringDocumentsSchema, req).query
  const now = new Date()
  const items = await prisma.document.findMany({
    where: { isCurrent: true, expiryDate: { lte: new Date(now.getTime() + days * DAY_MS) } },
    orderBy: [{ expiryDate: 'asc' }, { title: 'asc' }],
    select: fields,
  })
  res.json({
    days,
    now,
    items: items.map(present),
  })
})
