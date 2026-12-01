import { expect, test, type Page } from '@playwright/test';
import { collectErrors, next, platterToCheck, stepHeading } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await expect(stepHeading(page, /The occasion/)).toBeVisible();
}

/** A date about nine months from today, as the date input wants it. */
function laterDate(): { value: string; year: string } {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() + 9);
  return { value: d.toISOString().slice(0, 10), year: String(d.getUTCFullYear()) };
}

test('a wedding, from the first step to a receipt that says the preferred date is not a confirmed booking', async ({ page }) => {
  const errors = collectErrors(page);
  await openForm(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'Occasion' }).first()).toHaveAttribute('aria-current', 'step');
  await page.getByRole('radio', { name: /^Weddings/ }).check();
  await page.getByRole('checkbox', { name: 'Drinks and canapés after the ceremony' }).check();
  await page.getByRole('checkbox', { name: 'The wedding breakfast — the main meal' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /The numbers/)).toBeFocused();
  await expect(page.locator('.counts-note')).toContainText('Please don’t send guests’ names or medical details');
  await page.getByRole('textbox', { name: 'Roughly how many guests?' }).fill('110');
  await page.getByRole('button', { name: /vegetarian\?: one more/ }).click();
  await page.getByRole('button', { name: /vegetarian\?: one more/ }).click();
  await expect(page.getByRole('textbox', { name: /vegetarian/ })).toHaveValue('1');
  await page.getByRole('textbox', { name: /vegetarian/ }).fill('12');
  await page.getByRole('textbox', { name: /gluten-free/ }).fill('3');
  await page.getByRole('textbox', { name: /Any other needs or allergies/ }).fill('2 dairy-free, 1 nut allergy');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /The food/)).toBeFocused();
  await page.getByRole('checkbox', { name: 'Canapés — small bites carried round' }).check();
  await page.getByRole('checkbox', { name: 'Sharing dishes down the table' }).check();
  await page.getByRole('radio', { name: '£45 to £70 a head' }).check();
  await page.getByLabel(/Anything else about the food/).fill('Long tables if the barn allows it.');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /The date and the place/)).toBeFocused();
  await expect(page.locator('.date-note')).toContainText('A preferred date is not a confirmed booking.');
  await page.getByLabel(/Where is it, roughly/).fill('Lewes');
  const date = laterDate();
  await page.getByLabel(/Your preferred date/).fill(date.value);
  await page.getByRole('radio', { name: 'Any time that season' }).check();
  await page.getByRole('radio', { name: 'A venue we have booked' }).check();
  await page.getByRole('radio', { name: 'No kitchen — you would bring your own set-up' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@sea-beet-visitor.example');
  await page.getByRole('radio', { name: 'Email', exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(stepHeading(page, /Check and send/)).toBeVisible();
  const review = page.locator('.review');
  for (const words of ['Weddings', 'Drinks and canapés after the ceremony, The wedding breakfast — the main meal', '110', '12', '2 dairy-free, 1 nut allergy', 'Canapés — small bites carried round, Sharing dishes down the table', '£45 to £70 a head', 'Lewes', date.year, 'Any time that season', 'A venue we have booked', 'No kitchen — you would bring your own set-up']) await expect(review).toContainText(words);
  await expect(page.getByText('This asks for a menu and a quote — it is not a booking or an order.')).toBeVisible();
  await expect(page.locator('.quote-terms')).toContainText('A preferred date is not a confirmed booking');
  await page.getByRole('button', { name: 'Send request' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  if (process.env.SEABEET_URL) await expect(receipt).toContainText('Request received');
  else {
    await expect(receipt).toContainText('Demo request recorded');
    await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
  }
  await expect(receipt.locator('.receipt-reference')).not.toBeEmpty();
  await expect(receipt).toContainText('Guests, roughly');
  await expect(receipt).toContainText('Your preferred date');
  await expect(receipt).toContainText(date.year);
  await expect(receipt).toContainText('Your preferred date is not a confirmed booking.');
  await expect(receipt).toContainText('Nothing is booked unless you accept the quote.');
  await page.getByRole('button', { name: 'Start another request' }).click();
  await expect(stepHeading(page, /The occasion/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('without a date, the receipt still says nothing is booked', async ({ page }) => {
  await platterToCheck(page);
  await page.getByRole('button', { name: 'Send request' }).click();
  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  await expect(receipt).not.toContainText('Your preferred date');
  await expect(receipt).toContainText('Nothing is booked yet.');
});

test('a step cannot be skipped: the problems are listed, linked and the first one focused', async ({ page }) => {
  await openForm(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /^Weddings/ })).toBeFocused();
  await page.getByRole('radio', { name: /^Parties and celebrations/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText(/Choose/);
  await expect(page.getByRole('group', { name: 'What are you celebrating?' })).toHaveAttribute('aria-describedby', /error/);
  await page.getByRole('radio', { name: 'A birthday' }).check();
  await next(page, /The numbers/, /The occasion/);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Roughly how many guests');
  await expect(page.getByRole('textbox', { name: 'Roughly how many guests?' })).toBeFocused();
  await page.getByRole('textbox', { name: 'Roughly how many guests?' }).fill('forty');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter a number.');
});

test('the questions follow the occasion: a dinner at home asks about the kitchen, not the venue; platters ask when they should arrive', async ({ page }) => {
  await openForm(page, '?service=dinners-at-home');
  await page.getByRole('radio', { name: 'Three courses, served at the table' }).check();
  await next(page, /The numbers/, /The occasion/);
  await page.getByRole('textbox', { name: 'Roughly how many guests?' }).fill('12');
  await next(page, /The food/, /The numbers/);
  await expect(page.getByRole('group', { name: /How would you like the food served/ })).toHaveCount(0);
  await next(page, /The date and the place/, /The food/);
  await expect(page.getByRole('group', { name: /What kitchen is there/ })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Where will it be?' })).toHaveCount(0);
  await openForm(page, '?service=delivered-platters');
  await page.getByRole('checkbox', { name: 'Grazing boards — cheese, charcuterie, dips' }).check();
  await next(page, /The numbers/, /The occasion/);
  await page.getByRole('textbox', { name: 'Roughly how many guests?' }).fill('30');
  await next(page, /The food/, /The numbers/);
  await next(page, /The date and the place/, /The food/);
  await expect(page.getByRole('group', { name: 'Roughly when should it arrive?' })).toBeVisible();
});

test('food after a funeral that is days away shows the call-first notice with the phone number', async ({ page }) => {
  await openForm(page, '?service=after-a-funeral');
  await page.getByRole('radio', { name: 'In the next few days' }).check();
  const notice = page.getByRole('note').filter({ hasText: 'a phone call is the quickest way' });
  await expect(notice).toBeVisible();
  if (!process.env.SEABEET_URL) await expect(notice.getByRole('link', { name: 'Call 07700 900 614' })).toBeVisible();
});

test('the form asks what a caterer needs — never payment details, guests’ names or a street address', async ({ page }) => {
  await openForm(page, '?service=weddings');
  await expect(page.locator('input[autocomplete="street-address"]')).toHaveCount(0);
  await expect(page.locator('input[autocomplete^="cc-"]')).toHaveCount(0);
  const words = (await page.locator('form').innerText()).toLowerCase();
  for (const never of ['card number', 'sort code', 'account number', 'deposit', 'pay now', 'book now', 'guest list', 'guaranteed', 'allergen-free', 'date of birth']) expect(words, never).not.toContain(never);
  await expect(page.getByText('Please don’t send guests’ names or medical details here', { exact: false })).toBeAttached();
  await expect(page.getByText('Please don’t include payment details or your guests’ names, health or medical details.')).toBeAttached();
});

test('the Pass’s numbers are filled in once, only into empty answers and only with options the service offers', async ({ page }) => {
  // A dinner at home has no service-style question: the style is ignored; the guests are filled in.
  await openForm(page, '?service=dinners-at-home&style=canapes&guests=14&veg=2');
  await page.getByRole('radio', { name: 'A relaxed supper, dishes to share' }).check();
  await next(page, /The numbers/, /The occasion/);
  await expect(page.getByRole('textbox', { name: 'Roughly how many guests?' })).toHaveValue('14');
  await expect(page.getByRole('textbox', { name: /vegetarian/ })).toHaveValue('2');
  // A changed answer is never overwritten — not even after choosing another occasion that asks the same question.
  await page.getByRole('textbox', { name: 'Roughly how many guests?' }).fill('16');
  await page.getByRole('button', { name: /Occasion.*change/ }).click();
  await page.getByRole('radio', { name: /^Parties and celebrations/ }).check();
  await page.getByRole('radio', { name: 'A birthday' }).check();
  await next(page, /The numbers/, /The occasion/);
  await expect(page.getByRole('textbox', { name: 'Roughly how many guests?' })).toHaveValue('16');
  await next(page, /The food/, /The numbers/);
  await expect(page.getByRole('checkbox', { name: 'Canapés — small bites carried round' })).toBeChecked();
  // Anything that is not a whole number in range, or a style that does not exist, is ignored.
  await openForm(page, '?service=weddings&guests=lots&style=fondue');
  await page.getByRole('checkbox', { name: 'Evening food for more guests' }).check();
  await next(page, /The numbers/, /The occasion/);
  await expect(page.getByRole('textbox', { name: 'Roughly how many guests?' })).toHaveValue('');
  await page.getByRole('textbox', { name: 'Roughly how many guests?' }).fill('40');
  await next(page, /The food/, /The numbers/);
  const styles = page.getByRole('group', { name: /How would you like the food served/ });
  await expect(styles).toBeVisible();
  await expect(styles.getByRole('checkbox', { checked: true })).toHaveCount(0);
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await platterToCheck(page);
  await page.getByRole('button', { name: /Change\s*your details/ }).click();
  await page.getByRole('textbox', { name: /^Email/ }).fill('');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('radio', { name: 'Phone call', exact: true }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@sea-beet-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('07700 900 699');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(stepHeading(page, /Check and send/)).toBeVisible();
  await page.getByRole('button', { name: /Change\s*the occasion/ }).click();
  await expect(stepHeading(page, /The occasion/)).toBeFocused();
});

test('the done steps can be revisited from the strip of plates', async ({ page }) => {
  await platterToCheck(page);
  await page.getByRole('button', { name: /Date and place.*change/ }).click();
  await expect(stepHeading(page, /The date and the place/)).toBeFocused();
  await expect(page.getByLabel(/Where is it, roughly/)).toHaveValue('Hove and Portslade');
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  test.skip(!!process.env.SEABEET_URL, 'uses the demo dashboard');
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-main').getByRole('link', { name: '07700 900 614' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
