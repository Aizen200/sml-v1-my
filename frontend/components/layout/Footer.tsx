import { useMessages, useTranslations } from 'next-intl'

import { FOOTER_COLUMNS, SOCIALS } from '@/data/site'
import { MarketAddress } from '@/components/i18n/MarketContact'
import { Facebook, Instagram, LinkedIn, YouTube } from '@/components/ui/icons'
import CurrentYear from '@/components/ui/CurrentYear'
import LanguageSwitcher from '@/components/i18n/LanguageSwitcher'
import { Link } from '@/i18n/navigation'

const SOCIAL_ICONS = {
  facebook: Facebook,
  linkedin: LinkedIn,
  youtube: YouTube,
  instagram: Instagram,
} as const

const LINK = 'transition-colors duration-200 hover:text-white'

export default function Footer() {
  const t = useTranslations('footer')
  const { columns, copyright } = useMessages().footer
  const [copyrightBefore, copyrightAfter = ''] = copyright.split('{year}')

  /* The last 60px of the page sit under the fixed mobile tab bar, so pb clears
     the copyright row of it. That padding belongs here rather than on <main>,
     which the footer follows — there it only opened a gap above the footer. */
  return (
    <footer className="bg-[#193174] text-white/70 pt-16 pb-[60px] md:pb-0 text-[0.9rem]">
      <div className="wrap">
        {/* Two columns from the smallest screen up, so the two short link lists
            sit beside each other instead of stacking into a long scroll. On a
            phone the brand and contact blocks carry prose and an address, so
            they take the full width and only the link lists pair up. */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr] gap-8 lg:gap-10 pb-11">
          <div className="max-sm:col-span-2">
            <img src="/sml-logo.svg" alt="SML Limited" className="h-10 w-auto brightness-0 invert mb-[1.2rem]" />
            <p className="text-[0.89rem] leading-[1.7] max-w-[300px]">
              {t('about')}
            </p>
            <div className="flex gap-[0.6rem] mt-[1.3rem]">
              {SOCIALS.map(({ label, href, icon }) => {
                const Icon = SOCIAL_ICONS[icon]
                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener"
                    aria-label={label}
                    className="w-9 h-9 grid place-items-center rounded-full bg-white/10 text-white transition-all duration-250 hover:bg-[#43791f] hover:-translate-y-0.5"
                  >
                    <Icon />
                  </a>
                )
              })}
            </div>
          </div>

          {FOOTER_COLUMNS.map(({ column, links }) => {
            const labels: Record<string, string> = columns[column]
            return (
            <div key={column}>
              <h4 className="text-white text-[0.76rem] font-bold tracking-[0.16em] uppercase m-0 mb-4">{labels.heading}</h4>
              <ul className="list-none p-0 m-0 grid gap-[0.55rem]">
                {links.map((link) => (
                  <li key={link.key}>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noopener" className={LINK}>
                        {labels[link.key]}
                      </a>
                    ) : (
                      <Link href={link.href} className={LINK}>
                        {labels[link.key]}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            )
          })}

          <div className="max-sm:col-span-2">
            <h4 className="text-white text-[0.76rem] font-bold tracking-[0.16em] uppercase m-0 mb-4">{t('contact')}</h4>
            {/* the visitor's region decides which office is shown */}
            <MarketAddress linkClassName="inline-block transition-colors duration-200 hover:text-white" />
          </div>
        </div>

        <div className="border-t border-white/12 py-[1.3rem] flex justify-between gap-4 flex-wrap text-[0.82rem] max-[560px]:justify-center max-[560px]:text-center">
          <span>
            {/* the year is filled in the browser, so the template is split around it */}
            {copyrightBefore}
            <CurrentYear />
            {copyrightAfter}
          </span>
          <span className="flex items-center gap-4 flex-wrap max-[560px]:justify-center">
            {t('serving')}
            <LanguageSwitcher variant="footer" />
          </span>
        </div>
      </div>
    </footer>
  )
}
