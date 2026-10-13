import { createCachebay, CombinedError } from 'cachebay';
import { getOperationAST, parse, GraphQLError } from 'graphql';
export const demoProjectId = '11111111-1111-4111-8111-111111111111';

const computedAt = '2026-10-13T00:00:00Z';
const definition = {
  key: 'checkout',
  name: 'Checkout',
  steps: [
    { event: 'product_viewed' },
    { event: 'cart_added' },
    { event: 'checkout_started' },
    { event: 'order_completed' },
  ],
  window: '7d',
  range: '30d',
};
export const demoProject = {
  __typename: 'Project',
  id: demoProjectId,
  slug: 'example-store',
  name: 'Example storefront',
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
        days: Array.from({ length: 30 }, (_, i) => ({
          day: new Date(Date.UTC(2026, 8, 14 + i)).toISOString().slice(0, 10),
          dau: 150 + i * 7 + [20, -12, 40, 12][i % 4],
          wau: 820 + i * 14,
          mau: 4820,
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
          { event: 'product_viewed', events: 9024, actors: 4820 },
          { event: 'cart_added', events: 3218, actors: 2387 },
          { event: 'checkout_started', events: 2093, actors: 1749 },
          { event: 'order_completed', events: 1163, actors: 1135 },
        ],
      },
    },
    {
      __typename: 'Report',
      id: 'retention-demo',
      key: 'retention',
      computedAt,
      result: {
        cohorts: Array.from({ length: 20 }, (_, i) => ({
          day: new Date(Date.UTC(2026, 8, 14 + i)).toISOString().slice(0, 10),
          size: 130 + i * 5,
          d1: 64 + i,
          d7: 43 + i,
          d30: null,
        })),
      },
    },
    {
      __typename: 'Report',
      id: 'funnel-demo-report',
      key: 'funnel:checkout',
      computedAt,
      result: {
        key: definition.key,
        name: definition.name,
        steps: definition.steps.map((step, i) => ({
          events: [step.event],
          actors: [4820, 2387, 1749, 1135][i],
          median_seconds: [null, 48, 130, 380][i],
        })),
        breakdown_key: null,
        breakdown: [],
      },
    },
  ],
  segments: [
    {
      __typename: 'Segment',
      id: 'segment-demo',
      key: 'checkout_abandoned',
      name: 'Checkout without purchase',
      definition: {
        key: 'checkout_abandoned',
        name: 'Checkout without purchase',
        rule: {
          kind: 'inactive_after',
          entry: { event: 'checkout_started' },
          absent: { event: 'order_completed' },
          after: '24h',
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
