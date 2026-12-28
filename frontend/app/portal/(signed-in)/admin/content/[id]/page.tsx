'use client'

import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import AgronomyForm, { toAgronomyDraft, toAgronomyPayload } from '@/components/portal/AgronomyForm'
import CommentModal from '@/components/portal/CommentModal'
import ContentDocuments from '@/components/portal/ContentDocuments'
import MarketingForm, { toBody, toDraft } from '@/components/portal/MarketingForm'
import { Alert, Badge, Button, Card, Field, INPUT, label, Modal, PageHead } from '@/components/portal/ui'
import { Fields, History } from '@/components/portal/VersionView'
import { api, useAction, useApi } from '@/lib/portal/api'
import { needsAgronomy, type Content } from '@/lib/portal/types'

function ScheduleModal({ onSend, onClose }: { onSend: (iso: string) => Promise<unknown>; onClose: () => void }) {
  const [when, setWhen] = useState('')
  const { busy, error, run } = useAction()
  return (
    <Modal title="Schedule publishing" onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run(() => onSend(new Date(when).toISOString()))) onClose()
        }}
      >
        <Alert>{error?.message}</Alert>
        <Field label="Publish at" hint="In your own time zone. It goes live within half a minute of this time.">
          <input type="datetime-local" required value={when} onChange={(e) => setWhen(e.target.value)} className={INPUT} />
        </Field>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" tone="primary" disabled={busy}>
            Schedule
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/** Both halves of the newest version in one form. */
function Editor({ content, onSaved, onChanged }: { content: Content; onSaved: () => void; onChanged: (unsaved: boolean) => void }) {
  const newest = content.versions[0]
  const technical = needsAgronomy(content.type)
  const [saved, setSaved] = useState(() => ({
    marketing: toDraft(newest.title, newest.payload),
    agronomy: toAgronomyDraft(newest.payload),
  }))
  const [draft, setDraft] = useState(saved)
  const { busy, error, run } = useAction()
  const changed = JSON.stringify(draft) !== JSON.stringify(saved)
  useEffect(() => onChanged(changed), [changed, onChanged])

  const save = async () => {
    const { title, payload } = toBody(draft.marketing)
    await api(`/admin/content/${content.id}/versions/${newest.id}`, {
      method: 'PATCH',
      body: { title, payload: technical ? { ...payload, ...toAgronomyPayload(draft.agronomy) } : payload },
    })
    setSaved(draft)
    onSaved()
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void run(save)
      }}
    >
      <Card title={`Edit version ${newest.versionNumber} (${newest.languageCode})`}>
        <MarketingForm
          portal="/admin"
          draft={draft.marketing}
          onChange={(update) => setDraft((previous) => ({ ...previous, marketing: update(previous.marketing) }))}
          errors={error?.fields}
        />
        {technical && (
          <>
            <h2 className="mb-4 mt-6 text-base font-bold">Technical details</h2>
            <AgronomyForm
              draft={draft.agronomy}
              onChange={(agronomy) => setDraft((previous) => ({ ...previous, agronomy }))}
              errors={error?.fields}
            />
          </>
        )}
        <Alert>{error?.message}</Alert>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" tone="primary" disabled={busy || !changed}>
            Save changes
          </Button>
          <span className="text-sm">{changed ? 'You have unsaved changes.' : 'All changes saved.'}</span>
        </div>
      </Card>
    </form>
  )
}

