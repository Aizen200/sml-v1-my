import { defineRouting } from 'next-intl/routing'

/** Holds the language the visitor picked themselves — it then outranks detection. */
export const LOCALE_COOKIE = 'NEXT_LOCALE'

/**
 * The languages the site is offered in, and how they appear in URLs — read by
 * next-intl's middleware (proxy.ts), navigation helpers and message loading.
 *
 * To add a language: add its code here, its messages in messages/<code>.json
 * (and in i18n/request.ts), and its names in lib/i18n/config.ts. A new script
 * also needs its font in app/[locale]/layout.tsx.
 */
export const routing = defineRouting({
  locales: ['en', 'hi', 'mr', 'gu', 'pt', 'es', 'fr', 'de', 'nl', 'ru'],
  defaultLocale: 'en',
  // every URL carries its language: /en, /hi/products
  localePrefix: 'always',
  // set when the visitor picks a language; a year, so a returning visitor keeps it
  localeCookie: { name: LOCALE_COOKIE, maxAge: 60 * 60 * 24 * 365 },
})

export type Locale = (typeof routing.locales)[number]
