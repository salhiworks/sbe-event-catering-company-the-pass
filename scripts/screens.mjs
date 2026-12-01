#!/usr/bin/env node
// Visual review (PRODUCTION-WORKFLOW §8): every page type at 1440, 1280, 768,
// 390 and 320 px, the Pass in its states, the request form step by step, the
// receipt and the demo dashboard, as compressed JPEGs. Against a served demo
// build (needs Playwright's Chromium and the image tool sharp, installed with
// `npm install --no-save sharp@0.34.5`):
//   npm run build:demo && node scripts/serve.mjs dist --port 4204 &
//   node scripts/screens.mjs <out-dir> [http://127.0.0.1:4204] [--widths=1440,390] [--only=home,service]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const out = path.resolve(args[0] ?? 'screens');
const base = args[1] ?? 'http://127.0.0.1:4204';
fs.mkdirSync(out, { recursive: true });
const only = process.argv.find((a) => a.startsWith('--widths='));
const WIDTHS = only ? only.slice(9).split(',').map(Number) : [1440, 1280, 768, 390, 320];
const PAGES = {
  home: '/',
  services: '/services/',
  service: '/services/weddings/',
  'service-funeral': '/services/after-a-funeral/',
  projects: '/projects/',
  project: '/projects/a-long-table-supper-in-a-garden/',
  about: '/about/',
  areas: '/areas/',
  contact: '/contact/',
  privacy: '/privacy/',
  notfound: '/no-such-page/',
};
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.slice(7).split(',') : null;
if (ONLY) for (const name of Object.keys(PAGES)) if (!ONLY.includes(name)) delete PAGES[name];
const sharp = (await import('sharp')).default;
const save = async (page, name, full = true) => {
  const buf = await page.screenshot({ fullPage: full, type: 'png', timeout: 180_000 });
  const meta = await sharp(buf).metadata();
  await sharp(buf).resize({ width: Math.min(meta.width, 900) }).jpeg({ quality: 58, mozjpeg: true }).toFile(path.join(out, `${name}.jpg`));
};
const saveElement = async (locator, name, width) => {
  const buf = await locator.screenshot();
  await sharp(buf).resize({ width: Math.min(width, 900) }).jpeg({ quality: 62, mozjpeg: true }).toFile(path.join(out, `${name}.jpg`));
};
// Loading every photograph eagerly, without waiting on decode() of an offscreen lazy image (it never resolves).
const loadImages = (page) =>
  page.evaluate(async () => {
    for (const img of document.querySelectorAll('img')) img.loading = 'eager';
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    await document.fonts.ready;
  });
const step = (page, name) => page.getByRole('heading', { level: 2, name }).waitFor();
const browser = await chromium.launch();
for (const width of WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.setDefaultTimeout(180_000);
  for (const [name, url] of Object.entries(PAGES)) {
    await page.goto(base + url, { waitUntil: 'load', timeout: 180_000 });
    await loadImages(page);
    // Scroll through once so every photograph is decoded and painted before the full-page capture.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(600);
    await save(page, `${name}-${width}`);
  }
  if (ONLY) { await page.close(); continue; }
  // The form, step by step — opened from the Pass (sharing dishes, 60 guests and their dietary counts).
  await page.goto(base + '/quote/?style=sharing&guests=60&veg=7&vegan=3&gf=2&other=1', { waitUntil: 'load' });
  await step(page, /The occasion/);
  await save(page, `quote-1-occasion-${width}`);
  await page.getByRole('radio', { name: /^Weddings/ }).check();
  await page.getByRole('checkbox', { name: 'The wedding breakfast — the main meal' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(page, /The numbers/);
  await save(page, `quote-2-numbers-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(page, /The food/);
  await page.getByRole('radio', { name: '£45 to £70 a head' }).check();
  await save(page, `quote-3-food-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(page, /The date and the place/);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('alert').waitFor();
  await save(page, `quote-4-place-errors-${width}`);
  await page.getByLabel(/Where is it, roughly/).fill('Lewes');
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() + 9);
  await page.getByLabel(/Your preferred date/).fill(d.toISOString().slice(0, 10));
  await page.getByRole('radio', { name: 'A venue we have booked' }).check();
  await page.getByRole('radio', { name: 'No kitchen — you would bring your own set-up' }).check();
  await save(page, `quote-4-place-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(page, /^(Step 5 of 6: )?You$/);
  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@sea-beet-visitor.example');
  await save(page, `quote-5-you-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await step(page, /Check and send/);
  await save(page, `quote-6-check-${width}`);
  await page.getByRole('button', { name: 'Send request' }).click();
  await page.locator('.receipt').waitFor();
  await save(page, `quote-7-receipt-${width}`);
  await page.close();
}
// The Pass in its states: each style, a large count and a small one.
for (const width of ONLY ? [] : [1440, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(base + '/', { waitUntil: 'load', timeout: 180_000 });
  await loadImages(page);
  const pass = page.locator('#the-pass');
  for (const [name, label] of [['canapes', 'Canapés'], ['bowl-food', 'Bowl food'], ['plated', 'Plated'], ['buffet', 'Buffet and stations'], ['grazing', 'Grazing boards'], ['sharing', 'Sharing dishes']]) {
    await pass.getByRole('radio', { name: label }).check();
    await page.waitForTimeout(250);
    await saveElement(pass, `pass-${name}-${width}`, width);
  }
  await pass.getByRole('spinbutton', { name: 'Roughly how many guests?' }).fill('240');
  await pass.getByRole('spinbutton', { name: 'Vegetarian' }).fill('31');
  await pass.getByRole('spinbutton', { name: 'Vegan' }).fill('12');
  await pass.getByRole('spinbutton', { name: 'Gluten-free' }).fill('6');
  await pass.getByRole('spinbutton', { name: 'Another need or an allergy' }).fill('4');
  await page.waitForTimeout(250);
  await saveElement(pass, `pass-sharing-240-${width}`, width);
  await pass.getByRole('radio', { name: 'Canapés' }).check();
  await page.waitForTimeout(250);
  await saveElement(pass, `pass-canapes-240-${width}`, width);
  await pass.getByRole('spinbutton', { name: 'Roughly how many guests?' }).fill('12');
  await pass.getByRole('radio', { name: 'Plated' }).check();
  await page.waitForTimeout(250);
  await saveElement(pass, `pass-plated-12-${width}`, width);
  await page.close();
}
// The demo dashboard (the engine's), signed in.
for (const width of ONLY ? [] : [1440, 390]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(180_000);
  await page.goto(base + '/admin/', { waitUntil: 'networkidle', timeout: 180_000 });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor({ timeout: 180_000 });
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(1500);
  await save(page, `admin-leads-${width}`, false);
  await page.goto(base + '/admin/#/website', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await save(page, `admin-website-${width}`, false);
  await page.close();
}
await browser.close();
console.log(`screens in ${out}`);
