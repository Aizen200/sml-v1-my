'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'

import { API_URL } from '@/lib/api'
import { useMarket } from './MarketProvider'

interface PriceList {
  market: string
  currency: string
  prices: { id: number; packSize: string; amount: number }[]
}

/**
 * The product's prices in the visitor's region, per pack size, in that
 * region's currency and written the reader's way (₹1,250.00, R$ 1.250,00).
 *
 * Prices are set per region in the backend — they are regional prices, not
 * exchange-rate conversions. With none published for this region (or the API
 * unreachable), the block simply doesn't render.
 */
export default function RegionalPrice({ product }: { product: string }) {
  const t = useTranslations('price')
  const format = useFormatter()
  const { market } = useMarket()
  const [list, setList] = useState<PriceList | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_URL}/api/prices/${encodeURIComponent(product)}?market=${market.code}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<PriceList>) : null))
      .then((data) => setList(data))
      .catch(() => {
        // aborted by a region change, or the API is down — either way, no block
        if (!controller.signal.aborted) setList(null)
      })
    return () => controller.abort()
  }, [product, market.code])

  // a stale answer for the previous region must not show under the new one
  if (!list || list.market !== market.code || list.prices.length === 0) return null

  return (
    <section className="bg-white border border-[#193174]/8 rounded-2xl px-6 py-5">
      <span className="flex items-center justify-between gap-2.5 mb-3">
        <span className="flex items-center gap-2.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#43791f]">
          <span className="w-5 h-0.5 rounded-full bg-current" />
          {t('title')}
        </span>
        <span className="text-[0.7rem] font-bold text-[#193174]/50">
          {market.flag} {list.currency}
        </span>
      </span>
      <dl className="m-0 rounded-xl border border-[#193174]/8 overflow-hidden">
        {list.prices.map((price, i) => (
          <div
            key={price.id}
            className={`grid grid-cols-[1fr_auto] gap-x-4 px-4 py-3 ${i % 2 ? 'bg-[#f7f5ef]/70' : 'bg-white'}`}
          >
            <dt className="text-[0.82rem] font-semibold text-[#193174]/70">
              {t('pack')}: {price.packSize}
            </dt>
            <dd className="m-0 text-[0.95rem] font-bold text-[#193174] tabular-nums">
              {format.number(price.amount, { style: 'currency', currency: list.currency })}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 mb-0 text-[0.72rem] leading-relaxed text-[#193174]/45">{t('note')}</p>
    </section>
  )
}
