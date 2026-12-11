import { createCachebay, CombinedError } from 'cachebay';
import { getOperationAST, parse, GraphQLError } from 'graphql';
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
  canAdmin: false,
  settings: {},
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
      id: 'segment-demo',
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
export function createDemoClient() {
  return createCachebay({
    cachePolicy: 'cache-first',
    suspensionTimeout: 0,
    transport: {
      http: async ({ query }) => {
        const operation = getOperationAST(typeof query === 'string' ? parse(query) : query);
        if (operation?.operation === 'mutation')
          return {
            data: null,
            error: new CombinedError({
              graphqlErrors: [new GraphQLError('This demo is read-only.')],
            }),
          };
        switch (operation?.name?.value) {
          case 'Projects':
            return {
              data: {
                projects: {
                  __typename: 'ProjectConnection',
                  edges: [{ __typename: 'ProjectEdge', cursor: demoProject.id, node: demoProject }],
                  pageInfo: {
                    __typename: 'PageInfo',
                    startCursor: demoProject.id,
                    endCursor: demoProject.id,
                    hasPreviousPage: false,
                    hasNextPage: false,
                  },
                },
              },
              error: null,
            };
          case 'DashboardAccess':
            return {
              data: { viewer: { __typename: 'Viewer', canCreateProjects: false } },
              error: null,
            };
          case 'Analytics':
          case 'Segments':
            return { data: { project: demoProject }, error: null };
          case 'EventCatalogs':
            return { data: { project: demoProject, standardCatalog }, error: null };
          default:
            return {
              data: null,
              error: new CombinedError({
                networkError: new Error('This operation is unavailable in the demo.'),
              }),
            };
        }
      },
    },
  });
}
