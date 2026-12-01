import { expect, test } from '@playwright/test';
import { PAGES } from './site';

// Search engines and visitors without JavaScript get complete pages.
test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  for (const path of PAGES) {
    test(`${path} is readable and linked`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).not.toBeEmpty();
      await expect(page.locator('header nav').first().getByRole('link', { name: 'Services' })).toHaveCount(1);
      await expect(page.locator('footer')).toContainText('Privacy and your request');
      // Text, not an empty shell waiting for a script.
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(200);
    });
  }

  test('the request page offers the phone and email instead of a form that cannot work', async ({ page }) => {
    await page.goto('/quote/');
    await expect(page.getByText('The request form needs JavaScript')).toBeVisible();
    await expect(page.getByRole('link', { name: /phone \(07700 900 614\)/ })).toBeVisible();
    await expect(page.getByText('Loading the form…')).toBeHidden();
  });

  test('a service page carries its description, how it is priced and what is included', async ({ page }) => {
    await page.goto('/services/after-a-funeral/');
    await expect(page.getByRole('heading', { level: 1, name: 'Food after a funeral' })).toBeVisible();
    await expect(page.getByText('A written quote, as quickly as we can').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Included' })).toBeVisible();
    await expect(page.getByText('Set out, labelled and cleared away')).toBeVisible();
  });

  test('the Pass still explains every style and shows the counter, with a plain link to the request', async ({ page }) => {
    await page.goto('/');
    const pass = page.locator('#the-pass');
    await expect(pass.locator('.pass-controls')).toBeHidden();
    for (const style of ['Canapés', 'Bowl food', 'Sharing dishes', 'Plated', 'Buffet and stations', 'Grazing boards']) await expect(pass.getByRole('heading', { name: style, exact: true })).toBeVisible();
    await expect(pass.locator('.pass-plates .plate')).toHaveCount(60);
    await expect(pass.locator('.pass-sentence')).toContainText('About 60 guests');
    await expect(pass.getByRole('link', { name: 'Start a request with these numbers' })).toHaveAttribute('href', /\/quote\/\?style=sharing&guests=60/);
  });

  test('a project page shows every photograph of the example, described', async ({ page }) => {
    await page.goto('/projects/a-long-table-supper-in-a-garden/');
    const photos = page.locator('.project-cover img, .gallery img');
    await expect(photos.first()).toBeVisible();
    expect(await photos.count()).toBe(3);
    for (const alt of await photos.evaluateAll((els) => els.map((e) => e.getAttribute('alt')))) expect(alt, 'every photograph is described').toBeTruthy();
  });

  test('the menu opens without JavaScript on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.locator('.nav-narrow summary').click();
    await expect(page.locator('.nav-narrow').getByRole('link', { name: 'Contact' })).toBeVisible();
  });
});
