import type { Locale } from '@/i18n/routing'
import { LOCALE_META } from './config'

/** Just the currency's symbol in the reader's language — INR → ₹. next-intl only formats whole amounts. */
export function currencySymbol(currency: string, lang: Locale): string {
  try {
    return (
      new Intl.NumberFormat(LOCALE_META[lang].tag, { style: 'currency', currency })
        .formatToParts(0)
        .find((part) => part.type === 'currency')?.value ?? currency
    )
  } catch {
    return currency
  }
}
