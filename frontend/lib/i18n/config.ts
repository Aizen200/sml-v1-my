/**
 * Locale configuration shared by the proxy, the server pages and the client
 * language switcher. Nothing in here may import a dictionary — this file ends
 * up in the client bundle and the proxy, and both should stay small.
 *
 * To add a language: add its code to LOCALES, give it an entry in LOCALE_META,
 * map its countries in COUNTRY_LOCALE (or its states in REGION_LOCALE), and add
 * a dictionary under lib/i18n/dictionaries — the type checker then lists every
 * missing string. A new script also needs its font in app/[lang]/layout.tsx.
 */

export const LOCALES = ['en', 'hi', 'mr', 'gu', 'pt', 'es'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

/** Set only when the visitor picks a language themselves — it then outranks detection. */
export const LOCALE_COOKIE = 'NEXT_LOCALE'

export const LOCALE_META: Record<
  Locale,
  {
    /** the language's name in itself — what a reader of it looks for in a list */
    native: string
    /** the name in English, for screen readers and tooltips */
    english: string
    /** BCP 47 tag for <html lang> and hreflang */
    tag: string
    /** two-letter label for the compact switcher */
    short: string
  }
> = {
  en: { native: 'English', english: 'English', tag: 'en', short: 'EN' },
  hi: { native: 'हिन्दी', english: 'Hindi', tag: 'hi-IN', short: 'हि' },
  mr: { native: 'मराठी', english: 'Marathi', tag: 'mr-IN', short: 'म' },
  gu: { native: 'ગુજરાતી', english: 'Gujarati', tag: 'gu-IN', short: 'ગુ' },
  pt: { native: 'Português', english: 'Portuguese', tag: 'pt-BR', short: 'PT' },
  es: { native: 'Español', english: 'Spanish', tag: 'es', short: 'ES' },
}

/**
 * Countries whose visitors land on a language other than English, keyed by
 * ISO 3166-1 alpha-2 code as the CDN reports it. Anywhere not listed falls
 * through to the browser's Accept-Language, then to English.
 */
export const COUNTRY_LOCALE: Record<string, Locale> = {
  // India — the home market
  IN: 'hi',
  // Portuguese-speaking — Brazil is where the overseas office is
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
  // Spanish-speaking
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es',
  GT: 'es', CU: 'es', BO: 'es', DO: 'es', HN: 'es', PY: 'es', SV: 'es', NI: 'es',
  CR: 'es', PA: 'es', UY: 'es', PR: 'es',
}

/**
 * States whose visitors get their own language rather than the country's,
 * keyed `<country>-<subdivision>` with the ISO 3166-2 code the CDN reports
 * (Vercel's x-vercel-ip-country-region, Cloudflare's cf-region-code). This is
 * checked before COUNTRY_LOCALE, so the rest of India still lands on Hindi.
 */
export const REGION_LOCALE: Record<string, Locale> = {
  'IN-MH': 'mr', // Maharashtra
  'IN-GJ': 'gu', // Gujarat
  'IN-DH': 'gu', // Dadra and Nagar Haveli and Daman and Diu
}

export const hasLocale = (value: string | undefined | null): value is Locale =>
  !!value && (LOCALES as readonly string[]).includes(value)

/** The locale a path starts with, if any — `/pt/products` → `pt`. */
export function localeFromPath(pathname: string): Locale | null {
  const first = pathname.split('/')[1]
  return hasLocale(first) ? first : null
}

/**
 * Prefix an in-site path with a locale. Hash-only links (`#faq`) are left
 * alone — they point inside the page already open.
 */
export function localizePath(path: string, lang: Locale): string {
  if (path.startsWith('#') || /^[a-z]+:/i.test(path)) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  // "/" and "/#contact" both mean the homepage
  if (clean === '/') return `/${lang}`
  if (clean.startsWith('/#')) return `/${lang}${clean.slice(1)}`
  return `/${lang}${clean}`
}

/** Swap the locale at the head of a path — what the switcher does to the current URL. */
export function switchLocaleInPath(pathname: string, lang: Locale): string {
  const current = localeFromPath(pathname)
  const rest = current ? pathname.slice(current.length + 1) : pathname
  return `/${lang}${rest === '/' ? '' : rest}`
}

/** Fill `{name}` placeholders in a dictionary string. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}
