import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { ArrowLeft, ArrowRight, Download, Droplet, Mail, WhatsApp } from '@/components/ui/icons'
import ProductBenefits from '@/components/ui/ProductBenefits'
import RegionalPrice from '@/components/i18n/RegionalPrice'
import EnquiryButton from '@/components/enquiry/EnquiryButton'
import { BROCHURE_URL, CONTACT } from '@/data/site'
import { getPathname, Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { alternates } from '@/lib/i18n/metadata'
import { getProducts } from '@/lib/products'

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

const findProduct = async (slug: string) => (await getProducts()).find((p) => p.slug === slug)

// the layout supplies `locale`, so each product is built once per language;
// one added later is built when somebody first opens it
export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const t = await getTranslations({ locale })
  const product = await findProduct(slug)
  if (!product) return { title: t('meta.productNotFoundTitle') }

  const category = t(`categories.${product.cats[0]}`)
  return {
    title: t('meta.productTitle', { name: product.name, category }),
    description: product.composition
      ? t('meta.productDescriptionWithComposition', {
          name: product.name,
          composition: product.composition,
          category,
        })
      : t('meta.productDescription', { name: product.name, category: category.toLowerCase() }),
    alternates: alternates(locale, `/product/${slug}`),
  }
}



/** A small green-ruled section label, as used down the whole spec sheet. */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#43791f] mb-3">
      <span className="w-5 h-0.5 rounded-full bg-current" />
      {children}
    </span>
  )
}

