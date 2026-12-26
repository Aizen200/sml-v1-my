/**
 * Regional configuration — the "market" a visitor buys in, as opposed to the
 * language they read. A market sets the currency prices are shown in, the
 * contact details the site offers, and the language a visitor from there lands
 * on by default.
 *
 * These are the site's fallback values, used whenever the API can't be
 * reached. The live values are in the backend (`GET /api/markets`; seeded from
 * backend/prisma/data/markets.json, edited with `PUT /api/markets/:code`).
 *
 * Shared by the proxy, server pages and client components — keep it free of
 * imports that pull in messages or server-only code.
 */

import type { Locale } from '@/i18n/routing'

export interface Market {
  /** ISO country code, or INTL for everywhere without a market of its own */
  code: string
  /** emoji flag for the selector */
  flag: string
  /** ISO 4217 code prices are shown in */
  currency: string
  /** language a visitor from this market lands on when nothing else decides */
  defaultLocale: Locale
  /** countries served by this market (ISO 3166-1 alpha-2) */
  countries: string[]
  /** contact details; any left out fall back to the head office's */
  phone?: string | null
  phoneHref?: string | null
  email?: string | null
  address?: string[] | null
  /** a separate local website, linked from the selector */
  website?: string | null
  /** the market for countries no other market lists */
  isDefault?: boolean
}

/** Set by the proxy on a visitor's first request, and by the region selector. */
export const MARKET_COOKIE = 'NEXT_MARKET'

const HEAD_OFFICE = {
  phone: '+91 22 4345 2222',
  phoneHref: 'tel:+912243452222',
  email: 'sml@sml-ltd.com',
  address: [
    '404/405, 604/605, 349,',
    'Business Point, Western Express Highway,',
    'Andheri (E), Mumbai 400069',
  ],
}

export const DEFAULT_MARKETS: Market[] = [
  {
    code: 'IN',
    flag: '🇮🇳',
    currency: 'INR',
    defaultLocale: 'hi',
    countries: ['IN'],
    ...HEAD_OFFICE,
  },
  {
    code: 'BR',
    flag: '🇧🇷',
    currency: 'BRL',
    defaultLocale: 'pt',
    countries: ['BR'],
    // the Campinas office's own contact details aren't published here yet, so
    // the head office answers and the selector links to the Brazilian site
    website: 'https://sml-ltd.com.br/',
  },
  {
    code: 'US',
    flag: '🇺🇸',
    currency: 'USD',
    defaultLocale: 'en',
    countries: ['US', 'PR'],
    ...HEAD_OFFICE,
  },
  {
    // the countries that use the euro, not the whole EU
    code: 'EU',
    flag: '🇪🇺',
    currency: 'EUR',
    defaultLocale: 'en',
    countries: [
      'AT', 'BE', 'BG', 'CY', 'DE', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR',
      'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PT', 'SI', 'SK',
    ],
    ...HEAD_OFFICE,
  },
  {
    code: 'INTL',
    flag: '🌐',
    currency: 'USD',
    defaultLocale: 'en',
    countries: [],
    isDefault: true,
    ...HEAD_OFFICE,
  },
]

/** The head office details, for any market that leaves a field empty. */
export const FALLBACK_CONTACT = HEAD_OFFICE

export function defaultMarket(markets: Market[]): Market {
  return markets.find((m) => m.isDefault) ?? markets[markets.length - 1]
}

/** The market a country belongs to — `BR` → Brazil, `DE` → International. */
export function marketForCountry(country: string | null | undefined, markets: Market[]): Market {
  return (country && markets.find((m) => m.countries.includes(country))) || defaultMarket(markets)
}

/** A market's contact details with the head office filling any gaps. */
export function contactFor(market: Market) {
  return {
    phone: market.phone || FALLBACK_CONTACT.phone,
    phoneHref: market.phoneHref || FALLBACK_CONTACT.phoneHref,
    email: market.email || FALLBACK_CONTACT.email,
    address: market.address?.length ? market.address : FALLBACK_CONTACT.address,
  }
}
