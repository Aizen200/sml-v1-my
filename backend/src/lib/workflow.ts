import { prisma } from '../db.js'
import {
  Prisma,
  type ContentItem,
  type ContentStatus,
  type ContentType,
  type ContentVersion,
} from '../generated/prisma/client.js'
import { audit, type Actor } from './audit.js'
import { getCatalog } from './catalog.js'
import { HttpError } from './errors.js'
import { technicalPayloadSchema } from '../schemas/index.js'
import { notifyRole, notifyUser } from './notify.js'

/**
 * How content moves from draft to live:
 *
 *   DRAFT → SUBMITTED → PUBLISHED, or APPROVED while it waits for its scheduled time
 *
 * The blog manager writes STORY and NEWS and submits them. An admin can publish,
 * schedule or send back any version that isn't live, submitted or not; the
 * decision is recorded as an approval either way.
 * The website's products are not content: they are edited in src/routes/products.ts,
 * and PRODUCT is only here for items made before that.
 * One that is sent back is REJECTED until it is edited and submitted again.
 *
 * `status` follows the newest version. What visitors see is `publishedVersionId`,
 * so a live item keeps its live text while the next version is worked on.
 * A version that has ever been live is never edited again: changes go into a
 * new version, and rolling back can only bring back text that was approved.
 */

type Tx = Prisma.TransactionClient
type Json = Prisma.InputJsonObject

/** the types that have technical details */
const TECHNICAL_TYPES: readonly ContentType[] = ['PRODUCT', 'CROP', 'SOLUTION']

/** Refuses technical details on the types that have none. */
function checkFields(type: ContentType, payload: object) {
  if (TECHNICAL_TYPES.includes(type)) return
  const technical = Object.keys(payload).filter((key) => key in technicalPayloadSchema.shape)
  if (technical.length === 0) return
  const message = 'Only products, crops and solutions have technical details'
  throw new HttpError(400, message, { fieldErrors: Object.fromEntries(technical.map((key) => [key, [message]])) })
}

const target = (id: string) => ({ table: 'content_items', id }) as const
const NO_SCHEDULE = { scheduledPublishAt: null, scheduledVersionId: null, scheduledById: null }

/** Loads an item and holds its row, so two people can't change it at once. */
async function lockItem(tx: Tx, id: string): Promise<ContentItem> {
  await tx.$queryRaw`SELECT 1 FROM content_items WHERE id = ${id}::uuid FOR UPDATE`
  const item = await tx.contentItem.findUnique({ where: { id } })
  if (!item) throw new HttpError(404, 'Content item not found')
  return item
}

async function versionOf(tx: Tx, item: ContentItem, versionId: string): Promise<ContentVersion> {
  const version = await tx.contentVersion.findFirst({ where: { id: versionId, contentItemId: item.id } })
  if (!version) throw new HttpError(404, 'That version does not belong to this content item')
  return version
}

const newestVersion = (tx: Tx, item: ContentItem) =>
  tx.contentVersion.findFirstOrThrow({ where: { contentItemId: item.id }, orderBy: { versionNumber: 'desc' } })

/** The version named, as long as it is the one `item.status` is about. */
async function currentVersion(tx: Tx, item: ContentItem, versionId: string): Promise<ContentVersion> {
  const version = await versionOf(tx, item, versionId)
  if (version.id !== (await newestVersion(tx, item)).id) {
    throw new HttpError(409, 'There is a newer version. Reload and use that one.')
  }
  return version
}

async function checkLanguage(code: string) {
  const { locales } = await getCatalog()
  if (!locales.some((l) => l.code === code)) {
    const message = `Unknown language "${code}"`
    throw new HttpError(400, message, { fieldErrors: { languageCode: [message] } })
  }
}

// ---------- blog manager and admins ----------

