import { hasLocale } from 'next-intl'
import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'

import { LOCALE_COOKIE, routing, type Locale } from '@/i18n/routing'
import { countryFrom, localeForPlace, regionFrom } from '@/lib/i18n/detect'
import { DEFAULT_MARKETS, MARKET_COOKIE, marketForCountry } from '@/lib/i18n/markets'

/**
 * Runs before every page: next-intl's middleware, told where the visitor is.
 * next-intl handles the language in the URL but knows nothing about location,
 * so this adds two things, the way apple.com does by region:
 *
 *  1. Every page opens in the visitor's language — `/` and `/en` both go to
 *     `/mr` from Maharashtra, `/pt` from Brazil — until they pick one from the
 *     language menu, which wins from then on, wherever they are. Search engines
 *     are never moved off a language URL, or they could only index the one for
 *     their country.
 *  2. A visitor without a region cookie gets one — the market (currency,
 *     contact details) their country belongs to.
 *
 * The country is the one Vercel puts on the request (x-vercel-ip-country), and
 * the rules are in lib/i18n/config.ts. It is worked out afresh on each request,
 * with no call to the backend, so a changed location shows on the next page.
 *
 * In development, `?country=BR` (and `?country=IN&region=MH` for a state)
 * stands in for Vercel's headers.
 */

const DEV = process.env.NODE_ENV === 'development'
/** logs each decision and puts it in an x-locale-debug response header */
const DEBUG = DEV || process.env.LOCALE_DEBUG === '1'

/** a detected region is a guess, so it is re-checked monthly; a picked one lasts a year */
const DETECTED_MARKET_MAX_AGE = 60 * 60 * 24 * 30
/** the market that was detected, which tells it apart from one the visitor chose */
const DETECTED_COOKIE = 'NEXT_DETECTED'

const BOT = /bot|crawl|spider|slurp|externalhit|preview|lighthouse|whatsapp|embedly/i

/** next-intl's middleware, sending URLs without a language to `locale`. */
const intlMiddleware = (locale: Locale | null) =>
  createMiddleware({
    ...routing,
    defaultLocale: locale ?? routing.defaultLocale,
    // with no locale to go by, next-intl reads the browser's languages
    localeDetection: locale === null,
    // only the language menu may set the cookie — next-intl would otherwise also
    // store the language of any page visited, and that would outrank detection
    localeCookie: false,
    // the pages already carry hreflang links, with full language tags
    alternateLinks: false,
  })

/**
 * Whether a URL that names a language may be swapped for the visitor's own: a
 * person opening a page, not a crawler, and not the in-page navigation the
 * language menu uses.
 */
const isPageVisit = (request: NextRequest) =>
  request.headers.get('sec-fetch-dest') === 'document' && !BOT.test(request.headers.get('user-agent') ?? '')

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const urlLocale = pathname.split('/')[1]
  const hasLanguage = hasLocale(routing.locales, urlLocale)

  const standIn = DEV ? searchParams.get('country')?.toUpperCase() : undefined
  const country = standIn || countryFrom(request.headers)
  const region = standIn ? searchParams.get('region')?.toUpperCase() : regionFrom(request.headers)

  const pick = request.cookies.get(LOCALE_COOKIE)?.value
  const picked = hasLocale(routing.locales, pick) ? pick : null
  const locale = picked ?? localeForPlace(country, region)
  const mayMove = hasLanguage && !picked && isPageVisit(request)

  // the development stand-ins shouldn't follow the visitor into the redirect
  if (standIn && (!hasLanguage || mayMove)) {
    searchParams.delete('country')
    searchParams.delete('region')
  }

  let response: NextResponse
  if (mayMove && locale && locale !== urlLocale) {
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}${pathname.slice(urlLocale.length + 1)}`
    response = NextResponse.redirect(url)
  } else {
    response = intlMiddleware(locale)(request)
  }

  // a region the visitor chose themselves stays; one that was detected follows them
  const market = request.cookies.get(MARKET_COOKIE)?.value
  const recorded = request.cookies.get(DETECTED_COOKIE)?.value
  // until January 2027 this cookie was `<place>.<locale>.<market>.<day>`
  const lastDetected = recorded?.split('.')[2] ?? recorded
  const detected = marketForCountry(country, DEFAULT_MARKETS).code
  if (!market || (country && market === lastDetected && market !== detected)) {
    const options = { path: '/', maxAge: DETECTED_MARKET_MAX_AGE, sameSite: 'lax' } as const
    response.cookies.set(MARKET_COOKIE, detected, options)
    response.cookies.set(DETECTED_COOKIE, detected, { ...options, httpOnly: true })
  }

  // these depend on who is asking, so no cache may hand them to someone else
  const redirected = response.headers.has('location')
  if (redirected || response.headers.has('set-cookie')) {
    response.headers.set('Cache-Control', 'private, no-store')
  }
  if (redirected) response.headers.set('Vary', 'X-Vercel-IP-Country, Accept-Language, Cookie')

  if (DEBUG) {
    const source = picked ? 'picked' : locale ? 'country' : 'browser'
    const decision = `country=${country ?? '-'} region=${region ?? '-'} locale=${locale ?? '-'} source=${source} market=${detected}`
    response.headers.set('x-locale-debug', decision)
    console.log(`[locale] ${pathname} ${decision} -> ${response.headers.get('location') ?? 'no redirect'}`)
  }
  return response
}

export const config = {
  // everything except Next internals, API routes, the staff portal (which has no
  // languages) and files with an extension
  // (the logo, hero photo, world map and brand film in /public)
  matcher: ['/((?!_next|api|portal(?:/|$)|.*\\..*).*)'],
}
