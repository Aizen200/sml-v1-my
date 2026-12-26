import { hasLocale } from 'next-intl'
import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'

import { LOCALE_COOKIE, routing, type Locale } from '@/i18n/routing'
import { API_URL } from '@/lib/api'
import { countryFrom, localeForPlace, regionFrom } from '@/lib/i18n/detect'
import { DEFAULT_MARKETS, MARKET_COOKIE, marketForCountry } from '@/lib/i18n/markets'

/**
 * Runs before every page: next-intl's middleware, told where the visitor is.
 * next-intl handles the language in the URL but knows nothing about location,
 * so this adds two things, the way apple.com does by region:
 *
 *  1. Every page opens in the visitor's language — `/` and `/en` both go to
 *     `/mr` from Maharashtra, `/pt` from Brazil — until they pick one from the
 *     language menu, which wins for as long as they stay in that country. Search engines are never moved
 *     off a language URL, or they could only index the one for their country.
 *  2. A visitor without a region cookie gets one — the market (currency,
 *     contact details) their country belongs to.
 *
 * Both answers come from the backend's /api/detect and are remembered in a
 * cookie with the place they were for, so the backend is asked again only when
 * the visitor's place changes, or once a day. If the backend is slow or down,
 * the same rules run here from the bundled config, so a visitor is never stuck
 * waiting on it.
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

/** what was detected, and for where: `<place>.<locale>.<market>.<day>` */
const DETECTED_COOKIE = 'NEXT_DETECTED'
/** the place recorded for the development stand-ins, so they last past the redirect */
const STAND_IN = 'test'
const STAND_IN_MAX_AGE = 60 * 10

const BOT = /bot|crawl|spider|slurp|externalhit|preview|lighthouse|whatsapp|embedly/i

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
  /** false when the backend didn't answer, so the next page asks it again */
  fromBackend: boolean
}

async function detectVisitor(request: NextRequest, preferred?: Locale): Promise<Visitor> {
  const { searchParams } = request.nextUrl
  const dev = process.env.NODE_ENV !== 'production'
  const devCountry = dev ? searchParams.get('country')?.toUpperCase() : undefined
  const devRegion = dev ? searchParams.get('region')?.toUpperCase() : undefined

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
      if (hasLocale(routing.locales, data.locale) && data.market) {
        return { locale: data.locale, market: data.market, fromBackend: true }
      }
    }
  } catch {
    // timed out or unreachable — fall through to the local rules
  }

  // 2. the same rules, from the config bundled with the site
  const country = devCountry || countryFrom(request.headers)
  const region = devCountry ? devRegion : regionFrom(request.headers)
  return {
    locale: preferred ?? localeForPlace(country, region),
    market: marketForCountry(country, DEFAULT_MARKETS).code,
    fromBackend: false,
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

interface Detected {
  place: string
  locale: Locale
  market: string
  day: string
}

function readDetected(request: NextRequest): Detected | null {
  const [place, locale, market, day] = request.cookies.get(DETECTED_COOKIE)?.value.split('.') ?? []
  return hasLocale(routing.locales, locale) && market && day ? { place, locale, market, day } : null
}

/**
 * Whether a URL that names a language may be swapped for the visitor's own: a
 * person opening a page, not a crawler, and not the in-page navigation the
 * language menu uses.
 */
const isPageVisit = (request: NextRequest) =>
  request.headers.get('sec-fetch-dest') === 'document' && !BOT.test(request.headers.get('user-agent') ?? '')

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const urlLocale = pathname.split('/')[1]
  const hasLanguage = hasLocale(routing.locales, urlLocale)
  const market = request.cookies.get(MARKET_COOKIE)?.value
  const last = readDetected(request)
  const country = countryFrom(request.headers)

  // a pick holds in the country it was made in: `last` was recorded on the page
  // the menu was used from, so a different country (or no record) retires it
  const pick = request.cookies.get(LOCALE_COOKIE)?.value
  const sameCountry = last !== null && (last.place === STAND_IN || last.place.split('-')[0] === (country ?? ''))
  const picked = sameCountry && hasLocale(routing.locales, pick) ? pick : undefined
  const mayMove = hasLanguage && !picked && isPageVisit(request)

  // language in the URL, region known, and nobody to move — nothing to detect
  if (hasLanguage && market && !mayMove) return intlMiddleware(null)(request)

  const dev = process.env.NODE_ENV !== 'production'
  const standIn = dev && searchParams.has('country')
  const place = standIn ? STAND_IN : country ? `${country}-${regionFrom(request.headers) ?? ''}` : ''
  const day = String(Math.floor(Date.now() / 86_400_000))

  const remembered =
    last && !picked && !standIn && last.day === day &&
    // with no place header, development asks every time so a VPN switch shows
    ((dev && last.place === STAND_IN) || (last.place === place && (place !== '' || !dev)))
  const visitor: Visitor = remembered
    ? { locale: last.locale, market: last.market, fromBackend: false }
    : await detectVisitor(request, picked)

  // the development stand-ins shouldn't follow the visitor into the redirect
  if (standIn && (!hasLanguage || mayMove)) {
    searchParams.delete('country')
    searchParams.delete('region')
  }

  let response: NextResponse
  if (mayMove && visitor.locale && visitor.locale !== urlLocale) {
    const url = request.nextUrl.clone()
    url.pathname = `/${visitor.locale}${pathname.slice(urlLocale.length + 1)}`
    response = NextResponse.redirect(url)
  } else {
    response = intlMiddleware(visitor.locale)(request)
  }
  // a redirect depends on who is asking, so no cache may reuse it
  if (response.headers.has('location')) {
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('Vary', 'Accept-Language, Cookie')
  }

  // a region the visitor chose themselves stays; one that was detected follows them
  if (!market || (last && market === last.market && market !== visitor.market)) {
    response.cookies.set(MARKET_COOKIE, visitor.market, {
      path: '/',
      maxAge: DETECTED_MARKET_MAX_AGE,
      sameSite: 'lax',
    })
  }
  if (!picked && !remembered) {
    // the place is always recorded, but day 0 makes the next page ask the backend again
    const asked = visitor.fromBackend || standIn
    const value = [place, visitor.locale ?? routing.defaultLocale, visitor.market, asked ? day : '0'].join('.')
    response.cookies.set(DETECTED_COOKIE, value, {
      path: '/',
      maxAge: standIn ? STAND_IN_MAX_AGE : DETECTED_MARKET_MAX_AGE,
      sameSite: 'lax',
      httpOnly: true,
    })
    if (pick) response.cookies.delete(LOCALE_COOKIE)
  }
  return response
}

export const config = {
  // everything except Next internals, API routes and files with an extension
  // (the logo, hero photo, world map and brand film in /public)
  matcher: ['/((?!_next|api|.*\\..*).*)'],
}
