import { Router } from 'express'

import { getContent, listContent } from '../lib/content.js'
import { presignImage } from '../lib/media.js'
import { parseRequest } from '../lib/validate.js'
import { createDraft, createVersion, editBlog, submit } from '../lib/workflow.js'
import { actorOf, requireRole, requireStaff } from '../middleware/requireStaff.js'
import {
  blogTypeEnum,
  createBlogDraftSchema,
  createVersionSchema,
  idParamSchema,
  listBlogSchema,
  presignSchema,
  submitContentSchema,
  updateBlogVersionSchema,
} from '../schemas/index.js'

export const blogRouter = Router()
blogRouter.use(requireStaff, requireRole('BLOG_MANAGER'))

const TYPES = blogTypeEnum.options

// every route on one item answers 404 for content that isn't a blog post
blogRouter.use('/content/:id', async (req, _res, next) => {
  await getContent(parseRequest(idParamSchema, req).params.id, TYPES)
  next()
})

blogRouter.get('/content', async (req, res) => {
  res.json(await listContent(parseRequest(listBlogSchema, req).query, TYPES))
})

blogRouter.get('/content/:id', async (req, res) => {
  res.json({ content: await getContent(parseRequest(idParamSchema, req).params.id) })
})

blogRouter.post('/content', async (req, res) => {
  const id = await createDraft(actorOf(req), parseRequest(createBlogDraftSchema, req).body)
  res.status(201).json({ content: await getContent(id) })
})

blogRouter.patch('/content/:id/versions/:versionId', async (req, res) => {
  const { params, body } = parseRequest(updateBlogVersionSchema, req)
  await editBlog(actorOf(req), params.id, params.versionId, body)
  res.json({ content: await getContent(params.id) })
})

blogRouter.post('/content/:id/versions', async (req, res) => {
  const { params, body } = parseRequest(createVersionSchema, req)
  await createVersion(actorOf(req), params.id, body)
  res.status(201).json({ content: await getContent(params.id) })
})

blogRouter.post('/content/:id/submit', async (req, res) => {
  const { params, body } = parseRequest(submitContentSchema, req)
  await submit(actorOf(req), params.id, body.versionId, body.comment)
  res.json({ content: await getContent(params.id) })
})

blogRouter.post('/media/presign', async (req, res) => {
  const { mimeType, sizeBytes } = parseRequest(presignSchema, req).body
  res.json(await presignImage(mimeType, sizeBytes))
})
