import { hasLocale, type Messages } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'

import { mergeShape } from '@/lib/i18n/merge'
import { fetchDictionary } from '@/lib/i18n/remote'
import de from '@/messages/de.json'
import en from '@/messages/en.json'
import es from '@/messages/es.json'
import fr from '@/messages/fr.json'
import gu from '@/messages/gu.json'
import hi from '@/messages/hi.json'
import mr from '@/messages/mr.json'
import nl from '@/messages/nl.json'
import pt from '@/messages/pt.json'
import ru from '@/messages/ru.json'
import { routing, type Locale } from './routing'

/**
 * The copy bundled with the site. It is the fallback when the backend can't be
 * reached. Typed against English, so a key missing from another language is a
 * compile error.
 */
const BUNDLED: Record<Locale, Messages> = { en, hi, mr, gu, pt, es, fr, de, nl, ru }

/**
 * Gives next-intl the messages for the page being rendered: the backend's
 * (database) text laid over the bundled one. Anything the database lacks — say
 * a key added in code since the last seed — shows the bundled text.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  const remote = await fetchDictionary(locale)
  return {
    locale,
    messages: remote ? mergeShape(BUNDLED[locale], remote) : BUNDLED[locale],
  }
})
