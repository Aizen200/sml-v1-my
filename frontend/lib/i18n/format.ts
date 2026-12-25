import { LOCALE_META, type Locale } from './config'

/** A country's name in the reader's language — `BR` in Hindi → "ब्राज़ील". */
export function countryName(code: string, lang: Locale): string {
  try {
    return new Intl.DisplayNames([LOCALE_META[lang].tag], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

/** A price in the market's currency, written the reader's way — ₹1,250.00 / R$ 1.250,00. */
export function formatPrice(amount: number, currency: string, lang: Locale): string {
  return new Intl.NumberFormat(LOCALE_META[lang].tag, { style: 'currency', currency }).format(amount)
}

/** Just the currency's symbol in the reader's language — INR → ₹. */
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
