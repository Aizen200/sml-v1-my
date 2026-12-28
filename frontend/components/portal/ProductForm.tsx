'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { PRODUCT_CATEGORIES, type ProductCategory } from '@/data/products'
import { api, useAction } from '@/lib/portal/api'
import type { StaffProduct } from '@/lib/portal/types'
import { Alert, Button, Card, Field, INPUT, label, PageHead } from './ui'

const CATEGORY_NAMES: Partial<Record<ProductCategory, string>> = { 'other-insecticide': 'Other insecticide', pgr: 'PGR' }
export const categoryName = (category: ProductCategory) => CATEGORY_NAMES[category] ?? label(category)

const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean)

const toForm = (p?: StaffProduct) => ({
  name: p?.name ?? '',
  categories: p?.categories ?? [],
  imageUrl: p?.imageUrl ?? '',
  note: p?.note ?? '',
  composition: p?.composition ?? '',
  // lists are edited as text, one entry per line
  packs: p?.packs.join('\n') ?? '',
  benefits: p?.benefits.join('\n') ?? '',
  isPublished: p?.isPublished ?? true,
})

/** Adds a product, or edits the one given. Saving changes the website; there is no approval step. */
export default function ProductForm({ product }: { product?: StaffProduct }) {
  const router = useRouter()
  const [saved, setSaved] = useState(() => toForm(product))
  const [form, setForm] = useState(saved)
  const [done, setDone] = useState(false)
  const { busy, error, run } = useAction()
  const changed = JSON.stringify(form) !== JSON.stringify(saved)
  const errors = error?.fields

  const set = (changes: Partial<typeof form>) => {
    setDone(false)
    setForm({ ...form, ...changes })
  }

  const save = async () => {
    const body = { ...form, imageUrl: form.imageUrl.trim(), packs: lines(form.packs), benefits: lines(form.benefits) }
    if (!product) {
      const created = await api<{ product: StaffProduct }>('/manage/products', { method: 'POST', body })
      router.push(`/portal/products/${created.product.id}`)
      return
    }
    // only what was changed here, so as not to undo somebody else's edit of another field
    const changes = Object.fromEntries(
      (Object.keys(form) as (keyof typeof form)[])
        .filter((key) => JSON.stringify(form[key]) !== JSON.stringify(saved[key]))
        .map((key) => [key, body[key]]),
    )
    const answer = await api<{ product: StaffProduct }>(`/manage/products/${product.id}`, { method: 'PATCH', body: changes })
    const next = toForm(answer.product)
    setSaved(next)
    setForm(next)
    setDone(true)
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void run(save)
      }}
    >
      <PageHead title={product ? saved.name : 'Add a product'} note="Saved changes show on the website within a few minutes.">
        {product && saved.isPublished && (
          <a
            href={`/en/product/${product.slug}`}
            target="_blank"
            rel="noopener"
            className="rounded-lg border border-[#193174]/20 bg-white px-3.5 py-2 text-sm font-semibold text-[#193174] hover:border-[#193174]/50"
          >
            View on the website
          </a>
        )}
      </PageHead>
      <Card>
        <Field
          label="Name"
          hint={product ? `Its web address stays /product/${product.slug}, whatever the name.` : undefined}
          error={errors?.name}
        >
          <input required minLength={2} maxLength={80} value={form.name} onChange={(e) => set({ name: e.target.value })} className={INPUT} />
        </Field>
        <fieldset className="m-0 mb-4 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold text-[#193174]">Categories</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {PRODUCT_CATEGORIES.map((category) => (
              <label key={category} className="flex items-center gap-2 py-1 text-sm">
                <input
                  type="checkbox"
                  checked={form.categories.includes(category)}
                  onChange={(e) =>
                    set({ categories: e.target.checked ? [...form.categories, category] : form.categories.filter((c) => c !== category) })
                  }
                />
                {categoryName(category)}
              </label>
            ))}
          </div>
          {form.categories.length > 1 && (
            <span className="mt-1 block text-xs">Listed under each. Its own page shows {categoryName(form.categories[0])}.</span>
          )}
          {errors?.categories && <span className="mt-1 block text-xs font-semibold text-[#b3261e]">{errors.categories.join('. ')}</span>}
        </fieldset>
        <Field label="Picture address" hint="The full web address of the picture, starting with https://" error={errors?.imageUrl}>
          <input type="url" maxLength={500} pattern="https://.+" value={form.imageUrl} onChange={(e) => set({ imageUrl: e.target.value })} className={INPUT} />
        </Field>
        {form.imageUrl.startsWith('https://') && (
          <img src={form.imageUrl} alt="The picture at this address" className="mb-4 h-36 w-36 rounded-lg border border-[#193174]/12 object-contain text-xs" />
        )}
        <Field label="Short line" hint="Shown on the product's card." error={errors?.note}>
          <input maxLength={300} value={form.note} onChange={(e) => set({ note: e.target.value })} className={INPUT} />
        </Field>
        <Field label="Composition" error={errors?.composition}>
          <input maxLength={500} value={form.composition} onChange={(e) => set({ composition: e.target.value })} className={INPUT} />
        </Field>
        <Field label="Pack sizes" hint="One per line" error={errors?.packs}>
          <textarea rows={4} value={form.packs} onChange={(e) => set({ packs: e.target.value })} className={INPUT} />
        </Field>
        <Field label="Key benefits" hint="One per line" error={errors?.benefits}>
          <textarea rows={8} value={form.benefits} onChange={(e) => set({ benefits: e.target.value })} className={INPUT} />
        </Field>
        <label className="mb-5 flex items-center gap-2 text-sm font-semibold text-[#193174]">
          <input type="checkbox" checked={form.isPublished} onChange={(e) => set({ isPublished: e.target.checked })} />
          Show on the website
        </label>
        <Alert>{error?.message}</Alert>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" tone="primary" disabled={busy || !changed || form.categories.length === 0}>
            {product ? 'Save changes' : 'Add product'}
          </Button>
          <span role="status" className="text-sm">
            {form.categories.length === 0 ? 'Choose at least one category.' : done ? 'Saved.' : product && changed ? 'You have unsaved changes.' : ''}
          </span>
        </div>
      </Card>
    </form>
  )
}
