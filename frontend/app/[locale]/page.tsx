import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'

import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import Presence from '@/components/sections/Presence'
import Solutions from '@/components/sections/Solutions'
import Brand from '@/components/sections/Brand'
import Mantra from '@/components/sections/Mantra'
import Footprint from '@/components/sections/Footprint'
import Faq from '@/components/sections/Faq'
import Cta from '@/components/sections/Cta'
import Divisions from '@/components/sections/Divisions'
// import Gallery from '@/components/sections/Gallery'
// import Recognition from '@/components/sections/Recognition'
import { routing } from '@/i18n/routing'
import { getProductCards } from '@/lib/products'

// any other first segment is a 404
export const dynamicParams = false

/**
 * The homepage, in the order the sections appear.
 *
 * Everything here is a Server Component except the pieces that hold state
 * or measure the DOM — the Presence counters, Footprint (map assembly) and
 * Faq (accordion). All of them read their copy through next-intl's
 * `useTranslations()`.
 */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  // the layout has already 404'd any other value — this only narrows the type
  if (!hasLocale(routing.locales, locale)) return null
  setRequestLocale(locale)
  const products = await getProductCards()

  return (
    <>
      <Hero />
      <About />
      {/* the counters back up the scale claims About just made */}
      <Presence />
      <Solutions products={products} />
      <Brand />
      <Mantra />
      <Footprint />
      <Divisions />
      {/* Recognition is hidden for now — uncomment this and the import above,
          plus the #trust entries in data/site.ts, to bring it back. */}
      {/* <Recognition /> */}
      {/* Gallery is hidden for now — uncomment this and the import above to
          bring it back; its content lives in GALLERY_SHOTS. */}
      {/* <Gallery /> */}
      <Faq />
      <Cta />
    </>
  )
}
