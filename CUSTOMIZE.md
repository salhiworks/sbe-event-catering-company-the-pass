# Making Sea Beet yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, the
colours a design can carry, the six service styles of the Pass, the bundled
photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (it is the wordmark, the page titles and
the footer), phone, email, address, messaging link, the website's address,
**Region and currency** (language, time zone, currency — prices show only
once a currency is chosen), **Service areas** (name + postcode beginnings),
taking online requests on or off, **Email** (the sender name and address
request emails come from — a separate setting: change the sender name too
when you rename the business). The default words of the website name no
business and no town: read every section of **Website** anyway and make it
yours.

**Services** — names, summaries, descriptions, starting price and price note,
a photo per service, which services are offered, and the request form's
questions. In a description, lines that start with `- ` become the
**Included** list on the service page; blank lines separate paragraphs.

**Projects** — the portfolio ("Examples"): title, place (an area — never a
client's address), month, services, summary, story and photos. Give a pair
of photos the roles **Before** and **After** with the same pair number and
the project page shows a before-and-after comparison. Only published
projects are public. Use your own food and your own events, with your
clients' permission.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional; otherwise the name is set as the wordmark beside the plate mark), accent colour (Beet, Plum, Ochre, Damson, Ink — every one keeps text readable), the short descriptor under the name |
| Home page — top | the line above the headline, the headline (put words between `*asterisks*` to set them in the accent colour), the introduction, the main photo (wide, ideally a table seen from above), a caption under it, the button, the second link (by default it jumps to the Pass). The numbered rings round the place settings belong to the bundled photograph only: with your own photo they disappear |
| The Pass | show it or not; its title, introduction and small print; and for each of the six service styles (canapés, bowl food, sharing dishes, plated, buffet and stations, grazing boards): one line, how guests eat, what it is best for, what the venue needs, **how dietary needs are handled in that style**, and a photo (square, seen from above). Write them true to how you work — never a promise you cannot keep for every event |
| Home page — sections | the services' title and introduction; **Dietary needs** (title, introduction, up to four points — keep them true: counts and kinds, every allergy talked through, plain about what your kitchen cannot keep apart, labelled on the day); the examples' title and introduction; the five steps of "From your numbers to the last plate cleared"; **Good to know** (up to six notes — keep "A preferred date is not a confirmed booking" and "Nothing is ordered or paid here" true to how you work); the closing call to action |
| About page | title, introduction, text, photo, up to four principles |
| Service areas page | title, introduction, photo (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on Services, Contact and Start a request |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), Instagram, “Owner sign-in” link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish. Published words show at once; the pages search
engines read change at the next build (README, “Publishing”).

## The budget band

The form's budget question is an ordinary select question of the niche
(`budget_band`: a rough food budget **per guest**, under £25 … more than £70,
and "Not sure yet"), asked for weddings and dinners at home, so it works from
the first installation. It is the customer's budget, never your price. The
engine also has its own budget field (Settings → Request form → budget, with
your own ranges in your currency): use **one or the other**, never both — if
you switch the engine's on, remove `budget_band` from those services'
questions in the dashboard. Outside the UK, relabel the bands in the
dashboard (Services → each service's questions); never reuse an option id for
a different band.

## Selling outside the UK

The demo business is in Brighton & Hove, so the samples are British: English
as written in the UK, pounds, the London time zone. A business elsewhere
changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`, `fr-FR`) sets how dates and amounts are written and
  the language every page declares (`<html lang>`, written into the pages at
  the next build). *Currency* — choose it before entering prices: it cannot
  change once amounts are recorded. *Time zone* — request times and the dates
  visitors may choose follow it (a new installation starts on UTC).
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`.
- **Words that are code.** The form's own labels ("Where is it, roughly?",
  "Your name"…), the Pass's style names and labels ("How guests eat", the
  dietary kinds) and the page furniture are English in
  `src/quote/QuoteForm.tsx`, `src/site/pass.ts`, `src/components` and
  `src/pages`; change them there for another language. Everything the owner
  writes is in the dashboard.

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 contrast as text on linen (`#fbf8f3`), steel (`#e8eae6`), white and the beet tint (`#f8e9ef`), and with white text on it — add it to `scripts/check-contrast.mjs` and run it |
| The Pass's styles, dietary kinds, starting numbers or limits | `src/site/pass.ts` (`STYLES`, `KINDS`, `START`, `GUESTS`) | A style's id must be an option id of `style` in `niche.ts`; a kind's `question` a question key there. A new style also needs its words — they are made from `STYLES` in `content.ts` |
| Which style the Pass starts on for each service page | `src/components/Blocks.tsx` → `SERVICE_STYLES` | Service slugs from `niche.ts` |
| The hero's numbered rings | `src/components/Hero.tsx` → `PLACES` (percent of the bundled photograph's 16:9 frame) | Only for the bundled photograph |
| Which step of the form a question appears on | `src/quote/QuoteForm.tsx` → `OCCASION_KEYS` ("The occasion"), `NUMBER_KEYS` ("The numbers"), `PLACE_KEYS` ("The date and the place"); every other question is on "The food" | — |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | DESIGN.md says what each is for |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's food.
They fill the home page, the Pass, the service pages and the About, Areas,
Contact and request pages until the owner uploads photos in the dashboard —
the dashboard's photos always win. Projects never use bundled photos on a
live website.

