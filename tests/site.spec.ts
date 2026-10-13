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
    '/docs/self-host',
    '/docs/javascript',
    '/docs/segments',
    '/docs/mcp',
    '/docs/cloud',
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
  await page.goto('/demo');
  await expect(
    page.getByRole('heading', { name: 'Example storefront', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('cell', { name: 'product_viewed', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'retention', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Cohort retention' })).toBeVisible();
  await page.getByRole('button', { name: 'funnels', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Checkout', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'segments', exact: true }).click();
  await expect(page.getByRole('cell', { name: /^Checkout without purchase/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'settings', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '+ New funnel' })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'tmp/demo-mobile.png', fullPage: true });
  expect(errors).toEqual([]);
  expect(writes).toEqual([]);
});
