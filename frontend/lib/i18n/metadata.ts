import type { Metadata } from 'next'

import { getPathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { LOCALE_META } from './config'

/**
 * hreflang links for one page in every language, so search engines index each
 * translation and send searchers to the one in their language. `href` is the
 * page without its locale — '/' for the homepage, '/products' for the catalogue.
 */
export function alternates(locale: Locale, href: string): Metadata['alternates'] {
  return {
    canonical: getPathname({ locale, href }),
    languages: Object.fromEntries([
      ...routing.locales.map((code) => [LOCALE_META[code].tag, getPathname({ locale: code, href })]),
      ['x-default', getPathname({ locale: routing.defaultLocale, href })],
    ]),
  }
}