export default function AdminContentItemPage() {
  const { id } = useParams<{ id: string }>()
  const path = `/admin/content/${id}`
  const { data, error, reload } = useApi<{ content: Content }>(path)
  const { busy, error: failed, run } = useAction()
  const [dialog, setDialog] = useState<'schedule' | 'reject' | 'submit' | 'approve' | null>(null)
  const [unsaved, setUnsaved] = useState(false)

  if (!data) return error ? <Alert>{error}</Alert> : <p>Loading…</p>
  const { content } = data
  const newest = content.versions[0]
  const ready = content.status === (needsAgronomy(content.type) ? 'AGRONOMY_APPROVED' : 'SUBMITTED')

  const open = content.status === 'DRAFT' || content.status === 'REJECTED'
  const submitted = content.status === 'SUBMITTED'
  const editable = (open || submitted) && !newest.publishedAt
  const awaitingApproval = submitted && !ready
  // what's on the screen but not saved would be left out
  const blocked = busy || (editable && unsaved)

  const send = async (action: string, body?: unknown) => {
    await api(`${path}/${action}`, { method: 'POST', body })
    reload()
  }
  const ask = (question: string, action: string, body?: unknown) => {
    if (window.confirm(question)) void run(() => send(action, body))
  }

  return (
    <>
      <PageHead title={newest.title} note={`${label(content.type)} · /${content.slug}`}>
        {(content.status === 'PUBLISHED' || (open && newest.publishedAt)) && (
          <Button disabled={busy} onClick={() => void run(() => send('versions', {}))}>
            Create a new version
          </Button>
        )}
        {open && (
          <Button tone="primary" disabled={blocked} onClick={() => setDialog('submit')}>
            Submit
          </Button>
        )}
        {awaitingApproval && (
          <Button tone="primary" disabled={blocked} onClick={() => setDialog('approve')}>
            Approve
          </Button>
        )}
        {ready && (
          <>
            <Button
              tone="primary"
              disabled={blocked}
              onClick={() => ask(`Publish version ${newest.versionNumber} now?`, 'publish', { versionId: newest.id })}
            >
              Publish now
            </Button>
            <Button disabled={blocked} onClick={() => setDialog('schedule')}>
              {content.scheduledPublishAt ? 'Reschedule' : 'Schedule'}
            </Button>
          </>
        )}
        {(ready || awaitingApproval) && (
          <Button tone="danger" disabled={blocked} onClick={() => setDialog('reject')}>
            Send back
          </Button>
        )}
        {content.publishedVersionId && (
          <Button tone="danger" disabled={busy} onClick={() => ask('Take this content down?', 'unpublish')}>
            Unpublish
          </Button>
        )}
      </PageHead>
      <Alert>{failed?.message}</Alert>
      <p className="mb-5 text-sm">
        <Badge value={content.status} />{' '}
        {open && 'Submit it when it is ready, then it can be ' + (needsAgronomy(content.type) ? 'approved and published.' : 'published.')}
        {awaitingApproval && 'Agronomy or an admin has to approve it before it can be published.'}
        {content.status === 'AGRONOMY_APPROVED' && 'Approved text is locked. Send it back to change it.'}
      </p>
      {editable ? (
        <Editor key={newest.id} content={content} onSaved={reload} onChanged={setUnsaved} />
      ) : (
        <>
          <Card title={`Marketing text, version ${newest.versionNumber}`}>
            <Fields version={newest} side="marketing" />
          </Card>
          {needsAgronomy(content.type) && (
            <Card title={`Technical details, version ${newest.versionNumber}`}>
              <Fields version={newest} side="agronomy" />
            </Card>
          )}
        </>
      )}
      <ContentDocuments content={content} onChanged={reload} />
      <History
        content={content}
        action={(v) =>
          v.publishedAt &&
          v.id !== content.publishedVersionId && (
            <Button
              disabled={busy}
              onClick={() => ask(`Put version ${v.versionNumber} back live?`, 'rollback', { versionId: v.id })}
            >
              Roll back to this
            </Button>
          )
        }
      />
      {dialog === 'schedule' && (
        <ScheduleModal
          onClose={() => setDialog(null)}
          onSend={(scheduledPublishAt) => send('schedule', { versionId: newest.id, scheduledPublishAt })}
        />
      )}
      {(dialog === 'submit' || dialog === 'approve') && (
        <CommentModal
          title={dialog === 'submit' ? 'Submit this version' : 'Approve this version'}
          confirm={dialog === 'submit' ? 'Submit' : 'Approve'}
          max={500}
          onClose={() => setDialog(null)}
          onSend={(comment) => send(dialog, { versionId: newest.id, comment })}
        />
      )}
      {dialog === 'reject' && (
        <CommentModal
          title="Send this version back"
          confirm="Send back"
          required
          danger
          max={1000}
          onClose={() => setDialog(null)}
          onSend={(comment) => send('reject', { comment })}
        />
      )}
    </>
  )
}
