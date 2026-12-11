import { createCachebay, CombinedError } from 'cachebay';
import { getOperationAST, parse, GraphQLError } from 'graphql';
import { campaignWorkspace, emailSettings, examples } from '../content/demo-campaigns.ts';
import standardCatalog from '../content/standard-events.json' with { type: 'json' };
export const demoProjectId = '11111111-1111-4111-8111-111111111111';

const computedAt = '2026-11-30T18:00:00Z';
const reportDay = (offset: number) =>
  new Date(Date.UTC(2026, 10, 30 + offset)).toISOString().slice(0, 10);
const definition = {
  key: 'activation',
  name: 'Signup to subscription',
  steps: [
    { event: 'account_created' },
    { event: 'onboarding_started' },
    { event: 'project_created' },
    { event: 'subscription_started' },
  ],
  window: '7d',
  range: '30d',
  breakdown: 'platform',
};
export const demoProject = {
  __typename: 'Project',
  id: demoProjectId,
  slug: 'example-workspace',
  name: 'Example workspace',
  canAdmin: true,
  settings: {
    allowed_origins: [],
    filter_fragments: ['password', 'token'],
    max_event_age_days: 30,
    dedup_window_days: 30,
    retention_days: 90,
    rotation_lag_seconds: 60,
    rate_limit: { per_second: 100, burst: 200 },
  },
  confirmedEvents: {},
  writeKeyCopiesEnabled: false,
  writeKeys: [],
  accessKeys: [],
  destinations: [],
  webhooks: [],
  webhookLogs: [],
  funnels: [
    {
      __typename: 'Funnel',
      id: 'funnel-demo',
      key: definition.key,
      name: definition.name,
      definition,
    },
  ],
  reports: [
    {
      __typename: 'Report',
      id: 'actives-demo',
      key: 'actives',
      computedAt,
      result: {
        days: Array.from({ length: 90 }, (_, i) => ({
          day: reportDay(i - 89),
          dau: Math.round(
            320 + i * 7 + 38 * Math.sin(i / 3) + [12, 25, 28, 14, 3, -37, -21][i % 7],
          ),
          wau: 1080 + i * 13,
          mau: 3410 + i * 20,
        })),
      },
    },
    {
      __typename: 'Report',
      id: 'events-demo',
      key: 'events',
      computedAt,
      result: {
        events: [
          { event: 'app_opened', events: 18240, actors: 4800 },
          { event: 'project_created', events: 6320, actors: 2512 },
          { event: 'account_created', events: 4820, actors: 4820 },
          { event: 'onboarding_started', events: 3640, actors: 3216 },
          { event: 'subscription_started', events: 1180, actors: 1135 },
          { event: 'tutorial_dismissed', events: 184, actors: 150 },
        ],
      },
    },
    {
      __typename: 'Report',
      id: 'retention-demo',
      key: 'retention',
      computedAt,
      result: {
        cohorts: Array.from({ length: 42 }, (_, i) => ({
          day: reportDay(i - 41),
          size: 95 + i * 2,
          d1: i + 1 <= 41 ? 48 + i : null,
          d7: i + 7 <= 41 ? 32 + Math.floor(i / 2) : null,
          d30: i + 30 <= 41 ? 20 + Math.floor(i / 3) : null,
        })),
      },
    },
    {
      __typename: 'Report',
      id: 'funnel-demo-report',
      key: 'funnel:activation',
      computedAt,
      result: {
        key: definition.key,
        name: definition.name,
        steps: definition.steps.map((step, i) => ({
          events: [step.event],
          actors: [4820, 3216, 2180, 1135][i],
          median_seconds: [null, 48, 130, 380][i],
        })),
        breakdown_key: definition.breakdown,
        breakdown: [
          { value: 'Web', actors: [2810, 1930, 1290, 650] },
          { value: 'Desktop', actors: [2010, 1286, 890, 485] },
        ],
      },
    },
  ],
  segments: [
    {
      __typename: 'Segment',
      id: '44444444-4444-4444-8444-444444444444',
      key: 'first_project_pending',
      name: 'No first project after 3 days',
      definition: {
        key: 'first_project_pending',
        name: 'No first project after 3 days',
        rule: {
          kind: 'inactive_after',
          entry: { event: 'account_created' },
          absent: { event: 'project_created' },
          after: '3d',
          range: '30d',
        },
      },
      enabled: true,
      fireExisting: false,
      revision: 1,
      members: 614,
      evaluatedAt: computedAt,
    },
  ],
  catalogs: [
    {
      __typename: 'Catalog',
      source: 'Workspace app',
      savedAt: computedAt,
      catalog: {
        version: 1,
        events: [
          {
            name: 'account_created',
            description: 'A new account completed signup.',
            properties: [],
          },
          {
            name: 'onboarding_started',
            description: 'A user began the workspace walkthrough.',
            properties: [],
          },
          {
            name: 'project_created',
            description: 'A user saved their first or subsequent project.',
            properties: [
              {
                name: 'platform',
                type: 'string',
                values: ['Web', 'Desktop'],
                required: true,
                description: 'The client used to create the project.',
              },
            ],
          },
          {
            name: 'subscription_started',
            description: 'An account began a paid subscription.',
            properties: [],
          },
        ],
      },
    },
  ],
};
const participants = [
  { id: 'member-1', recipient: 'example-account-1', joined_at: '2026-11-18T09:00:00Z' },
  { id: 'member-2', recipient: 'example-account-2', joined_at: '2026-11-19T11:30:00Z' },
];

