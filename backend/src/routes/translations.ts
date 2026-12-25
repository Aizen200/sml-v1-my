import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import { HttpError } from '../lib/errors.js'
import { shapeProblems } from '../lib/shape.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

export const translationsRouter = Router()

const localeParam = z.object({ locale: z.string().regex(/^[a-z]{2,3}$/) })

/** One language's full dictionary. The version doubles as an ETag. */
translationsRouter.get('/:locale', async (req, res) => {
  const { locale } = localeParam.parse(req.params)
  const dictionary = await prisma.dictionary.findFirst({
    where: { localeCode: locale, locale: { enabled: true } },
  })
  if (!dictionary) throw new HttpError(404, `No translations for "${locale}"`)

  const etag = `W/"${locale}-${dictionary.version}"`
  res.set({ ETag: etag, 'Cache-Control': 'public, max-age=60' })
  if (req.get('if-none-match') === etag) {
    res.status(304).end()
    return
  }
  res.json({
    locale,
    version: dictionary.version,
    updatedAt: dictionary.updatedAt,
    content: dictionary.content,
  })
})

const body = z.object({ content: z.record(z.string(), z.unknown()) })

/**
 * Replace a language's dictionary. Rejected unless it has exactly the shape of
 * the English one — every key, no extras, lists the same length.
 */
translationsRouter.put('/:locale', requireAdmin, async (req, res) => {
  const { locale } = localeParam.parse(req.params)
  const { content } = body.parse(req.body)

  const [target, english] = await Promise.all([
    prisma.locale.findUnique({ where: { code: locale } }),
    prisma.dictionary.findUnique({ where: { localeCode: 'en' } }),
  ])
  if (!target) throw new HttpError(404, `Unknown locale "${locale}"`)
  if (!english) throw new HttpError(500, 'The English dictionary is missing — run the seed first')

  const problems = shapeProblems(english.content, content)
  if (problems.length > 0) {
    throw new HttpError(422, 'The dictionary does not match the English structure', {
      problems: problems.slice(0, 50),
      total: problems.length,
    })
  }

  const saved = await prisma.dictionary.upsert({
    where: { localeCode: locale },
    create: { localeCode: locale, content: content as object },
    update: { content: content as object, version: { increment: 1 } },
  })
  res.json({ locale, version: saved.version, updatedAt: saved.updatedAt })
})
