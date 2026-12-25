import { MarketMailLink, MarketPhoneLink } from '@/components/i18n/MarketContact'
import { Mail } from '@/components/ui/icons'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'

export default async function Cta({ lang }: { lang: Locale }) {
  const t = (await getDictionary(lang)).cta

  return (
    <section id="contact" className="py-14 md:py-20 lg:py-24">
      <div className="wrap">
        <div 
          className="relative rounded-2xl overflow-hidden px-[clamp(1.6rem,5vw,4rem)] py-[clamp(3.5rem,7vw,6rem)] text-center isolate after:content-[''] after:absolute after:inset-0 after:-z-10 after:bg-[#193174]/78" 
          data-reveal
        >
          <img
            src="https://sml-ltd.com/wp-content/uploads/2024/10/sml-banner4-1.jpg"
            alt={t.imageAlt}
            className="absolute inset-0 -z-20 w-full h-full object-cover"
          />
          <span className="inline-flex items-center gap-2 text-[0.72rem] font-bold tracking-[0.18em] uppercase text-white mb-4 px-[0.9rem] py-[0.35rem] rounded-full border border-current/25 bg-current/8 before:content-[''] before:size-[7px] before:rounded-full before:bg-current">
            {t.eyebrow}
          </span>
          <h2 className="text-white max-w-[620px] mx-auto text-3xl md:text-4xl lg:text-[2.5rem] font-bold leading-[1.15] tracking-tight mb-2" data-reveal="blur">
            {t.title}
          </h2>
          <p className="text-white/85 text-[1.02rem] max-w-[560px] mx-auto mt-0 mb-8 leading-[1.7]">
            {t.body}
          </p>
          {/* Side by side on every width — the two buttons split the row on mobile */}
          <div className="flex flex-nowrap sm:flex-wrap gap-2 sm:gap-[0.85rem] justify-center">
            {/* both reach the office for the visitor's region */}
            <MarketMailLink
              className="flex-1 basis-0 min-w-0 sm:flex-none sm:basis-auto inline-flex items-center justify-center gap-[0.4rem] sm:gap-[0.55rem] px-3 py-3 sm:px-[1.85rem] sm:py-[0.95rem] rounded-full font-sans font-semibold text-[0.8rem] sm:text-[0.95rem] cursor-pointer transition-all duration-300 ease-out sm:whitespace-nowrap bg-[#f4f0e5] text-[#1f3d2c] hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.25)]"
            >
              {t.email}
              <Mail size={16} className="shrink-0 sm:size-6" />
            </MarketMailLink>
            <MarketPhoneLink
              className="flex-1 basis-0 min-w-0 sm:flex-none sm:basis-auto inline-flex items-center justify-center px-3 py-3 sm:px-[1.85rem] sm:py-[0.95rem] rounded-full font-sans font-semibold text-[0.8rem] sm:text-[0.95rem] border border-white/45 text-white cursor-pointer transition-all duration-300 ease-out sm:whitespace-nowrap hover:bg-[#f4f0e5] hover:text-[#1f3d2c] hover:border-[#f4f0e5] hover:-translate-y-0.5"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
