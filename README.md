# Clickman landing

Uses the same site stack as `ferment-landing`: Astro 5, Tailwind 4 through Vite,
static output, slash-free file URLs, sitemap, and Cloudflare Pages. The homepage
introduces product analytics for web and native apps. The example Overview is
captured from the standalone dashboard. Retention, Funnels, Segments and Events
link directly to reports in the interactive example workspace at `/demo`.
The operator tabs Campaigns and Templates open the actual workflow and template editors with sample data. A separate walkthrough demonstrates event-triggered steps and timed follow-ups.
Both demos use fictional data in the browser.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm test
```

Node version: `.nvmrc` (22.22.0). The build is for `https://clickman.app`, the
only origin search engines may index. Set `SITE_URL` to another HTTPS origin for
a staging copy; that copy is noindex and disallows crawling. Set
`PUBLIC_CLOUD_URL` to the deployed SaaS origin; without it the Cloud CTA opens
the Cloud setup guide. No unconfigured account provider or deployment is simulated.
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

The dashboard, homepage and recipient walkthrough share the campaigns in `src/content/demo-campaigns.ts`. Project milestones runs on recorded events. New user onboarding uses delayed steps and sample recipient conditions.
`/docs/analytics` covers the reports. `/docs/campaigns` shows the operator's
workflow editor and template library and covers testing and delivery.

To refresh the product screenshots, build this site, start `pnpm preview`, then
run `node scripts/capture-product.mjs http://127.0.0.1:4321` with Playwright
Chromium installed. Build again to optimize the captured images.
The screenshots use the same operator workspace and example data as `/demo`.
The demo's Cachebay transport serves queries and renders template previews
in the browser. Saves, provider calls and outbound deliveries are disabled.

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
