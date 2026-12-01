import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { next, PAGES, stepHeading } from './site';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);

for (const path of [...PAGES, '/no-such-page/']) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await scan(page)).toEqual([]);
  });
}

test('axe: the Pass in every style, and with a large count', async ({ page, browserName }) => {
  test.setTimeout(180_000);
  // Each state on a freshly loaded page, scanned last: Firefox 159 crashes a page that changes after
  // axe-core has run on it (TESTING.md), so nothing is changed after a scan.
  for (const style of ['Canapés', 'Bowl food', 'Plated', 'Buffet and stations', 'Grazing boards']) {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.locator('#the-pass').getByRole('radio', { name: style }).check();
    // The chips fade between their states (140 ms): scan the settled colours, not a frame of the fade.
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
    expect(await scan(page), style).toEqual([]);
  }
  // Firefox 159 (Playwright's build) also crashes inside axe-core on a page React has just redrawn with
  // 280 plates (2026-11-29, Phase 12: reproduced twice); the scan of the large count runs in Chromium and
  // WebKit, and the Pass's counts are checked without axe in Firefox (tests/pass.spec.ts).
  if (browserName === 'firefox') return;
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.locator('#the-pass').getByRole('spinbutton', { name: 'Roughly how many guests?' }).fill('280');
  await expect(page.locator('#the-pass .pass-plates .plate')).toHaveCount(280);
  expect(await scan(page), '280 guests').toEqual([]);
});

test('axe: the request form, step by step, with errors showing, and the receipt', async ({ page, browserName }) => {
  test.setTimeout(180_000);
  // Firefox 159 (Playwright's build) crashes the page when the form moves to its next step after axe-core
  // has run on it (Phase 07B: reproduced 4/4; the same steps WITHOUT axe pass in Firefox, and axe on every
  // page passes in Firefox). A test-tool crash, not a visitor-facing one: kept in Chromium and WebKit.
  test.skip(browserName === 'firefox', 'Firefox crashes after axe-core runs mid-form (test tooling, documented in TESTING.md)');
  await page.goto('/quote/?service=after-a-funeral', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click(); // errors shown
  await expect(page.getByRole('alert')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await page.getByRole('radio', { name: 'In the next few days' }).check(); // the urgent notice
  expect(await scan(page)).toEqual([]);
  await next(page, /The numbers/, /The occasion/);
  await page.getByRole('button', { name: 'Continue' }).click(); // errors on this step
  await expect(page.getByRole('alert')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await page.getByRole('textbox', { name: 'Roughly how many guests?' }).fill('45');
  await page.getByRole('textbox', { name: /vegetarian/ }).fill('5');
  await next(page, /The food/, /The numbers/);
  await page.getByRole('checkbox', { name: 'A buffet or food stations' }).check();
  expect(await scan(page)).toEqual([]);
  await next(page, /The date and the place/, /The food/);
  await page.getByLabel(/Where is it, roughly/).fill('Worthing');
  await page.getByRole('radio', { name: 'A hall, club or community space' }).check();
  expect(await scan(page)).toEqual([]);
  await next(page, /^(Step 5 of 6: )?You$/, /The date and the place/);
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('07700 900 677');
  await next(page, /Check and send/, /^(Step 5 of 6: )?You$/);
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('keyboard: the skip link leads to the content and focus is always visible', async ({ page, browserName }) => {
  // Safari moves focus to links only with Option+Tab (its default setting).
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press(tab);
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return 'none';
      // A visually hidden radio shows its focus on the label beside it.
      const target = el instanceof HTMLInputElement && el.type === 'radio' && el.nextElementSibling ? (el.nextElementSibling as HTMLElement) : el;
      const s = getComputedStyle(target);
      return s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : s.outlineStyle;
    });
    expect(outline).not.toBe('none');
  }
});

test('reduced motion: no transition runs', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const arrow = await page.locator('.link-arrow').first().evaluate((el) => getComputedStyle(el, '::after').transitionDuration);
  expect(arrow).toBe('0s');
  const chip = await page.locator('.pass-chip span').first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(chip).toBe('0s');
  const plate = await page.locator('.service-plate-photo img').first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(plate).toBe('0s');
  await context.close();
});

test('touch targets: links, switches and buttons in the header, the Pass, the form and the footer are at least 44 px high', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/quote/?service=weddings', '/projects/bites-on-picks/', '/services/weddings/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('header a, header summary, main button, main .choice, main .link-arrow, main .pass-chip span, main .pass-number, main .pass-range, footer .footer-base a, .crumbs a')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${Math.round(el.getBoundingClientRect().height)}px "${el.textContent?.trim().slice(0, 30)}"`),
    );
    expect(small, path).toEqual([]);
  }
});
