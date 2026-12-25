import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { getCatalog } from '../lib/catalog.js'
import { HttpError } from '../lib/errors.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

export const pricesRouter = Router()

const slug = z.string().regex(/^[a-z0-9-]{1,80}$/)
const marketCode = z.string().regex(/^[A-Za-z]{2,8}$/).transform((v) => v.toUpperCase())

/**
 * A product's prices in one market. An empty list means "no price published
 * for this market" — the website then shows no price block at all.
 */
pricesRouter.get('/:product', async (req, res) => {
  const { product } = z.object({ product: slug }).parse(req.params)
  const { market: requested } = z.object({ market: marketCode.optional() }).parse(req.query)

  const catalog = await getCatalog()
  const code = requested ?? catalog.defaultMarket
  const market = catalog.markets.find((m) => m.code === code)
  if (!market) throw new HttpError(404, `Unknown market "${code}"`)

  const rows = await prisma.productPrice.findMany({
    where: { productSlug: product, marketCode: market.code },
    orderBy: { amount: 'asc' },
    select: { id: true, packSize: true, amount: true },
  })
  res.set('Cache-Control', 'public, max-age=60')
  res.json({
    product,
    market: market.code,
    currency: market.currency,
    // Decimal → number for JSON; two decimals is all a price needs
    prices: rows.map((r) => ({ id: r.id, packSize: r.packSize, amount: Number(r.amount) })),
  })
})

const priceBody = z.object({
  product: slug,
  market: marketCode,
  packSize: z.string().min(1).max(40),
  amount: z.number().positive().max(10_000_000).multipleOf(0.01),
})

/** Set (or change) the price of one pack size in one market. */
pricesRouter.put('/', requireAdmin, async (req, res) => {
  const { product, market, packSize, amount } = priceBody.parse(req.body)
  if (!(await prisma.market.findUnique({ where: { code: market } }))) {
    throw new HttpError(404, `Unknown market "${market}"`)
  }
  const price = await prisma.productPrice.upsert({
    where: { productSlug_marketCode_packSize: { productSlug: product, marketCode: market, packSize } },
    create: { productSlug: product, marketCode: market, packSize, amount },
    update: { amount },
  })
  res.json({ price: { ...price, amount: Number(price.amount) } })
})

pricesRouter.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = z.object({ id: z.coerce.number().int().positive() }).parse(req.params)
  const { count } = await prisma.productPrice.deleteMany({ where: { id } })
  if (count === 0) throw new HttpError(404, `No price with id ${id}`)
  res.status(204).end()
})
