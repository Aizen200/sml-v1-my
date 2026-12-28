import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import Catalogue from '@/components/sections/Catalogue'
import { routing } from '@/i18n/routing'
import { alternates } from '@/lib/i18n/metadata'
import { getProductCards } from '@/lib/products'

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
    title: t('productsTitle'),
    description: t('productsDescription'),
    alternates: alternates(locale, '/products'),
  }
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params
  // the layout has already 404'd any other value — this only narrows the type
  if (!hasLocale(routing.locales, locale)) return null
  setRequestLocale(locale)
  const t = await getTranslations('catalogue')
  const products = await getProductCards()

  return (
    <section className="pt-40 pb-20" id="products">
      <div className="wrap">
        <div className="max-w-[680px] mx-auto text-center mb-10" data-reveal>
          <span className="inline-flex items-center gap-2 text-[0.72rem] font-bold tracking-[0.18em] uppercase text-[#43791f] mb-[0.9rem] px-[0.9rem] py-[0.35rem] rounded-full border border-current/25 bg-current/8 before:content-[''] before:size-[7px] before:rounded-full before:bg-current">
            {t('eyebrow')}
          </span>
          <h1 className="text-[1.9rem] md:text-[3.2vw] lg:text-[2.7rem] leading-[1.18] m-0 text-[#193174] font-bold">
            {t('title')}
          </h1>
          <p className="mt-4 text-[1.02rem] leading-[1.7] text-[#193174]/60 m-0">
            {t('sub')}
          </p>
        </div>

        <Catalogue products={products} />
      </div>
    </section>
  )
}
