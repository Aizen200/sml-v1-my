'use client'

import { useParams } from 'next/navigation'
import { useState } from 'react'

import CommentModal from '@/components/portal/CommentModal'
import MarketingForm, { toBody, toDraft } from '@/components/portal/MarketingForm'
import { Alert, Badge, Button, Card, label, PageHead } from '@/components/portal/ui'
import { Fields, History } from '@/components/portal/VersionView'
import { api, useAction, useApi } from '@/lib/portal/api'
import { needsAgronomy, type Content } from '@/lib/portal/types'

function Editor({ content, onSaved }: { content: Content; onSaved: () => void }) {
  const newest = content.versions[0]
  const [saved, setSaved] = useState(() => toDraft(newest.title, newest.payload))
  const [draft, setDraft] = useState(saved)
  const [submitting, setSubmitting] = useState(false)
  const { busy, error, run } = useAction()
  const changed = JSON.stringify(draft) !== JSON.stringify(saved)

  const save = async () => {
    await api(`/marketing/content/${content.id}/versions/${newest.id}`, { method: 'PATCH', body: toBody(draft) })
    setSaved(draft)
    onSaved()
  }

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void run(save)
        }}
      >
        <Card title={`Edit version ${newest.versionNumber} (${newest.languageCode})`}>
          <MarketingForm portal="/marketing" draft={draft} onChange={setDraft} errors={error?.fields} />
          <Alert>{error?.message}</Alert>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" tone="primary" disabled={busy || !changed}>
              Save draft
            </Button>
            <Button disabled={busy || changed} onClick={() => setSubmitting(true)}>
              Submit for approval
            </Button>
            <span className="text-sm">{changed ? 'Save your changes before submitting.' : 'All changes saved.'}</span>
          </div>
        </Card>
      </form>
      {submitting && (
        <CommentModal
          title="Submit for approval"
          confirm="Submit"
          max={500}
          onClose={() => setSubmitting(false)}
          onSend={async (comment) => {
            await api(`/marketing/content/${content.id}/submit`, { method: 'POST', body: { versionId: newest.id, comment } })
            onSaved()
          }}
        />
      )}
    </>
  )
}

export default function MarketingItemPage() {
  const { id } = useParams<{ id: string }>()
  const { data, error, reload } = useApi<{ content: Content }>(`/marketing/content/${id}`)
  const { busy, error: failed, run } = useAction()

  if (!data) return error ? <Alert>{error}</Alert> : <p>Loading…</p>
  const { content } = data
  const newest = content.versions[0]
  const open = content.status === 'DRAFT' || content.status === 'REJECTED'
  const editable = open && !newest.publishedAt
  const rejection = content.status === 'REJECTED' ? newest.approvals.find((a) => a.status === 'REJECTED') : undefined

  return (
    <>
      <PageHead title={newest.title} note={`${label(content.type)} · /${content.slug}`}>
        {(content.status === 'PUBLISHED' || (open && !editable)) && (
          <Button
            tone="primary"
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await api(`/marketing/content/${id}/versions`, { method: 'POST', body: {} })
                reload()
              })
            }
          >
            Create a new version
          </Button>
        )}
        {open && !editable && (
          <Button
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await api(`/marketing/content/${id}/submit`, { method: 'POST', body: { versionId: newest.id } })
                reload()
              })
            }
          >
            Submit unchanged
          </Button>
        )}
      </PageHead>
      <Alert>{failed?.message}</Alert>
      <p className="mb-5 text-sm">
        <Badge value={content.status} /> {content.publishedVersionId && content.status !== 'PUBLISHED' && 'An older version is still live.'}
      </p>
      {rejection && (
        <Alert>
          Sent back by {rejection.reviewer?.fullName}: “{rejection.comment}”
        </Alert>
      )}
      {editable ? (
        <Editor key={newest.id} content={content} onSaved={reload} />
      ) : (
        <Card title={`Version ${newest.versionNumber} (${newest.languageCode})`}>
          <Fields version={newest} side="marketing" />
        </Card>
      )}
      {needsAgronomy(content.type) && (
        <Card title="Technical details (edited by agronomy)">
          <Fields version={newest} side="agronomy" />
        </Card>
      )}
      <History content={content} />
    </>
  )
}
