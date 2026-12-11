# Clickman landing

Uses the same site stack as `ferment-landing`: Astro 5, Tailwind 4 through Vite,
static output, slash-free file URLs, sitemap, and Cloudflare Pages. The homepage introduces event-triggered drip campaigns. Its illustrated steps
link to a local onboarding walkthrough under `/demo`. The walkthrough and
shared analytics dashboard use fictional data. Both run in the browser.
Marketing pages and campaign documentation render as static HTML.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm test
```

Node version: `.nvmrc` (22.22.0). Set `SITE_URL` to the actual HTTPS site origin
and `PUBLIC_CLOUD_URL` to the deployed SaaS origin. Without a site URL the build
uses `example.invalid` and noindex; without a Cloud origin its CTA opens the
Cloud setup guide. No unconfigured account provider or deployment is simulated.
Set `PUBLIC_FREE_EVENT_LIMIT` and `PUBLIC_PAID_EVENT_LIMIT` to the SaaS plan
catalog when overriding its defaults. Paid currency and amount are shown by
the configured Stripe checkout; the landing does not invent a price.

Connect `clickman-rs/clickman-landing` in Cloudflare Pages with production branch
`main`, build command `pnpm build`, output directory `dist`, and Node 22.22.0.
Use Cloudflare's Git integration for preview and production deployment, the
same deployment model as Ferment. The GitHub CI workflow checks types, builds,
exercises desktop/mobile pages and the demo, then uploads the static artifact.
The Ferment repository has no `.github/workflows` to copy. Neither this setup
nor a local build pushes code or deploys a remote project.

The file URL build format pairs with Cloudflare clean URLs (`/docs/self-host`
serves `docs/self-host.html`, without a trailing slash). `_headers` covers
static assets. The demo archive in `vendor/` is committed as a portable build
input; refresh it from `clickman-server/packages/dashboard` using `pnpm pack`
when the shared component changes. No unpublished npm package is required.

The campaign example and its four step links share `src/content/onboarding.ts`.
The walkthrough models a first project or a marketing unsubscribe on day two.
`/docs/campaigns` covers operator setup, testing and delivery.

The static `/docs/mcp` guide explains the core stdio executable, authenticated
GraphQL endpoints and optional writes. Documentation renders section headings
and a contents navigation; the demo's data and Cachebay setup live in
`src/lib/demo.ts` separately from its Svelte host component.

The landing uses indigo (`#4338CA`) and yellow (`#FACC15`) with neutral surfaces.
The SDK section links Web, iOS/macOS, Android/JVM and Rust developers
to their connection guides. Local SVG marks and their provenance live in
`public/platforms/`; no icon CDN is needed at runtime. SDK examples are static,
highlighted at build time, with keyboard-accessible tabs and a copy action.
The browser, Swift, Kotlin and Rust guides link to their respective repositories
and explain source/local installation rather than assuming a public package.

Agentic analytics is presented as report exploration and funnel/segment setup:
the Cloud agent reviews drafts before saving, while MCP saves require explicit
operator opt-in and client approval configuration. Source-key issuance, webhook
credentials and infrastructure setup remain outside those agent tools.

The privacy section describes verified product controls. `/docs/privacy` explains
browser consent, native collection defaults, pseudonymous IDs, filtering,
retention/erasure and external processing, with official EDPB references.
It makes no blanket GDPR compliance, anonymous-data or consent-exemption claim.
