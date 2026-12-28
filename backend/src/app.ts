import cors from 'cors'
import express from 'express'
import helmet from 'helmet'

import { config } from './config.js'
import { prisma } from './db.js'
import { errorHandler, notFound } from './lib/errors.js'
import { adminRouter } from './routes/admin/index.js'
import { agronomyRouter } from './routes/agronomy.js'
import { authRouter } from './routes/auth.js'
import { localesRouter } from './routes/locales.js'
import { marketingRouter } from './routes/marketing.js'
import { marketsRouter } from './routes/markets.js'
import { notificationsRouter } from './routes/notifications.js'
import { pricesRouter } from './routes/prices.js'
import { rulesRouter } from './routes/rules.js'
import { translationsRouter } from './routes/translations.js'

export function createApp() {
  const app = express()

  // only behind a proxy you control — otherwise X-Forwarded-For can be forged
  app.set('trust proxy', config.TRUST_PROXY)
  app.disable('x-powered-by')

  app.use(helmet())
  app.use(cors({ origin: config.corsOrigins }))
  // a full dictionary is ~40 KB; leave headroom without accepting anything huge
  app.use(express.json({ limit: '1mb' }))

  app.get('/health', async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`
    res.json({ status: 'ok', database: 'ok' })
  })

  app.use('/api/locales', localesRouter)
  app.use('/api/translations', translationsRouter)
  app.use('/api/locale-rules', rulesRouter)
  app.use('/api/markets', marketsRouter)
  app.use('/api/prices', pricesRouter)

  // the staff portals (frontend/app/portal)
  app.use('/api/auth', authRouter)
  app.use('/api/notifications', notificationsRouter)
  app.use('/api/admin', adminRouter)
  app.use('/api/marketing', marketingRouter)
  app.use('/api/agronomy', agronomyRouter)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
