import { sdks } from './sdks';

export interface Guide {
  slug: string;
  title: string;
  description: string;
  source?: string;
  references?: { label: string; href: string }[];
  sections: { title: string; text: string; code?: string; screenshot?: 'campaign' | 'templates' }[];
}
export const guides: Guide[] = [
  {
    slug: 'analytics',
    title: 'Read your product analytics',
    description:
      'Explore active users, cohort retention, conversion, saved audiences and the event catalog.',
    sections: [
      {
        title: 'Start with Overview',
        text: 'Open your project in Overview. See daily, weekly and monthly active users, the 90-day daily activity chart and the most frequent events over the last 30 days. Compare event counts with user counts to see when people repeat an action.',
      },
      {
        title: 'Compare returning cohorts',
        text: 'Retention groups people by their first active day in UTC. Read across a row to see who came back exactly 1, 7 or 30 days later. A dash means the cohort has yet to reach that day.',
      },
      {
        title: 'Find a drop-off in Funnels',
        text: 'Choose an ordered sequence such as signup, first project and subscription. The report shows how many entrants reached each step and how long it took them to move between steps. A breakdown such as platform lets you compare paths in the same funnel.',
      },
      {
        title: 'Follow an audience in Segments',
        text: 'Save a rule for an event, a funnel stage or a follow-up that has yet to happen. For example, find people who signed up at least three days ago and still have no project. Segments shows the member count, status and last evaluation.',
      },
      {
        title: 'Inspect the event catalog',
        text: 'Events lists the standard SDK events and each project source’s declared events. Choose a source to inspect property types and allowed values, or copy the catalog as Markdown. With a computed events report, the screen also shows observed counts and events missing from the catalogs.',
      },
      {
        title: 'Check when the numbers were updated',
        text: 'The project toolbar shows when the worker last computed the reports. An administrator can use Refresh reports to queue a refresh and watch its progress. The Segments screen shows evaluation times and any pending work.',
      },
    ],
  },
  {
    slug: 'self-host',
    title: 'Run the Rust core',
    description: 'Standalone API, worker and dashboard on your infrastructure.',
    sections: [
      {
        title: 'Start with PostgreSQL',
        text: 'Clone clickman-server, create a PostgreSQL database and set DATABASE_URL and CLICKMAN_ADMIN_TOKEN. Build the standalone dashboard with pnpm install --frozen-lockfile and pnpm build. Start the Rust API and worker as separate processes.',
        code: 'git clone https://github.com/clickman-rs/clickman-server.git\ncd clickman-server\npnpm install --frozen-lockfile\npnpm build\ncargo run -p clickman-api\n# In another terminal with the same environment:\ncargo run -p clickman-worker',
      },
      {
        title: 'Choose the analytics store',
        text: 'PostgreSQL is the default analytics backend. Set CLICKMAN_ANALYTICS_BACKEND=clickhouse and configure CLICKMAN_CLICKHOUSE_URL and the ClickHouse database credentials to use the ClickHouse adapter. PostgreSQL still owns project metadata, credentials and durable ingestion. Read the repository configuration guide for all required variables.',
      },
      {
        title: 'Create a source',
        text: 'Open the dashboard with your configured admin token. Create a project and issue a source write key from Settings. Use only that public write key inside your application. Run the worker continuously to rotate ingestion and compute reports.',
      },
      {
        title: 'Embed the dashboard',
        text: 'Use the locally packed @clickman/dashboard archive inside a Svelte host. The host provides a Cachebay client, immutable scope and navigation. Use @clickman/dashboard/client for tools and extensions without a Svelte dependency. The host decides authentication and owns client disposal.',
      },
    ],
  },
  {
    slug: 'javascript',
    title: 'Connect the browser SDK',
    description: 'Explicit collection with a persistent IndexedDB queue.',
    source: 'https://github.com/clickman-rs/clickman-js',
    sections: [
      {
        title: 'Build the SDK',
        text: 'The JavaScript package is not yet on npm. Build clickman-js from source and serve dist/clickman.js from your application as /vendor/clickman.js. You can also install a locally packed tarball. For a plain script tag, dist/clickman.global.js exposes window.Clickman.',
        code: 'git clone https://github.com/clickman-rs/clickman-js.git\ncd clickman-js\npnpm install --frozen-lockfile\npnpm build\npnpm pack',
      },
      {
        title: 'Track an event',
        text: 'Initialize after browser mounting. Use the project source write key and the actual consent state from your application.',
        code: "import { createClickman } from '/vendor/clickman.js';\nconst analytics = createClickman({\n  endpoint: 'https://analytics.example.com',\n  writeKey: 'your-public-source-key',\n  consent: true,\n});\nawait analytics.track('checkout_started', { plan: 'paid' });",
      },
      {
        title: 'Declare an event catalog',
        text: 'Describe an event once in the SDK and export its catalog for your project administrator to register with saveCatalog. The Events screen uses that catalog to describe the event and its properties alongside the observed counts.',
        code: "import { defineEvents, event, catalog } from '/vendor/clickman.js';\n\nconst events = defineEvents({\n  projectCreated: event('A user saved a project.'),\n});\nawait analytics.track(events.projectCreated());\nconst sourceCatalog = catalog(events);",
      },
      {
        title: 'Connect a visitor to a user',
        text: 'identify creates a durable alias link so an anonymous visit and a later purchase belong to the same journey. Use an opaque internal ID. Call reset at logout or before identifying a different account.',
        code: "await analytics.identify('opaque_user_42');\nawait analytics.track('checkout_completed');\nawait analytics.flush();\n// At logout:\nawait analytics.reset();",
      },
      {
        title: 'Control collection',
        text: 'Without consent, nothing is stored or sent. setConsent(false) clears queued data. Page tracking is opt-in: call page after navigation, or use trackNavigation and remove its listener on unmount. Page URLs omit query strings and fragments. Configure allowed_origins in project settings for your website.',
      },
      {
        title: 'Understand delivery',
        text: 'Events retain the same message ID across reloads. Network failures, 401, 429 and 5xx retry with backoff. A queue lease coordinates tabs. Events expire after 30 days; capacity defaults to 10,000 items and 5 MB. Monitor onDrop and onError. The SDK filters properties before persistence and the server sanitizes them again.',
      },
    ],
  },
  {
    slug: 'swift',
    title: 'Connect the Swift SDK',
    description: 'Native analytics for iOS and macOS, with a persistent SQLite queue.',
    source: 'https://github.com/clickman-rs/clickman-swift',
    sections: [
      {
        title: 'Add the local package',
        text: 'Clone clickman-swift and add the package directory in Xcode, linking the ClickMan product to your app target. Swift Package Manager can use the same local checkout. The library requires Swift 6, iOS 16+ or macOS 13+.',
        code: 'git clone https://github.com/clickman-rs/clickman-swift.git\n# In your app’s Package.swift:\n# .package(path: "../clickman-swift")\n# .product(name: "ClickMan", package: "clickman-swift")',
      },
      {
        title: 'Record an event',
        text: 'Create one client at app startup and keep it alive for the application’s lifetime. Use the source write key from your project. The endpoint is the server base URL, including a mount prefix if needed. Opening the queue can throw; tracking writes locally without waiting for the network.',
        code: sdks.find((sdk) => sdk.id === 'swift')!.code,
      },
      {
        title: 'Identify and reset',
        text: 'Identify signed-in users with opaque internal IDs. reset clears the current identity and traits for future events when someone signs out. It does not rewrite already queued events.',
        code: 'analytics.identify("opaque_user_42")\nanalytics.setTraits(["plan": "free"])\n// At logout:\nanalytics.reset()',
      },
      {
        title: 'Understand delivery',
        text: 'The queue lives in Application Support and is excluded from backups. Sending runs in the background, with attempts when the network returns or the iOS app enters the background. By default, batches become due after 20 events or 30 seconds. The queue holds at most 10,000 events and expires events after 30 days. Failed batches observe retry delays; limits and lifecycle tracking are configurable.',
      },
    ],
  },
  {
    slug: 'kotlin',
    title: 'Connect the Kotlin SDK',
    description: 'Native Android and JVM libraries, with a persistent SQLite queue.',
    source: 'https://github.com/clickman-rs/clickman-kotlin',
    sections: [
      {
        title: 'Build the local libraries',
        text: 'Clone clickman-kotlin and build with JDK 17. Android builds need Android SDK 36; the Android wrapper supports API 28+. Publish both libraries to your local Maven repository, add mavenLocal() to the app’s repositories and use clickman-android for Android. The artifacts are local builds, not a Maven Central download.',
        code: 'git clone https://github.com/clickman-rs/clickman-kotlin.git\ncd clickman-kotlin\n./gradlew -Pandroid=true :clickman:publishToMavenLocal :clickman-android:publishToMavenLocal\n# In your Android app’s dependencies:\n# implementation("com.lockvoid.clickman:clickman-android:0.1.0")',
      },
      {
        title: 'Start on Android',
        text: 'Call start once on the main thread, usually from Application.onCreate, and retain the client for the application’s lifetime. Use the source write key from your project and the server base URL. The Android wrapper supplies OS SQLite, app context, lifecycle events and connectivity handling.',
        code: sdks.find((sdk) => sdk.id === 'kotlin')!.code,
      },
      {
        title: 'Start on the JVM',
        text: 'For JVM applications, publish :clickman:publishToMavenLocal and use com.lockvoid.clickman:clickman:0.1.0. Supply an AndroidX SQLite driver and a writable queue file. This example uses androidx.sqlite:sqlite-bundled, which you add as a dependency.',
        code: 'import androidx.sqlite.driver.bundled.BundledSQLiteDriver\nimport com.lockvoid.clickman.ClickMan\nimport java.io.File\n\nval analytics = ClickMan(ClickMan.Configuration(\n    endpoint = "https://analytics.example.com",\n    writeKey = "your-public-source-key",\n    storage = File("data/clickman.sqlite"),\n    driver = BundledSQLiteDriver(),\n))\nanalytics.track("project_created", mapOf("template" to "blank"))',
      },
      {
        title: 'Understand delivery and identity',
        text: 'Both libraries send in the background, using gzip batches and retry delays. Defaults are 20 queued events or 30 seconds per batch, a 10,000-event capacity and 30-day expiry. Identify signed-in users with opaque IDs, call reset after sign-out and close the client when the application shuts down. flush waits for an attempt and belongs off the UI thread.',
      },
    ],
  },
  {
    slug: 'rust',
    title: 'Connect the Rust SDK',
    description: 'A persistent SQLite queue that uses your application’s HTTP client and runtime.',
    source: 'https://github.com/clickman-rs/clickman-rust',
    sections: [
      {
        title: 'Add the local crate',
        text: 'Clone clickman-rust and point your application’s Cargo manifest at crates/clickman. The library requires Rust 1.94 or later. This example uses serde_json for event properties. The repository pins its development toolchain.',
        code: 'git clone https://github.com/clickman-rs/clickman-rust.git\n# In your application’s Cargo.toml:\n[dependencies]\nclickman = { path = "../clickman-rust/crates/clickman" }\nserde_json = "1"',
      },
      {
        title: 'Open the queue and record an event',
        text: 'Implement HttpClient with your existing HTTP stack and pass it when opening the client. The endpoint is the server base URL and the key is the project’s public source write key. Keep the returned client alive. track stores the event locally without waiting for a request.',
        code: sdks.find((sdk) => sdk.id === 'rust')!.code,
      },
      {
        title: 'Schedule delivery in your runtime',
        text: 'Clickman does not start a runtime or background timer. Call send_due periodically from your host, or flush to request a send. Neither bypasses a failed batch’s retry delay. The repository includes a working reqwest adapter in crates/clickman-e2e-worker/src/main.rs.',
        code: '// From your existing async runtime:\nanalytics.send_due().await?;\n// When you want to send the pending queue:\nanalytics.flush().await?;',
      },
      {
        title: 'Receive in-app campaign messages',
        text: 'For a signed-in account, start clickman::in_app::Subscription with the host’s releases URL, the app session token and a private SQLite path. The callback receives one delivery at a time. Show the message in the active account and acknowledge it after display. Cancel the subscription on sign-out and scope its receipts to the account and API origin.',
      },
      {
        title: 'Configure the transport and queue',
        text: 'Disable redirects and use a finite request timeout in the HTTP adapter. Return the HTTP status and Retry-After header, or an error when no response arrives. Defaults are 20 events or 30 seconds per batch, a 10,000-event queue and 30-day expiry. Use one queue file per endpoint and source key. identify affects later events; reset clears the current identity and traits at logout.',
      },
    ],
  },
  {
    slug: 'segments',
    title: 'Turn a segment into an action',
    description: 'Use saved audiences to start a campaign or send a signed webhook.',
    sections: [
      {
        title: 'Choose the rule',
        text: 'Save an event audience, a funnel stage, or a delayed missing follow-up. For example: checkout_started with no order_completed after 24 hours. Delayed rules are evaluated by the worker even without a new event.',
      },
      {
        title: 'Use segment entry in a campaign',
        text: 'In Campaigns, choose the saved segment as the entry trigger. A person who qualifies can enter the campaign and start its first step. Set delays on later steps or choose another tracked event to continue the sequence.',
      },
      {
        title: 'Choose the webhook destination',
        text: 'Create a webhook or Zapier Catch Hook for the segment. Use HTTPS and a signing secret. Cloud stores the endpoint and signing credentials encrypted; self-hosted installations can supply scoped secret references.',
      },
      {
        title: 'Verify and deduplicate',
        text: 'Verify the raw request body with HMAC-SHA256 using X-Clickman-Signature (t=timestamp,v1=hex). The signed input is timestamp, a dot, then the exact body bytes. Check a timestamp tolerance and deduplicate using X-Clickman-Event-Id. A replay intentionally keeps the same event ID.',
      },
      {
        title: 'Review deliveries',
        text: 'Failures remain in a persistent outbox with retry backoff. Review the delivery log and replay after correcting a receiver. Historical members are silent unless backfill is explicitly enabled. Changing a rule starts a new evaluation revision.',
      },
    ],
  },
  {
    slug: 'campaigns',
    title: 'Build a campaign',
    description:
      'Choose who enters, trigger steps on product events or after a delay, and test your messages.',
    sections: [
      {
        title: 'Choose an entry trigger',
        text: 'In Campaigns, create a draft. For a signup series, choose the registration event your app records. To target an audience such as people who reached a funnel stage, choose entry into a saved segment. Set a lifetime participant limit for a capped offer. Closing enrollment keeps existing participants eligible for later steps.',
      },
      {
        title: 'Add steps and actions',
        screenshot: 'campaign',
        text: 'Choose the entry trigger, another tracked event or segment entry for each step. Project milestones enrolls on account_created. Its in-app step runs immediately on project_created and its email step waits for subscription_started. New user onboarding uses the same entry event and schedules follow-ups 3, 7 and 10 days later. Your host can supply conditions such as whether a first project exists. ClickMan checks eligibility again when the action comes due.',
      },
      {
        title: 'Combine actions in a step',
        text: 'For a launch offer, set a campaign limit of 500 participants. Add a registered action that grants $1 in credits, then an in-app message that confirms the grant after it succeeds. ClickMan reserves each place and the host applies the credit once using the stable operation ID. A standalone installation can call a signed webhook.',
      },
      {
        title: 'Create the message templates',
        screenshot: 'templates',
        text: 'In Templates, choose email or in-app and preview the Liquid variables. Email templates set their From and Reply-To addresses, subject, plain text and optional HTML. Map the project’s marketing stream to Postmark Broadcast in email settings. An in-app template can provide HTML and plain text for a modal or a notification. The Rust SDK receives messages for the signed-in account.',
      },
      {
        title: 'Test a draft and check delivery',
        text: 'Choose Send test in the template editor with your example variables. Enter a test mailbox for email or the address of a known account for in-app. Test sends run independently of enrollment and product actions. For the campaign itself, use a separate test audience, activate the draft, trigger its entry event and inspect participants, action runs and deliveries in Activity. Marketing email observes consent and stream unsubscribes.',
      },
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy controls and GDPR considerations',
    description:
      'Collection controls, pseudonymous identifiers, retention, erasure and deployment responsibilities.',
    sections: [
      {
        title: 'Browser consent and local storage',
        text: 'The JavaScript SDK stores and sends analytics only when consent is enabled. It uses an IndexedDB queue, without tracking cookies or fingerprinting. The application supplies the actual consent decision; the SDK does not obtain consent itself. Cookie-free collection is not an automatic exemption from ePrivacy requirements: local storage and other device access can also fall within their scope.',
        code: "import { createClickman } from '/vendor/clickman.js';\n\nconst analytics = createClickman({\n  endpoint: 'https://analytics.example.com',\n  writeKey: 'public-source-key',\n  consent: false,\n});\n// After the application’s consent flow:\nawait analytics.setConsent(true);\n// When consent is withdrawn:\nawait analytics.setConsent(false);",
      },
      {
        title: 'Native collection',
        text: 'Native SDK collection is controlled by the host application. Swift and Android lifecycle tracking is enabled by default. Initialize the client after any required consent and apply the application’s collection policy to explicit tracking calls. Disabling lifecycle events does not disable explicit event tracking.',
      },
      {
        title: 'Identifiers and sensitive fields',
        text: 'Use opaque internal IDs. Pseudonymous IDs can still be personal data when they can be linked to a person. The browser SDK and server filter known sensitive property/context fields and recognizable email, phone and payment-card strings. Filters are a safety net, not automatic anonymization. Avoid personal information in identifiers, event names, URL paths and custom fields.',
      },
      {
        title: 'Retention and analytics erasure',
        text: 'Configure project retention and keep the worker running. Server retention removes expired monthly data. Analytics erasure removes an actor’s retained events, linked browser visitor history and pending segment/webhook payloads, and invalidates cached reports. Copies already sent to recipients, operator logs and backups need their own handling. Erasure does not block future incoming events for that identity.',
      },
      {
        title: 'Cloud and external processing',
        text: 'Cloud stores account information and uses session cookies for authentication. Stripe processes billing information. When the Cloud agent is enabled, chat messages and selected report/tool data are sent to Fireworks. Webhook destinations receive forwarded segment data. Review the actual hosting locations, provider agreements, transfers, security and retention arrangements for the deployment.',
      },
      {
        title: 'GDPR deployment responsibilities',
        text: 'Clickman provides technical controls that can support a GDPR-conscious implementation. Compliance also depends on purposes and legal basis, notices, processing contracts, access and erasure procedures, security and operational practices. This guide describes product controls; it does not establish a deployment’s GDPR compliance or replace its privacy notice and data-processing agreements.',
      },
    ],
    references: [
      {
        label: 'EDPB: pseudonymisation and personal data',
        href: 'https://www.edpb.europa.eu/system/files/2025-02/edpb_summary_202501_pseudonymisation_en.pdf',
      },
      {
        label: 'EDPB: device storage and ePrivacy scope',
        href: 'https://www.edpb.europa.eu/documents/guideline/guidelines-22023-on-technical-scope-of-art-53-of-eprivacy-directive_en',
      },
      {
        label: 'EDPB: controller-processor contracts',
        href: 'https://www.edpb.europa.eu/sme/find-practical-info/faq_en?page=2',
      },
      {
        label: 'EDPB: legal basis for processing',
        href: 'https://www.edpb.europa.eu/topics/key-gdpr-concepts/legal-basis_en',
      },
    ],
  },
  {
    slug: 'mcp',
    title: 'Connect an assistant with MCP',
    description: 'Read analytics and preview changes from an MCP-compatible client.',
    sections: [
      {
        title: 'Build the bridge',
        text: 'The open-source Rust workspace includes a local MCP process. Your MCP client starts it and talks over stdio; Clickman does not need a new public listener or a model provider.',
        code: 'git clone https://github.com/clickman-rs/clickman-server.git\ncd clickman-server\ncargo build --release --locked -p clickman-mcp-server',
      },
      {
        title: 'Connect the analytics host',
        text: 'Set the MCP command to the absolute path of target/release/clickman-mcp-server and configure the authorized GraphQL endpoint. For self-hosted Clickman, supply a reader access token through your MCP client’s private environment. Source write keys cannot read analytics. Keep authentication values in private client configuration.',
        code: JSON.stringify(
          {
            mcpServers: {
              clickman: {
                command: '/absolute/path/clickman-server/target/release/clickman-mcp-server',
                env: {
                  CLICKMAN_MCP_GRAPHQL_ENDPOINT: 'https://analytics.example.com/graphql',
                  CLICKMAN_MCP_ALLOW_WRITES: '0',
                },
              },
            },
          },
          null,
          2,
        ),
      },
      {
        title: 'Read and preview',
        text: 'List accessible projects, inspect cached activity, retention, event totals, funnels and segments. Ask the assistant to preview a funnel or segment proposal. Reports are worker-computed snapshots; their timestamps tell you when the data was refreshed. A preview validates a definition and does not estimate membership or change data.',
      },
      {
        title: 'Review changes before saving',
        text: 'The bridge is read-only by default. Set CLICKMAN_MCP_ALLOW_WRITES=1 to expose funnel and segment saves, then configure your MCP client to request approval before each write. Current project-admin permissions still apply. Segment saves keep historical backfill off; future entries can trigger webhooks already configured on that segment.',
      },
      {
        title: 'Use your Cloud membership',
        text: 'For Cloud, point the bridge at /api/organizations/<organization ID>/graphql and privately supply the member session with CLICKMAN_MCP_COOKIE and the exact public origin with CLICKMAN_MCP_ORIGIN. Your organization role and selected-project grants apply to every call. Renew expired sessions through the normal sign-in flow. The built-in Cloud browser assistant remains available separately.',
      },
    ],
  },
  {
    slug: 'cloud',
    title: 'Set up Clickman Cloud',
    description: 'Organizations, projects and an assistant around the shared core.',
    sections: [
      {
        title: 'Create the organization',
        text: 'Register, verify your email and create an organization. Create separate projects for separate products, and use project environment labels for production, staging or development. Invite members as Admin or Viewer, with access to all or selected projects.',
      },
      {
        title: 'Connect the product',
        text: 'In Project setup, issue a public source write key and choose the JavaScript, Swift, Kotlin or Rust connection guide. Use separate sources for your client platforms. Never embed a session or administration token in your app. The dashboard uses the member session and enforces organization and project permissions on the Rust API.',
      },
      {
        title: 'Use the assistant',
        text: 'The browser agent reads reports through the same typed GraphQL API as the dashboard. It can propose funnels and saved segments; exact definitions appear for approval before saving. Fireworks receives the chat and selected report summaries through an authenticated Rust proxy. It is available only when the operator configures a model.',
      },
      {
        title: 'Choose an allowance',
        text: 'Free and paid plans share a monthly organization event budget. Billing is handled through Stripe Checkout and the customer portal. The organization owner manages the subscription. Review usage from Billing before upgrading.',
      },
      {
        title: 'Manage your data',
        text: 'In project settings, choose retention within your plan and set the allowed origins for your website. Erasure removes an account and its linked visitor history from analytics. Data already forwarded to another service must also be erased there.',
      },
    ],
  },
];
