import { COUNTRY_LOCALE, DEFAULT_LOCALE, REGION_LOCALE, hasLocale, type Locale } from './config'

/**
 * The country the request came from, as the hosting edge reports it. Vercel,
 * Cloudflare and CloudFront each stamp their own header; whichever is present
 * wins. Locally none are, so detection falls through to the browser language.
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
 * The supported locale the browser asks for first, by q-weight.
 * "pt-BR,pt;q=0.9,en;q=0.8" → pt. Region subtags are ignored, so en-IN and
 * en-GB both land on en.
 */
export function localeFromAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null

  const ranked = header
    .split(',')
    .map((part, index) => {
      const [range, ...params] = part.trim().split(';')
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
      const weight = q ? Number.parseFloat(q.slice(2)) : 1
      return { lang: range.split('-')[0].toLowerCase(), weight: Number.isNaN(weight) ? 0 : weight, index }
    })
    .filter((entry) => entry.weight > 0)
    // a stable sort on weight, so equal weights keep the browser's own order
    .sort((a, b) => b.weight - a.weight || a.index - b.index)

  for (const { lang } of ranked) {
    if (hasLocale(lang)) return lang
  }
  return null
}

/**
 * Which language a visitor without a locale in the URL should get:
 *
 *   1. the one they picked before (cookie)
 *   2. the language of the state they are browsing from (Maharashtra → Marathi)
 *   3. the language of the country they are browsing from
 *   4. the first supported language their browser asks for
 *   5. English
 */
export function detectLocale({
  cookie,
  country,
  region,
  acceptLanguage,
}: {
  cookie?: string | null
  country?: string | null
  region?: string | null
  acceptLanguage?: string | null
}): Locale {
  if (hasLocale(cookie)) return cookie
  if (country && region && REGION_LOCALE[`${country}-${region}`]) {
    return REGION_LOCALE[`${country}-${region}`]
  }
  if (country && COUNTRY_LOCALE[country]) return COUNTRY_LOCALE[country]
  return localeFromAcceptLanguage(acceptLanguage ?? null) ?? DEFAULT_LOCALE
}
