import { Router } from 'express'

import { getContent, listContent } from '../lib/content.js'
import { presignImage } from '../lib/media.js'
import { parseRequest } from '../lib/validate.js'
import { createDraft, createVersion, editMarketing, submit } from '../lib/workflow.js'
import { actorOf, requireRole, requireStaff } from '../middleware/requireStaff.js'
import {
  createDraftSchema,
  createVersionSchema,
  idParamSchema,
  listContentSchema,
  presignSchema,
  submitContentSchema,
  updateMarketingVersionSchema,
} from '../schemas/index.js'

export const marketingRouter = Router()
marketingRouter.use(requireStaff, requireRole('BRAND_MARKETING'))

marketingRouter.get('/content', async (req, res) => {
  res.json(await listContent(parseRequest(listContentSchema, req).query))
})

marketingRouter.get('/content/:id', async (req, res) => {
  res.json({ content: await getContent(parseRequest(idParamSchema, req).params.id) })
})

marketingRouter.post('/content', async (req, res) => {
  const id = await createDraft(actorOf(req), parseRequest(createDraftSchema, req).body)
  res.status(201).json({ content: await getContent(id) })
})

marketingRouter.patch('/content/:id/versions/:versionId', async (req, res) => {
  const { params, body } = parseRequest(updateMarketingVersionSchema, req)
  await editMarketing(actorOf(req), params.id, params.versionId, body)
  res.json({ content: await getContent(params.id) })
})

marketingRouter.post('/content/:id/versions', async (req, res) => {
  const { params, body } = parseRequest(createVersionSchema, req)
  await createVersion(actorOf(req), params.id, body)
  res.status(201).json({ content: await getContent(params.id) })
})

marketingRouter.post('/content/:id/submit', async (req, res) => {
  const { params, body } = parseRequest(submitContentSchema, req)
  await submit(actorOf(req), params.id, body.versionId, body.comment)
  res.json({ content: await getContent(params.id) })
})

marketingRouter.post('/media/presign', async (req, res) => {
  const { mimeType, sizeBytes } = parseRequest(presignSchema, req).body
  res.json(await presignImage(mimeType, sizeBytes))
})
