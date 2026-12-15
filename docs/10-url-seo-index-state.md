# URL / SEO / indexing: frontend state, decisions, open items

Read first for any service URL, redirect, sitemap, metadata or home-page category work. Backend counterpart (more detail,
prod/staging DB state): backend repo `docs/10-url-seo-index-state.md`. Contract: `05-seo-url-architecture.md`.
Last updated: 2026-11-14. No credentials in docs.

## URL scheme (owner-decided)
- Provider `/in/{username}` (exact casing). Service `/services/{city}/{slug}` (e.g. `/services/jaipur/ck-solar`).
  City pages `/{city}/{category}[/{sub}]`, `/{city}/{locality}/{category}`. No root `/{category}/{provider}`.
- Service links must use `getServiceHref(service)` (`utils/serviceRoute.ts`): `canonical_path` when valid, else legacy
  `/services/{slug|id}`. Never build service URLs by hand.

## Routes (App Router)
- `app/services/[first]/[second]/page.tsx`: canonical page. ISR (`revalidate = 300`), `generateStaticParams` from
  `/services/sitemap` (max 200), wrong city -> 308 to canonical, city-less service -> redirect to legacy `/services/{slug}`.
- `app/services/[first]/page.tsx`: legacy `/services/{uuid|slug}`: dynamic, one 308 to canonical, or renders noindex if the
  service has no canonical city. `app/services/[first]/book`: booking, unchanged.
- `middleware.ts`: 308 to lowercase for `/services/*` (matcher `/blogs/:segment`, `/services/:path*`).
- `app/sitemap.xml/route.ts`: static + `/services/sitemap` + `/locations/sitemap` (only when `enabled`) + `/profile/sitemap`;
  cached 1 h. NOTE: it hard-codes `https://api.kartsquare.com/api/v1`. Service entries use `serviceSitemapPath`
  (`lib/seo/sitemapPaths.ts`, canonical path only).
- `lib/seo/*`: `upstream.ts` (404/410/400 = not found; network/5xx/429 = throw; results, not-found included, cached 300 s with `unstable_cache` because Next's fetch cache keeps a stale 200 forever once a URL starts answering 404), `serviceSeo.ts` (lookup, redirect target
  keeps only `?action=`, JSON-LD from real fields only, no aggregateRating), `jsonLd.ts` (escape `<>&`, U+2028/9),
  `publicProfile.ts`, `servicePage.tsx`.

## Home page
- Category grid uses `useCategoryAvailability(citySlug, localitySlug)` -> `GET /locations/:city/categories?view=availability`
  (listing-parity counts). It no longer infers categories from `/services?limit=100`. No known city = empty state, never
  fake categories.
- `useHomeServices` = small `view=card` request (limit 24), scoped by `city_slug`/`locality_slug`, only for service-type names.
- `lib/homeServices.ts`: `popularHomeCategoriesFromAvailability`. City comes from `useAILocation` (default city Jaipur
  while location is unknown; `source: "default"`).

## Rules and gotchas
- A production build fetches real slugs from the API (`generateStaticParams`): build against the NEW backend, else prerender
  fails (500 on canonical lookups). For local verification use a mock API and `next build --webpack` (Turbopack rejects a
  symlinked `node_modules`).
- Known limits: App Router cannot emit 503 (backend outage = 500); wrong-city redirect on the ISR page drops the query
  string; an unknown-service 404 can be cached up to 5 min.
- Tests: `tests/unit/lib` + `__tests__/seo` run (146 pass). 12 jsdom component suites cannot run
  (`jest-environment-jsdom` not installed). Browser smoke tests were never run.

## Server-rendered listing and profile pages (2026-11-27)

Search Console showed 98 sitemap URLs as "Discovered - currently not indexed" and 4 indexed. The sitemap itself was fine (all URLs 200, indexable, self-canonical). Separately, listing and profile pages sent about 8 to 18 words in their server HTML.

- **Never call `useSearchParams()` in a large view.** On a static or ISR page the whole Suspense subtree is left out of the server HTML. Put it in a tiny component with its own boundary (`ReviewActionFromQuery`).
- Listing and profile pages pass the server-fetched record to their query hook as `initialData` (stale at once, so the browser refetches).
- **Anything given to a client component is written into the HTML.** Pass API records through `toPublicSnapshot` (`lib/seo/publicSnapshot.ts`). Add new personal fields there. The public profile API still returns email, phone, birth date, gender and full address: the backend should stop sending them.
- Internal links: `/explore-services` lists every listing in the city, a listing links to its provider profile, and a profile links to its listings.
- Open: some profiles still have no page linking to them; the API limit (100 requests per window) can fail server renders and builds.

## Status (2026-11-14)
- Merged to `development` (PR #89). **Not merged/deployed to `main`/prod yet.** Prod backend is live with the new
  endpoints; prod public `sitemap.xml` has no `/services/...` URLs until this frontend deploys and the 1 h cache turns over.
- Open: deploy FE + purge CDN; **HTML sitemap page `/sitemap`** (not built: server page, `revalidate = 3600`, same data as
  XML via one shared helper, plain `<a>` links grouped by locations/services/providers/stores/blogs/static, footer link,
  `index, follow`; `sitemap` is a reserved slug); FE `.env` API URL for staging/prod builds; browser smoke tests.
- 2026-11-26: added service guides `/services/c/{category}/{slug}` (6 under mobile-electronics-repair, `reviewed: false` = noindex, not in sitemap until flipped). Hub `/explore-services` and category pages redesigned (grouped tiles, guide cards, on-page nav, long-form copy).
- 2026-11-26 (later): hub rebuilt around problems (`data/services/hubCopy.ts`: situations, Jaipur seasons with IMD source, hiring playbook, commitments, FAQ); home gets `LocalGuide` section + 3 FAQs, "approved" wording removed. All copy run through `lib/services/claims.ts` in `tests/unit/services/hubCopy.test.tsx`.
- 2026-11-26: hub, category and service-guide pages restyled to the home editorial look (hairlines instead of cards, light arched hero, 30 px section headings, sticky text nav, one violet band on the hub). Shared pieces: components/pages/servicesHub/{editorial,guideBlocks}.tsx.
