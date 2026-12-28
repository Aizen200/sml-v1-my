# SML backend

A separate API for the SML website. It stores the languages, translations,
region rules, regional settings (markets), regional prices and products in
PostgreSQL, and runs the staff portals: accounts, products, blog and content
approval, leads and the audit trail.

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
npm run products:import       # loads the product catalogue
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
| `npm run admin:create -- you@example.com "Your Name"` | create the first admin, or reset a password; add `BLOG_MANAGER` or `PRODUCT_MANAGER` at the end for those roles |
| `npm run products:import` | add the products in `prisma/data/products.json` that the database doesn't have; the others are left as they are |
| `npm run db:studio` | browse the tables in Prisma Studio |

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/health` | — | API and database status |
| GET | `/api/locales` | — | languages on offer, in menu order |
| GET | `/api/translations/:locale` | — | one language's full dictionary (ETag-cached) |
| PUT | `/api/translations/:locale` | admin | replace a dictionary; rejected unless its structure matches English |
| GET | `/api/locale-rules` | — | country and state → language rules |
| PUT | `/api/locale-rules` | admin | create or change a rule: `{ "country": "IN", "region": "TN", "locale": "hi" }` |
| DELETE | `/api/locale-rules/:id` | admin | remove a rule |
| GET | `/api/markets` | — | regions: flag, currency, default language, countries, contact details, local website |
| PUT | `/api/markets/:code` | admin | create or change a region; send only the fields to change |
| GET | `/api/products` | — | the products shown on the website, in order |
| GET | `/api/posts`, `/api/posts/:slug` | — | the published blog posts and news, newest first; one with its text |
| GET | `/api/posts/images/:key` | — | sends the browser on to an uploaded picture |
| GET | `/api/prices/:product?market=IN` | — | a product's prices in one region's currency |
| PUT | `/api/prices` | admin | set a price: `{ "product": "bulton", "market": "IN", "packSize": "1 kg", "amount": 450 }` |
| DELETE | `/api/prices/:id` | admin | remove a price |

Endpoints marked admin need `Authorization: Bearer <ADMIN_API_KEY>`. While no
key is set, they refuse every request. The key is separate from staff sign-in below.

### Staff portals

The portals are at `/portal` on the website, which passes these calls on to this
API so that the sign-in cookie is first-party. What each route accepts is in
`src/schemas/index.ts`. Lists take `?page=&limit=`.

| Method | Path | Purpose |
|---|---|---|
| **Any role** | | |
| POST | `/api/auth/login`, `/api/auth/logout` | start and end a session |
| POST | `/api/auth/signup` | ask for an account; it can't sign in until an admin approves it |
| GET | `/api/auth/me` | who is signed in, and their roles |
| GET | `/api/notifications` | the latest 20, and how many are unread |
| PATCH | `/api/notifications/:id/read` | mark one read (`POST /read-all` for all) |
| **ADMIN** | `/api/admin` | |
| GET, POST | `/users` | list (`?role=&isActive=&pending=`), create |
| POST | `/users/:id/approve`, `/decline` | decide on a signup; approving takes its `roles` |
| POST | `/users/:id/revoke-sessions` | sign them out everywhere |
| PATCH | `/users/:id/roles`, `/disable`, `/enable` | disabling ends every session at once |
| GET | `/content`, `/content/:id` | list (`?status=&type=`), one with its versions |
| POST, PATCH | `/content`, `/content/:id/versions`, `/content/:id/versions/:versionId` | create and edit, text and technical details alike |
| DELETE | `/content/:id` | delete an item with all its versions |
| PUT, DELETE | `/content/:id/documents/:documentId` | attach and detach a document |
| POST | `/content/:id/publish`, `/schedule`, `/reject`, `/unpublish`, `/rollback` | see the workflow below |
| GET, POST | `/documents` | list (`?type=`), add a file already uploaded with `/documents/presign` |
| POST, PATCH | `/documents/:id/replace`, `/documents/:id` | a new version of the file; change its title or expiry date |
| GET | `/documents/:id/download` | a link to the file that lasts five minutes |
| POST | `/media/presign` | an S3 URL to upload one image to |
| GET | `/documents/expiring?days=30` | current documents running out, or already out |
| GET | `/leads` | list (`?type=&status=`) |
| PATCH | `/leads/:id/status` | |
| GET | `/audit-logs` | list (`?actorId=&action=&targetTable=&from=&to=`) |
| **BLOG_MANAGER** | `/api/blog` | only `STORY` and `NEWS` |
| GET, POST | `/content` | list, create a draft |
| GET | `/content/:id` | one with its versions |
| PATCH | `/content/:id/versions/:versionId` | edit the post |
| POST | `/content/:id/versions` | copy a version into a new draft |
| POST | `/content/:id/submit` | send for approval |
| POST | `/media/presign` | an S3 URL to upload one image to |
| **PRODUCT_MANAGER or ADMIN** | `/api/manage/products` | |
| GET, POST | `/` | list (`?search=&category=&isPublished=`), add |
| GET, PATCH | `/:id` | one product; send only the fields to change |
| DELETE | `/:id` | admins only |

**Products** have a table of their own and no approval step: a saved change shows
on the website within a minute or so, and is in the audit trail with the old
values. A product's `slug` is made from its first name and never changes, because
its web address and its prices depend on it. Hide one with
`isPublished: false`; deleting is for good, though the audit trail keeps its
details. `products:import` brings back deleted products that are in its file. While the API can't be reached, the website keeps showing
the products it last loaded.

**Workflow** (`src/lib/workflow.ts`). Content goes
`DRAFT → SUBMITTED → PUBLISHED`, and is `APPROVED` while it waits for a scheduled
time. The blog manager writes and submits; only admins publish. An admin can
publish, schedule or send back a draft directly, without it being submitted.
Either can be sent back as `REJECTED`. `status` is about the newest version, so an
item can be a `DRAFT` while its older version is still live. A version that has
been published can't be edited, only copied into a new one. Each item has one
live version, in one language.

**Sessions** last 12 hours. They are kept in Redis when `REDIS_URL` is set, and
otherwise in the server's memory: then every restart or deploy signs everyone
out, and only one server instance can run.

**Scheduled publishing** is checked every 30 seconds by the server itself, so it
only happens while the server is running.

### Where visitors are detected

Not here. The website's proxy (`frontend/proxy.ts`) reads the country Vercel
puts on each request and applies the rules in `frontend/lib/i18n/config.ts` and
`frontend/lib/i18n/markets.ts`. The `locale_rules` table and
`/api/locale-rules` remain as a record, but editing them (or a market's
`countries`) doesn't change which language or region a visitor gets: change the
website's files for that.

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
| `products` | the catalogue: name, categories, picture, composition, packs, benefits |
| `users`, `user_roles` | staff accounts and their roles |
| `content_items`, `content_versions` | content and its versions |
| `approval_requests` | who has to review a version, and what they decided |
| `documents`, `content_documents` | files with expiry dates, and the content they belong to |
| `leads` | enquiries |
| `notifications` | messages shown in the portals |
| `audit_logs` | who changed what; a trigger refuses updates and deletes |
| `ip_lookups` | no longer used (it cached IP lookups for the old detection) |

## Deploying

Set `NODE_ENV=production`, optionally `REDIS_URL`, and the `S3_`/`AWS_` settings in
`.env.example`, then run `npm run build`, `npm run db:deploy` and
`npm start`. Behind a proxy or CDN you control, set `TRUST_PROXY=true` so the
caller's IP is read from `X-Forwarded-For`.
