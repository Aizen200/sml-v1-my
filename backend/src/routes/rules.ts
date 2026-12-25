import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { invalidateCatalog } from '../lib/catalog.js'
import { HttpError } from '../lib/errors.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

export const rulesRouter = Router()

/** Every country and state rule, states after their country. */
rulesRouter.get('/', async (_req, res) => {
  const rules = await prisma.localeRule.findMany({
    orderBy: [{ country: 'asc' }, { region: 'asc' }],
    select: { id: true, country: true, region: true, localeCode: true, note: true },
  })
  res.json({ rules })
})

const ruleBody = z.object({
  country: z.string().regex(/^[A-Za-z]{2}$/).transform((v) => v.toUpperCase()),
  /** omit, or send "", for a whole-country rule */
  region: z
    .string()
    .regex(/^[A-Za-z0-9]{0,3}$/)
    .default('')
    .transform((v) => v.toUpperCase()),
  locale: z.string().regex(/^[a-z]{2,3}$/),
  note: z.string().max(200).optional(),
})

/** Create or change the rule for a country (or one state of it). */
rulesRouter.put('/', requireAdmin, async (req, res) => {
  const { country, region, locale, note } = ruleBody.parse(req.body)
  if (!(await prisma.locale.findUnique({ where: { code: locale } }))) {
    throw new HttpError(404, `Unknown locale "${locale}"`)
  }
  const rule = await prisma.localeRule.upsert({
    where: { country_region: { country, region } },
    create: { country, region, localeCode: locale, note },
    update: { localeCode: locale, note },
  })
  invalidateCatalog()
  res.json({ rule })
})

rulesRouter.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = z.object({ id: z.coerce.number().int().positive() }).parse(req.params)
  const { count } = await prisma.localeRule.deleteMany({ where: { id } })
  if (count === 0) throw new HttpError(404, `No rule with id ${id}`)
  invalidateCatalog()
  res.status(204).end()
})
