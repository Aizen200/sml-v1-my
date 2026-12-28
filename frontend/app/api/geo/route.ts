import { hasLocale } from 'next-intl'
import { NextResponse, type NextRequest } from 'next/server'

import { LOCALE_COOKIE, routing } from '@/i18n/routing'
import { countryFrom, localeForPlace, regionFrom } from '@/lib/i18n/detect'

/**
 * Where this visitor is now and the language that goes with it, by the same
 * rules as proxy.ts. LocationSync asks it from pages that are already open;
 * opening it in a browser shows what the site sees.
 */
export function GET(request: NextRequest) {
  const country = countryFrom(request.headers)
  const region = regionFrom(request.headers)
  const pick = request.cookies.get(LOCALE_COOKIE)?.value
  return NextResponse.json(
    {
      country,
      region,
      /** null when the place has no language of its own */
      locale: localeForPlace(country, region),
      /** the language chosen from the menu, which outranks `locale` */
      picked: hasLocale(routing.locales, pick) ? pick : null,
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
