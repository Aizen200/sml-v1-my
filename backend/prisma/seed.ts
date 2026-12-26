/**
 * Loads the starting data in prisma/data/ into the database:
 *
 *   locales.json              → locales (menu order is file order)
 *   locale-rules.json         → locale_rules (region "" = the whole country)
 *   dictionaries/<code>.json  → dictionaries
 *   markets.json              → markets
 *
 * Safe to re-run. Languages and rules are upserted. A dictionary that already
 * exists keeps its (possibly API-edited) text: keys added to its file since are
 * filled in, and keys removed from it are dropped. Markets that exist keep
 * their values. Run with SEED_OVERWRITE=true to replace both with the files.
 * A dictionary's version only moves when its content actually changed.
 */
import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

import { prisma } from '../src/db.js'
import { mergeShape } from '../src/lib/merge.js'

interface LocaleRow {
  code: string
  nativeName: string
  englishName: string
  tag: string
  shortLabel: string
  isDefault: boolean
}
interface RuleRow {
  country: string
  region: string
  locale: string
}
interface MarketRow {
  code: string
  flag: string
  currency: string
  defaultLocale: string
  countries: string[]
  phone?: string | null
  phoneHref?: string | null
  email?: string | null
  address?: string[]
  website?: string | null
  isDefault?: boolean
}

const read = <T>(file: string): T =>
  JSON.parse(readFileSync(new URL(`./data/${file}`, import.meta.url), 'utf8')) as T

const LOCALES = read<LocaleRow[]>('locales.json')
const RULES = read<RuleRow[]>('locale-rules.json')
const MARKETS = read<MarketRow[]>('markets.json')

async function main() {
  for (const [i, { code, ...rest }] of LOCALES.entries()) {
    const data = { ...rest, sortOrder: i }
    await prisma.locale.upsert({ where: { code }, create: { code, ...data }, update: data })
  }
  console.log(`locales: ${LOCALES.length}`)

  const overwrite = process.env.SEED_OVERWRITE === 'true'
  let changed = 0
  let edited = 0
  for (const { code } of LOCALES) {
    const fromFile = read<object>(`dictionaries/${code}.json`)
    const existing = await prisma.dictionary.findUnique({ where: { localeCode: code } })
    if (!existing) {
      await prisma.dictionary.create({ data: { localeCode: code, content: fromFile } })
      changed++
      continue
    }
    // keep the database's text wherever it fits the file's shape
    const content = overwrite ? fromFile : mergeShape(fromFile, existing.content)
    if (!overwrite && !isDeepStrictEqual(content, fromFile)) edited++
    if (!isDeepStrictEqual(existing.content, content)) {
      await prisma.dictionary.update({
        where: { localeCode: code },
        data: { content, version: { increment: 1 } },
      })
      changed++
    }
  }
  console.log(`dictionaries: ${LOCALES.length} (${changed} written)`)
  if (edited > 0) {
    console.log(
      `  ${edited} carry text edited through the API, which was kept — ` +
        'run with SEED_OVERWRITE=true to replace it with prisma/data',
    )
  }

  for (const { country, region, locale } of RULES) {
    await prisma.localeRule.upsert({
      where: { country_region: { country, region } },
      create: { country, region, localeCode: locale },
      update: { localeCode: locale },
    })
  }
  console.log(`locale rules: ${RULES.length}`)

  for (const [i, market] of MARKETS.entries()) {
    const data = {
      flag: market.flag,
      currency: market.currency,
      defaultLocale: market.defaultLocale,
      countries: market.countries,
      phone: market.phone ?? null,
      phoneHref: market.phoneHref ?? null,
      email: market.email ?? null,
      address: market.address ?? [],
      website: market.website ?? null,
      isDefault: market.isDefault ?? false,
      sortOrder: i,
    }
    // markets edited through the API keep their values, apart from menu order
    await prisma.market.upsert({
      where: { code: market.code },
      create: { code: market.code, ...data },
      update: overwrite ? data : { sortOrder: i },
    })
  }
  console.log(`markets: ${MARKETS.length}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
