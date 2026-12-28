/**
 * What next-intl doesn't cover: how each language is labelled, and which country
 * or state gets which language. The language list itself is in i18n/routing.ts.
 *
 * This file ends up in the client bundle and the proxy, so nothing in here may
 * import messages.
 */

import type { Locale } from '@/i18n/routing'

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
  fr: { native: 'Français', english: 'French', tag: 'fr', short: 'FR' },
  de: { native: 'Deutsch', english: 'German', tag: 'de', short: 'DE' },
  nl: { native: 'Nederlands', english: 'Dutch', tag: 'nl', short: 'NL' },
  ru: { native: 'Русский', english: 'Russian', tag: 'ru', short: 'RU' },
}

/**
 * Countries whose visitors land on a set language, keyed by
 * ISO 3166-1 alpha-2 code as the CDN reports it. Anywhere not listed falls
 * through to the browser's Accept-Language, then to English.
 */
export const COUNTRY_LOCALE: Record<string, Locale> = {
  // India — English, whatever the browser's language; some states have their own below
  IN: 'en',
  // the USA — the same
  US: 'en',
  // Portuguese-speaking — Brazil is where the overseas office is
  BR: 'pt', PT: 'pt', AO: 'pt', MZ: 'pt',
  // Spanish-speaking
  ES: 'es', MX: 'es', AR: 'es', CO: 'es', CL: 'es', PE: 'es', VE: 'es', EC: 'es',
  GT: 'es', CU: 'es', BO: 'es', DO: 'es', HN: 'es', PY: 'es', SV: 'es', NI: 'es',
  CR: 'es', PA: 'es', UY: 'es', PR: 'es',
  // French-speaking
  FR: 'fr', MC: 'fr', SN: 'fr', CI: 'fr', ML: 'fr', BF: 'fr', NE: 'fr', TG: 'fr',
  BJ: 'fr', GA: 'fr', CG: 'fr', CD: 'fr',
  // German-speaking. Switzerland is left to the browser's language, as it has several
  DE: 'de', AT: 'de', LI: 'de',
  // Dutch-speaking. Belgium is left to the browser's language, as it has both
  NL: 'nl', SR: 'nl',
  // Russian-speaking
  RU: 'ru', BY: 'ru',
}

/**
 * States whose visitors get their own language rather than the country's,
 * keyed `<country>-<subdivision>` with the ISO 3166-2 code the CDN reports
 * (Vercel's x-vercel-ip-country-region, Cloudflare's cf-region-code). This is
 * checked before COUNTRY_LOCALE, so the rest of India still lands on English.
 */
export const REGION_LOCALE: Record<string, Locale> = {
  'IN-MH': 'mr', // Maharashtra
  'IN-GJ': 'gu', // Gujarat
  'IN-DH': 'gu', // Dadra and Nagar Haveli and Daman and Diu
}
