// The demo: a complete fictional Sea Beet, run entirely in the browser by the
// engine's Demo Engine (`npm run dev:demo`, `npm run build:demo`). It makes no
// Supabase or Resend request and is never indexed. Everything here is
// invented: the business, its contact details (a reserved .example domain and
// an Ofcom drama-range mobile number) and the requests. The examples are
// EXAMPLES of how Sea Beet presents food, illustrated with real stock
// photographs (Pexels, PHOTOS.md): each describes only what its photographs
// show — no client, venue, date, menu price or outcome is claimed. No prices
// are set: every menu is quoted (CUSTOMIZE.md).
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
});
const EXAMPLE = 'An example of how food is presented here, illustrated with stock photographs (credited in the starter). The notes describe what the photographs show and how this kind of food is usually served — not a real client, venue or event.';

export const demo: DemoOptions = {
  niche,
  storageKey: 'sea-beet-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Brighton & Hove · the Sussex coast · the Downs',
    'home.heroCaption': 'Demonstration photograph · a garden table laid for a sharing supper',
    'about.intro': 'Sea Beet cooks for weddings, parties, work events and dinners at home across Brighton & Hove and the Sussex coast — from a supper for eight to a reception for a few hundred.',
    'areas.intro': 'Most of what we cook is eaten in Brighton & Hove, along the coast between Worthing and Newhaven, and in the villages under the Downs. Somewhere further? Ask anyway — we will say straight away whether we can.',
    'footer.note': 'Event catering in Brighton & Hove — food for the whole table, counted to the plate.',
    'seo.description': 'Sea Beet is an event caterer in Brighton & Hove: weddings, parties, work events, food after a funeral, dinners at home and delivered platters — canapés, bowl food, sharing dishes, plated meals, buffets and grazing boards.',
  },
  business: {
    name: 'Sea Beet',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'hello@sea-beet-catering.example',
    phone: '07700 900 614',
  },
  prices: {
    weddings: { startingPriceMinor: null },
    celebrations: { startingPriceMinor: null },
    'work-events': { startingPriceMinor: null },
    'after-a-funeral': { startingPriceMinor: null },
    'dinners-at-home': { startingPriceMinor: null },
    'delivered-platters': { startingPriceMinor: null },
  },
  areas: [
    { name: 'Brighton', postcodePrefixes: ['BN1', 'BN2'] },
    { name: 'Hove and Portslade', postcodePrefixes: ['BN3', 'BN41'] },
    { name: 'Rottingdean and Saltdean', postcodePrefixes: ['BN2'] },
    { name: 'Shoreham-by-Sea', postcodePrefixes: ['BN43'] },
    { name: 'Worthing', postcodePrefixes: ['BN11', 'BN12', 'BN13', 'BN14'] },
    { name: 'Lewes', postcodePrefixes: ['BN7'] },
    { name: 'Newhaven and Seaford', postcodePrefixes: ['BN9', 'BN25'] },
    { name: 'Ditchling and Hassocks', postcodePrefixes: ['BN6'] },
    { name: 'Burgess Hill and Haywards Heath', postcodePrefixes: ['RH15', 'RH16'] },
  ],
  projects: [
    {
      slug: 'a-long-table-supper-in-a-garden',
      title: 'A long-table supper in a garden',
      summary: 'Example: sharing dishes down a long garden table — bruschetta, a grain salad, pasta and fruit — passed from hand to hand.',
      story: `${EXAMPLE}\n\nSharing dishes turn a long table into one meal: the food goes down the middle and everyone helps each other. The photographs show a long wooden table outdoors with a white runner, boards of bruschetta with tomato, mozzarella and olives, a dish of grain salad with avocado and quail eggs, bowls of figs, grapes and pears, jugs of fruit water and candles — first laid, then with hands reaching in mid-meal.\n\nFor a table like this, dietary dishes are made in their own right and put where those guests sit, and anyone who can’t share from the platters gets their own plate.`,
      services: ['celebrations', 'weddings'],
      featured: true,
      images: [photo('supper-in-hand'), photo('supper-laid'), photo('supper-board')],
    },
    {
      slug: 'salmon-carried-round-on-slate',
      title: 'Salmon carried round on slate',
      summary: 'Example: cubes of salmon with piped cream on knotted picks, carried round on a slate tray.',
      story: `${EXAMPLE}\n\nA canapé has to be eaten in one bite with a drink in the other hand, and has to look right on the tray. The photograph shows cubes of salmon topped with piped cream on knotted wooden picks, on a dark slate tray held out by someone in dark clothes.\n\nAt a reception, dietary canapés go round on their own trays.`,
      services: ['weddings', 'work-events'],
      featured: true,
      images: [photo('salmon-on-slate')],
    },
    {
      slug: 'a-beetroot-sharing-board',
      title: 'A beetroot sharing board',
      summary: 'Example: a board of beetroot dip, olives, crackers and raw vegetables, made without meat or fish.',
      story: `${EXAMPLE}\n\nA sharing board that needs no meat, fish or cooking on the day. The photograph shows a bowl of bright pink beetroot dip, a bowl of olives, crackers, sliced avocado, cucumber, tomatoes and broccoli on a wooden board, with glasses of red wine behind.\n\nBoards like this are made, set out and labelled separately from any that contain meat, fish or cheese.`,
      services: ['celebrations', 'delivered-platters'],
      featured: true,
      images: [photo('beetroot-board')],
    },
    {
      slug: 'bites-on-picks',
      title: 'Bites on picks',
      summary: 'Example: rows of small bites on picks on a dark tray — salmon, cheese and grape, tomato, layered ham.',
      story: `${EXAMPLE}\n\nBites on picks are the simplest canapés to carry and to eat. The photograph shows rows of small bites on a dark tray: smoked salmon, cubes of cheese with a grape and a mint leaf, tomato, and layered ham.\n\nWhat is on each tray is written down for the team carrying it, so they can answer a guest’s question.`,
      services: ['work-events', 'celebrations'],
      images: [photo('bites-on-picks')],
    },
    {
      slug: 'grain-bowls-with-roasted-squash',
      title: 'Grain bowls with roasted squash',
      summary: 'Example: a bowl of quinoa, roasted squash, chickpeas, greens and avocado — a lunch that is easy to make vegan.',
      story: `${EXAMPLE}\n\nA bowl is a whole lunch in one dish, easy to eat at a desk or standing up. The photograph shows a bowl of quinoa, roasted squash, chickpeas, spinach, avocado, a spoonful of soft cheese, a tomato and a wedge of lemon.\n\nLeft without the cheese, a bowl like this is vegan; it is labelled either way.`,
      services: ['work-events', 'delivered-platters'],
      images: [photo('grain-bowl')],
    },
    {
      slug: 'plates-sauced-on-the-pass',
      title: 'Plates sauced on the pass',
      summary: 'Example: a row of plates on a steel counter, each finished with a spoonful of sauce before it goes out.',
      story: `${EXAMPLE}\n\nPlated service means every plate is finished the same way, at the same moment, before it goes out. The photograph shows a cook spooning sauce from a ladle onto a row of white plates on a stainless-steel counter.\n\nDietary plates are finished on their own and carried to marked places.`,
      services: ['weddings', 'dinners-at-home'],
      images: [photo('saucing-plates')],
    },
  ],
  leads: [
    { name: 'Imogen Castellane', service: 'weddings', ageHours: 5, status: 'new', area: 'Lewes', seen: false, note: 'About 110 guests, sharing dishes; roughly 12 vegetarian, 3 gluten-free. Venue booked, no kitchen.' },
    { name: 'Theo Marchbank', service: 'work-events', ageHours: 30, status: 'contacted', area: 'Brighton' },
    { name: 'Priya Hollingdale', service: 'dinners-at-home', ageHours: 76, status: 'quote_sent', estimatedValueMinor: 96000, area: 'Hove and Portslade' },
    { name: 'Callum Ferreira', service: 'celebrations', ageHours: 160, status: 'won', estimatedValueMinor: 240000, area: 'Rottingdean and Saltdean' },
  ],
  owner: { email: 'owner@sea-beet-catering.example', password: 'sea-beet-demo' },
};

export default demo;