function campaignHistory(variables: Record<string, unknown>) {
  const example = examples.find((item) => item.id === variables.campaign);
  if (!example || variables.offset !== 0) return [];
  if (variables.kind === 'participants') return participants;
  const step = example.steps[0];
  const record = {
    id: 'example-delivery',
    recipient: participants[0].recipient,
    step: step.key,
    action_key: 'message',
    action_name: step.title,
    created_at: '2026-11-18T14:25:00Z',
  };
  return variables.kind === 'jobs'
    ? [{ ...record, status: 'completed' }]
    : variables.kind === 'releases'
      ? [{ ...record, type: step.channel === 'Email' ? 'email' : 'in_app' }]
      : [];
}

export function demoQuery(name: string, variables: Record<string, unknown> = {}) {
  switch (name) {
    case 'Projects':
      return {
        projects: {
          __typename: 'ProjectConnection',
          edges: [{ __typename: 'ProjectEdge', cursor: demoProjectId, node: demoProject }],
          pageInfo: {
            __typename: 'PageInfo',
            startCursor: demoProjectId,
            endCursor: demoProjectId,
            hasPreviousPage: false,
            hasNextPage: false,
          },
        },
      };
    case 'DashboardAccess':
      return { viewer: { __typename: 'Viewer', canCreateProjects: false } };
    case 'Analytics':
    case 'Webhooks':
    case 'ProjectAdmin':
      return { project: demoProject };
    case 'Segments':
      return {
        project: demoProject,
        segmentWorkerStatus: {
          __typename: 'SegmentWorkerStatus',
          pending: 0,
          oldest: null,
          building: 0,
          failures: [],
        },
      };
    case 'EventCatalogs':
      return { project: demoProject, standardCatalog };
    case 'CampaignWorkspace':
      return { project: { ...demoProject, campaignWorkspace } };
    case 'CampaignHistory':
      return { project: { ...demoProject, campaignHistory: campaignHistory(variables) } };
    case 'EmailSettings':
      return { project: { ...demoProject, emailSettings } };
    case 'EmailProviderStreams':
      return { project: { ...demoProject, emailProviderStreams: [] } };
    default:
      throw new Error('This operation requires a connected ClickMan project.');
  }
}

export function createDemoClient() {
  return createCachebay({
    cachePolicy: 'network-only',
    suspensionTimeout: 0,
    transport: {
      http: async ({ query, variables }) => {
        try {
          const op = getOperationAST(typeof query === 'string' ? parse(query) : query);
          const name = op?.name?.value ?? '';
          if (op?.operation === 'query') return { data: demoQuery(name, variables), error: null };
          if (name === 'PreviewMessageTemplate') {
            const { previewTemplate } = await import('./demo-template.ts');
            return {
              data: {
                previewMessageTemplate: await previewTemplate(
                  variables?.definition,
                  variables?.variables,
                ),
              },
              error: null,
            };
          }
          throw new Error(
            name === 'SendTestMessageTemplate'
              ? 'The public demo can preview messages here. A connected ClickMan project is required for test delivery.'
              : 'This example workspace is read-only. Changes require a connected ClickMan project.',
          );
        } catch (cause) {
          const message = cause instanceof Error ? cause.message : 'Unable to load this example.';
          return {
            data: null,
            error: new CombinedError({ graphqlErrors: [new GraphQLError(message)] }),
          };
        }
      },
    },
  });
}