export async function createDraft(
  actor: Actor,
  input: { type: ContentType; slug: string; languageCode: string; title: string; payload: object },
): Promise<string> {
  checkFields(input.type, input.payload)
  await checkLanguage(input.languageCode)
  const { type, slug, ...version } = input
  try {
    return await prisma.$transaction(async (tx) => {
      const item = await tx.contentItem.create({
        data: {
          type,
          slug,
          versions: { create: { ...version, payload: version.payload as Json, versionNumber: 1, createdById: actor.id } },
        },
      })
      await audit(tx, actor, 'content.create', target(item.id), { new: { type, slug, title: input.title } })
      return item.id
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const message = 'Another content item already uses this slug'
      throw new HttpError(409, message, { fieldErrors: { slug: [message] } })
    }
    throw error
  }
}

/** Copies a version into a new draft, for changing something already published. */
export async function createVersion(
  actor: Actor,
  id: string,
  options: { fromVersionId?: string; languageCode?: string },
): Promise<void> {
  if (options.languageCode) await checkLanguage(options.languageCode)
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    if (item.status === 'SUBMITTED' || item.status === 'APPROVED') {
      throw new HttpError(409, 'The newest version is still being reviewed')
    }
    const newest = await newestVersion(tx, item)
    const source = options.fromVersionId ? await versionOf(tx, item, options.fromVersionId) : newest
    const created = await tx.contentVersion.create({
      data: {
        contentItemId: id,
        versionNumber: newest.versionNumber + 1,
        languageCode: options.languageCode ?? source.languageCode,
        title: source.title,
        payload: source.payload as Json,
        createdById: actor.id,
      },
    })
    await tx.contentItem.update({ where: { id }, data: { status: 'DRAFT' } })
    await audit(tx, actor, 'content.create_version', target(id), {
      new: { version: created.versionNumber, copiedFrom: source.versionNumber, languageCode: created.languageCode },
    })
  })
}

/** Lays the fields given over the version's payload; the others stay put. */
async function editVersion(
  tx: Tx,
  actor: Actor,
  action: 'content.edit_blog' | 'content.edit_admin',
  item: ContentItem,
  versionId: string,
  edit: { title?: string; payload: object },
) {
  const version = await currentVersion(tx, item, versionId)
  if (version.publishedAt) {
    throw new HttpError(409, 'This version has been published. Create a new version to change it.')
  }
  const before = version.payload as Record<string, Prisma.InputJsonValue>
  const changes = edit.payload as Record<string, Prisma.InputJsonValue>
  await tx.contentVersion.update({
    where: { id: versionId },
    data: { title: edit.title, payload: { ...before, ...changes } },
  })
  const old: Record<string, Prisma.InputJsonValue | null> = {}
  for (const key of Object.keys(changes)) old[key] = before[key] ?? null
  await tx.contentItem.update({ where: { id: item.id }, data: { updatedAt: new Date() } })
  await audit(tx, actor, action, target(item.id), {
    old: { version: version.versionNumber, ...(edit.title && { title: version.title }), ...old },
    new: { version: version.versionNumber, ...(edit.title && { title: edit.title }), ...changes },
  })
}

export async function editBlog(
  actor: Actor,
  id: string,
  versionId: string,
  edit: { title?: string; payload: object },
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    if (item.status !== 'DRAFT' && item.status !== 'REJECTED') {
      throw new HttpError(409, 'Only a draft or rejected version can be edited')
    }
    await editVersion(tx, actor, 'content.edit_blog', item, versionId, edit)
  })
}

export async function submit(actor: Actor, id: string, versionId: string, comment?: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    if (item.status !== 'DRAFT' && item.status !== 'REJECTED') {
      throw new HttpError(409, 'Only a draft or rejected version can be submitted')
    }
    const version = await currentVersion(tx, item, versionId)
    const requiredRole = 'ADMIN'
    await tx.approvalRequest.create({ data: { contentVersionId: versionId, requiredRole, comment } })
    await tx.contentItem.update({ where: { id }, data: { status: 'SUBMITTED' } })
    await audit(tx, actor, 'content.submit', target(id), {
      old: { status: item.status },
      new: { status: 'SUBMITTED', version: version.versionNumber, ...(comment && { comment }) },
    })
    await notifyRole(tx, requiredRole, actor.id, {
      title: 'Waiting for your review',
      message: `“${version.title}” was submitted${comment ? `: ${comment}` : '.'}`,
      contentVersionId: versionId,
    })
  })
}

// ---------- admin ----------

/** An admin may change both halves until the version is approved: after that, what was approved is what goes live. */
export async function editAsAdmin(
  actor: Actor,
  id: string,
  versionId: string,
  edit: { title?: string; payload: object },
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    checkFields(item.type, edit.payload)
    if (item.status === 'APPROVED') {
      throw new HttpError(409, 'This version is approved. Send it back first to change it.')
    }
    await editVersion(tx, actor, 'content.edit_admin', item, versionId, edit)
  })
}

/** The version, once it is certain that it may go live. */
async function readyVersion(tx: Tx, item: ContentItem, versionId: string): Promise<ContentVersion> {
  const version = await currentVersion(tx, item, versionId)
  if (item.status === 'PUBLISHED') throw new HttpError(409, 'This version is already published')
  return version
}

