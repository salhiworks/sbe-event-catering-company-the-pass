// The Pass (src/components/ThePass.tsx): a service style, the guests and the
// dietary counts → one plate per guest, the dietary ones marked, one sentence,
// and a link that opens the request with the numbers.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { collectErrors, stepHeading } from './site';

const pass = (page: Page) => page.locator('#the-pass');
const plates = (p: Locator) => p.locator('.pass-plates .plate');

test('it starts laid for sixty, the dietary plates marked, and says so in one sentence', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  const p = pass(page);
  await expect(p.getByRole('radio', { name: 'Sharing dishes' })).toBeChecked();
  await expect(plates(p)).toHaveCount(60);
  await expect(p.locator('.pass-plates .plate--vegetarian')).toHaveCount(7);
  await expect(p.locator('.pass-plates .plate--vegan')).toHaveCount(3);
  await expect(p.locator('.pass-plates .plate--gluten-free')).toHaveCount(2);
  await expect(p.locator('.pass-plates .plate--other')).toHaveCount(1);
  await expect(p.locator('.pass-sentence')).toHaveText('About 60 guests, sharing dishes: about 7 vegetarian, 3 vegan, 2 gluten-free and 1 with another need or an allergy — 47 with no particular needs.');
  await expect(p.locator('#pass-style-sharing')).toBeVisible();
  await expect(p.locator('#pass-style-canapes')).toBeHidden();
  expect(errors).toEqual([]);
});

test('a style changes what is explained and how the plates go out: canapés on trays, a dietary kind never sharing one', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const p = pass(page);
  await p.getByRole('radio', { name: 'Canapés' }).check();
  await expect(p.locator('#pass-style-canapes')).toBeVisible();
  await expect(p.locator('#pass-style-canapes')).toContainText('Dietary canapés go out on their own trays');
  await expect(p.locator('#pass-style-sharing')).toBeHidden();
  // 7 vegetarian, 3 vegan, 2 gluten-free, 1 other: four trays of their own; 47 others: five trays of ten or fewer.
  await expect(p.locator('.pass-tray')).toHaveCount(9);
  for (const kind of ['vegetarian', 'vegan', 'gluten-free', 'other']) await expect(p.locator(`.pass-tray--${kind}`)).toHaveCount(1);
  await expect(plates(p)).toHaveCount(60);
  await p.getByRole('radio', { name: 'Grazing boards' }).check();
  await expect(p.locator('.pass-plates--board')).toBeVisible();
  await p.getByRole('radio', { name: 'Plated' }).check();
  await expect(p.locator('.pass-tray')).toHaveCount(0);
  await expect(p.locator('#pass-style-plated')).toContainText('never through this website');
});

test('the numbers redraw the counter, and the dietary counts never add up to more than the guests', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const p = pass(page);
  await p.getByRole('button', { name: 'Vegan: one more' }).click();
  await expect(p.getByRole('spinbutton', { name: 'Vegan' })).toHaveValue('4');
  await expect(p.locator('.pass-plates .plate--vegan')).toHaveCount(4);
  await p.getByRole('spinbutton', { name: 'Roughly how many guests?' }).fill('120');
  await expect(plates(p)).toHaveCount(120);
  await expect(p.locator('.pass-sentence')).toContainText('About 120 guests');
  // Down to ten guests: 7 vegetarian and 3 vegan fill them; the other counts give way.
  await p.getByRole('spinbutton', { name: 'Roughly how many guests?' }).fill('10');
  await expect(plates(p)).toHaveCount(10);
  await expect(p.getByRole('spinbutton', { name: 'Vegetarian' })).toHaveValue('7');
  await expect(p.getByRole('spinbutton', { name: 'Vegan' })).toHaveValue('3');
  await expect(p.getByRole('spinbutton', { name: 'Gluten-free' })).toHaveValue('0');
  await expect(p.getByRole('button', { name: 'Gluten-free: one more' })).toBeDisabled();
  await expect(p.locator('.pass-sentence')).toHaveText('About 10 guests, sharing dishes: about 7 vegetarian and 3 vegan — 0 with no particular needs.');
  // The slider moves in fives.
  const slider = p.getByRole('slider', { name: /Guests, roughly/ });
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('15');
  await expect(slider).toHaveAttribute('aria-valuetext', '15 guests');
});

test('the request opens with the Pass’s numbers, filled in once the occasion is chosen', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const p = pass(page);
  await p.getByRole('radio', { name: 'Bowl food' }).check();
  await p.getByRole('spinbutton', { name: 'Roughly how many guests?' }).fill('85');
  const link = p.getByRole('link', { name: 'Start a request with these numbers' });
  await expect(link).toHaveAttribute('href', '/quote/?style=bowl-food&guests=85&veg=7&vegan=3&gf=2&other=1');
  await link.click();
  await expect(stepHeading(page, /The occasion/)).toBeVisible();
  await expect(page.getByRole('note').filter({ hasText: 'Your numbers from the Pass' })).toContainText('85 guests, 7 vegetarian, 3 vegan, 2 gluten-free, 1 other need');
  await page.getByRole('radio', { name: /^Work events/ }).check();
  await page.getByRole('radio', { name: 'A launch, opening or reception' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(stepHeading(page, /The numbers/)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Roughly how many guests?' })).toHaveValue('85');
  await expect(page.getByRole('textbox', { name: /vegetarian/ })).toHaveValue('7');
  await expect(page.getByRole('textbox', { name: /vegan/ })).toHaveValue('3');
  await expect(page.getByRole('textbox', { name: /gluten-free/ })).toHaveValue('2');
  await expect(page.getByRole('textbox', { name: /Any other needs or allergies/ })).toHaveValue('1 other need or allergy — kinds to follow');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(stepHeading(page, /The food/)).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Bowl food — small bowls, eaten standing' })).toBeChecked();
});

test('on a service page it starts on that service’s usual style and opens the request for that service', async ({ page }) => {
  test.skip(!!process.env.SEABEET_URL, 'a live site’s services may differ');
  await page.goto('/services/dinners-at-home/', { waitUntil: 'networkidle' });
  const p = pass(page);
  await expect(p.getByRole('radio', { name: 'Plated' })).toBeChecked();
  await expect(p.getByRole('link', { name: 'Start a request with these numbers' })).toHaveAttribute('href', /&service=dinners-at-home$/);
  await p.getByRole('link', { name: 'Start a request with these numbers' }).click();
  await expect(page.getByRole('radio', { name: /^Dinners at home/ })).toBeChecked();
});

test('keyboard: the styles are one radio group, moved with the arrow keys, and the focus is drawn', async ({ page, browserName }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const p = pass(page);
  const sharing = p.getByRole('radio', { name: 'Sharing dishes' });
  await sharing.focus();
  await page.keyboard.press(browserName === 'webkit' ? 'ArrowRight' : 'ArrowRight');
  await expect(p.getByRole('radio', { name: 'Plated' })).toBeChecked();
  await expect(p.getByRole('radio', { name: 'Plated' })).toBeFocused();
  const outline = await p.locator('.pass-chip input:focus + span').evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});
