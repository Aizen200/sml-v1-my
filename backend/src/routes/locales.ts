import { Router } from 'express'

import { getCatalog } from '../lib/catalog.js'

export const localesRouter = Router()

/** The languages on offer, in menu order, and which one is the fallback. */
localesRouter.get('/', async (_req, res) => {
  const { locales, defaultLocale } = await getCatalog()
  res.set('Cache-Control', 'public, max-age=60')
  res.json({ defaultLocale, locales })
})
