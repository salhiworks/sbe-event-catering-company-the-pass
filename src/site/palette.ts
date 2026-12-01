// Sea Beet's colours (DESIGN.md, "Palette"): warm white linen, plum-black ink,
// a steel-grey counter for the Pass, and one accent — beet magenta, after the
// wild sea beet of the Sussex shingle.
//  - ACCENTS colour buttons, links and the headline's emphasis on the light
//    grounds. Each keeps white text readable on it and stays readable as text
//    on linen (#fbf8f3), steel (#e8eae6), white and the beet tint (#f8e9ef) —
//    WCAG AA, 4.5:1 or more (scripts/check-contrast.mjs prints the ratios).
//    The owner picks one in the dashboard and nothing else.
//  - On the dark footer and closing band, links and buttons are shell pink
//    with ink text (12.5:1), whatever the accent.
//  - The Pass's dietary marks are fixed colours (src/site/pass.ts), never the
//    accent, so a plate's meaning never changes with the owner's choice.

export const ACCENTS = [
  { value: '#b0185f', label: 'Beet' }, // 6.31 / 5.52 / 6.68 / 5.70 / white on it 6.68
  { value: '#5f2b5a', label: 'Plum' }, // 10.01 / 8.76 / 10.61 / 9.04 / 10.61
  { value: '#7f5610', label: 'Ochre' }, // 6.12 / 5.35 / 6.48 / 5.52 / 6.48
  { value: '#3f2f5f', label: 'Damson' }, // 11.12 / 9.73 / 11.78 / 10.03 / 11.78
  { value: '#231b22', label: 'Ink' }, // 15.84 / 13.86 / 16.78 / 14.30 / 16.78
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** A darker shade of an approved accent for hover and pressed states. */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.78);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
