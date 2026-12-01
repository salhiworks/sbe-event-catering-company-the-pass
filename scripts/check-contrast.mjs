#!/usr/bin/env node
// The colour pairs Sea Beet's design relies on, measured (WCAG 2 contrast
// ratio): text 4.5:1 or more, the Pass's plate marks (graphics, always with
// a letter and a written count beside them) 3:1 or more.
//   node scripts/check-contrast.mjs
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// src/styles/index.css :root
const LINEN = '#fbf8f3', STEEL = '#e8eae6', WHITE = '#ffffff', TINT = '#f8e9ef', INK = '#231b22', SOFT = '#5d525a', NIGHT = '#231b22', ON_NIGHT = '#f6eff3', ON_NIGHT_SOFT = '#cbbfc7', SHELL = '#f3d7e3';
// src/site/palette.ts (keep in step)
const accents = { Beet: '#b0185f', Plum: '#5f2b5a', Ochre: '#7f5610', Damson: '#3f2f5f', Ink: '#231b22' };
// src/site/pass.ts dietary marks
const marks = { vegetarian: '#3b7a35', vegan: '#1f5537', 'gluten-free': '#94640c', other: '#b0185f' };
const rows = [];
for (const [name, v] of Object.entries(accents)) {
  const r = [ratio(v, LINEN), ratio(v, STEEL), ratio(v, WHITE), ratio(v, TINT), ratio(WHITE, v)];
  rows.push({ pair: `${name} ${v}: text on linen / steel / white / tint, white on it`, ratio: r.map((x) => x.toFixed(2)).join(' / '), ok: Math.min(...r) >= 4.5 });
}
for (const [name, v] of Object.entries(marks)) {
  const r = [ratio(v, WHITE), ratio(v, STEEL), ratio(WHITE, v)];
  rows.push({ pair: `plate mark ${name} ${v}: on white / on steel (graphics ≥3), white letter on it (≥4.5)`, ratio: r.map((x) => x.toFixed(2)).join(' / '), ok: r[0] >= 3 && r[1] >= 3 && r[2] >= 4.5 });
}
const pairs = [
  ['ink on linen', INK, LINEN], ['ink on steel', INK, STEEL], ['soft on linen', SOFT, LINEN], ['soft on steel', SOFT, STEEL], ['soft on white', SOFT, WHITE], ['soft on tint', SOFT, TINT],
  ['text on night', ON_NIGHT, NIGHT], ['soft text on night', ON_NIGHT_SOFT, NIGHT], ['shell (links, buttons) on night', SHELL, NIGHT], ['night on shell (button)', NIGHT, SHELL],
];
for (const [name, a, b] of pairs) rows.push({ pair: `${name} (${a} on ${b})`, ratio: ratio(a, b).toFixed(2), ok: ratio(a, b) >= 4.5 });
console.table(rows);
process.exit(rows.every((r) => r.ok) ? 0 : 1);
