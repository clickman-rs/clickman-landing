import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:4321');
if (!['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname))
  throw new Error('Pass the URL of a local landing preview.');
const output = fileURLToPath(new URL('../src/assets/product/', import.meta.url));
await mkdir(output, { recursive: true });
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
    await page.goto(new URL('/demo', origin).href);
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
        fullPage: true,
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
      await page.getByRole('button', { name: 'Project milestones', exact: true }).click();
      const workflow = page.getByRole('region', { name: 'Campaign workflow' });
      await expect(workflow).toBeVisible();
      await workflow.getByRole('button', { name: /Step 1/ }).click();
      await capture('campaign', page.getByRole('region', { name: 'Selected settings' }));
      await nav.getByRole('button', { name: 'Templates', exact: true }).click();
      const library = page.getByRole('region', { name: 'Templates', exact: true });
      await expect(library.getByRole('button', { name: 'milestones-first-project' })).toBeVisible();
      await capture('templates', library);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
