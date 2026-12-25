'use client'

import { createContext, useContext } from 'react'

import type { Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/en'

interface I18n {
  lang: Locale
  t: Dictionary
}

const I18nContext = createContext<I18n | null>(null)

/**
 * Hands the current page's dictionary to client components. The layout picks
 * the dictionary on the server and passes it in, so only the active language is
 * serialised to the browser.
 */
export default function I18nProvider({
  lang,
  dictionary,
  children,
}: {
  lang: Locale
  dictionary: Dictionary
  children: React.ReactNode
}) {
  return <I18nContext.Provider value={{ lang, t: dictionary }}>{children}</I18nContext.Provider>
}

export function useI18n(): I18n {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be called inside <I18nProvider>')
  return value
}
