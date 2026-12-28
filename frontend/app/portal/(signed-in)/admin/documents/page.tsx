'use client'

import { useState } from 'react'

import DocumentModal, { openDocument } from '@/components/portal/DocumentModal'
import { Alert, Badge, Button, dateOnly, Filter, INPUT, label, PageHead, Pager, Table } from '@/components/portal/ui'
import { query, useAction, useApi } from '@/lib/portal/api'
import { DOCUMENT_TYPES, type Page, type StaffDocument } from '@/lib/portal/types'

type Dialog = { mode: 'create' } | { mode: 'replace' | 'edit'; document: StaffDocument }

export default function DocumentsPage() {
  /** '' for every document, otherwise only those running out within this many days */
  const [days, setDays] = useState('')
  const [filters, setFilters] = useState({ type: '', page: 1 })
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const { data, error, loading, reload } = useApi<{ now: string; items: StaffDocument[] } & Partial<Page<StaffDocument>>>(
    days ? `/admin/documents/expiring?days=${days}` : `/admin/documents${query(filters)}`,
  )
  const { busy, error: failed, run } = useAction()

  return (
    <>
      <PageHead title="Documents" note="Labels, safety data sheets, certificates, 3D models and other files.">
        <Button tone="primary" onClick={() => setDialog({ mode: 'create' })}>
          Upload a document
        </Button>
      </PageHead>
      <Alert>{failed?.message}</Alert>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="text-xs font-semibold text-[#193174]">
          Show
          <select value={days} onChange={(e) => setDays(e.target.value)} className={`${INPUT} mt-1 min-w-36 cursor-pointer font-normal`}>
            <option value="">All documents</option>
            {[7, 30, 90, 180, 365].map((n) => (
              <option key={n} value={n}>
                Expired or expiring within {n} days
              </option>
            ))}
          </select>
        </label>
        {!days && <Filter label="Type" value={filters.type} options={DOCUMENT_TYPES} onChange={(type) => setFilters({ type, page: 1 })} />}
      </div>
      <Table
        head={['Document', 'Type', 'Used by', 'Uploaded by', 'Expires', 'Actions']}
        loading={loading}
        error={error}
        empty={!data?.items.length && (days ? 'Nothing expires in this period.' : 'No documents yet.')}
      >
        {data?.items.map((doc) => (
          <tr key={doc.id}>
            <td className="font-semibold text-[#193174]">
              {doc.title} <span className="font-normal">v{doc.version}</span>
            </td>
            <td>{label(doc.type)}</td>
            <td>{doc.content.map((c) => c.slug).join(', ') || '—'}</td>
            <td>{doc.uploadedBy.fullName}</td>
            <td className="whitespace-nowrap">
              {doc.expiryDate ? dateOnly(doc.expiryDate) : 'Never'}{' '}
              {doc.expiryDate && doc.expiryDate <= data.now && <Badge value="REJECTED">Expired</Badge>}
            </td>
            <td>
              <span className="flex gap-2">
                <Button disabled={busy} onClick={() => void run(() => openDocument(doc.id))}>
                  Open
                </Button>
                <Button onClick={() => setDialog({ mode: 'edit', document: doc })}>Edit</Button>
                <Button onClick={() => setDialog({ mode: 'replace', document: doc })}>Replace file</Button>
              </span>
            </td>
          </tr>
        ))}
      </Table>
      {data?.total !== undefined && data.page && data.limit && (
        <Pager page={data.page} limit={data.limit} total={data.total} onPage={(page) => setFilters({ ...filters, page })} />
      )}
      {dialog && <DocumentModal {...dialog} onDone={reload} onClose={() => setDialog(null)} />}
    </>
  )
}
