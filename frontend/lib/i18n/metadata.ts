import type { Metadata } from 'next'

import { LOCALE_META, LOCALES, type Locale } from './config'

/**
 * hreflang links for one page in every language, so search engines index each
 * translation and send searchers to the one in their language. `path` is the
 * page without its locale — '' for the homepage, '/products' for the catalogue.
 */
export function alternates(lang: Locale, path: string): Metadata['alternates'] {
  return {
    canonical: `/${lang}${path}`,
    languages: Object.fromEntries([
      ...LOCALES.map((code) => [LOCALE_META[code].tag, `/${code}${path}`]),
      ['x-default', `/en${path}`],
    ]),
  }
}
