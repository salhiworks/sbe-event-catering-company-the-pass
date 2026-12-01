# Sea Beet — design

Sea Beet (Brighton & Hove) is a **fictional** event catering company: the
brand, its contact details and its examples are demonstration content. This
file explains the business the website is built for, the idea, and the
system. Concepts explored before it: `concepts/event-catering-company-the-pass/`
in the collection.

## The business

**What an event caterer sells.** Food cooked for a number of people the
host only roughly knows yet, served in a way that suits the occasion, in a
place that is usually not the caterer's kitchen. Customers arrive by
occasion, so the six services are occasions:

- **Weddings** — usually three meals in one day: canapés after the ceremony,
  the wedding breakfast, and evening food for more guests; a tasting once the
  menu takes shape; staff and tableware often included.
- **Parties and celebrations** — birthdays, anniversaries, engagements,
  garden parties and naming days: food that comes round while people talk,
  or one long table.
- **Work events** — working lunches, conferences and away days, launches and
  receptions, staff parties: on time, easy to eat while talking, labelled for
  everyone on the sign-up sheet.
- **Food after a funeral** — a wake or a celebration of life: a quiet spread,
  often at short notice, with as little asked of the family as possible.
- **Dinners at home** — a cook in the host's kitchen for six to thirty: dishes
  to share or courses at the table, and the washing-up done.
- **Delivered platters** — boards, salads and sandwiches delivered ready to
  put out, no staff.

**How a customer asks, and what a caterer needs to reply.** Research for
this starter: UK caterers' enquiry forms and directory listings (Brighton and
Sussex caterers on Bridebook, Guides for Brides, Add to Event), generic
catering enquiry templates, and the Food Standards Agency's allergen and
registration guidance (2026-11-29). Every form converges on the same facts:

1. **The occasion and the number of guests** — an estimate; final numbers are
   confirmed one to two weeks before.
2. **Dietary requirements as numbers** — forms ask "3 × vegetarian, 2 ×
   gluten-free", never names. Hosts tend to send a guest list with allergies
   in an email; a caterer only needs the counts and kinds to quote, and goes
   through each serious allergy with the host before the menu is final.
3. **How the food is served** — canapés, bowl food, sharing dishes,
   plated, buffet or stations, grazing tables. Hosts rarely know the
   difference, and it decides staff, equipment, the venue's furniture and how
   dietary food reaches the right guest.
4. **The venue and its kitchen** — booked or not, and above all whether there
   is a full kitchen, a small prep room, a home kitchen or nothing (then the
   caterer brings a field kitchen, which needs space and power).
5. **A date** — a preference until a written quote is accepted; dates are
   often close for a funeral.
6. **A budget**, usually per head, if asked kindly.

The reply is a conversation, then a **written menu and quote**; nothing is
booked or paid until it is accepted. Venues often ask the caterer for its
food business registration, hygiene records and insurance.

**What the website must never do.** Order food (no basket, no menu with
prices), take a payment or a deposit, give an automatic or binding price, or
promise what no shared kitchen can: "allergen-free", "nut-free kitchen",
"safe for coeliacs". The FSA's position is that businesses must say which of
the 14 major allergens are in their food and be open about the risk of
cross-contact — so the copy describes how needs are counted, talked through,
kept apart where possible and labelled, and says plainly that the kitchen uses
the major allergens. No food hygiene rating is shown (owner note only —
CUSTOMIZE.md). The form never asks for guests' names, health or medical
details, a street address or payment details.

## Name check

"Sea Beet" is the wild ancestor of beetroot and chard (*Beta vulgaris* subsp.
*maritima*), which grows on the shingle of the Sussex coast — an edible,
local, slightly forager-ish name with a colour in it. Searched 2026-11-29:
"Sea Beet"/"Seabeet" with catering, kitchen and restaurant, UK; "Sea Beet"
as a UK business or company. Found only the plant (foragers, wild-food
suppliers, recipes) and an unrelated, dissolved "The Sweet Beet Ltd" in
Newcastle — no caterer, restaurant or food business trading as Sea Beet.
Names rejected after the same checks: **Longshore** (a pub/bar called The
Longshore trades in Shoreham-by-Sea, next to Brighton — a neighbouring trade),
**Tide Table** (Tide Tables Café in Richmond; Tide and Table restaurant in
Ayrshire), **Tamarisk** (too close to Tamarind, a London restaurant with an
events catering arm), **Shingle** (reads as the illness), **Sea Kale** (a
café in Hastings). Bostal and Shoal were considered too.

## The idea: catering seen from above

Every photograph looks straight down — at a long table, a tray, a board, a
row of plates on a steel counter. Seen from above, a meal for a crowd is a
pattern of plates, and the plate becomes the site's one shape: round photos
for services and styles, numbered plates for steps, plates in the counter,
plates as the mark and the favicon. The page reads like a table in daylight:
warm white linen, plum-black ink, one magenta (sea beet → beetroot), a steel
grey for the counter, and the kitchen after dark for the closing call and
the footer.

The hero puts the headline above a full-width photograph of a garden table
from above; six white rings number its place settings like a table plan for
the kitchen (one marked V), which is what the brand promises: **food for the
whole table, counted to the plate**.

### The signature: the Pass

In a kitchen, the pass is where every plate is checked before it goes out.
Here it is where a host counts theirs. It answers the two questions every
caterer asks first, in the order a host can answer them:

- **How will the food be served?** Six styles (canapés, bowl food, sharing
  dishes, plated, buffet and stations, grazing boards). Choosing one shows,
  in the owner's words, how guests eat, what it suits, what the venue needs
  and **how dietary needs are handled in that style** — e.g. dietary canapés
  go out on their own trays; dietary plates are served to marked places from
  a table plan sent nearer the day, never through the website.
