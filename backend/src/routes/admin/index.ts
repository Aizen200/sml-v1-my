import { Router } from 'express'

import { presignImage } from '../../lib/media.js'
import { parseRequest } from '../../lib/validate.js'
import { requireRole, requireStaff } from '../../middleware/requireStaff.js'
import { presignSchema } from '../../schemas/index.js'
import { auditLogsRouter } from './auditLogs.js'
import { contentRouter } from './content.js'
import { documentsRouter } from './documents.js'
import { leadsRouter } from './leads.js'
import { usersRouter } from './users.js'

export const adminRouter = Router()
adminRouter.use(requireStaff, requireRole('ADMIN'))

adminRouter.post('/media/presign', async (req, res) => {
  const { mimeType, sizeBytes } = parseRequest(presignSchema, req).body
  res.json(await presignImage(mimeType, sizeBytes))
})
adminRouter.use('/users', usersRouter)
adminRouter.use('/content', contentRouter)
adminRouter.use('/documents', documentsRouter)
adminRouter.use('/leads', leadsRouter)
adminRouter.use('/audit-logs', auditLogsRouter)
