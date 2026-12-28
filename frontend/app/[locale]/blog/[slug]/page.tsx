import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import PostBody from '@/components/blog/PostBody'
import { ArrowLeft } from '@/components/ui/icons'
import { getPathname, Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { LOCALE_META } from '@/lib/i18n/config'
import { getPost, getPostsFor, postDate } from '@/lib/posts'

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

// each language's own list is built in advance; any other post when somebody first opens it
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!hasLocale(routing.locales, params.locale)) return []
  return (await getPostsFor(params.locale)).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale, namespace: 'meta' })
  const post = await getPost(slug)
  if (!post) return { title: t('postNotFoundTitle') }

  const title = post.seoTitle || post.title
  const description = post.seoDescription || post.summary || undefined
  return {
    title: `${title} | SML Limited`,
    description,
    // the text is the same under every language, so search engines get the one it is written in
    alternates: { canonical: getPathname({ locale: post.language, href: `/blog/${slug}` }) },
    openGraph: { type: 'article', title, description, images: post.image ? [post.image] : undefined },
  }
}

export default async function PostPage({ params }: Props) {
  const { locale, slug } = await params
  // the layout has already 404'd any other value — this only narrows the type
  if (!hasLocale(routing.locales, locale)) return null
  setRequestLocale(locale)
  const t = await getTranslations('blog')
  const post = await getPost(slug)
  if (!post) notFound()

  return (
    <div className="bg-[#f7f5ef] pt-32 pb-20">
      <div className="mx-auto w-[calc(100%-2.6rem)] max-w-[760px]">
        <Link href="/blog" className="mb-6 inline-flex items-center gap-1.5 text-[0.85rem] font-bold text-[#193174]/80 transition-colors hover:text-[#43791f]">
          <ArrowLeft size={14} /> {t('back')}
        </Link>
        <p className="m-0 mb-3 flex flex-wrap gap-x-3 text-[0.85rem] text-[#193174]/70">
          <span className="font-bold text-[#43791f]">{t(`types.${post.type}`)}</span>
          {post.publishedAt && <time dateTime={post.publishedAt}>{postDate(post.publishedAt, locale)}</time>}
        </p>
        <article lang={LOCALE_META[post.language].tag}>
          <h1 className="m-0 mb-4 break-words text-[1.9rem] font-bold leading-[1.2] text-[#193174] md:text-[2.5rem]">{post.title}</h1>
          {post.summary && <p className="m-0 mb-7 break-words text-[1.15rem] leading-[1.65] text-[#193174]/70">{post.summary}</p>}
          {post.image && <img src={post.image} alt="" className="mb-8 max-h-[460px] w-full rounded-2xl object-cover" />}
          <PostBody text={post.body} />
        </article>
        {post.gallery.length > 0 && (
          <div role="group" aria-label={t('gallery')} className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {post.gallery.map((image) => (
              <img key={image} src={image} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
