'use client'

import { useState } from 'react'

import { ApiError, useAction } from '@/lib/portal/api'
import type { TextPayload } from '@/lib/portal/types'
import { upload } from '@/lib/portal/upload'
import { Button, Field, INPUT } from './ui'

const IMAGES = 'image/jpeg,image/png,image/webp,image/avif'

function UploadButton({ portal, onUploaded }: { portal: PortalApi; onUploaded: (key: string) => void }) {
  const { busy, error, run } = useAction()
  return (
    <span className="mt-2 block text-xs">
      <input
        type="file"
        accept={IMAGES}
        disabled={busy}
        aria-label="Upload an image"
        onChange={(e) => {
          const input = e.target
          const file = input.files?.[0]
          if (file) void run(async () => onUploaded(await upload(`${portal}/media/presign`, file))).then(() => (input.value = ''))
        }}
      />
      {busy && 'Uploading…'}
      {error && (
        <span role="alert" className="block font-semibold text-[#b3261e]">
          {Object.values(error.fields).flat()[0] ?? error.message}
        </span>
      )}
    </span>
  )
}

const Errors = ({ messages }: { messages?: string[] }) =>
  messages ? <span className="mt-1 block text-xs font-semibold text-[#b3261e]">{messages.join('. ')}</span> : null

/** A picture by its web address, or uploaded from this computer. */
function AddPicture({ portal, onAdded }: { portal: PortalApi; onAdded: (picture: string) => void }) {
  const [address, setAddress] = useState('')
  const valid = /^https:\/\/\S+\.\S+$/.test(address.trim())
  const add = () => {
    if (!valid) return
    onAdded(address.trim())
    setAddress('')
  }
  return (
    <>
      <span className="flex gap-2">
        <input
          aria-label="Picture address"
          placeholder="https://… address of a picture"
          maxLength={500}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            // Enter here adds the picture instead of saving the whole form
            e.preventDefault()
            add()
          }}
          className={INPUT}
        />
        <Button disabled={!valid} onClick={add}>
          Add picture
        </Button>
      </span>
      <UploadButton portal={portal} onUploaded={onAdded} />
    </>
  )
}

/** whose routes to call: the blog manager and admins write the same fields */
export type PortalApi = '/blog' | '/admin'

export interface ContentDraft {
  title: string
  summary: string
  storyBody: string
  heroImageKey: string
  galleryKeys: string[]
  seoTitle: string
  seoDescription: string
  /** blocks as JSON text, while being typed */
  blocks: string
}

export const toDraft = (title: string, p: TextPayload): ContentDraft => ({
  title,
  summary: p.summary ?? '',
  storyBody: p.storyBody ?? '',
  heroImageKey: p.heroImageKey ?? '',
  galleryKeys: p.galleryKeys ?? [],
  seoTitle: p.seoTitle ?? '',
  seoDescription: p.seoDescription ?? '',
  blocks: p.blocks?.length ? JSON.stringify(p.blocks, null, 2) : '',
})

/** The request body for a draft. Throws when the blocks aren't a list of objects. */
export function toBody({ title, blocks, ...rest }: ContentDraft): { title: string; payload: TextPayload } {
  let parsed: unknown = []
  try {
    if (blocks.trim()) parsed = JSON.parse(blocks)
  } catch {
    parsed = null
  }
  if (!Array.isArray(parsed) || !parsed.every((b) => b && typeof b === 'object' && !Array.isArray(b))) {
    const message = 'Blocks must be a JSON list of objects'
    throw new ApiError(400, message, { blocks: [message] })
  }
  return { title: title.trim(), payload: { ...rest, blocks: parsed } }
}

/** Everything but the technical details. */
export default function ContentForm({
  portal,
  draft,
  onChange,
  errors,
}: {
  portal: PortalApi
  draft: ContentDraft
  /** takes an updater, because an upload can finish while something else is typed */
  onChange: (update: (previous: ContentDraft) => ContentDraft) => void
  errors?: Record<string, string[]>
}) {
  const set = (changes: Partial<ContentDraft>) => onChange((previous) => ({ ...previous, ...changes }))
  return (
    <>
      <Field label="Title" error={errors?.title}>
        <input required minLength={2} maxLength={150} value={draft.title} onChange={(e) => set({ title: e.target.value })} className={INPUT} />
      </Field>
      <Field label="Summary" hint={`${draft.summary.length} of 500 characters`} error={errors?.summary}>
        <textarea rows={3} maxLength={500} value={draft.summary} onChange={(e) => set({ summary: e.target.value })} className={INPUT} />
      </Field>
      <Field
        label={portal === '/blog' ? 'Post' : 'Story'}
        hint="Leave an empty line between paragraphs. Start a line with ## for a heading, or with - for a list."
        error={errors?.storyBody}>
        <textarea rows={10} value={draft.storyBody} onChange={(e) => set({ storyBody: e.target.value })} className={INPUT} />
      </Field>
      <div className="mb-4">
        <span className="mb-1 block text-sm font-semibold text-[#193174]">Hero image</span>
        {draft.heroImageKey && (
          <span className="flex items-center gap-2 break-all text-sm">
            {draft.heroImageKey}
            <Button onClick={() => set({ heroImageKey: '' })}>Remove</Button>
          </span>
        )}
        {!draft.heroImageKey && <AddPicture portal={portal} onAdded={(heroImageKey) => set({ heroImageKey })} />}
        <Errors messages={errors?.heroImageKey} />
      </div>
      <div className="mb-4">
        <span className="mb-1 block text-sm font-semibold text-[#193174]">Gallery</span>
        {draft.galleryKeys.map((key) => (
          <span key={key} className="mb-1 flex items-center gap-2 break-all text-sm">
            {key}
            <Button onClick={() => set({ galleryKeys: draft.galleryKeys.filter((k) => k !== key) })}>Remove</Button>
          </span>
        ))}
        <AddPicture portal={portal} onAdded={(key) => onChange((previous) => ({ ...previous, galleryKeys: [...new Set([...previous.galleryKeys, key])] }))} />
        <Errors messages={errors?.galleryKeys} />
      </div>
      <Field label="Search title" hint={`${draft.seoTitle.length} of 70 characters`} error={errors?.seoTitle}>
        <input maxLength={70} value={draft.seoTitle} onChange={(e) => set({ seoTitle: e.target.value })} className={INPUT} />
      </Field>
      <Field label="Search description" hint={`${draft.seoDescription.length} of 160 characters`} error={errors?.seoDescription}>
        <textarea rows={2} maxLength={160} value={draft.seoDescription} onChange={(e) => set({ seoDescription: e.target.value })} className={INPUT} />
      </Field>
      {portal === '/admin' && (
        <Field label="Blocks (advanced)" hint='A JSON list, for example [{"type": "banner", "text": "Hello"}]' error={errors?.blocks}>
        <textarea rows={4} spellCheck={false} value={draft.blocks} onChange={(e) => set({ blocks: e.target.value })} className={`${INPUT} font-mono`} />
      </Field>
      )}
    </>
  )
}
