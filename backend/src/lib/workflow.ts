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
import { agronomyPayloadSchema } from '../schemas/index.js'
import { notifyRole, notifyUser } from './notify.js'

/**
 * How content moves from draft to live:
 *
 *   PRODUCT, CROP, SOLUTION   DRAFT → SUBMITTED → AGRONOMY_APPROVED → PUBLISHED
 *   everything else           DRAFT → SUBMITTED → PUBLISHED
 *
 * Admins can do every step themselves, including agronomy's approval, but the
 * steps still happen, so the reviews and the audit trail are always complete.
 * Either kind can be sent back as REJECTED, edited and submitted again.
 *
 * `status` follows the newest version. What visitors see is `publishedVersionId`,
 * so a live item keeps its live text while the next version is worked on.
 * A version that has ever been live is never edited again: changes go into a
 * new version, and rolling back can only bring back text that was approved.
 */

type Tx = Prisma.TransactionClient
type Json = Prisma.InputJsonObject

const AGRONOMY_TYPES: readonly ContentType[] = ['PRODUCT', 'CROP', 'SOLUTION']
export const needsAgronomy = (type: ContentType) => AGRONOMY_TYPES.includes(type)

/** the status an item must have before an admin can put it live */
const readyStatus = (type: ContentType): ContentStatus => (needsAgronomy(type) ? 'AGRONOMY_APPROVED' : 'SUBMITTED')

/** Only the types agronomy reviews have technical fields; on the others nobody would check them. */
function checkFields(type: ContentType, payload: object) {
  if (needsAgronomy(type)) return
  const technical = Object.keys(payload).filter((key) => key in agronomyPayloadSchema.shape)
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

// ---------- marketing (and admins) ----------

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
    if (item.status === 'SUBMITTED' || item.status === 'AGRONOMY_APPROVED') {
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

/**
 * Lays one role's fields over the version's payload. The caller's schema has
 * already refused any field that isn't theirs, and the other role's stay put.
 */
async function editVersion(
  tx: Tx,
  actor: Actor,
  action: 'content.edit_marketing' | 'content.edit_agronomy' | 'content.edit_admin',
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

export async function editMarketing(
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
    await editVersion(tx, actor, 'content.edit_marketing', item, versionId, edit)
  })
}

export async function submit(actor: Actor, id: string, versionId: string, comment?: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    if (item.status !== 'DRAFT' && item.status !== 'REJECTED') {
      throw new HttpError(409, 'Only a draft or rejected version can be submitted')
    }
    const version = await currentVersion(tx, item, versionId)
    const requiredRole = needsAgronomy(item.type) ? 'AGRONOMY' : 'ADMIN'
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

// ---------- agronomy ----------

export async function editAgronomy(actor: Actor, id: string, versionId: string, payload: object): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    if (!needsAgronomy(item.type)) throw new HttpError(403, 'Agronomy only edits products, crops and solutions')
    // once approved the text is settled, or something nobody approved could go live
    if (!['DRAFT', 'REJECTED', 'SUBMITTED'].includes(item.status)) {
      throw new HttpError(409, 'An approved or published version cannot be edited')
    }
    await editVersion(tx, actor, 'content.edit_agronomy', item, versionId, { payload })
  })
}

