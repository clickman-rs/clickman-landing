import { test, expect } from '@playwright/test';
test('static pages, internal links, metadata and mobile layout are usable', async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of [
    '/',
    '/pricing',
    '/docs',
    '/docs/analytics',
    '/docs/self-host',
    '/docs/javascript',
    '/docs/swift',
    '/docs/kotlin',
    '/docs/rust',
    '/docs/segments',
    '/docs/campaigns',
    '/docs/mcp',
    '/docs/cloud',
    '/docs/privacy',
  ]) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
    const urls = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute('href')!))]);
    for (const url of urls)
      expect((await request.get(url)).ok(), `${path} links to ${url}`).toBe(true);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      path,
    ).toBe(true);
  }
  await page.goto('/');
  await page.screenshot({ path: 'tmp/landing-mobile.png', fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.screenshot({ path: 'tmp/landing-desktop.png', fullPage: true });
  expect(errors).toEqual([]);
});
test('client platforms link to setup guides and SDK examples support keyboard and copy', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const platforms = page.getByRole('region', { name: 'Supported client platforms' });
  for (const [name, guide] of [
    ['Web: JavaScript SDK', 'javascript'],
    ['iOS · macOS: Swift SDK', 'swift'],
    ['Android · JVM: Kotlin SDK', 'kotlin'],
    ['Apps & services: Rust SDK', 'rust'],
  ])
    await expect(platforms.getByRole('link', { name, exact: true })).toHaveAttribute(
      'href',
      `/docs/${guide}`,
    );
  await expect(platforms.locator('img')).toHaveCount(6);
  expect(
    await platforms
      .locator('img')
      .evaluateAll((images) =>
        images.every(
          (image) => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0,
        ),
      ),
  ).toBe(true);

  const tabs = page.getByRole('tablist', { name: 'SDK examples' });
  const javascript = tabs.getByRole('tab', { name: 'JavaScript', exact: true });
  await expect(javascript).toHaveAttribute('aria-selected', 'true');
  await tabs.getByRole('tab', { name: 'Swift', exact: true }).click();
  await expect(page.getByRole('tabpanel')).toContainText('import ClickMan');
  await expect(
    page.getByRole('tabpanel').getByRole('link', { name: /Connect Swift/ }),
  ).toHaveAttribute('href', '/docs/swift');
  await page.getByRole('button', { name: 'Copy code', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Copied to clipboard.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('import ClickMan');

  await tabs.getByRole('tab', { name: 'Swift', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: 'Kotlin', exact: true })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('ClickManAndroid.start');
  await page.keyboard.press('End');
  await expect(tabs.getByRole('tab', { name: 'Rust', exact: true })).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('ClickMan::open');
  await page.keyboard.press('ArrowRight');
  await expect(javascript).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tabs.getByRole('tab', { name: 'Rust', exact: true })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(javascript).toBeFocused();
  await expect(page.getByRole('tabpanel')).toContainText('createClickman');
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('documentation has visible section headings and working contents links', async ({ page }) => {
  await page.goto('/docs/javascript');
  const contents = page.getByRole('navigation', { name: 'On this page', exact: true });
  await contents.getByRole('link', { name: 'Connect a visitor to a user', exact: true }).click();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Connect a visitor to a user', exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL(/#connect-a-visitor-to-a-user$/);
});
test('the actual shared dashboard demo works without backend or mutation access', async ({
  page,
}) => {
  const errors: string[] = [];
  const writes: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (request.method() === 'POST') writes.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Product analytics for web and native apps.',
  );
  await expect(page).toHaveTitle('Product analytics for web and native apps — ClickMan');
  await expect(page.getByRole('heading', { name: 'Campaigns', exact: true })).not.toBeInViewport();
  await page.getByRole('link', { name: 'Explore the analytics demo' }).click();
  await expect(page.getByRole('heading', { name: 'Product analytics dashboard' })).toBeInViewport();
  await expect(
    page.getByRole('combobox', { name: 'Project', exact: true }).locator('option:checked'),
  ).toHaveText('Example workspace');
  await expect(page.getByRole('cell', { name: 'app_opened', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Retention', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cohort retention' })).toBeVisible();
  await page.getByRole('button', { name: 'Funnels', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Signup to subscription', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'By platform', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Segments', exact: true }).click();
  await expect(page.getByRole('cell', { name: /^No first project after 3 days/ })).toBeVisible();
  await page.getByRole('button', { name: 'Events', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Undeclared events' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'tutorial_dismissed', exact: true })).toBeVisible();
  await page.getByRole('combobox', { name: 'Source' }).selectOption('source:Workspace app');
  const event = page.getByRole('region', { name: 'project_created', exact: true });
  await expect(event).toContainText('6,320 in the last 30 days');
  await expect(event.getByRole('cell', { name: 'platform', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Events', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.goBack();
  await expect(page.getByRole('cell', { name: /^No first project after 3 days/ })).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Analytics sections' }).getByRole('button'),
  ).toHaveText([
    'Overview',
    'Retention',
    'Funnels',
    'Segments',
    'Campaigns',
    'Templates',
    'Events',
    'Settings',
  ]);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'tmp/demo-mobile.png', fullPage: true });
  expect(errors).toEqual([]);
  expect(writes).toEqual([]);
});

test('homepage report links open the matching workspace section and the guide shows the operator UI', async ({
  page,
}) => {
  for (const name of ['Retention', 'Funnels', 'Segments', 'Events']) {
    await page.goto('/');
    const reports = page.getByRole('region', { name: 'Explore the reports' });
    await reports.getByRole('link', { name: new RegExp('^' + name) }).click();
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
  }
  await page.goto('/docs/campaigns');
  for (const name of [/Campaign editor showing/, /Template library with reusable/]) {
    const figure = page.getByRole('img', { name });
    await figure.scrollIntoViewIfNeeded();
    await expect
      .poll(() => figure.evaluate((img) => (img as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
  }
  const catalog = await page.evaluate(async (url) => {
    const sdk = await import(url);
    return sdk.catalog(sdk.defineEvents({ projectCreated: sdk.event('A user saved a project.') }));
  }, '/sdk/clickman.js');
  expect(catalog.events[0].name).toBe('project_created');
});

test('campaign step links and recipient changes show the right outcome without sending anything', async ({
  page,
}) => {
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') writes.push(request.url());
  });
  await page.goto('/');
  await page.locator('summary').filter({ hasText: 'Timed follow-ups' }).click();
  await page.getByRole('link', { name: /Day 7.*Offer a project checklist/ }).click();
  const campaign = page.getByRole('region', { name: 'New user onboarding', exact: true });
  const step = page.getByRole('region', { name: 'Selected step' });
  const recipient = campaign.getByLabel('Example recipient');
  await expect(
    step.getByRole('heading', { name: 'Three steps to your first project' }),
  ).toBeVisible();
  await recipient.selectOption('activated');
  await expect(step).toContainText('already created a project');
  await expect(step.getByText('Skipped', { exact: true })).toBeInViewport();
  await page.reload();
  await expect(step).toContainText('already created a project');
  await expect(recipient).toHaveValue('activated');
  await campaign.getByRole('button', { name: /Day 10/ }).click();
  await expect(step.getByRole('heading', { name: 'How was your first week?' })).toBeVisible();
  await recipient.selectOption('unsubscribed');
  await expect(step).toContainText('unsubscribed from the Product updates email stream');
  await campaign.getByRole('button', { name: /Signup/ }).click();
  await expect(step.getByRole('heading', { name: 'Welcome to your workspace' })).toBeVisible();
  await expect(step).toContainText('Would send');
  await campaign.getByRole('button', { name: /Day 3/ }).click();
  await expect(step).toContainText('Skip this email');
  await recipient.selectOption('exploring');
  await expect(step).toContainText('A little help with your first project');
  expect(writes).toEqual([]);
});

test('campaign preview and navigation fit a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const header = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(header.getByRole('link', { name: 'Pricing' })).toBeVisible();
  await page.locator('summary').filter({ hasText: 'Timed follow-ups' }).click();
  await page.getByRole('link', { name: /Day 3.*getting-started guide/ }).click();
  const step = page.getByRole('region', { name: 'Selected step' });
  await expect(page.getByLabel('Example recipient')).toBeEnabled();
  await expect(step.getByRole('heading')).toBeInViewport();
  await page.getByRole('button', { name: /Day 7/ }).focus();
  await page.keyboard.press('Enter');
  await expect(
    step.getByRole('heading', { name: 'Three steps to your first project' }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the operator tabs open event and timed workflows and render message templates locally', async ({
  page,
}) => {
  const writes: string[] = [];
  page.on('request', (request) => {
    if (request.method() === 'POST') writes.push(request.url());
  });
  await page.goto('/demo');
  const tabs = page.getByRole('navigation', { name: 'Analytics sections' });
  await tabs.getByRole('button', { name: 'Campaigns', exact: true }).click();
  await page.getByRole('button', { name: 'Project milestones', exact: true }).click();
  const workflow = page.getByRole('region', { name: 'Campaign workflow' });
  await expect(workflow).toContainText('Immediately on project_created');
  await expect(workflow).toContainText('Immediately on subscription_started');
  await workflow.getByRole('button', { name: /Step 1/ }).click();
  await expect(page.getByRole('region', { name: 'Selected settings' })).toContainText(
    'project_created',
  );
  await page.reload();
  await expect(workflow).toContainText('Immediately on project_created');
  await page.getByRole('button', { name: 'Activity', exact: true }).click();
  await expect(page.getByRole('cell', { name: 'example-account-1', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Message deliveries' }).click();
  await expect(page.getByRole('cell', { name: 'in_app', exact: true })).toBeVisible();
  await tabs.getByRole('button', { name: 'Campaigns', exact: true }).click();
  await page.getByRole('button', { name: 'New user onboarding', exact: true }).click();
  for (const days of [3, 7, 10])
    await expect(workflow).toContainText(days + ' days after account_created');

  await tabs.getByRole('button', { name: 'Templates', exact: true }).click();
  for (const [key, frame] of [
    ['milestones-first-project', 'HTML in-app preview'],
    ['onboarding-day-3', 'HTML email preview'],
  ]) {
    await page.getByRole('button', { name: key, exact: true }).click();
    await page.getByRole('button', { name: 'Preview message', exact: true }).click();
    await expect(page.frameLocator('iframe[title="' + frame + '"]').locator('body')).toContainText(
      'Hi Alex,',
    );
    await page.getByText('Liquid variables', { exact: true }).click();
    await page.getByLabel('Preview variables').fill('{"recipient":{"name":"Robin"}}');
    await page.getByRole('button', { name: 'Preview message', exact: true }).click();
    await expect(page.frameLocator('iframe[title="' + frame + '"]').locator('body')).toContainText(
      'Hi Robin,',
    );
    await page.getByRole('button', { name: 'Save template' }).click();
    await expect(page.getByRole('alert')).toContainText('read-only');
    await tabs.getByRole('button', { name: 'Templates', exact: true }).click();
  }
  expect(writes).toEqual([]);
});

test('an enrolled recipient waits for a specific event and reacts immediately when it is recorded', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('link', { name: /project_created.*Show sharing tools/ }).click();
  const step = page.getByRole('region', { name: 'Selected step' });
  await expect(step.getByRole('heading')).toHaveText('Waiting for project_created');
  await step.getByRole('button', { name: 'Record project_created' }).click();
  await expect(step.getByRole('heading')).toHaveText('Your first project is ready');
  await page.reload();
  await expect(step.getByRole('heading')).toHaveText('Your first project is ready');
  await page.getByRole('button', { name: /Subscription.*team setup tips/ }).click();
  await expect(step.getByRole('heading')).toHaveText('Waiting for subscription_started');
  await step.getByRole('button', { name: 'Record subscription_started' }).click();
  await expect(step.getByRole('heading')).toHaveText('Set up your team workspace');
  await step.getByRole('button', { name: 'Reset event' }).click();
  await expect(step.getByRole('heading')).toHaveText('Waiting for subscription_started');
  await page.getByLabel('Example campaign').selectOption('onboarding');
  await page.getByRole('button', { name: /Day 3/ }).click();
  await expect(step.getByRole('heading')).toHaveText('A little help with your first project');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
