import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../db.js'
import type { Prisma } from '../generated/prisma/client.js'
import { HttpError } from '../lib/errors.js'
import { downloadUrl } from '../lib/media.js'
import { blogTypeEnum, IMAGE_KEY } from '../schemas/index.js'

/** The blog as the website shows it: only the live version of each post. */
export const postsRouter = Router()

/** the most posts the blog page lists */
const LIST_LIMIT = 200

const LIVE = {
  type: { in: blogTypeEnum.options },
  publishedVersionId: { not: null },
} satisfies Prisma.ContentItemWhereInput

const FIELDS = {
  type: true,
  slug: true,
  publishedVersion: { select: { title: true, languageCode: true, payload: true } },
  // the first time any version went live is the post's date; later edits don't move it
  versions: { where: { publishedAt: { not: null } }, orderBy: { publishedAt: 'asc' }, take: 1, select: { publishedAt: true } },
} satisfies Prisma.ContentItemSelect

type Row = Prisma.ContentItemGetPayload<{ select: typeof FIELDS }>

/** A full address as it is; an uploaded picture as a path on this server; anything else is left out. */
function picture(value: unknown): string {
  if (typeof value !== 'string') return ''
  if (value.startsWith('https://')) return value
  return IMAGE_KEY.test(value) ? `/api/posts/images/${value}` : ''
}
const text = (value: unknown) => (typeof value === 'string' ? value : '')

function summaryOf({ type, slug, publishedVersion, versions }: Row) {
  if (!publishedVersion) return null
  const payload = publishedVersion.payload as Record<string, unknown>
  return {
    type,
    slug,
    language: publishedVersion.languageCode,
    title: publishedVersion.title,
    summary: text(payload.summary),
    image: picture(payload.heroImageKey),
    publishedAt: versions[0]?.publishedAt ?? null,
  }
}

postsRouter.get('/', async (_req, res) => {
  const rows = await prisma.contentItem.findMany({
    where: LIVE,
    // the newest of them, if there are ever more
    orderBy: { publishedVersion: { publishedAt: 'desc' } },
    take: LIST_LIMIT,
    select: FIELDS,
  })
  const posts = rows
    .map(summaryOf)
    .filter((post) => post !== null)
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
  res.set('Cache-Control', 'public, max-age=60')
  res.json({ posts })
})

/** The bucket is private and its links are short-lived, so pages use this address, which doesn't expire. */
postsRouter.get('/images/*key', async (req, res) => {
  const key = ([] as string[]).concat(req.params.key ?? []).join('/')
  if (!IMAGE_KEY.test(key)) throw new HttpError(404, 'Picture not found')
  const url = await downloadUrl(key)
  // helmet's default would stop the website, on another address, from showing it
  res.set({ 'Cache-Control': 'public, max-age=240', 'Cross-Origin-Resource-Policy': 'cross-origin' })
  res.redirect(302, url)
})

postsRouter.get('/:slug', async (req, res) => {
  const { slug } = z.object({ slug: z.string().regex(/^[a-z0-9-]{1,120}$/) }).parse(req.params)
  const row = await prisma.contentItem.findFirst({ where: { ...LIVE, slug }, select: FIELDS })
  const summary = row && summaryOf(row)
  if (!summary) throw new HttpError(404, 'Post not found')
  const payload = row.publishedVersion!.payload as Record<string, unknown>
  res.set('Cache-Control', 'public, max-age=60')
  res.json({
    post: {
      ...summary,
      body: text(payload.storyBody),
      gallery: (Array.isArray(payload.galleryKeys) ? payload.galleryKeys : []).map(picture).filter(Boolean),
      seoTitle: text(payload.seoTitle),
      seoDescription: text(payload.seoDescription),
    },
  })
})
