# For AI coding agents — the Sea Beet starter

A static website for an event catering company on the Service Business Engine
(`@profitstudio/service-business-engine` 1.0.0 from npm, pinned:
`service-business-engine.lock.json`). Vite 8 + React 19 + TypeScript, plain CSS.
The engine's own rules come first — read them in the installed package:

```
node_modules/@profitstudio/service-business-engine/docs/AGENT-GUIDE.md   rules for agents (secrets, setup, exit codes)
node_modules/@profitstudio/service-business-engine/docs/VITE.md          build, pages, hosting
node_modules/@profitstudio/service-business-engine/docs/API.md           every function
```

## Rules

1. **Engine boundaries.** Use only the package's public entries
   (`virtual:service-business-engine`, `…/form`, `…/react`, `…/demo`,
   `…/vite`, the root). Never import from `node_modules/…/dist/*` paths, never
   query a table, never put a secret anywhere in this folder. Never build a
   second dashboard: `/admin/` is the engine's.
2. **The form's rules are the engine's.** `src/quote/QuoteForm.tsx` lays out
   the controller's state; validation, request keys, retries, paused and
   changed forms stay in the controller. The Pass's numbers are applied with
   `setAnswer`, once per question, only into empty answers and only with
   options the chosen service offers — never more.
3. **Pages are written at build time.** `src/site/templates.tsx` renders the
   same components as the browser from **published** data; `main.tsx` takes
   the HTML over (hydration). Anything that renders differently on the server
   and in the browser (dates of "now", random values, browser-only APIs during
   the first render) breaks it — use `useMounted()` for browser-only parts.
   The Pass is rendered at build time in its starting state (`START` in
   `src/site/pass.ts`), so the browser's first render matches.
4. **Content is bounded.** New owner-editable content goes into
   `src/site/content.ts` with a default and a stable id; never an unrestricted
   page builder. Accent colours only from `ACCENTS` (contrast-checked:
   `node scripts/check-contrast.mjs`).
5. **Honesty.** Sea Beet and its examples are demonstration content; the
   bundled photographs are real stock photographs (Pexels licence,
   PHOTOS.md), never presented as food this business cooked. Never generate
   photographs with AI, never add a visible stock credit or branding, never
   pair unrelated photos as a before and after, never invent reviews,
   ratings, testimonials, clients, venues, press ("as seen in"), awards,
   memberships, years in business or guarantees. Demo data stays fictional
   (`.example`, drama-range numbers). Catering especially: **no restaurant
   ordering, no payments or deposits, no prices or price calculators, no
   binding quotations, no allergen guarantees** ("allergen-free", "nut-free
   kitchen", "safe for coeliacs"), and **never show a food hygiene rating**
   (the owner's registration and rating are their own notes — CUSTOMIZE.md).
6. **Dietary needs are counts and kinds, never people.** The Pass and the
   form ask how many and what kind ("about 6 vegetarian, 2 gluten-free") and
   say not to send guests' names or medical details. Never add a field for
   names, a seating plan, medical details or an allergy register.
7. **A preferred date is not a confirmed booking.** The form's date step, its
   review, the receipt, the home page's "Good to know" and the FAQ all say so.
   Keep every one of them if you change the copy. Never add a calendar of
   availability, a booking or a payment.
8. **The Pass is data, not code.** The six styles (their ids are the `style`
   option ids in `src/site/niche.ts`), the dietary kinds (the `diet_*`
   questions) and the request link live in `src/site/pass.ts`; the words about
   each style are owner content (`pass.<style>.*` in `content.ts`). Keep
   `pass.ts` and `niche.ts` in step.
9. **Modes never stand in for each other.** No demo or preview fallback in a
   live build; the demo makes no network request.
10. **Upgrading the engine** — README "Updating the engine"; always
    `npm run verify:engine` afterwards.
11. **The security check is the engine's and optional.** `src/quote/QuoteForm.tsx`
    uses `useTurnstile` + `<Turnstile>` (README, “A security check on the
    form”). Never load Cloudflare's script yourself; never put the Turnstile
    secret key in a `VITE_` variable (it goes in `.sbe/setup.env`). Off — no
    `VITE_TURNSTILE_SITE_KEY` — nothing renders and nothing loads.

## Checks before you finish

```bash
npm run typecheck && npm run build:demo && npm test
```
