// The owner's side, in the demo: the engine's own dashboard at /admin/ (never
// a starter's). A visitor's request reaches the leads with its counts, and
// words, colours and the Pass's own text published in the dashboard reach the
// website at once.
import { expect, test, type Page } from '@playwright/test';
import { platterToCheck } from './site';

test.beforeEach(() => {
  test.skip(!!process.env.SEABEET_URL, 'demo build only (the live rehearsal covers the live dashboard)');
});

async function signIn(page: Page) {
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor();
}

async function publish(page: Page) {
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText(/Draft saved/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Publish' }).click();
  const confirm = page.getByRole('alertdialog', { name: /Publish your changes/ });
  await confirm.getByRole('button', { name: 'Publish' }).click();
  await expect(confirm).toBeHidden();
  await expect(page.getByText(/Published now/).first()).toBeVisible();
}

test('a request sent on the website arrives in the demo dashboard’s leads, with its numbers', async ({ page }) => {
  await platterToCheck(page, { area: 'Shoreham-by-Sea', name: 'Morwenna Example' });
  await page.getByRole('button', { name: 'Send request' }).click();
  const reference = (await page.locator('.receipt-reference').innerText()).trim();
  expect(reference).toMatch(/^DEMO/);
  await signIn(page);
  await page.goto('/admin/#/leads');
  const lead = page.getByRole('link', { name: /Morwenna Example/ }).first();
  await expect(lead).toBeVisible();
  await expect(lead).toContainText('Delivered platters');
  await lead.click();
  await expect(page.getByText(reference).first()).toBeVisible();
  await expect(page.getByText('Roughly how many guests?').first()).toBeVisible();
  await expect(page.getByText('Shoreham-by-Sea').first()).toBeVisible();
});

test('the owner edits the headline and the accent, publishes, and the website shows them at once', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await page.locator('.site').evaluate((el) => getComputedStyle(el).getPropertyValue('--accent').trim())).toBe('#b0185f');
  await signIn(page);
  await page.goto('/admin/#/website');
  await page.getByRole('link', { name: 'Brand' }).first().click();
  await page.getByText('Plum', { exact: true }).click();
  await page.getByRole('link', { name: 'Home page — top' }).first().click();
  await page.getByLabel('Headline', { exact: true }).fill('Supper for sixty, *every plate counted.*');
  await publish(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Supper for sixty, every plate counted.');
  await expect(page.locator('.hero-title em')).toHaveText('every plate counted.');
  expect(await page.locator('.site').evaluate((el) => getComputedStyle(el).getPropertyValue('--accent').trim())).toBe('#5f2b5a');
});

test('the Pass’s words are the owner’s, and the owner can take the Pass off the website', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin/#/website');
  await page.getByRole('link', { name: 'The Pass' }).first().click();
  await page.getByLabel(/^Canapés: in one line/).fill('Three bites each before dinner, carried round on slate.');
  await publish(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await page.locator('#the-pass').getByRole('radio', { name: 'Canapés' }).check();
  await expect(page.locator('#pass-style-canapes')).toContainText('Three bites each before dinner, carried round on slate.');
  await page.goto('/admin/#/website');
  await page.getByRole('link', { name: 'The Pass' }).first().click();
  await page.getByRole('switch', { name: 'Show the Pass' }).click();
  await publish(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('#the-pass')).toHaveCount(0);
  await expect(page.locator('header nav').first().getByRole('link', { name: 'The Pass' })).toHaveCount(0);
});
