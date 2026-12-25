import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { getCatalog, invalidateCatalog } from '../lib/catalog.js'
import { HttpError } from '../lib/errors.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

export const marketsRouter = Router()

/** Every market with its currency, contact details and countries. */
marketsRouter.get('/', async (_req, res) => {
  const { markets, defaultMarket } = await getCatalog()
  res.set('Cache-Control', 'public, max-age=60')
  res.json({ defaultMarket, markets })
})

const country = z.string().regex(/^[A-Za-z]{2}$/).transform((v) => v.toUpperCase())

const marketUpdate = z
  .object({
    flag: z.string().min(1).max(16),
    currency: z.string().regex(/^[A-Za-z]{3}$/).transform((v) => v.toUpperCase()),
    defaultLocale: z.string().regex(/^[a-z]{2,3}$/),
    countries: z.array(country),
    phone: z.string().max(40).nullable(),
    phoneHref: z.string().regex(/^tel:\+?[0-9]+$/).nullable(),
    email: z.email().nullable(),
    address: z.array(z.string().max(120)).max(6),
    website: z.url().nullable(),
  })
  .partial()

/** Change a market's settings — only the fields sent are touched. */
marketsRouter.put('/:code', requireAdmin, async (req, res) => {
  const { code } = z.object({ code: z.string().regex(/^[A-Za-z]{2,8}$/) }).parse(req.params)
  const data = marketUpdate.parse(req.body)

  if (data.currency) {
    // throws a RangeError for a code Intl doesn't know
    try {
      new Intl.NumberFormat('en', { style: 'currency', currency: data.currency })
    } catch {
      throw new HttpError(400, `Unknown currency "${data.currency}"`)
    }
  }
  if (data.defaultLocale && !(await prisma.locale.findUnique({ where: { code: data.defaultLocale } }))) {
    throw new HttpError(404, `Unknown locale "${data.defaultLocale}"`)
  }
  if (!(await prisma.market.findUnique({ where: { code: code.toUpperCase() } }))) {
    throw new HttpError(404, `Unknown market "${code}"`)
  }

  const market = await prisma.market.update({ where: { code: code.toUpperCase() }, data })
  invalidateCatalog()
  res.json({ market })
})
