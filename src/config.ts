export const source = 'https://github.com/lockvoid/clickman-server';
export const sdkSource = 'https://github.com/lockvoid/clickman-js';
const configuredCloud = import.meta.env.PUBLIC_CLOUD_URL;
function cloudRegistration(origin?: string) {
  if (!origin) return '/docs/cloud';
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    throw new Error('PUBLIC_CLOUD_URL must be an HTTPS origin.');
  }
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  )
    throw new Error(
      'PUBLIC_CLOUD_URL must be an HTTPS origin without credentials, a path, query or fragment.',
    );
  return new URL('/register', url).href;
}
export const cloud = cloudRegistration(configuredCloud);
export const indexable = Boolean(import.meta.env.SITE_URL);
export const plans = [
  {
    name: 'Free',
    budget: Number(import.meta.env.PUBLIC_FREE_EVENT_LIMIT ?? 10000),
    price: '$0',
    detail: 'For the first events and the first questions.',
    features: [
      'Organizations and projects',
      'Funnels, retention and segments',
      'Invitations and project roles',
    ],
  },
  {
    name: 'Paid',
    budget: Number(import.meta.env.PUBLIC_PAID_EVENT_LIMIT ?? 1000000),
    price: 'More room',
    detail: 'Keep the same workflow as your product grows.',
    features: [
      'Higher monthly event allowance',
      'Higher assistant allowance',
      'Subscription and invoices through Stripe',
    ],
  },
];
if (plans.some((plan) => !Number.isSafeInteger(plan.budget) || plan.budget <= 0))
  throw new Error('Event limits must be positive integers.');
