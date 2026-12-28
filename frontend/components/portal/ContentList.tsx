'use client'

import Link from 'next/link'
import { useState } from 'react'

import { api as call, query, useAction, useApi } from '@/lib/portal/api'
import { CONTENT_STATUSES, type ContentRow, type Page } from '@/lib/portal/types'
import { Alert, Badge, Button, dateTime, Filter, label, Pager, Table } from './ui'

/** The filterable list of content, the same for admins and the blog. `manage` adds the buttons only admins can use. */
export default function ContentList({
  api,
  base,
  types,
  manage = false,
}: {
  api: string
  base: string
  types: readonly string[]
  manage?: boolean
}) {
  const [filters, setFilters] = useState({ type: '', status: '', page: 1 })
  const { data, error, loading, reload } = useApi<Page<ContentRow>>(`${api}${query(filters)}`)
  const { busy, error: failed, run } = useAction()

  const send = (question: string, path: string, method: 'POST' | 'DELETE', body?: unknown) => {
    if (!window.confirm(question)) return
    void run(async () => {
      await call(`${api}/${path}`, { method, body })
      // the last one on a page takes the page with it
      if (method === 'DELETE' && data?.items.length === 1 && filters.page > 1) setFilters({ ...filters, page: filters.page - 1 })
      else reload()
    })
  }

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
      <Alert>{failed?.message}</Alert>
      <Table
        head={['Title', 'Type', 'Status', 'Version', 'Last changed', ...(manage ? ['Actions'] : [])]}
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
            {manage && (
              <td>
                <span className="flex gap-2">
                  {item.status !== 'PUBLISHED' && item.latestVersion && (
                    <Button
                      disabled={busy}
                      onClick={() =>
                        send(`Publish “${item.latestVersion?.title}” now?`, `${item.id}/publish`, 'POST', { versionId: item.latestVersion?.id })
                      }
                    >
                      Publish
                    </Button>
                  )}
                  {item.publishedVersionId && (
                    <Button
                      disabled={busy}
                      onClick={() =>
                        send(`Take “${item.latestVersion?.title}” off the website? You can publish it again later.`, `${item.id}/unpublish`, 'POST')
                      }
                    >
                      Take down
                    </Button>
                  )}
                  <Button
                    tone="danger"
                    disabled={busy}
                    onClick={() => send(`Delete “${item.latestVersion?.title}” for good? This can't be undone.`, item.id, 'DELETE')}
                  >
                    Delete
                  </Button>
                </span>
              </td>
            )}
          </tr>
        ))}
      </Table>
      {data && <Pager {...data} onPage={(page) => setFilters({ ...filters, page })} />}
    </>
  )
}