export default async function ProductDetailPage({ params }: Props) {
  const { locale, slug } = await params
  // the layout has already 404'd any other value — this only narrows the type
  if (!hasLocale(routing.locales, locale)) return null
  setRequestLocale(locale)
  const t = await getTranslations('product')
  const tCategory = await getTranslations('categories')
  const product = await findProduct(slug)

  if (!product) notFound()

  const cat = product.cats[0]
  const category = tCategory(cat)
  const related = (await getProducts()).filter((p) => p.cats.includes(cat) && p.slug !== slug).slice(0, 4)

  const specs: { label: string; value: string }[] = [
    { label: t('spec.name'), value: product.name },
    { label: t('spec.category'), value: category },
    ...(product.composition ? [{ label: t('spec.composition'), value: product.composition }] : []),
    ...(product.packs.length > 0 ? [{ label: t('spec.packs'), value: product.packs.join(' | ') }] : []),
    { label: t('spec.manufacturer'), value: t('spec.manufacturerValue') },
  ]

  /* wa.me carries the opening message in ?text — the chat therefore starts with
     the SKU named, so the team knows which product is being asked about */
  const whatsappHref = `${CONTACT.whatsapp}?text=${encodeURIComponent(
    `Hello SML Team, I would like to enquire about ${product.name} (${category})${
      product.composition ? ` — ${product.composition}` : ''
    }. Please share pricing, pack sizes and availability in my area.`,
  )}`

  return (
    <main className="bg-[#f7f5ef] pt-32 pb-20">
      <div className="max-w-[1180px] w-[calc(100%-2.6rem)] mx-auto">
        <a
          href={getPathname({ href: '/products', locale })}
          className="inline-flex items-center gap-1.5 text-[0.8rem] font-bold text-[#193174]/70 hover:text-[#43791f] transition-colors mb-6"
        >
          <ArrowLeft size={14} /> {t('backToCatalogue')}
        </a>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,400px)_1fr] gap-6 lg:gap-9 items-start">

          {/* Pack shot, its actions, and the composition beneath them. The column
              is held in view while the spec sheet scrolls past; because it is a
              grid item, it releases on its own at the end of the row — which is
              exactly where the related-products shelf begins. */}
          <div className="flex flex-col gap-3.5 lg:sticky lg:top-[calc(var(--nav-h)+var(--topbar-h)+1.5rem)] lg:max-h-[calc(100dvh-var(--nav-h)-var(--topbar-h)-3rem)] lg:overflow-y-auto scrollbar-none">
            <div className="relative bg-white border border-[#193174]/8 rounded-2xl p-8 md:p-10 shadow-[0_4px_20px_rgba(25,49,116,0.03)]">
              {/* z-10 because the scaled pack shot paints in the positioned layer
                  too and would otherwise cover this. #ecf2e9 is the old green-at-
                  10% tint resolved against white, set opaque so the label still
                  reads where a dark pack shot runs underneath it. */}
              <span className="absolute z-10 top-4 left-4 bg-[#ecf2e9] text-[#43791f] text-[0.62rem] font-bold px-2.5 py-1 rounded uppercase tracking-[0.14em]">
                {category}
              </span>
              <div className="aspect-square grid place-items-center">
                {product.img ? (
                  /* scaled up rather than given a bigger box — the pack shots
                     carry their own whitespace, so the card keeps its size and
                     only the product fills more of it */
                  <img
                    src={product.img}
                    alt={t('packShotAlt', { name: product.name })}
                    className="max-h-full max-w-full object-contain scale-[1.15]"
                  />
                ) : (
                  <span className="text-[#193174]/30 text-sm">{t('packShotSoon')}</span>
                )}
              </div>
            </div>

            {/* Name over the pack sizes. Kept deliberately tight — this card and
                the two buttons under it have to clear the sticky column's height
                together, or the actions fall below the fold and need scrolling. */}
            <div className="rounded-2xl bg-[#43791f] text-white px-5 py-4 shadow-[0_10px_26px_rgba(67,121,31,0.18)]">
              <h1 className="text-[1.35rem] md:text-[1.6rem] font-bold leading-tight m-0 text-white">
                {product.name}
              </h1>

              {/* no rule above this one — the labels already separate the two
                  facts, and a second line inside the card read as clutter */}
              {product.packs.length > 0 && (
                <div className="mt-3.5">
                  <span className="block text-[0.62rem] font-bold uppercase tracking-[0.2em] text-white/65">
                    {t('packSizes')}
                  </span>
                  {/* each size is its own chip so the options scan at a glance */}
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {product.packs.map((pack) => (
                      <span
                        key={pack}
                        className="inline-flex items-center rounded-md bg-white/12 px-2 py-0.5 text-[0.75rem] font-bold text-white/90"
                      >
                        {pack}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {/* the dialog opens with this SKU already named on it */}
              <EnquiryButton
                subject={{ product: product.name, category }}
                className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-5 py-3 text-[0.85rem] font-bold text-white bg-[#43791f] hover:bg-[#365f1a] rounded-lg shadow-sm transition-colors cursor-pointer"
              >
                <Mail size={15} /> {t('sendEnquiry')}
              </EnquiryButton>
              <a
                href={BROCHURE_URL}
                target="_blank"
                rel="noopener"
                className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-5 py-3 text-[0.85rem] font-bold text-[#193174] bg-white border border-[#193174]/10 hover:border-[#43791f]/40 hover:text-[#43791f] rounded-lg transition-colors"
              >
                <Download size={15} /> {t('brochure')}
              </a>
            </div>
          </div>

          {/* the spec sheet */}
          <div className="flex flex-col gap-5">

            {product.composition && (
              <section className="bg-white border border-[#193174]/8 rounded-2xl px-6 py-5">
                <SectionLabel>{t('composition')}</SectionLabel>
                <p className="text-[0.92rem] leading-[1.75] text-[#193174]/70 m-0">
                  {product.composition}
                </p>
              </section>
            )}

            {/* only appears once prices are published for the visitor's region */}
            <RegionalPrice product={slug} />

            {product.benefits.length > 0 && (
              <section className="bg-white border border-[#193174]/8 rounded-2xl px-6 py-5">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <SectionLabel>{t('keyBenefits')}</SectionLabel>
                  <span className="text-[0.68rem] font-bold text-[#43791f] bg-[#43791f]/8 px-2.5 py-1 rounded-full tabular-nums -mt-3">
                    {t('reasons', { count: product.benefits.length })}
                  </span>
                </div>
                {/* numbered tiles rather than a tick list — each claim reads as
                    its own point, and a long list collapses behind a toggle */}
                <ProductBenefits benefits={product.benefits} />
              </section>
            )}

            <section className="bg-white border border-[#193174]/8 rounded-2xl px-6 py-5">
              <SectionLabel>{t('specifications')}</SectionLabel>
              <dl className="m-0 rounded-xl border border-[#193174]/8 overflow-hidden">
                {specs.map((spec, i) => (
                  <div
                    key={spec.label}
                    className={`grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-x-4 px-4 py-3 ${
                      i % 2 ? 'bg-[#f7f5ef]/70' : 'bg-white'
                    }`}
                  >
                    <dt className="text-[0.8rem] font-bold text-[#193174]">{spec.label}</dt>
                    <dd className="text-[0.86rem] text-[#193174]/62 m-0 leading-relaxed">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="flex gap-3.5 bg-white border border-[#193174]/8 rounded-2xl px-6 py-5">
              <span className="flex-none grid place-items-center w-10 h-10 rounded-full bg-[#43791f]/10 text-[#43791f]">
                <Droplet size={19} />
              </span>
              <div>
                <h2 className="text-[1rem] font-bold text-[#193174] m-0 mb-1">{t('usageTitle')}</h2>
                <p className="text-[0.86rem] leading-[1.7] text-[#193174]/60 m-0">
                  {t('usageBody')}
                </p>
              </div>
            </section>

            <section className="rounded-2xl bg-[#193174] px-6 py-6 text-white">
              <h2 className="text-[1.2rem] font-bold m-0 mb-1.5 text-white">
                {t('fitTitle')}
              </h2>
              <p className="text-[0.88rem] leading-[1.65] text-white/70 m-0 mb-4">
                {t('fitBody')}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#43791f] hover:bg-[#365f1a] text-[0.85rem] font-bold text-white transition-colors"
                >
                  {t('expert')} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </section>

          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-14">
            <div className="flex items-end justify-between gap-4 flex-wrap mb-5">
              <h2 className="text-[1.3rem] font-bold text-[#193174] m-0">
                {t('moreFrom', { category })}
              </h2>
              <a
                href={getPathname({ href: `/products#${cat}`, locale })}
                className="inline-flex items-center gap-1.5 text-[0.82rem] font-bold text-[#43791f] hover:text-[#365f1a] transition-colors"
              >
                {t('viewAll')} <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {related.map((item) => (
                <a
                  key={item.slug}
                  href={getPathname({ href: `/product/${item.slug}`, locale })}
                  className="flex gap-3.5 p-3 bg-white border border-[#193174]/8 rounded-2xl hover:border-[#43791f]/35 hover:shadow-[0_12px_28px_rgba(25,49,116,0.07)] transition-all duration-300 group"
                >
                  <span className="flex-none w-[62px] h-[62px] rounded-xl bg-white border border-[#193174]/8 grid place-items-center overflow-hidden">
                    {item.img ? (
                      <img
                        src={item.img}
                        alt={item.name}
                        loading="lazy"
                        className="max-h-[78%] max-w-[78%] object-contain"
                      />
                    ) : (
                      <span className="text-[#193174]/30 text-[0.6rem]">{t('noImage')}</span>
                    )}
                  </span>
                  <span className="min-w-0 flex flex-col justify-center">
                    <span className="block text-[0.6rem] font-bold text-[#43791f] uppercase tracking-[0.14em]">
                      {category}
                    </span>
                    <span className="block text-[0.92rem] font-bold text-[#193174] truncate group-hover:text-[#43791f] transition-colors">
                      {item.name}
                    </span>
                    <span className="block text-[0.75rem] text-[#193174]/45 truncate">
                      {item.composition || t('viewSpec')}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
