'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Badge, dateTime, INPUT, label, PageHead, Pager, Table } from '@/components/portal/ui'
import { query, useApi } from '@/lib/portal/api'
import type { Page, QueueItem } from '@/lib/portal/types'

export default function QueuePage() {
  const [filters, setFilters] = useState({ status: 'PENDING', page: 1 })
  const { data, error, loading } = useApi<Page<QueueItem>>(`/agronomy/queue${query(filters)}`)

  return (
    <>
      <PageHead title="Review queue" note="Products, crops and solutions that marketing has submitted." />
      <label className="mb-4 block max-w-48 text-xs font-semibold text-[#193174]">
        Show
        <select value={filters.status} onChange={(e) => setFilters({ status: e.target.value, page: 1 })} className={`${INPUT} mt-1 cursor-pointer font-normal`}>
          <option value="PENDING">Waiting for review</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </label>
      <Table
        head={['Title', 'Type', 'Submitted', 'Comment', 'Decision']}
        loading={loading}
        error={error}
        empty={!data?.items.length && (filters.status === 'PENDING' ? 'Nothing is waiting for review.' : 'Nothing here yet.')}
      >
        {data?.items.map((request) => {
          const { contentVersion: version } = request
          return (
            <tr key={request.id}>
              <td>
                <Link
                  href={`/portal/agronomy/content/${version.contentItem.id}`}
                  className="font-semibold text-[#193174] underline underline-offset-2"
                >
                  {version.title}
                </Link>
                <span className="block text-xs">
                  v{version.versionNumber} · {version.languageCode} · by {version.createdBy.fullName}
                </span>
              </td>
              <td>{label(version.contentItem.type)}</td>
              <td className="whitespace-nowrap">{dateTime(request.createdAt)}</td>
              <td className="break-words">{request.comment}</td>
              <td>
                <Badge value={request.status} />
                {request.reviewer && <span className="block text-xs">{request.reviewer.fullName}</span>}
              </td>
            </tr>
          )
        })}
      </Table>
      {data && <Pager {...data} onPage={(page) => setFilters({ ...filters, page })} />}
    </>
  )
}