/** Records the admin's yes: on the request that is waiting, or on a new one when nobody submitted it. */
async function recordApproval(tx: Tx, actor: Actor, versionId: string) {
  const decided = { status: 'APPROVED', reviewerId: actor.id, comment: null, decidedAt: new Date() } as const
  const { count } = await tx.approvalRequest.updateMany({
    where: { contentVersionId: versionId, status: 'PENDING' },
    data: decided,
  })
  if (count > 0) return
  const latest = await tx.approvalRequest.findFirst({
    where: { contentVersionId: versionId },
    orderBy: { createdAt: 'desc' },
  })
  if (latest?.status !== 'APPROVED') {
    await tx.approvalRequest.create({ data: { ...decided, contentVersionId: versionId, requiredRole: 'ADMIN' } })
  }
}

async function makeLive(tx: Tx, actor: Actor, item: ContentItem, version: ContentVersion, scheduled: boolean) {
  const now = new Date()
  await tx.contentVersion.update({ where: { id: version.id }, data: { publishedAt: now } })
  await recordApproval(tx, actor, version.id)
  await tx.contentItem.update({
    where: { id: item.id },
    data: { status: 'PUBLISHED', publishedVersionId: version.id, ...NO_SCHEDULE },
  })
  await audit(tx, actor, 'content.publish', target(item.id), {
    old: { status: item.status, publishedVersionId: item.publishedVersionId },
    new: { status: 'PUBLISHED', publishedVersionId: version.id, version: version.versionNumber, scheduled },
  })
  await notifyUser(tx, version.createdById, actor.id, {
    title: 'Published',
    message: `“${version.title}” is now live.`,
    contentVersionId: version.id,
  })
}

export async function publish(actor: Actor, id: string, versionId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    await makeLive(tx, actor, item, await readyVersion(tx, item, versionId), false)
  })
}

export async function schedule(actor: Actor, id: string, versionId: string, at: Date): Promise<void> {
  if (at.getTime() <= Date.now()) {
    const message = 'Choose a time in the future'
    throw new HttpError(400, message, { fieldErrors: { scheduledPublishAt: [message] } })
  }
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    const version = await readyVersion(tx, item, versionId)
    await tx.contentItem.update({
      where: { id },
      // approved text is locked, so what was scheduled is what goes live
      data: { status: 'APPROVED', scheduledPublishAt: at, scheduledVersionId: versionId, scheduledById: actor.id },
    })
    await recordApproval(tx, actor, versionId)
    await audit(tx, actor, 'content.schedule', target(id), {
      old: { status: item.status, scheduledPublishAt: item.scheduledPublishAt?.toISOString() ?? null },
      new: { status: 'APPROVED', scheduledPublishAt: at.toISOString(), version: version.versionNumber },
    })
  })
}

/** Sends a version that isn't live back to its author, whether or not they had submitted it. */
export async function rejectAsAdmin(actor: Actor, id: string, comment: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    const version = await newestVersion(tx, item)
    if (item.status === 'REJECTED') throw new HttpError(409, 'This version has already been sent back')
    if (item.status === 'PUBLISHED' || (item.status === 'DRAFT' && version.publishedAt)) {
      throw new HttpError(409, 'A version that has been published cannot be sent back')
    }
    const decided = { status: 'REJECTED', reviewerId: actor.id, comment, decidedAt: new Date() } as const
    const { count } = await tx.approvalRequest.updateMany({
      where: { contentVersionId: version.id, status: 'PENDING' },
      data: decided,
    })
    // an earlier approval stays on record beside this decision
    if (count === 0) {
      await tx.approvalRequest.create({ data: { ...decided, contentVersionId: version.id, requiredRole: 'ADMIN' } })
    }
    await tx.contentItem.update({ where: { id }, data: { status: 'REJECTED', ...NO_SCHEDULE } })
    await audit(tx, actor, 'content.reject', target(id), {
      old: { status: item.status },
      new: { status: 'REJECTED', version: version.versionNumber, comment },
    })
    await notifyUser(tx, version.createdById, actor.id, {
      title: 'Sent back by an admin',
      message: `“${version.title}”: ${comment}`,
      contentVersionId: version.id,
    })
  })
}

/**
 * The status after the live version changes. Work in progress on a newer
 * version keeps its own status; otherwise it says whether anything is live.
 */
