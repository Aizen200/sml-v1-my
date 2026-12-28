import { prisma } from '../db.js'
import { Prisma, type DocumentType } from '../generated/prisma/client.js'
import { audit, type Actor } from './audit.js'
import { HttpError } from './errors.js'
import { uploadedFile } from './media.js'

/**
 * Labels, safety data sheets, certificates and other files. A file is never
 * overwritten: replacing one adds the next version, which takes over the
 * content it was attached to, and the old one stays on record.
 */

type Tx = Prisma.TransactionClient

const day = (date: Date | null) => date?.toISOString().slice(0, 10) ?? null

/** Turns the database's complaint about a file used twice into an answer. */
async function saving<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, 'That file already belongs to a document')
    }
    throw error
  }
}

async function checkContent(tx: Tx, id: string) {
  if (!(await tx.contentItem.findUnique({ where: { id }, select: { id: true } }))) {
    throw new HttpError(404, 'Content item not found')
  }
}

export async function createDocument(
  actor: Actor,
  input: { type: DocumentType; title: string; s3Key: string; expiryDate: Date | null; contentItemId?: string },
): Promise<string> {
  const { contentItemId, ...fields } = input
  const file = await uploadedFile(input.s3Key)
  return saving(() =>
    prisma.$transaction(async (tx) => {
      if (contentItemId) await checkContent(tx, contentItemId)
      const created = await tx.document.create({
        data: {
          ...fields,
          ...file,
          uploadedById: actor.id,
          items: contentItemId ? { create: { contentItemId } } : undefined,
        },
      })
      await audit(tx, actor, 'document.create', { table: 'documents', id: created.id }, {
        new: { type: input.type, title: input.title, expiryDate: day(input.expiryDate), contentItemId: contentItemId ?? null },
      })
      return created.id
    }),
  )
}

export async function replaceDocument(
  actor: Actor,
  id: string,
  input: { s3Key: string; expiryDate: Date | null },
): Promise<string> {
  const file = await uploadedFile(input.s3Key)
  return saving(() =>
    prisma.$transaction(async (tx) => {
      // the update takes the row, so of two people replacing it only one succeeds
      const { count } = await tx.document.updateMany({ where: { id, isCurrent: true }, data: { isCurrent: false } })
      const old = await tx.document.findUnique({ where: { id }, include: { items: true } })
      if (!old) throw new HttpError(404, 'Document not found')
      if (count === 0) throw new HttpError(409, 'A newer version of this document exists. Reload and replace that one.')
      const created = await tx.document.create({
        data: {
          ...input,
          ...file,
          type: old.type,
          title: old.title,
          version: old.version + 1,
          uploadedById: actor.id,
          items: { create: old.items.map(({ contentItemId }) => ({ contentItemId })) },
        },
      })
      await audit(tx, actor, 'document.replace', { table: 'documents', id: created.id }, {
        old: { id, version: old.version, expiryDate: day(old.expiryDate) },
        new: { version: created.version, expiryDate: day(created.expiryDate) },
      })
      return created.id
    }),
  )
}

export async function updateDocument(
  actor: Actor,
  id: string,
  changes: { title?: string; expiryDate?: Date | null },
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const old = await tx.document.findUnique({ where: { id } })
    if (!old) throw new HttpError(404, 'Document not found')
    const updated = await tx.document.update({ where: { id }, data: changes })
    await audit(tx, actor, 'document.update', { table: 'documents', id }, {
      old: { title: old.title, expiryDate: day(old.expiryDate) },
      new: { title: updated.title, expiryDate: day(updated.expiryDate) },
    })
  })
}

export async function attachDocument(actor: Actor, contentItemId: string, documentId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    await checkContent(tx, contentItemId)
    const document = await tx.document.findUnique({ where: { id: documentId } })
    if (!document) throw new HttpError(404, 'Document not found')
    if (!document.isCurrent) throw new HttpError(409, 'A newer version of this document exists. Attach that one.')
    const { count } = await tx.contentDocument.createMany({ data: { contentItemId, documentId }, skipDuplicates: true })
    if (count > 0) {
      await audit(tx, actor, 'document.attach', { table: 'documents', id: documentId }, { new: { contentItemId } })
    }
  })
}

export async function detachDocument(actor: Actor, contentItemId: string, documentId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.contentDocument.deleteMany({ where: { contentItemId, documentId } })
    if (count === 0) throw new HttpError(404, 'That document is not attached to this content')
    await audit(tx, actor, 'document.detach', { table: 'documents', id: documentId }, { old: { contentItemId } })
  })
}
