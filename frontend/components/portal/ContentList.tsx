'use client'

import Link from 'next/link'
import { useState } from 'react'

import { query, useApi } from '@/lib/portal/api'
import { CONTENT_STATUSES, type ContentRow, type Page } from '@/lib/portal/types'
import { Badge, dateTime, Filter, label, Pager, Table } from './ui'

/** The filterable list of content, the same for admins and the blog. */
export default function ContentList({ api, base, types }: { api: string; base: string; types: readonly string[] }) {
  const [filters, setFilters] = useState({ type: '', status: '', page: 1 })
  const { data, error, loading } = useApi<Page<ContentRow>>(`${api}${query(filters)}`)

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <Filter label="Type" value={filters.type} options={types} onChange={(type) => setFilters({ ...filters, type, page: 1 })} />
        <Filter
          label="Status"
          value={filters.status}
          options={CONTENT_STATUSES}
          onChange={(status) => setFilters({ ...filters, status, page: 1 })}
        />
      </div>
      <Table
        head={['Title', 'Type', 'Status', 'Version', 'Last changed']}
        loading={loading}
        error={error}
        empty={!data?.items.length && 'No content matches.'}
      >
        {data?.items.map((item) => (
          <tr key={item.id}>
            <td>
              <Link href={`${base}/${item.id}`} className="font-semibold text-[#193174] underline underline-offset-2">
                {item.latestVersion?.title ?? item.slug}
              </Link>
              <span className="block text-xs">/{item.slug}</span>
            </td>
            <td>{label(item.type)}</td>
            <td>
              <span className="flex flex-wrap gap-1">
                <Badge value={item.status} />
                {item.publishedVersionId && item.status !== 'PUBLISHED' && <Badge value="PUBLISHED">Older version live</Badge>}
                {item.scheduledPublishAt && <Badge value="SCHEDULED">For {dateTime(item.scheduledPublishAt)}</Badge>}
              </span>
            </td>
            <td className="whitespace-nowrap">
              {item.latestVersion && `v${item.latestVersion.versionNumber} · ${item.latestVersion.languageCode}`}
            </td>
            <td className="whitespace-nowrap">{dateTime(item.updatedAt)}</td>
          </tr>
        ))}
      </Table>
      {data && <Pager {...data} onPage={(page) => setFilters({ ...filters, page })} />}
    </>
  )
}
