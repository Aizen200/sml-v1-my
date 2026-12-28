'use client'

import { useParams } from 'next/navigation'

import ProductForm from '@/components/portal/ProductForm'
import { Alert } from '@/components/portal/ui'
import { useApi } from '@/lib/portal/api'
import type { StaffProduct } from '@/lib/portal/types'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const { data, error } = useApi<{ product: StaffProduct }>(`/manage/products/${id}`)
  if (!data) return error ? <Alert>{error}</Alert> : <p>Loading…</p>
  return <ProductForm key={id} product={data.product} />
}