To change the bundled set itself: put your masters (at least 2000 px wide)
in a folder **outside** the repository, edit `photos.json` (one entry per
photo: id, master file, widths, crop, alternative text), then in this folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF and WebP at four widths to `public/photos/` and the registry
`src/site/photos.generated.ts`. Update PHOTOS.md with where each photo came
from and its licence. Never hotlink; never use a photo whose licence you
cannot state.

### What to leave alone

- The request form's rules (validation, request keys, retries, a changed
  form, a paused business) belong to the engine's form controller. Change the
  layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.

## Your registration, hygiene rating and insurance

The demo names none, because a demonstration business has none — and the
website never shows a food hygiene rating. In the UK a catering business
registers with its local council as a food business (at least 28 days before
trading) and is inspected under the Food Hygiene Rating Scheme; display of the
rating is voluntary in England and required in Wales and Northern Ireland.
If you want to mention your registration, your rating, a food hygiene or
allergen qualification, a trade association or your public liability
insurance, add it **in your own words** — in the About page text, an answer in
Questions and answers, or the footer's legal line — only when it is true and
current, exactly as your documents state it. Never copy wording or a logo
from another business, and never show a rating badge you have not been given.
The default "Ask for our paperwork" note and the FAQ answer say only that
you send these documents in writing: keep it that honest.

Never name a venue, supplier, client or publication on the website without
their permission, and never write "as seen in" or "award-winning" unless it is
true and you can show it.

## Allergies and dietary needs

The defaults describe a careful, honest practice in general terms: dietary
needs as **counts and kinds**, every allergy talked through before the menu
is final, dietary food kept apart where the kitchen can and said where it
cannot, every dish labelled on the day. They never claim a dish or a kitchen
is "allergen-free", "nut-free" or "safe for coeliacs" — no shared kitchen can
promise that, and the UK's allergen rules (the 14 major allergens) are about
telling people what is in their food, not guaranteeing what is not. Rewrite
the Pass's "dietary needs in this style" lines and the Dietary needs points
to match exactly how **your** kitchen works, and keep them free of
guarantees. If you supply prepacked food for direct sale (labelled boxes made
on your premises), the full ingredient-labelling rules apply to it — check
the Food Standards Agency's guidance.

## Dates, bookings and payments

The website never books a date, holds a venue or takes a payment, and says so
in the form's date step, its review, the receipt, the home page's "Good to
know" and the FAQ: **a preferred date is not a confirmed booking**. Say it in
the confirmation email too: **Settings → Email → “A note in the
confirmation”** (shown when the visitor's confirmation email is on; up to 500
characters), for example "A preferred date is not a confirmed booking: no
date is held until you have accepted a written menu and quote." (the live
rehearsal sets exactly this). Menus, prices, deposits and final numbers are
agreed in writing once the customer has accepted your quote. Keep it that
way: do not add a calendar of available dates, a basket, a deposit or a
payment link — the website is not an ordering system.

## What the form never asks

No street address, no payment details, no ID, and no names, health or
medical details of the guests. The Pass, the numbers step and the notes field
say so. If you change the questions in the dashboard, keep it that way; you
collect a table plan, names for place cards or the details of a severe
allergy directly from the host once the quote is accepted — never through the
website.
