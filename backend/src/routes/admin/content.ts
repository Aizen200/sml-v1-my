import { Router } from 'express'

import { getContent, listContent } from '../../lib/content.js'
import { attachDocument, detachDocument } from '../../lib/documents.js'
import { parseRequest } from '../../lib/validate.js'
import {
  createDraft,
  createVersion,
  deleteContent,
  editAsAdmin,
  publish,
  rejectAsAdmin,
  rollback,
  schedule,
  unpublish,
} from '../../lib/workflow.js'
import { actorOf } from '../../middleware/requireStaff.js'
import {
  contentDocumentSchema,
  createAdminDraftSchema,
  createVersionSchema,
  idParamSchema,
  listContentSchema,
  publishContentSchema,
  rejectContentSchema,
  rollbackContentSchema,
  scheduleContentSchema,
  updateAdminVersionSchema,
} from '../../schemas/index.js'

export const contentRouter = Router()

contentRouter.get('/', async (req, res) => {
  res.json(await listContent(parseRequest(listContentSchema, req).query))
})

contentRouter.get('/:id', async (req, res) => {
  res.json({ content: await getContent(parseRequest(idParamSchema, req).params.id) })
})

contentRouter.post('/', async (req, res) => {
  const id = await createDraft(actorOf(req), parseRequest(createAdminDraftSchema, req).body)
  res.status(201).json({ content: await getContent(id) })
})

contentRouter.delete('/:id', async (req, res) => {
  await deleteContent(actorOf(req), parseRequest(idParamSchema, req).params.id)
  res.status(204).end()
})

contentRouter.patch('/:id/versions/:versionId', async (req, res) => {
  const { params, body } = parseRequest(updateAdminVersionSchema, req)
  await editAsAdmin(actorOf(req), params.id, params.versionId, body)
  res.json({ content: await getContent(params.id) })
})

contentRouter.post('/:id/versions', async (req, res) => {
  const { params, body } = parseRequest(createVersionSchema, req)
  await createVersion(actorOf(req), params.id, body)
  res.status(201).json({ content: await getContent(params.id) })
})

contentRouter.put('/:id/documents/:documentId', async (req, res) => {
  const { id, documentId } = parseRequest(contentDocumentSchema, req).params
  await attachDocument(actorOf(req), id, documentId)
  res.json({ content: await getContent(id) })
})

contentRouter.delete('/:id/documents/:documentId', async (req, res) => {
  const { id, documentId } = parseRequest(contentDocumentSchema, req).params
  await detachDocument(actorOf(req), id, documentId)
  res.json({ content: await getContent(id) })
})

contentRouter.post('/:id/publish', async (req, res) => {
  const { params, body } = parseRequest(publishContentSchema, req)
  await publish(actorOf(req), params.id, body.versionId)
  res.json({ content: await getContent(params.id) })
})

contentRouter.post('/:id/schedule', async (req, res) => {
  const { params, body } = parseRequest(scheduleContentSchema, req)
  await schedule(actorOf(req), params.id, body.versionId, new Date(body.scheduledPublishAt))
  res.json({ content: await getContent(params.id) })
})

contentRouter.post('/:id/reject', async (req, res) => {
  const { params, body } = parseRequest(rejectContentSchema, req)
  await rejectAsAdmin(actorOf(req), params.id, body.comment)
  res.json({ content: await getContent(params.id) })
})

contentRouter.post('/:id/unpublish', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  await unpublish(actorOf(req), id)
  res.json({ content: await getContent(id) })
})

contentRouter.post('/:id/rollback', async (req, res) => {
  const { params, body } = parseRequest(rollbackContentSchema, req)
  await rollback(actorOf(req), params.id, body.versionId)
  res.json({ content: await getContent(params.id) })
})
