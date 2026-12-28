import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Montserrat, Noto_Sans_Devanagari, Noto_Sans_Gujarati } from 'next/font/google'

import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/layout/WhatsAppButton'
import EnquiryProvider from '@/components/enquiry/EnquiryProvider'
import ScrollReveal from '@/components/ui/ScrollReveal'
import LocationSync from '@/components/i18n/LocationSync'
import MarketProvider from '@/components/i18n/MarketProvider'
import { routing } from '@/i18n/routing'
import { LOCALE_META } from '@/lib/i18n/config'
import { alternates } from '@/lib/i18n/metadata'
import { getMarkets } from '@/lib/i18n/remote'

import '../globals.css'

/* The one face the site is set in, matching the brand's own typography.
   Self-hosted at build time, so the page no longer waits on a request to
   fonts.googleapis.com before it can paint text. Italic comes along for the
   highlighted phrase in the hero headline. */
const montserrat = Montserrat({
  // cyrillic is for Russian; browsers only fetch it on pages that use it
  subsets: ['latin', 'cyrillic'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-montserrat',
})

/* Montserrat has no Devanagari, so Hindi and Marathi text fall through to this face —
   it sits second in the --font-sans stack and is only fetched for pages that
   actually render Devanagari glyphs. */
const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-devanagari',
})

/* the same fallback for Gujarati script */
const gujarati = Noto_Sans_Gujarati({
  subsets: ['gujarati'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-gujarati',
})

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

// One static build per language. The pages refuse any other first segment, not
// this layout: that would also refuse products added since the site was built.

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'meta' })
  return {
    title: t('title'),
    description: t('description'),
    icons: { icon: '/sml-logo.svg' },
    alternates: alternates(locale, '/'),
  }
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  // lets next-intl render this statically instead of reading request headers
  setRequestLocale(locale)

  // from the backend, with a bundled fallback; the messages load in i18n/request.ts
  const markets = await getMarkets()

  return (
    <html lang={LOCALE_META[locale].tag} className={`${montserrat.variable} ${devanagari.variable} ${gujarati.variable}`}>
      <body>
        {/* gives client components the active language's messages */}
        <NextIntlClientProvider>
          {/* follows a change of location while the page is open */}
          <LocationSync />
          {/* the visitor's region (currency, contact details) — from the backend */}
          <MarketProvider markets={markets}>
            {/* every enquiry button on the site opens the one dialog this provides */}
            <EnquiryProvider>
              <Header />
              <main>{children}</main>
              <Footer />
              <div className="hidden md:block"><WhatsAppButton /></div>
            </EnquiryProvider>
          </MarketProvider>
        </NextIntlClientProvider>
        <ScrollReveal />
      </body>
    </html>
  )
}
