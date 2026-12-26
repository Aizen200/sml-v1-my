import { hasLocale } from 'next-intl'
import createMiddleware from 'next-intl/middleware'
import type { NextRequest } from 'next/server'

import { LOCALE_COOKIE, routing, type Locale } from '@/i18n/routing'
import { API_URL } from '@/lib/api'
import { countryFrom, localeForPlace, regionFrom } from '@/lib/i18n/detect'
import { DEFAULT_MARKETS, MARKET_COOKIE, marketForCountry } from '@/lib/i18n/markets'

/**
 * Runs before every page: next-intl's middleware, told where the visitor is.
 * next-intl handles the language in the URL but knows nothing about location,
 * so this adds two things, the way apple.com does by region:
 *
 *  1. A URL without a language (`/`, `/products`) is redirected to the right
 *     one — `/mr` from Maharashtra, `/pt` from Brazil.
 *  2. A visitor without a region cookie gets one — the market (currency,
 *     contact details) their country belongs to.
 *
 * Both answers come from the backend's /api/detect, asked once per visitor:
 * after that the cookies answer, so the backend isn't called on every page. If
 * the backend is slow or down, the same rules run here from the bundled
 * config, so a visitor is never stuck waiting on it.
 *
 * In development, `?country=BR` (and `?country=IN&region=MH` for a state)
 * stands in for the CDN's geo headers.
 */

/**
 * A first-visit redirect shouldn't wait longer than this on the backend. In
 * development the backend looks up this machine's own location, often through
 * a VPN, so it gets longer.
 */
const DETECT_TIMEOUT_MS = process.env.NODE_ENV === 'production' ? 800 : 3500
/** a detected region is a guess, so it is re-checked monthly; a picked one lasts a year */
const DETECTED_MARKET_MAX_AGE = 60 * 60 * 24 * 30

/** headers the backend needs to see the visitor as this server saw them */
const FORWARDED = [
  'accept-language',
  'x-forwarded-for',
  'x-real-ip',
  'x-vercel-ip-country',
  'x-vercel-ip-country-region',
  'cf-ipcountry',
  'cf-region-code',
  'cloudfront-viewer-country',
  'cloudfront-viewer-country-region',
]

interface Visitor {
  /** null leaves the choice to next-intl, which reads the browser's languages */
  locale: Locale | null
  market: string
}

async function detectVisitor(request: NextRequest): Promise<Visitor> {
  const { searchParams } = request.nextUrl
  const dev = process.env.NODE_ENV !== 'production'
  const devCountry = dev ? searchParams.get('country')?.toUpperCase() : undefined
  const devRegion = dev ? searchParams.get('region')?.toUpperCase() : undefined
  const preferred = request.cookies.get(LOCALE_COOKIE)?.value

  // 1. ask the backend
  try {
    const params = new URLSearchParams()
    if (preferred) params.set('preferred', preferred)
    if (devCountry) params.set('country', devCountry)
    if (devCountry && devRegion) params.set('region', devRegion)

    const headers = new Headers()
    for (const name of FORWARDED) {
      const value = request.headers.get(name)
      if (value) headers.set(name, value)
    }

    const res = await fetch(`${API_URL}/api/detect?${params}`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(DETECT_TIMEOUT_MS),
    })
    if (res.ok) {
      const data = (await res.json()) as { locale?: string; market?: string }
      if (hasLocale(routing.locales, data.locale) && data.market) return { locale: data.locale, market: data.market }
    }
  } catch {
    // timed out or unreachable — fall through to the local rules
  }

  // 2. the same rules, from the config bundled with the site
  const country = devCountry || countryFrom(request.headers)
  const region = devCountry ? devRegion : regionFrom(request.headers)
  return {
    locale: hasLocale(routing.locales, preferred) ? preferred : localeForPlace(country, region),
    market: marketForCountry(country, DEFAULT_MARKETS).code,
  }
}

/** next-intl's middleware, sending URLs without a language to `locale`. */
const intlMiddleware = (locale: Locale | null) =>
  createMiddleware({
    ...routing,
    defaultLocale: locale ?? routing.defaultLocale,
    localeDetection: locale === null,
    // only the language menu may set the cookie — next-intl would otherwise also
    // store the language of any page visited, and that would outrank detection
    localeCookie: false,
    // the pages already carry hreflang links, with full language tags
    alternateLinks: false,
  })

export async function proxy(request: NextRequest) {
  const hasLanguage = hasLocale(routing.locales, request.nextUrl.pathname.split('/')[1])
  const hasMarket = request.cookies.has(MARKET_COOKIE)

  // the common case: language in the URL, region already known — nothing to detect
  if (hasLanguage && hasMarket) return intlMiddleware(null)(request)

  const visitor = await detectVisitor(request)
  if (!hasLanguage) {
    // the development stand-ins shouldn't follow the visitor into the redirect
    request.nextUrl.searchParams.delete('country')
    request.nextUrl.searchParams.delete('region')
  }

  const response = intlMiddleware(visitor.locale)(request)
  // the redirect depends on who is asking, so a shared cache must not reuse it
  if (!hasLanguage) response.headers.set('Vary', 'Accept-Language, Cookie')

  if (!hasMarket) {
    response.cookies.set(MARKET_COOKIE, visitor.market, {
      path: '/',
      maxAge: DETECTED_MARKET_MAX_AGE,
      sameSite: 'lax',
    })
  }
  return response
}

export const config = {
  // everything except Next internals, API routes and files with an extension
  // (the logo, hero photo, world map and brand film in /public)
  matcher: ['/((?!_next|api|.*\\..*).*)'],
}