- **How many, and how many with dietary needs?** Guests (a slider in fives,
  − and +, or typed) and, of those, vegetarian, vegan, gluten-free and
  "another need or an allergy" — counts that can never add up to more than
  the guests.

The counter draws **one plate per guest**, the dietary ones first and marked
(V, Ve, GF, +, each with its own colour and fill so colour is never the only
cue). The style changes how they go out: canapés ten to a slate tray, bowls
ten to a tray, grazing on wooden boards, and **a dietary kind never shares a
tray** — the honest thing the drawing shows. Plates shrink as the count grows,
so ten and three hundred fill about the same counter. One sentence says it
back ("About 60 guests, sharing dishes: about 7 vegetarian, 3 vegan, 2
gluten-free and 1 with another need or an allergy — 47 with no particular
needs."), and **Start a request with these numbers** opens the form; once
the visitor chooses the occasion, the numbers and the style are filled in —
once each, only into empty answers, only where that service asks the
question and offers the option.

It is not a room plan (it draws no tables, no venue and no capacity), not a
menu and not a price: it is the brief a caterer needs, in the shape of the
kitchen's own tool. On a service page it starts on that service's usual
style and opens the request for that service. Without JavaScript every
style's words are listed and the counter shows the starting numbers.

## Type

- **Caprasimo** (Omnibus-Type, OFL; one weight) for headlines, numbers, the
  wordmark and the plates' numerals: a soft, heavy display serif in the
  Cooper tradition — generous, appetising and a little playful, the opposite
  of an evening serif. Set tight (−0.015 to −0.025em), balanced, never in
  capitals.
- **Rethink Sans** (variable 400–800, OFL) for everything read: clear figures
  for counts, a little warmth to sit beside Caprasimo.

Neither family is used elsewhere in the collection (claimed for Batch 04).
Both are self-hosted; Caprasimo's latin file is preloaded. Metric-matched
fallbacks (Georgia Bold at 98.7%, Arial at 103.8% / 93.2% bold, measured by
`scripts/measure-fonts.mjs`) keep the hero's lines when the fonts are late
(`tests/fonts.spec.ts`).

## Palette

| Token | Colour | Use |
|---|---|---|
| Linen | `#fbf8f3` | the page |
| Steel | `#e8eae6` | the Pass, the counter, notes |
| Tint | `#f8e9ef` | the dietary section, dietary notes |
| Ink | `#231b22` | text; the dark closing band and footer |
| Soft | `#5d525a` | secondary text (7.0:1 on linen) |
| Accent | Beet `#b0185f` (owner may choose Plum, Ochre, Damson, Ink) | buttons, links, the headline's emphasis, the current step |
| Shell | `#f3d7e3` | buttons and links on the dark ground |
| Dietary marks | vegetarian `#3b7a35`, vegan `#1f5537` (filled), gluten-free `#94640c`, other `#b0185f` (filled) | the Pass's plates — fixed, never the accent |

Every pair is measured by `scripts/check-contrast.mjs` (text 4.5:1 or more,
plate marks 3:1 as graphics with a letter and a written count beside them).
The accent family "magenta" was claimed for Batch 04; none of the twenty
starters uses it.

## Composition and components

- **Home:** the headline and the introduction over a full-width table from
  above (rings on its place settings) → **the Pass** on steel → **What we
  cook for**: six services as round photographs, plates on a table → **Every
  need counted, none promised away** (the dietary section, four points each
  with a plate) → **Tables, trays and boards** (one large example, two small)
  → **From your numbers to the last plate cleared** (five plates along a
  counter) → **Good to know** beside **Where we cook** (areas as place cards)
  → the closing call on the dark ground, a row of empty plates with one
  filled.
- **Service pages:** a large round photograph beside the name, the
  description and an **Included** card, the Pass starting on that service's
  usual style, examples, the other services as plates.
- **Examples:** demonstration labels on every tile and on the page; the
  garden supper is one table, laid and then in use (three photographs).
- **The request page:** the form card beside "A request, not a booking",
  what happens next, a round photograph and the phone and email; the FAQ.
- **Phones:** the hero photograph becomes a 4:3 crop without rings; the Pass
  stacks controls above the counter, plates a little smaller; services become
  rows (a small plate beside the text); steps become a column of plates.

## The request form

Six steps, a plate each in the strip (filled when done, outlined in the
accent when current): **The occasion** (the service and its one occasion
question) → **The numbers** (guests and the dietary counts with − and +,
"Counts and kinds only" note; never names) → **The food** (how it is served,
extras, a budget band per guest — "not a price or a quotation", notes) →
**The date and the place** ("A preferred date is not a confirmed booking"
first, then the area — no street address — the preferred date, how fixed it
is, the venue, the kitchen) → **You** → **Check and send** ("This asks for a
menu and a quote — it is not a booking or an order"). The receipt is a
kitchen ticket: reference, received, occasion, guests, preferred date — and
"Your preferred date is not a confirmed booking." For food after a funeral
in the next few days, the engine's urgent notice asks the host to call as
well (no response time is promised).

## Accessibility and performance

WCAG 2.2 AA (axe on every page, every Pass style and every form step): one
`h1` per page, a skip link, visible focus everywhere (the Pass's style chips
draw their focus explicitly, as WebKit sets no `:focus-visible` on arrow
keys), 44 px targets, labelled steppers and slider (`aria-valuetext` "60
guests"), a polite live sentence for the counter (the drawing itself is
`aria-hidden`), reduced motion respected (no transition runs). No endless
animation anywhere. Photographs are AVIF/WebP at four widths with sizes; the
hero photograph is the only eager image.
