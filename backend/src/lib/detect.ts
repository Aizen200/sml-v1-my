import type { Request } from 'express'

import type { Catalog } from './catalog.js'
import { countryFromIp } from './ipinfo.js'

const COUNTRY_HEADERS = ['x-vercel-ip-country', 'cf-ipcountry', 'cloudfront-viewer-country']
const REGION_HEADERS = ['x-vercel-ip-country-region', 'cf-region-code', 'cloudfront-viewer-country-region']

function firstHeader(req: Request, names: string[], valid: RegExp): string | null {
  for (const name of names) {
    const value = req.get(name)
    if (value && valid.test(value)) return value.toUpperCase()
  }
  return null
}

/** The supported locale the browser ranks highest — `mr-IN,en;q=0.8` → `mr`. */
export function localeFromAcceptLanguage(header: string | undefined, supported: Set<string>): string | null {
  if (!header) return null
  const ranked = header
    .split(',')
    .map((part, index) => {
      const [range, ...params] = part.trim().split(';')
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
      const weight = q ? Number.parseFloat(q.slice(2)) : 1
      return { lang: range.split('-')[0].toLowerCase(), weight: Number.isNaN(weight) ? 0 : weight, index }
    })
    .filter((e) => e.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.index - b.index)
  return ranked.find((e) => supported.has(e.lang))?.lang ?? null
}

export interface DetectInput {
  /** a language the visitor already picked (the site's NEXT_LOCALE cookie) */
  preferred?: string | null
  /** explicit overrides — for testing, or when the caller already knows */
  country?: string | null
  region?: string | null
  ip?: string | null
}

export interface Detection {
  locale: string
  /** the market (regional configuration) the visitor's country belongs to */
  market: string
  /** which rule decided */
  reason: 'preferred' | 'region' | 'country' | 'browser' | 'default'
  country: string | null
  region: string | null
  /** where the country came from */
  countrySource: 'query' | 'header' | 'ipinfo' | 'none'
}

/**
 * Decides the language for a visitor, in the same order as the website:
 * their own pick → their state → their country → their browser → the default.
 */
export async function detect(req: Request, input: DetectInput, catalog: Catalog): Promise<Detection> {
  const supported = new Set(catalog.locales.map((l) => l.code))

  let country = input.country?.toUpperCase() ?? null
  let region = input.region?.toUpperCase() ?? null
  let countrySource: Detection['countrySource'] = country ? 'query' : 'none'

  if (!country) {
    country = firstHeader(req, COUNTRY_HEADERS, /^(?!XX$|T1$)[A-Z]{2}$/i)
    if (country) {
      countrySource = 'header'
      region = region ?? firstHeader(req, REGION_HEADERS, /^[A-Z0-9]{1,3}$/i)
    }
  }
  const marketOf = (c: string | null) =>
    (c && catalog.marketByCountry.get(c)) || catalog.defaultMarket

  // the visitor's own pick wins outright — no need to spend an IPinfo lookup on it
  if (input.preferred && supported.has(input.preferred)) {
    return {
      locale: input.preferred,
      market: marketOf(country),
      reason: 'preferred',
      country,
      region,
      countrySource,
    }
  }

  if (!country) {
    // req.ip honours X-Forwarded-For only when TRUST_PROXY is on
    country = await countryFromIp(input.ip ?? req.ip ?? null)
    if (country) countrySource = 'ipinfo'
  }

  const base = { market: marketOf(country), country, region, countrySource }

  if (country && region) {
    const byRegion = catalog.byRegion.get(`${country}-${region}`)
    if (byRegion) return { locale: byRegion, reason: 'region', ...base }
  }
  if (country) {
    const byCountry = catalog.byCountry.get(country)
    if (byCountry) return { locale: byCountry, reason: 'country', ...base }
  }
  const browser = localeFromAcceptLanguage(req.get('accept-language'), supported)
  if (browser) return { locale: browser, reason: 'browser', ...base }

  return { locale: catalog.defaultLocale, reason: 'default', ...base }
}
