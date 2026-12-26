import 'server-only'
import { cache } from 'react'

import { API_URL } from '@/lib/api'
import type { Locale } from '@/i18n/routing'
import { DEFAULT_MARKETS, type Market } from './markets'

/**
 * Server-side reads from the backend. Each one is cached by Next for
 * REVALIDATE seconds, so pages stay pre-rendered and pick up edits made in the
 * database within a minute. Every call gives up quickly and returns null on
 * any failure — the caller then falls back to the copy bundled with the site,
 * so a backend outage (or a build with no backend running) never breaks a page.
 */
const REVALIDATE = 60
const TIMEOUT_MS = 3000

async function getJson<T>(path: string, tag: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      next: { revalidate: REVALIDATE, tags: [tag] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    return null
  }
}

/** One language's dictionary as stored in the database, or null. */
export async function fetchDictionary(lang: Locale): Promise<unknown | null> {
  const data = await getJson<{ content?: unknown }>(`/api/translations/${lang}`, `dictionary:${lang}`)
  return data?.content && typeof data.content === 'object' ? data.content : null
}

/** The markets (regional configuration) from the database, or the bundled defaults. */
export const getMarkets = cache(async (): Promise<Market[]> => {
  const data = await getJson<{ markets?: Market[] }>('/api/markets', 'markets')
  return Array.isArray(data?.markets) && data.markets.length > 0 ? data.markets : DEFAULT_MARKETS
})
