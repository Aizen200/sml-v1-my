'use client'

import Link from 'next/link'
import { useState } from 'react'

import { categoryName } from '@/components/portal/ProductForm'
import { Badge, dateTime, INPUT, PageHead, Pager, Table } from '@/components/portal/ui'
import { PRODUCT_CATEGORIES } from '@/data/products'
import { query, useApi } from '@/lib/portal/api'
import type { Page, StaffProduct } from '@/lib/portal/types'

const LABEL = 'text-xs font-semibold text-[#193174]'
const CONTROL = `${INPUT} mt-1 min-w-36 font-normal`

export default function ProductsPage() {
  const [filters, setFilters] = useState({ search: '', category: '', isPublished: '', page: 1 })
  const set = (changes: Partial<typeof filters>) => setFilters({ ...filters, page: 1, ...changes })
  const { data, error, loading } = useApi<Page<StaffProduct>>(`/manage/products${query(filters)}`)

  return (
    <>
      <PageHead title="Products" note="The products shown on the website. Open one to edit it.">
        <Link href="/portal/products/new" className="rounded-lg bg-[#43791f] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#365f1a]">
          Add a product
        </Link>
      </PageHead>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className={LABEL}>
          Search
          <input type="search" maxLength={80} placeholder="Name or composition" value={filters.search} onChange={(e) => set({ search: e.target.value })} className={CONTROL} />
        </label>
        <label className={LABEL}>
          Category
          <select value={filters.category} onChange={(e) => set({ category: e.target.value })} className={CONTROL}>
            <option value="">All</option>
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {categoryName(category)}
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          Website
          <select value={filters.isPublished} onChange={(e) => set({ isPublished: e.target.value })} className={CONTROL}>
            <option value="">All</option>
            <option value="true">Shown</option>
            <option value="false">Hidden</option>
          </select>
        </label>
      </div>
      <Table head={['Product', 'Categories', 'Composition', 'Website', 'Last changed']} loading={loading} error={error} empty={!data?.items.length && 'No products match.'}>
        {data?.items.map((product) => (
          <tr key={product.id}>
            <td>
              <span className="flex items-center gap-3">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt="" loading="lazy" className="h-12 w-12 flex-none rounded-md object-contain" />
                ) : (
                  <span className="h-12 w-12 flex-none rounded-md bg-[#193174]/5" />
                )}
                <Link href={`/portal/products/${product.id}`} className="font-semibold text-[#193174] underline underline-offset-2">
                  {product.name}
                </Link>
              </span>
            </td>
            <td>{product.categories.map(categoryName).join(', ')}</td>
            <td>{product.composition}</td>
            <td>
              <Badge value={product.isPublished ? 'PUBLISHED' : 'HIDDEN'}>{product.isPublished ? 'Shown' : 'Hidden'}</Badge>
            </td>
            <td className="whitespace-nowrap">{dateTime(product.updatedAt)}</td>
          </tr>
        ))}
      </Table>
      {data && <Pager {...data} onPage={(page) => setFilters({ ...filters, page })} />}
    </>
  )
}
