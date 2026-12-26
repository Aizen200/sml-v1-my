'use client'

import { useFormatter, useLocale, useTranslations } from 'next-intl'
import { useCallback, useId, useRef, useState } from 'react'

import { useDismiss } from '@/hooks/useDismiss'
import { currencySymbol } from '@/lib/i18n/format'
import type { Market } from '@/lib/i18n/markets'
import { ArrowRight, Check, ChevronDown } from '@/components/ui/icons'
import { useMarket } from './MarketProvider'

/**
 * The region (market) selector in the announcement bar — the counterpart of
 * the language menu beside it. Language is how the page reads; region is where
 * the visitor buys, so it sets the currency prices are shown in and the contact
 * details the site offers. Picking one takes effect at once, without a reload.
 */
export default function RegionSwitcher() {
  const locale = useLocale()
  const t = useTranslations('region')
  const format = useFormatter()
  const { markets, market, setMarket } = useMarket()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(root, open, close)

  const nameOf = (m: Market) => (m.code === 'INTL' ? t('international') : (format.displayName(m.code, { type: 'region' }) ?? m.code))

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${t('label')}: ${nameOf(market)}`}
        className="flex items-center gap-1.5 text-white hover:text-white/80 transition-colors font-semibold cursor-pointer"
      >
        <span aria-hidden="true" className="text-[12px] leading-none">{market.flag}</span>
        <span className="text-[11px]">{nameOf(market)}</span>
        <ChevronDown size={11} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute left-0 top-[calc(100%+10px)] z-[60] w-[260px] p-1.5 rounded-xl bg-white shadow-[0_14px_34px_rgba(25,49,116,0.22)] ring-1 ring-[#193174]/10"
        >
          <div className="px-3 pt-1.5 pb-2">
            <span className="block text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#193174]/45">
              {t('choose')}
            </span>
            <span className="block text-[0.7rem] leading-snug text-[#193174]/45 mt-0.5">{t('hint')}</span>
          </div>
          <ul id={menuId} role="listbox" aria-label={t('choose')} className="list-none m-0 p-0">
            {markets.map((m) => {
              const active = m.code === market.code
              return (
                <li key={m.code} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => {
                      setMarket(m.code)
                      close()
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                      active ? 'bg-[#43791f]/10 text-[#43791f]' : 'text-[#193174] hover:bg-[#f7f5ef]'
                    }`}
                  >
                    <span aria-hidden="true" className="text-[1.1rem] leading-none">{m.flag}</span>
                    <span className="flex-1 flex flex-col leading-tight">
                      <span className={`text-[0.86rem] ${active ? 'font-bold' : 'font-semibold'}`}>{nameOf(m)}</span>
                      <span className="text-[0.68rem] font-medium text-[#193174]/45">
                        {m.currency} · {currencySymbol(m.currency, locale)}
                      </span>
                    </span>
                    {active && <Check size={15} />}
                  </button>
                  {/* a market with a site of its own links to it, so the old
                      "Brazil" shortcut in the bar is still one click away */}
                  {m.website && (
                    <a
                      href={m.website}
                      target="_blank"
                      rel="noopener"
                      className="flex items-center gap-1 ml-[2.6rem] mb-1 text-[0.7rem] font-semibold text-[#43791f] hover:underline"
                    >
                      {t('localSite')}
                      <ArrowRight size={11} className="-rotate-45" />
                    </a>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
