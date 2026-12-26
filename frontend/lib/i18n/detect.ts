import type { Locale } from '@/i18n/routing'
import { COUNTRY_LOCALE, REGION_LOCALE } from './config'

/**
 * The country the request came from, as the hosting edge reports it. Vercel,
 * Cloudflare and CloudFront each stamp their own header; whichever is present
 * wins. Locally none are, so next-intl goes by the browser language.
 */
const GEO_HEADERS = ['x-vercel-ip-country', 'cf-ipcountry', 'cloudfront-viewer-country']

/**
 * The state or province within that country (ISO 3166-2 subdivision, e.g. MH
 * for Maharashtra). Vercel sends it by default; Cloudflare only once "Add
 * visitor location headers" is turned on under Managed Transforms.
 */
const REGION_HEADERS = ['x-vercel-ip-country-region', 'cf-region-code', 'cloudfront-viewer-country-region']

export function countryFrom(headers: Headers): string | null {
  for (const name of GEO_HEADERS) {
    const value = headers.get(name)
    // Cloudflare sends XX for unknown and T1 for Tor
    if (value && /^[A-Z]{2}$/i.test(value) && !/^(XX|T1)$/i.test(value)) {
      return value.toUpperCase()
    }
  }
  return null
}

export function regionFrom(headers: Headers): string | null {
  for (const name of REGION_HEADERS) {
    const value = headers.get(name)
    if (value && /^[A-Z0-9]{1,3}$/i.test(value)) return value.toUpperCase()
  }
  return null
}

/**
 * The language of the place a visitor is browsing from: their state's if it has
 * one (Maharashtra → Marathi), otherwise their country's. Null when neither is
 * listed — next-intl then goes by the browser's own languages.
 */
export function localeForPlace(country?: string | null, region?: string | null): Locale | null {
  if (!country) return null
  return REGION_LOCALE[`${country}-${region}`] ?? COUNTRY_LOCALE[country] ?? null
}
