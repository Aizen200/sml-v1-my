import { prisma } from '../db.js'

export interface LocaleInfo {
  code: string
  nativeName: string
  englishName: string
  tag: string
  shortLabel: string
  isDefault: boolean
}

export interface MarketInfo {
  code: string
  flag: string
  currency: string
  defaultLocale: string
  countries: string[]
  phone: string | null
  phoneHref: string | null
  email: string | null
  address: string[]
  website: string | null
  isDefault: boolean
}

export interface Catalog {
  locales: LocaleInfo[]
  markets: MarketInfo[]
  defaultMarket: string
  defaultLocale: string
}

/**
 * Languages and markets change rarely but are read often, so they are held in
 * memory for a short while. Any admin write to them calls `invalidateCatalog()`,
 * so an edit is visible on the next request.
 */
const TTL_MS = 60_000
let cached: { at: number; catalog: Catalog } | null = null

export function invalidateCatalog() {
  cached = null
}

export async function getCatalog(): Promise<Catalog> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.catalog

  const [locales, markets] = await Promise.all([
    prisma.locale.findMany({
      where: { enabled: true },
      orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
      select: { code: true, nativeName: true, englishName: true, tag: true, shortLabel: true, isDefault: true },
    }),
    prisma.market.findMany({
      orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
      select: {
        code: true, flag: true, currency: true, defaultLocale: true, countries: true,
        phone: true, phoneHref: true, email: true, address: true, website: true, isDefault: true,
      },
    }),
  ])

  const catalog: Catalog = {
    locales,
    markets,
    defaultMarket: markets.find((m) => m.isDefault)?.code ?? markets[markets.length - 1]?.code ?? 'INTL',
    defaultLocale: locales.find((l) => l.isDefault)?.code ?? locales[0]?.code ?? 'en',
  }
  cached = { at: Date.now(), catalog }
  return catalog
}
