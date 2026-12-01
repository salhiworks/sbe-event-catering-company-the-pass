#!/usr/bin/env node
// Measures the `size-adjust` of each metric-matched fallback face in
// src/styles/index.css: the width of sample text in the web font divided by
// its width in the local fallback at the same size. Run against a served
// build (it loads the site's own fonts):
//
//   npm run build:demo && node scripts/serve.mjs dist --port 4204 &
//   node scripts/measure-fonts.mjs [http://127.0.0.1:4204/]
//
// Needs Playwright's Chromium. Copy the percentages into the @font-face rules.
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://127.0.0.1:4204/';
const HEADLINES = ['Food for the whole table, counted to the plate.', 'Count the plates before you ask.', 'What we cook for', 'Every need counted, none promised away.', 'Tables, trays and boards', 'Tell us how many, and we will write the menu.', 'Sea Beet 60 120 240'];
const TEXT = [
  'Weddings, parties, work events and dinners at home — cooked for the number you give us, with every dietary need counted before the day, never guessed on it.',
  'Start a request Count your plates Services The Pass Examples About Areas Contact',
];
const CASES = [
  { use: 'display (Caprasimo 400)', family: "'Caprasimo'", weight: 400, fallback: 'Georgia', fallbackWeight: 700, samples: HEADLINES },
  { use: 'text (Rethink Sans 400)', family: "'Rethink Sans Variable'", weight: 400, fallback: 'Arial', fallbackWeight: 400, samples: TEXT },
  { use: 'text bold (Rethink Sans 700)', family: "'Rethink Sans Variable'", weight: 700, fallback: 'Arial', fallbackWeight: 700, samples: TEXT },
];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const results = await page.evaluate(async (CASES) => {
  const measure = (family, weight, text) => {
    const span = document.createElement('span');
    span.textContent = text;
    Object.assign(span.style, { position: 'absolute', whiteSpace: 'nowrap', fontFamily: family, fontWeight: String(weight), fontSize: '100px' });
    document.body.append(span);
    const w = span.getBoundingClientRect().width;
    span.remove();
    return w;
  };
  const out = [];
  for (const c of CASES) {
    await document.fonts.load(`${c.weight} 100px ${c.family}`);
    let web = 0;
    let local = 0;
    for (const t of c.samples) {
      web += measure(c.family, c.weight, t);
      local += measure(c.fallback, c.fallbackWeight, t);
    }
    out.push({ use: c.use, fallback: `${c.fallback} ${c.fallbackWeight}`, sizeAdjust: `${((web / local) * 100).toFixed(1)}%` });
  }
  return out;
}, CASES);
console.table(results);
await browser.close();
