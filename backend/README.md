# SML backend

A separate API for the SML website. It decides which language and region a
visitor should get, and stores the languages, translations, region rules,
regional settings (markets) and regional prices in PostgreSQL.

**Stack:** Node.js · Express 5 · TypeScript · PostgreSQL · Prisma 7

## Setup

Requires Node 20.19+ and a running PostgreSQL. Everything below runs inside
`backend/`; the website is the separate app in `../frontend`.

```bash
cd backend
npm install
cp .env.example .env          # then fill in DATABASE_URL and ADMIN_API_KEY
createdb sml                  # or create the database any other way
npm run db:migrate            # creates the tables
npm run db:seed               # loads languages, rules, translations and markets from the website
npm run dev                   # http://localhost:4000
```

The seed loads the JSON files in `prisma/data/` (languages, region rules,
markets and one dictionary per language). The backend doesn't read anything
from `../frontend`. The seed keeps text and markets already in the database,
since they may have been edited through the API, and only fills in what's
missing. To replace them with the files, run
`SEED_OVERWRITE=true npm run db:seed`.

The website bundles its own copy of this data as a fallback for when the API
is down. After adding a key to a dictionary, add it in both places: the
website's `frontend/messages/` and `prisma/data/dictionaries/`
here, then re-run the seed.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | API with reload on save |
| `node index.js` | API without reload (runs the TypeScript in `src/` directly) |
| `npm run build` / `npm start` | compile to `dist/` and run it |
| `npm run typecheck` | type-check without building |
| `npm run db:migrate` | create a migration from schema changes and apply it |
| `npm run db:deploy` | apply existing migrations (production) |
| `npm run db:seed` | load data from the website's files |
| `npm run db:studio` | browse the tables in Prisma Studio |

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | — | API and database status |
| GET | `/api/locales` | — | languages on offer, in menu order |
| GET | `/api/detect` | — | which language this visitor should get, and why |
| GET | `/api/translations/:locale` | — | one language's full dictionary (ETag-cached) |
| PUT | `/api/translations/:locale` | admin | replace a dictionary; rejected unless its structure matches English |
| GET | `/api/locale-rules` | — | country and state → language rules |
| PUT | `/api/locale-rules` | admin | create or change a rule: `{ "country": "IN", "region": "TN", "locale": "hi" }` |
| DELETE | `/api/locale-rules/:id` | admin | remove a rule |
| GET | `/api/markets` | — | regions: flag, currency, default language, countries, contact details, local website |
| PUT | `/api/markets/:code` | admin | create or change a region; send only the fields to change |
| GET | `/api/prices/:product?market=IN` | — | a product's prices in one region's currency |
| PUT | `/api/prices` | admin | set a price: `{ "product": "bulton", "market": "IN", "packSize": "1 kg", "amount": 450 }` |
| DELETE | `/api/prices/:id` | admin | remove a price |

Admin endpoints need `Authorization: Bearer <ADMIN_API_KEY>`. While no key is
set, they refuse every request.

### How `/api/detect` decides

1. `?preferred=` — a language the visitor already picked (the site's `NEXT_LOCALE` cookie)
2. their **state**, e.g. Maharashtra → Marathi
3. their **country**, e.g. Brazil → Portuguese
4. their browser's `Accept-Language`
5. the default language (English)

Country and state come from the host's geo headers (Vercel, Cloudflare,
CloudFront). Without those, the country comes from **IPinfo Lite** if
`IPINFO_TOKEN` is set, cached in the `ip_lookups` table for 30 days. IPinfo
Lite gives country only, so state rules need a host that sends geo headers.

On localhost there is no visitor address to look up, so outside production the
API uses the country this machine's own connection comes out in (from
Cloudflare's public trace page). Turn on a system-wide VPN and open `/` to see
the language change; a VPN that is only a browser extension isn't seen.

For testing: `GET /api/detect?country=IN&region=MH`. Outside production,
`?ip=1.2.3.4` is accepted too.

```json
{ "locale": "mr", "market": "IN", "reason": "region", "country": "IN", "region": "MH", "countrySource": "header" }
```

`market` is the region whose `countries` include the visitor's country, or the
default region (`INTL`) otherwise.

### Markets and prices

A market is a region with its own currency and contact details. The seed
creates `IN` (INR), `BR` (BRL, links to sml-ltd.com.br), `US` (USD), `EU` (EUR,
the countries that use the euro) and `INTL` (USD, the
default). A market with no contact details of its own shows the head office's.

Prices are set by hand for each region, not converted from exchange rates. A
product with no price in the visitor's region shows no price on the site.

## Tables

| Table | Holds |
|---|---|
| `locales` | each language: code, names, BCP 47 tag, default flag, enabled, order |
| `dictionaries` | one JSON document of all the copy per language, with a version number |
| `locale_rules` | country (and optional state) → language |
| `markets` | regions: currency, default language, countries, contact details, website |
| `product_prices` | price per product, region and pack size |
| `ip_lookups` | cached IPinfo answers |

## Deploying

Set `NODE_ENV=production`, then run `npm run build`, `npm run db:deploy` and
`npm start`. Behind a proxy or CDN you control, set `TRUST_PROXY=true` so the
visitor's IP is read from `X-Forwarded-For`.
