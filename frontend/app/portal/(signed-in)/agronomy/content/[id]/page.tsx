'use client'

import { useParams } from 'next/navigation'
import { useState } from 'react'

import AgronomyForm, { toAgronomyDraft, toAgronomyPayload } from '@/components/portal/AgronomyForm'
import CommentModal from '@/components/portal/CommentModal'
import { Alert, Badge, Button, Card, label, PageHead } from '@/components/portal/ui'
import { Fields, History } from '@/components/portal/VersionView'
import { api, useAction, useApi } from '@/lib/portal/api'
import type { Content } from '@/lib/portal/types'

function Editor({ content, onChanged }: { content: Content; onChanged: () => void }) {
  const newest = content.versions[0]
  const [saved, setSaved] = useState(() => toAgronomyDraft(newest.payload))
  const [draft, setDraft] = useState(saved)
  const [deciding, setDeciding] = useState<'approve' | 'reject' | null>(null)
  const { busy, error, run } = useAction()
  const changed = JSON.stringify(draft) !== JSON.stringify(saved)
  const request = newest.approvals.find((a) => a.requiredRole === 'AGRONOMY' && a.status === 'PENDING')

  // resubmitted as it was after being taken down: it can be decided, not edited
  const locked = newest.publishedAt !== null

  let note = 'All changes saved.'
  if (locked) note = 'This version has been published, so its details are fixed.'
  else if (changed) note = request ? 'Save your changes before deciding.' : 'You have unsaved changes.'

  const save = async () => {
    await api(`/agronomy/content/${content.id}/versions/${newest.id}`, { method: 'PATCH', body: { payload: toAgronomyPayload(draft) } })
    setSaved(draft)
    onChanged()
  }

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void run(save)
        }}
      >
        <Card title="Technical details">
          {request?.comment && <Alert tone="info">Note from marketing: “{request.comment}”</Alert>}
          <AgronomyForm draft={draft} onChange={setDraft} errors={error?.fields} disabled={locked} />
          <Alert>{error?.message}</Alert>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={busy || locked || !changed}>
              Save details
            </Button>
            {request && (
              <>
                <Button tone="primary" disabled={busy || changed} onClick={() => setDeciding('approve')}>
                  Approve
                </Button>
                <Button tone="danger" disabled={busy || changed} onClick={() => setDeciding('reject')}>
                  Reject
                </Button>
              </>
            )}
            <span className="text-sm">
              {note}
            </span>
          </div>
        </Card>
      </form>
      {deciding && request && (
        <CommentModal
          title={deciding === 'approve' ? 'Approve this version' : 'Reject this version'}
          confirm={deciding === 'approve' ? 'Approve' : 'Reject'}
          required={deciding === 'reject'}
          danger={deciding === 'reject'}
          max={deciding === 'reject' ? 1000 : 500}
          onClose={() => setDeciding(null)}
          onSend={async (comment) => {
            await api(`/agronomy/approvals/${request.id}/${deciding}`, { method: 'POST', body: { comment } })
            onChanged()
          }}
        />
      )}
    </>
  )
}

export default function AgronomyItemPage() {
  const { id } = useParams<{ id: string }>()
  const { data, error, reload } = useApi<{ content: Content }>(`/agronomy/content/${id}`)

  if (!data) return error ? <Alert>{error}</Alert> : <p>Loading…</p>
  const { content } = data
  const newest = content.versions[0]
  const editable = !newest.publishedAt && ['DRAFT', 'REJECTED', 'SUBMITTED'].includes(content.status)

  return (
    <>
      <PageHead title={newest.title} note={`${label(content.type)} · version ${newest.versionNumber} · ${newest.languageCode}`} />
      <p className="mb-5 text-sm">
        <Badge value={content.status} />
      </p>
      <Card title="Marketing text (edited by marketing)">
        <Fields version={newest} side="marketing" />
      </Card>
      {editable || content.status === 'SUBMITTED' ? (
        <Editor key={newest.id} content={content} onChanged={reload} />
      ) : (
        <Card title="Technical details">
          <Fields version={newest} side="agronomy" />
        </Card>
      )}
      <History content={content} />
    </>
  )
}
