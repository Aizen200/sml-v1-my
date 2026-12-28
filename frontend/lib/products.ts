import 'server-only'
import { cache } from 'react'

import { PRODUCT_DETAILS } from '@/data/product-details'
import { isProductCategory, productSlug, PRODUCTS, type Product } from '@/data/products'
import { getJson, keepPageIfLive } from '@/lib/i18n/remote'

/** A product with everything its own page shows. */
export interface FullProduct extends Product {
  composition: string
  packs: string[]
  benefits: string[]
}

interface RemoteProduct extends Omit<FullProduct, 'cats' | 'img'> {
  categories: string[]
  imageUrl: string
}

/** The products bundled with the site. A name listed in two categories is one product. */
function bundled(): FullProduct[] {
  const bySlug = new Map<string, FullProduct>()
  for (const { name, cat, img, note } of PRODUCTS) {
    const slug = productSlug(name)
    const seen = bySlug.get(slug)
    if (seen) {
      seen.cats.push(cat)
      seen.note ||= note
      continue
    }
    const detail = PRODUCT_DETAILS[name]
    bySlug.set(slug, {
      slug,
      name,
      cats: [cat],
      img,
      note,
      composition: detail?.composition ?? '',
      packs: (detail?.packs ?? '').split('|').map((pack) => pack.trim()).filter(Boolean),
      benefits: detail?.benefits ?? [],
    })
  }
  return [...bySlug.values()]
}

/**
 * The catalogue from the backend, where staff edit it (/portal/products). The
 * bundled copy stands in while the site is built, in development, and until
 * the database has products.
 */
export const getProducts = cache(async (): Promise<FullProduct[]> => {
  const data = await getJson<{ products?: RemoteProduct[] }>('/api/products', 'products')
  if (!Array.isArray(data?.products)) {
    keepPageIfLive('The products')
    return bundled()
  }
  if (data.products.length === 0) return bundled()
  return data.products
    .map(({ categories, imageUrl, ...rest }) => ({ ...rest, cats: categories.filter(isProductCategory), img: imageUrl }))
    .filter((product) => product.cats.length > 0)
})

/** Only what the cards need, so the long texts aren't sent to the browser. */
export const getProductCards = async (): Promise<Product[]> =>
  (await getProducts()).map(({ slug, name, cats, img, note }) => ({ slug, name, cats, img, note }))
