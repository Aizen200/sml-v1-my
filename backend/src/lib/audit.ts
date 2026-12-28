import type { Prisma } from '../generated/prisma/client.js'

export type AuditAction =
  | 'auth.login'
  | 'user.create'
  | 'user.update_roles'
  | 'user.disable'
  | 'user.enable'
  | 'user.approve_signup'
  | 'user.decline_signup'
  | 'user.revoke_sessions'
  | 'content.create'
  | 'content.create_version'
  | 'content.edit_blog'
  | 'content.edit_admin'
  | 'content.submit'
  | 'content.reject'
  | 'content.publish'
  | 'content.schedule'
  | 'content.unpublish'
  | 'content.rollback'
  | 'content.delete'
  | 'document.create'
  | 'document.replace'
  | 'document.update'
  | 'document.attach'
  | 'document.detach'
  | 'lead.update_status'
  | 'product.create'
  | 'product.update'
  | 'product.delete'

/** Who is making a change. */
export interface Actor {
  id: string
  ip?: string
}

/**
 * Adds a line to the audit trail. It takes the transaction the change is made
 * in, so a change can't be saved without its log line, or the other way round.
 */
export async function audit(
  tx: Prisma.TransactionClient,
  actor: Actor,
  action: AuditAction,
  target: { table: 'users' | 'content_items' | 'documents' | 'leads' | 'products'; id: string },
  data: { old?: Prisma.InputJsonObject; new?: Prisma.InputJsonObject } = {},
): Promise<void> {
  await tx.auditLog.create({
    data: {
      actorId: actor.id,
      ipAddress: actor.ip,
      action,
      targetTable: target.table,
      targetId: target.id,
      oldData: data.old,
      newData: data.new,
    },
  })
}
