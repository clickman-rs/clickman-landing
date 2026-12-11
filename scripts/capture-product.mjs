import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { getOperationAST, parse } from 'graphql';
import { demoProject } from '../src/lib/demo.ts';
import { onboarding } from '../src/content/onboarding.ts';
import standardCatalog from '../src/content/standard-events.json' with { type: 'json' };

const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:5173');
if (!['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname))
  throw new Error('Start the standalone dashboard locally and pass its URL.');
const output = fileURLToPath(new URL('../src/assets/product/', import.meta.url));
await mkdir(output, { recursive: true });
const project = { ...demoProject, canAdmin: true };
const campaignId = '22222222-2222-4222-8222-222222222222';
const templates = onboarding.map((step) => ({
  key: 'onboarding-' + step.key,
  version: 1,
  definition: {
    type: step.channel === 'In-app' ? 'in_app' : 'email',
    title: step.subject,
    subject: step.subject,
    text: step.message,
  },
}));
const campaign = {
  id: campaignId,
  key: 'onboarding',
  name: 'New user onboarding',
  state: 'active',
  occupied: 240,
  entry_trigger: 'event:account_created',
  include_history: false,
  maximum: null,
  steps: onboarding.map((step, index) => ({
    key: step.key,
    trigger: 'entry',
    frequency: 'once',
    delay_seconds: [0, 3, 7, 10][index] * 86400,
    actions: [
      {
        id: 'message',
        template: templates[index].key,
        channel: templates[index].definition.type,
        settings: {},
      },
    ],
  })),
};
const workspace = { actions: [], host_events: {}, sample: {}, campaigns: [campaign], templates };

const resultFor = {
  Projects: {
    projects: {
      __typename: 'ProjectConnection',
      edges: [{ __typename: 'ProjectEdge', cursor: project.id, node: project }],
      pageInfo: {
        __typename: 'PageInfo',
        startCursor: project.id,
        endCursor: project.id,
        hasPreviousPage: false,
        hasNextPage: false,
      },
    },
  },
  DashboardAccess: { viewer: { __typename: 'Viewer', canCreateProjects: false } },
  Analytics: { project },
  EventCatalogs: { project: { ...project, confirmedEvents: {} }, standardCatalog },
  CampaignWorkspace: { project: { ...project, campaignWorkspace: workspace } },
};

const browser = await chromium.launch();
try {
  for (const width of [1280, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 1000 },
      deviceScaleFactor: 1.5,
      locale: 'en-US',
      timezoneId: 'UTC',
    });
    const page = await context.newPage();
    await page.addInitScript(() =>
      sessionStorage.setItem('clickman.token', 'fictional-preview-session'),
    );
    await page.route('**/graphql', async (route) => {
      const { query } = route.request().postDataJSON();
      const operation = getOperationAST(parse(query));
      const data = operation?.operation === 'query' && resultFor[operation.name?.value];
      await route.fulfill({
        json: data ? { data } : { errors: [{ message: 'Unavailable in the screenshot fixture.' }] },
      });
    });
    await page.goto(new URL('/projects/' + project.id + '/overview', origin).href);
    const nav = page.getByRole('navigation', { name: 'Analytics sections' });
    await expect(nav.getByRole('button', { name: 'Templates' })).toBeAttached();
    await expect(page.getByRole('cell', { name: 'project_created', exact: true })).toBeVisible();

    async function capture(name, last) {
      await page.evaluate(() => scrollTo(0, 0));
      const top = await page.getByRole('combobox', { name: 'Project', exact: true }).boundingBox();
      const bottom = await last.boundingBox();
      const frame = await nav.boundingBox();
      if (!top || !bottom || !frame) throw new Error('The dashboard did not render.');
      await page.screenshot({
        path: output + name + '.png',
        clip: {
          x: frame.x,
          y: top.y,
          width: frame.width,
          height: Math.ceil(bottom.y + bottom.height - top.y),
        },
      });
    }
    const chart = page
      .locator('section')
      .filter({ has: page.getByRole('heading', { name: 'Daily active users', exact: true }) })
      .last();
    await capture(width === 390 ? 'overview-mobile' : 'overview', chart);
    if (width > 390) {
      await nav.getByRole('button', { name: 'Campaigns', exact: true }).click();
      await page.getByRole('button', { name: campaign.name, exact: true }).click();
      const workflow = page.getByRole('region', { name: 'Campaign workflow' });
      await expect(workflow).toBeVisible();
      await capture('campaign', workflow);
      await nav.getByRole('button', { name: 'Templates', exact: true }).click();
      const library = page.getByRole('region', { name: 'Templates', exact: true });
      await expect(library.getByRole('button', { name: templates[0].key })).toBeVisible();
      await capture('templates', library);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
