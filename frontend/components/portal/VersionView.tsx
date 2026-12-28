'use client'

import type { ReactNode } from 'react'

import type { Content, Version } from '@/lib/portal/types'
import { Badge, Card, dateTime, label } from './ui'

const MARKETING = [
  ['summary', 'Summary'],
  ['storyBody', 'Story'],
  ['heroImageKey', 'Hero image'],
  ['galleryKeys', 'Gallery'],
  ['seoTitle', 'Search title'],
  ['seoDescription', 'Search description'],
  ['blocks', 'Blocks'],
] as const
const AGRONOMY = [
  ['activeIngredients', 'Active ingredients'],
  ['dose', 'Dose'],
  ['applicationMethod', 'Application method'],
  ['targetCrops', 'Target crops'],
  ['targetProblems', 'Target problems'],
  ['safetyNotes', 'Safety notes'],
  ['trialResults', 'Trial results'],
] as const

function shown(value: unknown): ReactNode {
  if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) return <em>Not filled in</em>
  if (Array.isArray(value)) {
    if (value.every((v) => typeof v === 'string')) return value.join(', ')
    return <pre className="m-0 overflow-x-auto text-xs">{JSON.stringify(value, null, 2)}</pre>
  }
  return String(value)
}

/** One role's half of a version, read-only. */
export function Fields({ version, side }: { version: Version; side: 'marketing' | 'agronomy' }) {
  return (
    <dl className="m-0 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[170px_1fr]">
      {(side === 'marketing' ? MARKETING : AGRONOMY).map(([key, name]) => (
        <div key={key} className="contents">
          <dt className="font-semibold text-[#193174]">{name}</dt>
          <dd className="m-0 min-w-0 whitespace-pre-wrap break-words">{shown(version.payload[key])}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Every version with its reviews. `action` adds buttons beside one. */
export function History({ content, action }: { content: Content; action?: (version: Version) => ReactNode }) {
  return (
    <Card title="Version history">
      <ul className="m-0 list-none p-0">
        {content.versions.map((v) => (
          <li key={v.id} className="border-t border-[#193174]/8 py-3 text-sm first:border-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-[#193174]">
                v{v.versionNumber} · {v.languageCode} · {v.title}
              </strong>
              {v.id === content.publishedVersionId && <Badge value="PUBLISHED">Live</Badge>}
              {v.id === content.scheduledVersionId && content.scheduledPublishAt && (
                <Badge value="SCHEDULED">For {dateTime(content.scheduledPublishAt)}</Badge>
              )}
              <span className="ml-auto">{action?.(v)}</span>
            </div>
            <span className="text-xs">
              {v.createdBy.fullName}, {dateTime(v.createdAt)}
              {v.publishedAt && ` · last published ${dateTime(v.publishedAt)}`}
            </span>
            {v.approvals.map((a) => (
              <p key={a.id} className="m-0 mt-2 break-words">
                <Badge value={a.status} /> {label(a.requiredRole)}
                {a.reviewer && `, ${a.reviewer.fullName}`}, {dateTime(a.decidedAt ?? a.createdAt)}
                {a.comment && <span className="block pl-1 pt-1">“{a.comment}”</span>}
              </p>
            ))}
          </li>
        ))}
      </ul>
    </Card>
  )
}
