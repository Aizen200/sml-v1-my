'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useId, useRef, useState } from 'react'

import { useDismiss } from '@/hooks/useDismiss'

import {
  LOCALE_COOKIE,
  LOCALE_META,
  LOCALES,
  switchLocaleInPath,
  type Locale,
} from '@/lib/i18n/config'
import { Check, ChevronDown, Globe } from '@/components/ui/icons'
import { useI18n } from './I18nProvider'

/** a year — long enough that a returning visitor keeps their pick */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** the proxy reads this on every unprefixed visit and skips detection */
function rememberLocale(lang: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${lang}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`
}

/**
 * The language menu. Picking a language stores it in a cookie, which outranks
 * region detection from then on, and reopens the same page in that language —
 * same path, query and hash.
 *
 * `bar` sits in the dark announcement strip and opens downward; `footer` sits
 * at the foot of the page and opens upward.
 */
export default function LanguageSwitcher({ variant = 'bar' }: { variant?: 'bar' | 'footer' }) {
  const { lang, t } = useI18n()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const menuId = useId()

  useDismiss(root, open, useCallback(() => setOpen(false), []))

  const choose = (next: Locale) => {
    setOpen(false)
    rememberLocale(next)
    if (next === lang) return
    const { search, hash } = window.location
    // a full load, not a client transition: the root layout (and <html lang>) changes with the locale
    window.location.assign(`${switchLocaleInPath(pathname, next)}${search}${hash}`)
  }

  const isBar = variant === 'bar'

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${t.language.label}: ${LOCALE_META[lang].english}`}
        className={
          isBar
            ? 'flex items-center gap-1.5 text-white/80 hover:text-white transition-colors font-medium cursor-pointer'
            : 'flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white/40 transition-colors cursor-pointer'
        }
      >
        <Globe size={isBar ? 12 : 14} />
        <span className="text-[11px] sm:text-[0.8rem]">
          {isBar ? (
            <>
              <span className="sm:hidden">{LOCALE_META[lang].short}</span>
              <span className="hidden sm:inline text-[11px]">{LOCALE_META[lang].native}</span>
            </>
          ) : (
            LOCALE_META[lang].native
          )}
        </span>
        <ChevronDown size={isBar ? 11 : 13} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          id={menuId}
          role="listbox"
          aria-label={t.language.choose}
          className={`absolute z-[60] min-w-[180px] list-none m-0 p-1.5 rounded-xl bg-white shadow-[0_14px_34px_rgba(25,49,116,0.22)] ring-1 ring-[#193174]/10 ${
            isBar ? 'right-0 top-[calc(100%+10px)]' : 'left-0 bottom-[calc(100%+10px)]'
          }`}
        >
          <li className="px-3 pt-1.5 pb-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#193174]/45">
            {t.language.choose}
          </li>
          {LOCALES.map((code) => {
            const active = code === lang
            return (
              <li key={code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => choose(code)}
                  lang={LOCALE_META[code].tag}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left text-[0.86rem] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#43791f]/10 text-[#43791f] font-bold'
                      : 'text-[#193174] hover:bg-[#f7f5ef] font-semibold'
                  }`}
                >
                  <span className="flex flex-col leading-tight">
                    <span>{LOCALE_META[code].native}</span>
                    {code !== 'en' && (
                      <span className="text-[0.68rem] font-medium text-[#193174]/45">
                        {LOCALE_META[code].english}
                      </span>
                    )}
                  </span>
                  {active && <Check size={15} />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
