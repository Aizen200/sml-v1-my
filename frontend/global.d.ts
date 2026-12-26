import type { routing } from '@/i18n/routing'
import type messages from '@/messages/en.json'

// lets the type checker verify every locale and message key passed to next-intl
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number]
    Messages: typeof messages
  }
}
