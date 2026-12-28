import { prisma } from '../db.js'
import type { ContentStatus, ContentType, Prisma } from '../generated/prisma/client.js'
import { HttpError } from './errors.js'

const person = { select: { id: true, fullName: true } } as const

const itemFields = {
  id: true,
  type: true,
  slug: true,
  status: true,
  publishedVersionId: true,
  scheduledPublishAt: true,
  scheduledVersionId: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.ContentItemSelect

const versionFields = {
  id: true,
  versionNumber: true,
  languageCode: true,
  title: true,
  publishedAt: true,
  createdAt: true,
  createdBy: person,
} as const satisfies Prisma.ContentVersionSelect

export interface ContentFilters {
  page: number
  limit: number
  type?: ContentType
  status?: ContentStatus
}

/** Items, most recently changed first, each with its newest version. */
export async function listContent({ page, limit, type, status }: ContentFilters, types?: readonly ContentType[]) {
  const where: Prisma.ContentItemWhereInput = { type: type ?? (types && { in: [...types] }), status }
  const [rows, total] = await prisma.$transaction([
    prisma.contentItem.findMany({
      where,
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
      select: { ...itemFields, versions: { orderBy: { versionNumber: 'desc' }, take: 1, select: versionFields } },
    }),
    prisma.contentItem.count({ where }),
  ])
  const items = rows.map(({ versions, ...item }) => ({ ...item, latestVersion: versions[0] ?? null }))
  return { items, page, limit, total }
}

/** One item with every version, its text and its reviews, newest first, and its current documents. */
export async function getContent(id: string, types?: readonly ContentType[]) {
  const item = await prisma.contentItem.findFirst({
    where: { id, type: types && { in: [...types] } },
    select: {
      ...itemFields,
      documents: {
        where: { document: { isCurrent: true } },
        orderBy: { document: { title: 'asc' } },
        select: { document: { select: { id: true, type: true, title: true, version: true, expiryDate: true } } },
      },
      versions: {
        orderBy: { versionNumber: 'desc' },
        select: {
          ...versionFields,
          payload: true,
          approvals: {
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              requiredRole: true,
              status: true,
              comment: true,
              createdAt: true,
              decidedAt: true,
              reviewer: person,
            },
          },
        },
      },
    },
  })
  if (!item) throw new HttpError(404, 'Content item not found')
  return { ...item, documents: item.documents.map((d) => d.document) }
}
