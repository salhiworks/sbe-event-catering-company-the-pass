// The Pass (DESIGN.md, "The signature"): in a kitchen, the pass is where every
// plate is checked before it goes out. Here a host chooses how the food is
// served, sets roughly how many guests and how many of them have dietary
// needs, and sees the numbers as plates — then opens the request with them.
// This file holds what is fixed: the six service styles (their ids are the
// `style` option ids in niche.ts), the dietary kinds (their keys are the
// `diet_*` questions), the limits, the sentence and the request link. The
// words about each style are the owner's (content.ts, "The Pass").
import type { PhotoId } from './photos.generated';

export const STYLES = [
  { id: 'canapes', name: 'Canapés', glyph: 'bite', photo: 'canapes-in-glasses' },
  { id: 'bowl-food', name: 'Bowl food', glyph: 'bowl', photo: 'bowls-in-the-sun' },
  { id: 'sharing', name: 'Sharing dishes', glyph: 'plate', photo: 'bruschetta-and-grains' },
  { id: 'plated', name: 'Plated', glyph: 'rim', photo: 'plating-mains' },
  { id: 'buffet', name: 'Buffet and stations', glyph: 'plate', photo: 'help-yourself' },
  { id: 'grazing', name: 'Grazing boards', glyph: 'board', photo: 'grazing-on-stone' },
] as const satisfies ReadonlyArray<{ id: string; name: string; glyph: string; photo: PhotoId }>;

export type StyleId = (typeof STYLES)[number]['id'];
export type Glyph = (typeof STYLES)[number]['glyph'];

/** The dietary kinds, in the order their plates are laid out. `question` is the form's answer they fill. */
export const KINDS = [
  { id: 'vegetarian', label: 'Vegetarian', short: 'V', question: 'diet_vegetarian', param: 'veg' },
  { id: 'vegan', label: 'Vegan', short: 'Ve', question: 'diet_vegan', param: 'vegan' },
  { id: 'gluten-free', label: 'Gluten-free', short: 'GF', question: 'diet_gluten_free', param: 'gf' },
  { id: 'other', label: 'Another need or an allergy', short: '+', question: 'diet_other', param: 'other' },
] as const;
export type KindId = (typeof KINDS)[number]['id'];
export type Counts = Record<KindId, number>;

export const GUESTS = { min: 10, max: 300, step: 5 } as const;

export interface PassState {
  style: StyleId;
  guests: number;
  counts: Counts;
}

/** What the Pass shows before anyone touches it (also the page built for search engines). */
export const START: PassState = { style: 'sharing', guests: 60, counts: { vegetarian: 7, vegan: 3, 'gluten-free': 2, other: 1 } };

export const isStyle = (id: string): id is StyleId => STYLES.some((s) => s.id === id);

/** Dietary counts never add up to more than the guests (the last kinds give way first). */
export function fitCounts(guests: number, counts: Counts): Counts {
  let left = guests;
  const out = { ...counts };
  for (const k of KINDS) {
    const n = Math.max(0, Math.min(left, Math.round(out[k.id] ?? 0)));
    out[k.id] = n;
    left -= n;
  }
  return out;
}

export const totalNeeds = (counts: Counts) => KINDS.reduce((n, k) => n + counts[k.id], 0);

/**
 * The plate size for a number of guests, so the counter stays roughly the same
 * height from ten guests to three hundred (the same at build time and in the
 * browser: it depends on the number only).
 */
export function plateSize(guests: number): number {
  if (guests <= 30) return 46;
  if (guests <= 60) return 40;
  if (guests <= 100) return 34;
  if (guests <= 160) return 28;
  if (guests <= 230) return 24;
  return 21;
}

const listWords = (parts: string[]) => (parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);

/** The numbers in one sentence: "About 60 guests, sharing dishes: about 7 vegetarian, … — 47 with no particular needs." */
export function sentence(state: PassState, styleName: string): string {
  const counts = fitCounts(state.guests, state.counts);
  const parts = KINDS.filter((k) => counts[k.id] > 0).map((k) =>
    k.id === 'other' ? `${counts[k.id]} with ${counts[k.id] === 1 ? 'another need or an allergy' : 'other needs or allergies'}` : `${counts[k.id]} ${k.label.toLowerCase()}`,
  );
  const rest = state.guests - totalNeeds(counts);
  const style = styleName.toLowerCase();
  if (!parts.length) return `About ${state.guests} guests, ${style}, with no dietary needs counted yet.`;
  return `About ${state.guests} guests, ${style}: about ${listWords(parts)} — ${rest} with no particular needs.`;
}

/** The request form, opened with the Pass's numbers (applied once, only into empty answers — QuoteForm.tsx). */
export function requestLink(state: PassState): string {
  const counts = fitCounts(state.guests, state.counts);
  const q = new URLSearchParams({ style: state.style, guests: String(state.guests) });
  for (const k of KINDS) if (counts[k.id] > 0) q.set(k.param, String(counts[k.id]));
  return `/quote/?${q.toString()}`;
}

/** The numbers a request link carries, read back (whole numbers in range only; anything else is ignored). */
export function readRequestLink(query: URLSearchParams): { style: string | null; guests: number | null; counts: Partial<Counts> } {
  const whole = (v: string | null, max: number) => (v !== null && /^\d{1,4}$/.test(v) && Number(v) <= max ? Number(v) : null);
  const guests = whole(query.get('guests'), 2000);
  const counts: Partial<Counts> = {};
  for (const k of KINDS) {
    const n = whole(query.get(k.param), 2000);
    if (n !== null && n > 0) counts[k.id] = n;
  }
  const style = query.get('style');
  return { style: style && isStyle(style) ? style : null, guests: guests && guests > 0 ? guests : null, counts };
}

/** The words the form's "other needs" answer starts with, from the Pass's count. */
export const otherNeedsText = (n: number) => `${n} other ${n === 1 ? 'need or allergy' : 'needs or allergies'} — kinds to follow`;
