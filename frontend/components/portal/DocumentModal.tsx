'use client'

import { useRef, useState } from 'react'

import { api, ApiError, useAction } from '@/lib/portal/api'
import { DOCUMENT_TYPES, type StaffDocument } from '@/lib/portal/types'
import { upload } from '@/lib/portal/upload'
import { Alert, Button, Field, INPUT, label, Modal } from './ui'

type Target = Pick<StaffDocument, 'id' | 'title' | 'expiryDate'>

/** Uploads a new document, replaces the file of one, or edits its details. */
export default function DocumentModal({
  mode,
  document,
  contentItemId,
  onDone,
  onClose,
}: {
  mode: 'create' | 'replace' | 'edit'
  /** the one being replaced or edited */
  document?: Target
  /** attaches a new document to this content */
  contentItemId?: string
  onDone: () => void
  onClose: () => void
}) {
  const [type, setType] = useState<string>('LABEL')
  const [title, setTitle] = useState(document?.title ?? '')
  // a new file has a new expiry date, so replacing starts without one
  const [expiry, setExpiry] = useState(mode === 'edit' ? (document?.expiryDate?.slice(0, 10) ?? '') : '')
  const [file, setFile] = useState<File | null>(null)
  /** kept, so that trying again after an error doesn't upload it twice */
  const uploaded = useRef<{ file: File; key: string } | null>(null)
  const { busy, error, run } = useAction()

  const save = async () => {
    const expiryDate = expiry || null
    if (mode === 'edit') {
      await api(`/admin/documents/${document?.id}`, { method: 'PATCH', body: { title, expiryDate } })
      return
    }
    if (!file) throw new ApiError(400, 'Choose a file')
    if (uploaded.current?.file !== file) {
      uploaded.current = { file, key: await upload('/admin/documents/presign', file) }
    }
    const s3Key = uploaded.current.key
    if (mode === 'replace') await api(`/admin/documents/${document?.id}/replace`, { method: 'POST', body: { s3Key, expiryDate } })
    else await api('/admin/documents', { method: 'POST', body: { type, title, s3Key, expiryDate, contentItemId } })
  }

  const heading = { create: 'Upload a document', replace: `Replace “${document?.title}”`, edit: 'Edit document' }[mode]
  return (
    <Modal title={heading} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run(save)) {
            onDone()
            onClose()
          }
        }}
      >
        <Alert>{error && (Object.values(error.fields).flat()[0] ?? error.message)}</Alert>
        {mode === 'create' && (
          <Field label="Type">
            <select value={type} onChange={(e) => setType(e.target.value)} className={INPUT}>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {label(t)}
                </option>
              ))}
            </select>
          </Field>
        )}
        {mode !== 'replace' && (
          <Field label="Title">
            <input required minLength={2} maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} className={INPUT} />
          </Field>
        )}
        {mode !== 'edit' && (
          <Field label="File" hint="PDF, JPG, PNG, WebP, GLB or USDZ, up to 50 MB.">
            <input
              type="file"
              required
              accept=".pdf,.jpg,.jpeg,.png,.webp,.glb,.usdz"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm"
            />
          </Field>
        )}
        <Field label="Expires on" hint="Leave empty if it never expires.">
          <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className={INPUT} />
        </Field>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" tone="primary" disabled={busy}>
            {busy ? 'Saving…' : mode === 'edit' ? 'Save' : 'Upload'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/** Opens a document in a new tab, through a link that only works for a few minutes. */
export async function openDocument(id: string) {
  // opened before waiting, or the browser would block it as a pop-up
  const tab = window.open('', '_blank')
  if (tab) tab.opener = null
  try {
    const { url } = await api<{ url: string }>(`/admin/documents/${id}/download`)
    if (tab) tab.location.href = url
    else window.location.href = url
  } catch (error) {
    tab?.close()
    throw error
  }
}
