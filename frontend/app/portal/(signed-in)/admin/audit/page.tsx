'use client'

import { useState } from 'react'

import { Button, dateTime, INPUT, label, PageHead, Pager, Table } from '@/components/portal/ui'
import { query, useApi } from '@/lib/portal/api'
import type { AuditLog, Page } from '@/lib/portal/types'

const ACTIONS = [
  'auth.login',
  'user.create',
  'user.update_roles',
  'user.disable',
  'user.enable',
  'user.approve_signup',
  'user.decline_signup',
  'user.revoke_sessions',
  'content.create',
  'content.create_version',
  'content.edit_blog',
  'content.edit_admin',
  'content.submit',
  'content.approve',
  'content.reject',
  'content.publish',
  'content.schedule',
  'content.unpublish',
  'content.rollback',
  'content.delete',
  'document.create',
  'document.replace',
  'document.update',
  'document.attach',
  'document.detach',
  'lead.update_status',
  'product.create',
  'product.update',
  'product.delete',
]
const TABLES = ['users', 'content_items', 'documents', 'leads', 'products']
const NONE = { action: '', targetTable: '', from: '', to: '', actor: null as { id: string; name: string } | null, page: 1 }

/** Midnight at the start of a day (plus some days), in the reader's time zone. */
function dayStart(day: string, plus = 0): string | undefined {
  if (!day) return undefined
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d + plus).toISOString()
}

const LABEL = 'text-xs font-semibold text-[#193174]'
const CONTROL = `${INPUT} mt-1 font-normal`

export default function AuditPage() {
  const [filters, setFilters] = useState(NONE)
  const set = (changes: Partial<typeof NONE>) => setFilters({ ...filters, page: 1, ...changes })
  const { data, error, loading } = useApi<Page<AuditLog>>(
    `/admin/audit-logs${query({
      actorId: filters.actor?.id,
      action: filters.action,
      targetTable: filters.targetTable,
      from: dayStart(filters.from),
      // up to the end of the day chosen
      to: dayStart(filters.to, 1),
      page: filters.page,
    })}`,
  )

  return (
    <>
      <PageHead title="Audit trail" note="Every change made in the portals. Entries can't be edited or deleted." />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <label className={LABEL}>
          Action
          <select value={filters.action} onChange={(e) => set({ action: e.target.value })} className={CONTROL}>
            <option value="">All</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {label(a)}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          Changed
          <select value={filters.targetTable} onChange={(e) => set({ targetTable: e.target.value })} className={CONTROL}>
            <option value="">Anything</option>
            {TABLES.map((t) => (
              <option key={t} value={t}>
                {label(t)}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          From
          <input type="date" value={filters.from} onChange={(e) => set({ from: e.target.value })} className={CONTROL} />
        </label>
        <label className={LABEL}>
          To
          <input type="date" value={filters.to} onChange={(e) => set({ to: e.target.value })} className={CONTROL} />
        </label>
        {filters.actor && <Button onClick={() => set({ actor: null })}>Only {filters.actor.name} ✕</Button>}
      </div>
      <Table head={['When', 'Who', 'Action', 'Details']} loading={loading} error={error} empty={!data?.items.length && 'Nothing matches.'}>
        {data?.items.map((log) => (
          <tr key={log.id}>
            <td className="whitespace-nowrap">{dateTime(log.createdAt)}</td>
            <td>
              <button
                type="button"
                title="Show only this person"
                className="cursor-pointer text-left font-semibold text-[#193174] underline underline-offset-2"
                onClick={() => set({ actor: { id: log.actor.id, name: log.actor.fullName } })}
              >
                {log.actor.fullName}
              </button>
              <span className="block text-xs">{log.ipAddress}</span>
            </td>
            <td className="whitespace-nowrap">{label(log.action)}</td>
            <td>
              <details>
                <summary className="cursor-pointer">
                  {label(log.targetTable)} {log.targetId.slice(0, 8)}
                </summary>
                <pre className="m-0 mt-2 max-w-xl whitespace-pre-wrap break-words text-xs">
                  {JSON.stringify({ id: log.targetId, before: log.oldData, after: log.newData }, null, 2)}
                </pre>
              </details>
            </td>
          </tr>
        ))}
      </Table>
      {data && <Pager {...data} onPage={(page) => setFilters({ ...filters, page })} />}
    </>
  )
}
