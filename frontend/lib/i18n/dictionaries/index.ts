import 'server-only'
import { cache } from 'react'

import type { Locale } from '../config'
import { DEFAULT_MARKETS, type Market } from '../markets'
import { mergeShape } from '../merge'
import { fetchDictionary, fetchMarkets } from '../remote'
import en, { type Dictionary } from './en'
import hi from './hi'
import mr from './mr'
import gu from './gu'
import pt from './pt'
import es from './es'

export type { Dictionary }

/**
 * The copy bundled with the site. It is the fallback when the backend can't be
 * reached, and the shape the database copy is laid over.
 */
const BUNDLED: Record<Locale, Dictionary> = { en, hi, mr, gu, pt, es }

/**
 * A language's copy: the backend's (database) version laid over the bundled
 * one. Anything the database lacks — say a key added in code since the last
 * seed — shows the bundled text instead of breaking the page.
 *
 * Server components only: client components get the active dictionary through
 * `useI18n()`, so neither the bundled languages nor this fetch reach the browser.
 * `cache` makes every component on one page share a single lookup.
 */
export const getDictionary = cache(async (lang: Locale): Promise<Dictionary> => {
  const remote = await fetchDictionary(lang)
  return remote ? mergeShape(BUNDLED[lang], remote) : BUNDLED[lang]
})

/** The markets from the backend, or the bundled defaults if it can't be reached. */
export const getMarkets = cache(async (): Promise<Market[]> => (await fetchMarkets()) ?? DEFAULT_MARKETS)
