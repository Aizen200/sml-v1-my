import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ArrowRight } from '@/components/ui/icons'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { LOCALE_META } from '@/lib/i18n/config'
import { alternates } from '@/lib/i18n/metadata'
import { getPostsFor, postDate } from '@/lib/posts'

// any other first segment is a 404
export const dynamicParams = false

type Props = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'meta' })
  return {
    title: t('blogTitle'),
    description: t('blogDescription'),
    alternates: alternates(locale, '/blog'),
  }
}

export default async function BlogPage({ params }: Props) {
  const { locale } = await params
  // the layout has already 404'd any other value — this only narrows the type
  if (!hasLocale(routing.locales, locale)) return null
  setRequestLocale(locale)
  const t = await getTranslations('blog')
  const posts = await getPostsFor(locale)

  return (
    <section className="bg-[#f7f5ef] pt-40 pb-20">
      <div className="wrap">
        <div className="max-w-[680px] mx-auto text-center mb-12">
          <span className="inline-flex items-center text-[0.72rem] font-bold tracking-[0.18em] uppercase text-[#43791f] mb-[0.9rem] px-[0.9rem] py-[0.35rem] rounded-full border border-[#43791f]/30">
            {t('eyebrow')}
          </span>
          <h1 className="text-[1.9rem] md:text-[3.2vw] lg:text-[2.7rem] leading-[1.18] m-0 text-[#193174] font-bold">{t('title')}</h1>
          <p className="mt-4 text-[1.02rem] leading-[1.7] text-[#193174]/70 m-0">{t('sub')}</p>
        </div>

        {posts.length === 0 ? (
          <p className="m-0 mx-auto max-w-[560px] rounded-2xl border border-dashed border-[#193174]/18 bg-white px-6 py-14 text-center text-[#193174]/70">
            {t('empty')}
          </p>
        ) : (
          <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#193174]/8 bg-white transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(25,49,116,0.1)]">
                  <div className="aspect-[16/10] overflow-hidden bg-[#ecf2e9]">
                    {post.image ? (
                      <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full place-items-center">
                        <img src="/sml-logo.svg" alt="" loading="lazy" className="h-12 w-auto opacity-40" />
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="m-0 mb-2 flex flex-wrap gap-x-3 text-[0.78rem] text-[#193174]/70">
                      <span className="font-bold text-[#43791f]">{t(`types.${post.type}`)}</span>
                      {post.publishedAt && <time dateTime={post.publishedAt}>{postDate(post.publishedAt, locale)}</time>}
                      {post.language !== locale && <span>{LOCALE_META[post.language].native}</span>}
                    </p>
                    <div lang={post.language === locale ? undefined : LOCALE_META[post.language].tag}>
                      <h2 className="m-0 mb-2 break-words text-[1.15rem] font-bold leading-snug text-[#193174]">
                        {/* stretched over the card, so the whole card is the link */}
                        <Link href={`/blog/${post.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-[#43791f]">
                          {post.title}
                        </Link>
                      </h2>
                      <p className="m-0 line-clamp-3 break-words text-[0.92rem] leading-relaxed text-[#193174]/70">{post.summary}</p>
                    </div>
                    <span aria-hidden="true" className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[0.85rem] font-bold text-[#43791f]">
                      {t('readMore')} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