async function statusAfter(tx: Tx, item: ContentItem, live: boolean): Promise<ContentStatus> {
  const inProgress =
    ['SUBMITTED', 'APPROVED', 'REJECTED'].includes(item.status) || !(await newestVersion(tx, item)).publishedAt
  if (inProgress) return item.status
  return live ? 'PUBLISHED' : 'DRAFT'
}

export async function unpublish(actor: Actor, id: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    if (!item.publishedVersionId) throw new HttpError(409, 'This content is not published')
    const status = await statusAfter(tx, item, false)
    // a scheduled version is cancelled too, or the item would come back by itself
    await tx.contentItem.update({ where: { id }, data: { status, publishedVersionId: null, ...NO_SCHEDULE } })
    await audit(tx, actor, 'content.unpublish', target(id), {
      old: { status: item.status, publishedVersionId: item.publishedVersionId },
      new: { status, publishedVersionId: null },
    })
  })
}

/** Puts back a version that has been live before. */
export async function rollback(actor: Actor, id: string, versionId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    const version = await versionOf(tx, item, versionId)
    if (version.id === item.publishedVersionId) throw new HttpError(409, 'That version is already live')
    if (!version.publishedAt) throw new HttpError(409, 'That version has never been published')
    const status = await statusAfter(tx, item, true)
    await tx.contentItem.update({ where: { id }, data: { status, publishedVersionId: version.id, ...NO_SCHEDULE } })
    await audit(tx, actor, 'content.rollback', target(id), {
      old: { status: item.status, publishedVersionId: item.publishedVersionId },
      new: { status, publishedVersionId: version.id, version: version.versionNumber },
    })
  })
}

/** Deletes an item for good, live or not. The audit trail keeps its text. */
export async function deleteContent(actor: Actor, id: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    const versions = await tx.contentVersion.findMany({
      where: { contentItemId: id },
      orderBy: { versionNumber: 'asc' },
      select: { id: true, versionNumber: true, languageCode: true, title: true, payload: true, createdById: true },
    })
    await audit(tx, actor, 'content.delete', target(id), {
      old: {
        type: item.type,
        slug: item.slug,
        status: item.status,
        publishedVersionId: item.publishedVersionId,
        versions: versions as unknown as Prisma.InputJsonArray,
      },
    })
    // a version that is live or scheduled can't be deleted while the item points at it
    await tx.contentItem.update({ where: { id }, data: { publishedVersionId: null, ...NO_SCHEDULE } })
    await tx.contentItem.delete({ where: { id } })
    const newest = versions.at(-1)
    if (newest) {
      await notifyUser(tx, newest.createdById, actor.id, { title: 'Deleted by an admin', message: `“${newest.title}” was deleted.` })
    }
  })
}

// ---------- scheduled publishing ----------

/** Publishes everything whose scheduled time has come. Returns how many it did. */
export async function publishDue(): Promise<number> {
  const due = await prisma.contentItem.findMany({
    where: { scheduledPublishAt: { lte: new Date() } },
    orderBy: { scheduledPublishAt: 'asc' },
    select: { id: true },
    take: 100,
  })
  let published = 0
  for (const { id } of due) {
    try {
      const done = await prisma.$transaction(async (tx) => {
        const item = await lockItem(tx, id)
        const { scheduledPublishAt: at, scheduledVersionId: versionId, scheduledById } = item
        // cancelled, moved, or done by another server since the query above
        if (!at || !versionId || !scheduledById || at > new Date()) return false
        // logged under the name of the admin who scheduled it
        await makeLive(tx, { id: scheduledById }, item, await readyVersion(tx, item, versionId), true)
        return true
      })
      if (done) published++
    } catch (error) {
      // one bad item mustn't hold up the rest
      console.error(`[scheduler] could not publish ${id}:`, error)
    }
  }
  return published
}

/** Checks for due content every half minute. Returns a function that stops it. */
export function startScheduler(intervalMs = 30_000): () => void {
  let timer: NodeJS.Timeout
  let stopped = false
  const tick = async () => {
    try {
      const count = await publishDue()
      if (count > 0) console.log(`[scheduler] published ${count} scheduled item(s)`)
    } catch (error) {
      console.error('[scheduler]', error instanceof Error ? error.message : error)
    }
    if (!stopped) timer = setTimeout(tick, intervalMs)
  }
  timer = setTimeout(tick, 0)
  return () => {
    stopped = true
    clearTimeout(timer)
  }
}