export async function decide(
  actor: Actor,
  approvalId: string,
  decision: 'APPROVED' | 'REJECTED',
  comment?: string,
  by: 'agronomy' | 'an admin' = 'agronomy',
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const found = await tx.approvalRequest.findFirst({
      where: { id: approvalId, requiredRole: 'AGRONOMY' },
      select: { contentVersion: { select: { contentItemId: true } } },
    })
    if (!found) throw new HttpError(404, 'Approval request not found')
    const item = await lockItem(tx, found.contentVersion.contentItemId)
    // read again now that nobody else can be deciding it
    const request = await tx.approvalRequest.findUniqueOrThrow({
      where: { id: approvalId },
      include: { contentVersion: true },
    })
    if (request.status !== 'PENDING' || item.status !== 'SUBMITTED') {
      throw new HttpError(409, 'This request has already been decided')
    }
    const version = request.contentVersion
    const status = decision === 'APPROVED' ? 'AGRONOMY_APPROVED' : 'REJECTED'
    await tx.approvalRequest.update({
      where: { id: approvalId },
      data: { status: decision, reviewerId: actor.id, comment: comment ?? null, decidedAt: new Date() },
    })
    await tx.contentItem.update({ where: { id: item.id }, data: { status } })
    await audit(tx, actor, decision === 'APPROVED' ? 'content.approve' : 'content.reject', target(item.id), {
      old: { status: item.status },
      new: { status, version: version.versionNumber, ...(comment && { comment }) },
    })
    if (decision === 'APPROVED') {
      await notifyRole(tx, 'ADMIN', actor.id, {
        title: 'Ready to publish',
        message: `“${version.title}” was approved by ${by}.`,
        contentVersionId: version.id,
      })
    }
    await notifyUser(tx, version.createdById, actor.id, {
      title: decision === 'APPROVED' ? `Approved by ${by}` : `Sent back by ${by}`,
      message: `“${version.title}”${comment ? `: ${comment}` : ' was approved.'}`,
      contentVersionId: version.id,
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
    if (item.status === 'AGRONOMY_APPROVED') {
      throw new HttpError(409, 'This version is approved. Send it back first to change it.')
    }
    await editVersion(tx, actor, 'content.edit_admin', item, versionId, edit)
  })
}

/** Gives the approval that agronomy would otherwise give. */
export async function approveAsAdmin(actor: Actor, id: string, versionId: string, comment?: string): Promise<void> {
  const request = await prisma.approvalRequest.findFirst({
    where: { status: 'PENDING', requiredRole: 'AGRONOMY', contentVersion: { id: versionId, contentItemId: id } },
    select: { id: true },
  })
  if (!request) throw new HttpError(409, 'This version is not waiting for approval')
  await decide(actor, request.id, 'APPROVED', comment, 'an admin')
}

/** The version, once it is certain that it may go live. */
async function readyVersion(tx: Tx, item: ContentItem, versionId: string): Promise<ContentVersion> {
  const version = await currentVersion(tx, item, versionId)
  if (item.status !== readyStatus(item.type)) {
    throw new HttpError(
      409,
      needsAgronomy(item.type)
        ? 'Agronomy has to approve this version before it can be published'
        : 'This version has to be submitted before it can be published',
    )
  }
  return version
}

async function makeLive(tx: Tx, actor: Actor, item: ContentItem, version: ContentVersion, scheduled: boolean) {
  const now = new Date()
  await tx.contentVersion.update({ where: { id: version.id }, data: { publishedAt: now } })
  // for the types agronomy doesn't review, publishing is the approval
  await tx.approvalRequest.updateMany({
    where: { contentVersionId: version.id, status: 'PENDING' },
    data: { status: 'APPROVED', reviewerId: actor.id, comment: null, decidedAt: now },
  })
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
      data: { scheduledPublishAt: at, scheduledVersionId: versionId, scheduledById: actor.id },
    })
    await audit(tx, actor, 'content.schedule', target(id), {
      old: { scheduledPublishAt: item.scheduledPublishAt?.toISOString() ?? null },
      new: { scheduledPublishAt: at.toISOString(), version: version.versionNumber },
    })
  })
}

/** Sends a version that is waiting for approval, or to be published, back to its author. */
export async function rejectAsAdmin(actor: Actor, id: string, comment: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const item = await lockItem(tx, id)
    if (item.status !== 'SUBMITTED' && item.status !== 'AGRONOMY_APPROVED') {
      throw new HttpError(409, 'Only a submitted or approved version can be sent back')
    }
    const version = await newestVersion(tx, item)
    const decided = { status: 'REJECTED', reviewerId: actor.id, comment, decidedAt: new Date() } as const
    const { count } = await tx.approvalRequest.updateMany({
      where: { contentVersionId: version.id, status: 'PENDING' },
      data: decided,
    })
    // agronomy's approval stays on record; this is the admin's own decision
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
    ['SUBMITTED', 'AGRONOMY_APPROVED', 'REJECTED'].includes(item.status) || !(await newestVersion(tx, item)).publishedAt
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
