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
  /** `BR` → `BR`; countries no market lists go to `defaultMarket` */
  marketByCountry: Map<string, string>
  defaultLocale: string
  /** `IN` → `hi` — whole-country rules */
  byCountry: Map<string, string>
  /** `IN-MH` → `mr` — state rules, checked first */
  byRegion: Map<string, string>
}

/**
 * Languages and region rules change rarely but are read on every detection
 * request, so they are held in memory for a short while. Any admin write calls
 * `invalidateCatalog()`, so an edit is visible on the next request.
 */
const TTL_MS = 60_000
let cached: { at: number; catalog: Catalog } | null = null

export function invalidateCatalog() {
  cached = null
}

export async function getCatalog(): Promise<Catalog> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.catalog

  const [locales, rules, markets] = await Promise.all([
    prisma.locale.findMany({
      where: { enabled: true },
      orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
      select: { code: true, nativeName: true, englishName: true, tag: true, shortLabel: true, isDefault: true },
    }),
    prisma.localeRule.findMany({
      where: { locale: { enabled: true } },
      select: { country: true, region: true, localeCode: true },
    }),
    prisma.market.findMany({
      orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
      select: {
        code: true, flag: true, currency: true, defaultLocale: true, countries: true,
        phone: true, phoneHref: true, email: true, address: true, website: true, isDefault: true,
      },
    }),
  ])

  const marketByCountry = new Map<string, string>()
  for (const market of markets) {
    for (const country of market.countries) marketByCountry.set(country, market.code)
  }

  const byCountry = new Map<string, string>()
  const byRegion = new Map<string, string>()
  for (const rule of rules) {
    if (rule.region) byRegion.set(`${rule.country}-${rule.region}`, rule.localeCode)
    else byCountry.set(rule.country, rule.localeCode)
  }

  const catalog: Catalog = {
    locales,
    markets,
    defaultMarket: markets.find((m) => m.isDefault)?.code ?? markets[markets.length - 1]?.code ?? 'INTL',
    marketByCountry,
    defaultLocale: locales.find((l) => l.isDefault)?.code ?? locales[0]?.code ?? 'en',
    byCountry,
    byRegion,
  }
  cached = { at: Date.now(), catalog }
  return catalog
}
