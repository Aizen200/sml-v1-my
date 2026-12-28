'use client'

import { useLocale } from 'next-intl'
// not i18n/navigation's router: that one would store the language as the visitor's own pick
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { LOCALE_COOKIE } from '@/i18n/routing'

/** a VPN can still be connecting when the visitor comes back, so look once more */
const RECHECK_MS = 5000

const hasPick = () => document.cookie.split('; ').some((c) => c.startsWith(`${LOCALE_COOKIE}=`))

/**
 * Keeps a page that is already open in the language of the visitor's location.
 * proxy.ts settles it when a page loads; this looks again when the visitor
 * returns to the tab or the connection comes back, such as after turning on a
 * VPN. It does nothing once they have picked a language from the menu.
 */
export default function LocationSync() {
  const lang = useLocale()
  const router = useRouter()

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false

    const check = async () => {
      // an open enquiry form would lose what was typed
      if (hasPick() || document.querySelector('[role="dialog"]')) return
      try {
        const res = await fetch('/api/geo', { cache: 'no-store', signal: AbortSignal.timeout(4000) })
        if (!res.ok) return
        const { locale, picked } = (await res.json()) as { locale: string | null; picked: string | null }
        // the visitor may have picked a language or opened the form meanwhile
        if (stopped || picked || hasPick() || document.querySelector('[role="dialog"]')) return
        if (!locale || locale === lang) return
        const { pathname, search, hash } = window.location
        router.replace(`/${locale}${pathname.slice(lang.length + 1)}${search}${hash}`, { scroll: false })
      } catch {
        // offline or switching networks — the recheck or the next return tries again
      }
    }

    const onReturn = () => {
      // focus and visibilitychange arrive together; one pair of checks covers both
      if (document.visibilityState !== 'visible' || timer) return
      void check()
      timer = setTimeout(() => {
        timer = undefined
        void check()
      }, RECHECK_MS)
    }

    window.addEventListener('focus', onReturn)
    window.addEventListener('online', onReturn)
    document.addEventListener('visibilitychange', onReturn)
    return () => {
      stopped = true
      clearTimeout(timer)
      window.removeEventListener('focus', onReturn)
      window.removeEventListener('online', onReturn)
      document.removeEventListener('visibilitychange', onReturn)
    }
  }, [lang, router])

  return null
}
