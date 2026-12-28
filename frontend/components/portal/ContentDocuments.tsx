'use client'

import { useState } from 'react'

import { api, useAction, useApi } from '@/lib/portal/api'
import type { Content, Page, StaffDocument } from '@/lib/portal/types'
import DocumentModal, { openDocument } from './DocumentModal'
import { Alert, Button, Card, dateOnly, Field, INPUT, label, Modal } from './ui'

function AttachModal({ content, onDone, onClose }: { content: Content; onDone: () => void; onClose: () => void }) {
  const [page, setPage] = useState(1)
  const [chosen, setChosen] = useState('')
  const { data, error: failed } = useApi<Page<StaffDocument>>(`/admin/documents?limit=100&page=${page}`)
  const { busy, error, run } = useAction()
  const attached = new Set(content.documents.map((d) => d.id))
  const choices = data?.items.filter((d) => !attached.has(d.id)) ?? []

  return (
    <Modal title="Attach a document" onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run(() => api(`/admin/content/${content.id}/documents/${chosen}`, { method: 'PUT' }))) {
            onDone()
            onClose()
          }
        }}
      >
        <Alert>{failed ?? error?.message}</Alert>
        <Field label="Document" hint={data && choices.length === 0 ? 'There is nothing else to attach here. Upload a new document instead.' : undefined}>
          <select required value={chosen} onChange={(e) => setChosen(e.target.value)} className={INPUT}>
            <option value="">Choose…</option>
            {choices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} ({label(d.type)}, v{d.version})
              </option>
            ))}
          </select>
        </Field>
        <div className="flex justify-end gap-2">
          {data && data.total > page * data.limit && (
            <Button
              onClick={() => {
                setChosen('')
                setPage(page + 1)
              }}
            >
              Show older ones
            </Button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" tone="primary" disabled={busy || !chosen}>
            Attach
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/** The labels, data sheets and other files of one content item. */
export default function ContentDocuments({ content, onChanged }: { content: Content; onChanged: () => void }) {
  const [dialog, setDialog] = useState<'upload' | 'attach' | null>(null)
  const { busy, error, run } = useAction()

  return (
    <Card
      title="Documents"
      actions={
        <span className="flex gap-2">
          <Button onClick={() => setDialog('attach')}>Attach existing</Button>
          <Button onClick={() => setDialog('upload')}>Upload new</Button>
        </span>
      }
    >
      <Alert>{error?.message}</Alert>
      {content.documents.length === 0 && <p className="m-0 text-sm">No documents attached.</p>}
      <ul className="m-0 list-none p-0">
        {content.documents.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-2 border-t border-[#193174]/8 py-2 text-sm first:border-0">
            <span className="mr-auto">
              <strong className="text-[#193174]">{d.title}</strong> v{d.version} · {label(d.type)}
              {d.expiryDate && ` · expires ${dateOnly(d.expiryDate)}`}
            </span>
            <Button disabled={busy} onClick={() => void run(() => openDocument(d.id))}>
              Open
            </Button>
            <Button
              tone="danger"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api(`/admin/content/${content.id}/documents/${d.id}`, { method: 'DELETE' })
                  onChanged()
                })
              }
            >
              Detach
            </Button>
          </li>
        ))}
      </ul>
      {dialog === 'attach' && <AttachModal content={content} onDone={onChanged} onClose={() => setDialog(null)} />}
      {dialog === 'upload' && <DocumentModal mode="create" contentItemId={content.id} onDone={onChanged} onClose={() => setDialog(null)} />}
    </Card>
  )
}
