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
import { hasLocale } from '@/lib/i18n/config'

/**
 * The homepage, in the order the sections appear.
 *
 * Everything here is a Server Component except the pieces that hold state
 * or measure the DOM — the Presence counters, Footprint (map assembly) and
 * Faq (accordion). Server sections take `lang` and read their copy from that
 * dictionary; the client ones read it from `useI18n()`.
 */
export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  // the layout has already 404'd any other value — this only narrows the type
  if (!hasLocale(lang)) return null

  return (
    <>
      <Hero lang={lang} />
      <About lang={lang} />
      {/* the counters back up the scale claims About just made */}
      <Presence />
      <Solutions />
      <Brand lang={lang} />
      <Mantra lang={lang} />
      <Footprint />
      <Divisions lang={lang} />
      {/* Recognition is hidden for now — uncomment this and the import above,
          plus the #trust entries in data/site.ts, to bring it back. */}
      {/* <Recognition /> */}
      {/* Gallery is hidden for now — uncomment this and the import above to
          bring it back; its content lives in GALLERY_SHOTS. */}
      {/* <Gallery /> */}
      <Faq />
      <Cta lang={lang} />
    </>
  )
}
