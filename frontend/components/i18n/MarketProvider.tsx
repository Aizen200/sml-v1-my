'use client'

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react'

import { MARKET_COOKIE, contactFor, defaultMarket, type Market } from '@/lib/i18n/markets'

/** a year, matching the language choice */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365
const CHANGE_EVENT = 'sml:market-change'

/*
 * The market lives in a cookie: the proxy sets it from the visitor's location
 * on their first request, and the region selector overwrites it. Pages are
 * pre-rendered once for everyone, so the server can't know it — it renders the
 * default market and the browser switches to the visitor's on hydration.
 * useSyncExternalStore does exactly that without a hydration mismatch.
 */
function readCookie(): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${MARKET_COOKIE}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  // another tab picking a region updates this one when it is next focused
  window.addEventListener('focus', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('focus', onChange)
  }
}

function writeCookie(code: string) {
  document.cookie = `${MARKET_COOKIE}=${encodeURIComponent(code)}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

interface MarketApi {
  markets: Market[]
  market: Market
  /** the market's contact details, head office filling any gaps */
  contact: ReturnType<typeof contactFor>
  setMarket: (code: string) => void
}

const MarketContext = createContext<MarketApi | null>(null)

export default function MarketProvider({
  markets,
  children,
}: {
  markets: Market[]
  children: React.ReactNode
}) {
  const code = useSyncExternalStore(subscribe, readCookie, () => null)
  const market = markets.find((m) => m.code === code) ?? defaultMarket(markets)
  const setMarket = useCallback((next: string) => writeCookie(next), [])

  const value = useMemo(
    () => ({ markets, market, contact: contactFor(market), setMarket }),
    [markets, market, setMarket],
  )
  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>
}

export function useMarket(): MarketApi {
  const value = useContext(MarketContext)
  if (!value) throw new Error('useMarket must be called inside <MarketProvider>')
  return value
}
