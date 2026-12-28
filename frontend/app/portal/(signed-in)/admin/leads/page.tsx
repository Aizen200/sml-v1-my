'use client'

import { useState } from 'react'

import { Alert, dateTime, Filter, INPUT, label, PageHead, Pager, Table } from '@/components/portal/ui'
import { api, query, useAction, useApi } from '@/lib/portal/api'
import { LEAD_STATUSES, LEAD_TYPES, type Lead, type Page } from '@/lib/portal/types'

export default function LeadsPage() {
  const [filters, setFilters] = useState({ type: '', status: '', page: 1 })
  const { data, error, loading, reload } = useApi<Page<Lead>>(`/admin/leads${query(filters)}`)
  const { busy, error: failed, run } = useAction()

  return (
    <>
      <PageHead title="Leads" />
      <Alert>{failed?.message}</Alert>
      <div className="mb-4 flex flex-wrap gap-3">
        <Filter label="Type" value={filters.type} options={LEAD_TYPES} onChange={(type) => setFilters({ ...filters, type, page: 1 })} />
        <Filter label="Status" value={filters.status} options={LEAD_STATUSES} onChange={(status) => setFilters({ ...filters, status, page: 1 })} />
      </div>
      <Table head={['From', 'Type', 'Message', 'Received', 'Status']} loading={loading} error={error} empty={!data?.items.length && 'No leads match.'}>
        {data?.items.map((lead) => (
          <tr key={lead.id}>
            <td>
              <strong className="text-[#193174]">{lead.name}</strong>
              <span className="block text-xs">{lead.company}</span>
              <a href={`mailto:${lead.email}`} className="block text-xs underline">
                {lead.email}
              </a>
              <span className="block text-xs">{lead.phone}</span>
            </td>
            <td>{label(lead.type)}</td>
            <td className="min-w-60 whitespace-pre-wrap break-words">{lead.message}</td>
            <td className="whitespace-nowrap">{dateTime(lead.createdAt)}</td>
            <td>
              <select
                aria-label={`Status of ${lead.name}`}
                value={lead.status}
                disabled={busy}
                className={`${INPUT} min-w-36 cursor-pointer`}
                onChange={(e) => {
                  const status = e.target.value
                  void run(() => api(`/admin/leads/${lead.id}/status`, { method: 'PATCH', body: { status } })).then(reload)
                }}
              >
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {label(status)}
                  </option>
                ))}
              </select>
            </td>
          </tr>
        ))}
      </Table>
      {data && <Pager {...data} onPage={(page) => setFilters({ ...filters, page })} />}
    </>
  )
}
