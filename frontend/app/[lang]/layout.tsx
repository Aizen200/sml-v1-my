import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Montserrat, Noto_Sans_Devanagari, Noto_Sans_Gujarati } from 'next/font/google'

import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/layout/WhatsAppButton'
import EnquiryProvider from '@/components/enquiry/EnquiryProvider'
import ScrollReveal from '@/components/ui/ScrollReveal'
import I18nProvider from '@/components/i18n/I18nProvider'
import MarketProvider from '@/components/i18n/MarketProvider'
import { hasLocale, LOCALE_META, LOCALES } from '@/lib/i18n/config'
import { getDictionary, getMarkets } from '@/lib/i18n/dictionaries'
import { alternates } from '@/lib/i18n/metadata'

import '../globals.css'

/* The one face the site is set in, matching the brand's own typography.
   Self-hosted at build time, so the page no longer waits on a request to
   fonts.googleapis.com before it can paint text. Italic comes along for the
   highlighted phrase in the hero headline. */
const montserrat = Montserrat({
  subsets: ['latin'],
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
  params: Promise<{ lang: string }>
}

// one static build per language; any other first segment is a 404
export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = (await getDictionary(lang))
  return {
    title: t.meta.title,
    description: t.meta.description,
    icons: { icon: '/sml-logo.svg' },
    alternates: alternates(lang, ''),
  }
}

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  // both come from the backend (with bundled fallbacks) — fetched side by side
  const [dictionary, markets] = await Promise.all([getDictionary(lang), getMarkets()])

  return (
    <html lang={LOCALE_META[lang].tag} className={`${montserrat.variable} ${devanagari.variable} ${gujarati.variable}`}>
      <body>
        {/* client components read the active language's copy from here */}
        <I18nProvider lang={lang} dictionary={dictionary}>
          {/* the visitor's region (currency, contact details) — from the backend */}
          <MarketProvider markets={markets}>
            {/* every enquiry button on the site opens the one dialog this provides */}
            <EnquiryProvider>
              <Header />
              <main>{children}</main>
              <Footer lang={lang} />
              <div className="hidden md:block"><WhatsAppButton lang={lang} /></div>
            </EnquiryProvider>
          </MarketProvider>
        </I18nProvider>
        <ScrollReveal />
      </body>
    </html>
  )
}
