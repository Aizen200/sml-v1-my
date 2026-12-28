'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { routing } from '@/i18n/routing'
import { LOCALE_META } from '@/lib/i18n/config'
import { api, useAction } from '@/lib/portal/api'
import { CONTENT_TYPES, needsAgronomy, type Content, type ContentType } from '@/lib/portal/types'
import MarketingForm, { toBody, toDraft, type PortalApi } from './MarketingForm'
import { Alert, Button, Card, Field, INPUT, label, PageHead } from './ui'

/** Starts a content item. `base` is where the item's own page is, in the same portal. */
export default function NewDraft({ portal, base }: { portal: PortalApi; base: string }) {
  const router = useRouter()
  const [type, setType] = useState<ContentType>('STORY')
  const [slug, setSlug] = useState('')
  const [languageCode, setLanguage] = useState<string>(routing.defaultLocale)
  const [draft, setDraft] = useState(() => toDraft('', {}))
  const { busy, error, run } = useAction()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void run(async () => {
          const { content } = await api<{ content: Content }>(`${portal}/content`, {
            method: 'POST',
            body: { type, slug, languageCode, ...toBody(draft) },
          })
          router.push(`${base}/${content.id}`)
        })
      }}
    >
      <PageHead title="New draft" />
      <Card>
        <Field label="Type" hint={needsAgronomy(type) ? portal === '/admin'
                ? 'Add the technical details on the next page. This type has to be approved before it can be published.'
                : 'Agronomy has to approve this type before it can be published.' : undefined}>
          <select value={type} onChange={(e) => setType(e.target.value as ContentType)} className={INPUT}>
            {CONTENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {label(t)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Slug" hint="The end of its web address: lower-case letters, numbers and hyphens. It can't be changed later." error={error?.fields.slug}>
          <input required minLength={2} maxLength={120} pattern="[a-z0-9\-]+" value={slug} onChange={(e) => setSlug(e.target.value)} className={INPUT} />
        </Field>
        <Field label="Language" error={error?.fields.languageCode}>
          <select value={languageCode} onChange={(e) => setLanguage(e.target.value)} className={INPUT}>
            {routing.locales.map((code) => (
              <option key={code} value={code}>
                {LOCALE_META[code].english}
              </option>
            ))}
          </select>
        </Field>
        <MarketingForm portal={portal} draft={draft} onChange={setDraft} errors={error?.fields} />
        <Alert>{error?.message}</Alert>
        <Button type="submit" tone="primary" disabled={busy}>
          Create draft
        </Button>
      </Card>
    </form>
  )
}
