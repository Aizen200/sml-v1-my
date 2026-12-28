'use client'

import type { TechnicalPayload } from '@/lib/portal/types'
import { Field, INPUT } from './ui'

const LISTS = [
  ['activeIngredients', 'Active ingredients'],
  ['targetCrops', 'Target crops'],
  ['targetProblems', 'Target problems'],
] as const
const TEXTS = [
  ['dose', 'Dose', 2, 300],
  ['applicationMethod', 'Application method', 3, 500],
  ['safetyNotes', 'Safety notes', 4, 1000],
  ['trialResults', 'Trial results', 6, undefined],
] as const

export type TechnicalDraft = Record<keyof TechnicalPayload, string>

/** Lists are edited as text, one entry per line. */
export const toTechnicalDraft = (p: TechnicalPayload): TechnicalDraft => ({
  activeIngredients: p.activeIngredients?.join('\n') ?? '',
  targetCrops: p.targetCrops?.join('\n') ?? '',
  targetProblems: p.targetProblems?.join('\n') ?? '',
  dose: p.dose ?? '',
  applicationMethod: p.applicationMethod ?? '',
  safetyNotes: p.safetyNotes ?? '',
  trialResults: p.trialResults ?? '',
})

const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)
export const toTechnicalPayload = (d: TechnicalDraft): TechnicalPayload => ({
  ...d,
  activeIngredients: lines(d.activeIngredients),
  targetCrops: lines(d.targetCrops),
  targetProblems: lines(d.targetProblems),
})

/** The technical details of crops and solutions. */
export default function TechnicalForm({
  draft,
  onChange,
  errors,
}: {
  draft: TechnicalDraft
  onChange: (draft: TechnicalDraft) => void
  errors?: Record<string, string[]>
}) {
  return (
    <>
      {LISTS.map(([key, name]) => (
        <Field key={key} label={name} hint="One per line" error={errors?.[key]}>
          <textarea rows={3} value={draft[key]} onChange={(e) => onChange({ ...draft, [key]: e.target.value })} className={INPUT} />
        </Field>
      ))}
      {TEXTS.map(([key, name, rows, max]) => (
        <Field key={key} label={name} error={errors?.[key]}>
          <textarea rows={rows} maxLength={max} value={draft[key]} onChange={(e) => onChange({ ...draft, [key]: e.target.value })} className={INPUT} />
        </Field>
      ))}
    </>
  )
}
