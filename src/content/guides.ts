export interface Guide {
  slug: string;
  title: string;
  description: string;
  sections: { title: string; text: string; code?: string }[];
}
export const guides: Guide[] = [
  {
    slug: 'self-host',
    title: 'Run the Rust core',
    description: 'Standalone API, worker and dashboard on your infrastructure.',
    sections: [
      {
        title: 'Start with PostgreSQL',
        text: 'Clone clickman-server, create a PostgreSQL database and set DATABASE_URL and CLICKMAN_ADMIN_TOKEN. Build the standalone dashboard with pnpm install --frozen-lockfile and pnpm build. Start the Rust API and worker as separate processes.',
        code: 'git clone https://github.com/lockvoid/clickman-server.git\ncd clickman-server\npnpm install --frozen-lockfile\npnpm build\ncargo run -p clickman-api\n# In another terminal with the same environment:\ncargo run -p clickman-worker',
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
    sections: [
      {
        title: 'Build the SDK',
        text: 'The JavaScript package is not yet on npm. Build clickman-js from source and serve dist/clickman.js from your application as /vendor/clickman.js. You can also install a locally packed tarball. For a plain script tag, dist/clickman.global.js exposes window.Clickman.',
        code: 'git clone https://github.com/lockvoid/clickman-js.git\ncd clickman-js\npnpm install --frozen-lockfile\npnpm build\npnpm pack',
      },
      {
        title: 'Track an event',
        text: 'Initialize after browser mounting. Use the project source write key and the actual consent state from your application.',
        code: "import { createClickman } from '/vendor/clickman.js';\nconst analytics = createClickman({\n  endpoint: 'https://analytics.example.com',\n  writeKey: 'your-public-source-key',\n  consent: true,\n});\nawait analytics.track('checkout_started', { plan: 'paid' });",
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
    slug: 'segments',
    title: 'Turn a segment into an action',
    description: 'Saved audiences and signed, retryable webhooks.',
    sections: [
      {
        title: 'Choose the rule',
        text: 'Save an event audience, a funnel stage, or a delayed missing follow-up. For example: checkout_started with no order_completed after 24 hours. Delayed rules are evaluated by the worker even without a new event.',
      },
      {
        title: 'Choose the destination',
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
    slug: 'mcp',
    title: 'Connect your assistant with MCP',
    description: 'Read analytics and preview changes from an MCP-compatible client.',
    sections: [
      {
        title: 'Build the bridge',
        text: 'The open-source Rust workspace includes a local MCP process. Your MCP client starts it and talks over stdio; Clickman does not need a new public listener or a model provider.',
        code: 'git clone https://github.com/lockvoid/clickman-server.git\ncd clickman-server\ncargo build --release --locked -p clickman-mcp-server',
      },
      {
        title: 'Connect your analytics host',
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
        text: 'In Project setup, issue a public source write key and follow the JavaScript guide. Never embed a session or administration token in your site. The dashboard uses the member session and enforces organization and project permissions on the Rust API.',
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
