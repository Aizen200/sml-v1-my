'use client'

import { useState } from 'react'

import { useAction } from '@/lib/portal/api'
import { Alert, Button, Field, INPUT, Modal } from './ui'

/** Asks for a comment, then runs `onSend`. Closes only once that has worked. */
export default function CommentModal({
  title,
  confirm,
  required = false,
  danger = false,
  max,
  onSend,
  onClose,
}: {
  title: string
  confirm: string
  required?: boolean
  danger?: boolean
  max: number
  onSend: (comment: string | undefined) => Promise<unknown>
  onClose: () => void
}) {
  const [comment, setComment] = useState('')
  const { busy, error, run } = useAction()
  const text = comment.trim()

  return (
    <Modal title={title} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run(() => onSend(text || undefined))) onClose()
        }}
      >
        <Alert>{error?.message}</Alert>
        <Field label={required ? 'What needs to change?' : 'Comment (optional)'} hint={required ? 'At least 5 characters.' : undefined}>
          <textarea rows={4} maxLength={max} value={comment} onChange={(e) => setComment(e.target.value)} className={INPUT} />
        </Field>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" tone={danger ? 'danger' : 'primary'} disabled={busy || (required && text.length < 5)}>
            {confirm}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
