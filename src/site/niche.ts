// Sea Beet's services and the questions the request form asks for each — what
// an event caterer needs before it can reply with a menu and a quote
// (DESIGN.md, "The business"): the occasion, roughly how many guests, how many
// of them have dietary needs (as counts and kinds — never names or medical
// details), how the food should be served, a preferred date (which is not a
// confirmed booking), where it will be and what kitchen there is. Never:
// payment details, guests' names, medical details, a street address.
// `service-business-engine setup` installs these in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning. The Pass (src/site/pass.ts) opens the
// form with `guests`, the `diet_*` counts and the `style` option ids.
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

/** The counts the Pass and the form share: whole numbers, a rough estimate. */
const count = (label: string, help?: string) => ({ kind: 'number' as const, unit: 'count' as const, integer: true, min: 0, max: 2000, label, ...(help ? { help } : {}) });

export const niche = defineServiceNiche({
  id: 'event-catering',
  label: 'Event Catering Company',
  contact: { mode: 'email_or_phone', preferred: ['email', 'phone'] },
  location: { area: 'required', postcode: 'hidden', address: 'hidden' },
  description: 'optional',
  urgentNotice: 'If it is in the next few days, please call as well: a phone call is the quickest way to find out whether we can help in time.',
  questions: {
    // ---- The occasion (one question per kind of service) ----
    wedding_parts: {
      kind: 'multiSelect',
      label: 'Which parts of the day would you like us to feed?',
      help: 'Choose any. Nothing here is fixed.',
      required: true,
      options: options(
        ['canapes-after', 'Drinks and canapés after the ceremony'],
        ['breakfast', 'The wedding breakfast — the main meal'],
        ['evening', 'Evening food for more guests'],
        ['next-day', 'A meal the day after'],
        ['not-sure', 'Not sure yet — help us plan it'],
      ),
    },
    celebration_kind: {
      kind: 'select',
      label: 'What are you celebrating?',
      required: true,
      options: options(
        ['birthday', 'A birthday'],
        ['anniversary', 'An anniversary'],
        ['engagement', 'An engagement'],
        ['garden-party', 'A garden party or summer gathering'],
        ['naming', 'A christening, naming day or religious celebration'],
        ['other', 'Something else — tell us in the notes'],
      ),
    },
    work_kind: {
      kind: 'select',
      label: 'What kind of event is it?',
      required: true,
      options: options(
        ['meeting', 'A meeting or working lunch'],
        ['conference', 'A conference or an away day'],
        ['launch', 'A launch, opening or reception'],
        ['party', 'A staff party or celebration'],
        ['other', 'Something else — tell us in the notes'],
      ),
    },
    wake_when: {
      kind: 'select',
      label: 'How soon is it?',
      help: 'We will tell you honestly, and quickly, whether we can help on that date.',
      required: true,
      urgentOptions: ['this-week'],
      options: options(
        ['this-week', 'In the next few days'],
        ['two-weeks', 'In the next two weeks'],
        ['later', 'Later than that'],
        ['no-date', 'There is no date yet'],
      ),
    },
    dinner_shape: {
      kind: 'select',
      label: 'What kind of dinner?',
      required: true,
      options: options(
        ['relaxed', 'A relaxed supper, dishes to share'],
        ['courses', 'Three courses, served at the table'],
        ['tasting', 'A longer tasting menu'],
        ['not-sure', 'Not sure — suggest something'],
      ),
    },
    platter_kinds: {
      kind: 'multiSelect',
      label: 'What would you like delivered?',
      help: 'Choose any.',
      required: true,
      options: options(
        ['sandwiches', 'Sandwiches and wraps'],
        ['salads', 'Sharing salads'],
        ['boards', 'Grazing boards — cheese, charcuterie, dips'],
        ['hot', 'A hot dish to share'],
        ['sweet', 'Something sweet'],
        ['breakfast', 'Breakfast pastries and fruit'],
      ),
    },

    // ---- The numbers (the Pass fills these in) ----
    guests: { ...count('Roughly how many guests?', 'An estimate is fine. Final numbers usually come about two weeks before the day.'), min: 1, required: true },
    diet_vegetarian: count('Of those, roughly how many are vegetarian?'),
    diet_vegan: count('Roughly how many are vegan?'),
    diet_gluten_free: count('Roughly how many need gluten-free food?'),
    diet_other: {
      kind: 'text',
      label: 'Any other needs or allergies, as kinds and rough counts',
      help: 'For example “2 dairy-free, 1 nut allergy”. Please don’t send guests’ names or medical details here — we go through every allergy properly before the menu is final.',
      maxLength: 200,
    },

    // ---- The food ----
    style: {
      kind: 'multiSelect',
      label: 'How would you like the food served?',
      help: 'Choose any. The Pass on our home page shows what each one means.',
      options: options(
        ['canapes', 'Canapés — small bites carried round'],
        ['bowl-food', 'Bowl food — small bowls, eaten standing'],
        ['sharing', 'Sharing dishes down the table'],
        ['plated', 'Plated and served at the table'],
        ['buffet', 'A buffet or food stations'],
        ['grazing', 'A grazing table or boards'],
        ['not-sure', 'Not sure — advise us'],
      ),
    },
    extras: {
      kind: 'multiSelect',
      label: 'What else would help?',
      help: 'Choose any. We say in the quote what each would involve.',
      options: options(
        ['staff', 'Serving staff on the day'],
        ['drinks', 'Drinks and a bar team'],
        ['hire', 'Plates, glasses, cutlery and linen'],
        ['furniture', 'Tables and chairs'],
        ['cake', 'A cake or a dessert table'],
        ['clear', 'Clearing up and taking everything away'],
      ),
    },
    budget_band: {
      kind: 'select',
      label: 'A rough food budget per guest, if you have one',
      help: 'It helps us suggest a menu that fits. It is not a price or a quotation.',
      options: options(
        ['under-25', 'Under £25 a head'],
        ['25-45', '£25 to £45 a head'],
        ['45-70', '£45 to £70 a head'],
        ['70-plus', 'More than £70 a head'],
        ['not-sure', 'Not sure yet'],
      ),
    },

    // ---- The date and the place ----
    event_date: {
      kind: 'date',
      label: 'Your preferred date, if you have one',
      help: 'A preferred date is not a confirmed booking: nothing is held until we have agreed the details in writing.',
      maxDaysAhead: 730,
    },
    date_flex: {
      kind: 'select',
      label: 'How fixed is the date?',
      options: options(
        ['fixed', 'Fixed — the place is booked for that day'],
        ['flexible', 'A week or two either way'],
        ['season', 'Any time that season'],
        ['no-date', 'We don’t have a date yet'],
      ),
    },
    delivery_window: {
      kind: 'select',
      label: 'Roughly when should it arrive?',
      required: true,
      options: options(
        ['early', 'Early morning, before 9'],
        ['morning', 'Late morning'],
        ['lunch', 'Around lunchtime'],
        ['afternoon', 'In the afternoon'],
        ['evening', 'Early evening'],
      ),
    },
    venue_status: {
      kind: 'select',
      label: 'Where will it be?',
      required: true,
      options: options(
        ['booked', 'A venue we have booked'],
        ['shortlist', 'A shortlist — nothing booked yet'],
        ['home', 'At home, or in a garden'],
        ['hall', 'A hall, club or community space'],
        ['outdoors', 'Outdoors or in a marquee'],
        ['not-yet', 'Not decided yet'],
      ),
    },
    venue_kitchen: {
      kind: 'select',
      label: 'What kitchen is there?',
      help: 'So we know what to bring. “Don’t know yet” is a fine answer.',
      options: options(
        ['full', 'A full kitchen we can use'],
        ['small', 'A small kitchen or a prep room'],
        ['domestic', 'A home kitchen'],
        ['none', 'No kitchen — you would bring your own set-up'],
        ['unknown', 'Don’t know yet'],
      ),
    },
  },
  services: [
    {
      slug: 'weddings',
      name: 'Weddings',
      summary: 'Canapés after the ceremony, the wedding breakfast and food for the evening — cooked for your numbers, served the way you want the day to feel.',
      description:
        'A wedding is usually three meals in one day: something to eat with the first drink, the meal everyone sits down for, and food later for the evening guests. We plan all three together, so the day has one menu rather than three.\n\nWe start from your numbers and how you would like it served — canapés and sharing dishes down long tables, or plated courses — then send a written menu and a quote. Weddings usually come with a tasting once the menu takes shape.\n\nDietary needs are counted from the start and confirmed with your final numbers, about two weeks before.\n\n- A written menu and quote from your numbers\n- A tasting once the menu takes shape\n- Canapés, the main meal and evening food planned together\n- Dietary needs counted and confirmed with your final numbers\n- Serving staff, and plates, glasses and linen if you need them',
      priceNote: 'A written menu and quote after a first conversation',
      questions: ['wedding_parts', 'guests', 'diet_vegetarian', 'diet_vegan', 'diet_gluten_free', 'diet_other', 'style', 'budget_band', 'event_date', 'date_flex', 'venue_status', 'venue_kitchen'],
    },
    {
      slug: 'celebrations',
      name: 'Parties and celebrations',
      summary: 'Birthdays, anniversaries and garden parties: food that keeps coming round, or a long table everyone sits down at.',
      description:
        'For a birthday in a hall, an anniversary in a garden or a naming day at home. Most parties want food that works while people talk — canapés and bowl food that come round, or a grazing table — and some want everyone at one long table.\n\nTell us roughly how many, how you see it served and where it is. We reply with a menu and a quote, and we say plainly what the place needs from you (a kitchen, tables, somewhere to set up).\n\n- A menu and quote for your numbers\n- Food carried round, set out, or brought to the table\n- Staff to serve and clear, if you want them\n- Dietary needs counted and labelled on the day',
      priceNote: 'A written menu and quote after a first conversation',
      questions: ['celebration_kind', 'guests', 'diet_vegetarian', 'diet_vegan', 'diet_gluten_free', 'diet_other', 'style', 'extras', 'event_date', 'date_flex', 'venue_status', 'venue_kitchen'],
    },
    {
      slug: 'work-events',
      name: 'Work events',
      summary: 'Working lunches, conferences, launches and staff parties — on time, labelled, and counted for the people who signed up.',
      description:
        'Work food has to arrive on time, be easy to eat while talking and be clearly labelled for everyone on the list. We cook for meetings and away days, launches and openings, and the staff party at the end of the year.\n\nSend the rough numbers, the dietary counts from your sign-up sheet (kinds and counts — never names) and the shape of the day. We reply with a menu, a quote and what we need from the venue.\n\n- Breakfasts, working lunches and afternoon breaks\n- Canapés and bowl food for launches and receptions\n- Food for a staff party, served or set out\n- Every dish labelled with what is in it',
      priceNote: 'A written menu and quote; repeat bookings agreed in writing',
      questions: ['work_kind', 'guests', 'diet_vegetarian', 'diet_vegan', 'diet_gluten_free', 'diet_other', 'style', 'extras', 'event_date', 'date_flex', 'venue_status', 'venue_kitchen'],
    },
    {
      slug: 'after-a-funeral',
      name: 'Food after a funeral',
      summary: 'A quiet spread for a wake or a celebration of life — sandwiches, tea and cake, or something warmer — arranged with as little asked of you as possible.',
      description:
        'After a funeral, people need somewhere to stand together and something to eat. We keep it simple for the family: tell us roughly how many, where and when, and we suggest food that suits the afternoon — a spread to help yourself from, tea and cake, or something warm.\n\nThese dates are often close. If it is in the next few days, call us as well as sending this form: we will tell you straight away whether we can help in time.\n\n- A short menu suggested for you, not a long list of choices\n- Set out, labelled and cleared away\n- Tea, coffee and soft drinks if you want them\n- Dietary needs counted, as for any event',
      priceNote: 'A written quote, as quickly as we can',
      questions: ['wake_when', 'guests', 'diet_vegetarian', 'diet_vegan', 'diet_gluten_free', 'diet_other', 'style', 'extras', 'event_date', 'venue_status', 'venue_kitchen'],
    },
    {
      slug: 'dinners-at-home',
      name: 'Dinners at home',
      summary: 'A cook in your kitchen for a dinner party: dishes to share, or courses served at your own table, and the washing-up done.',
      description:
        'For a birthday dinner, a long lunch or a supper with friends, from about six to thirty people. We cook in your kitchen, serve at your table and leave the kitchen as we found it.\n\nTell us the kind of dinner you have in mind and what your kitchen has. We reply with a menu to choose from and a quote.\n\n- A menu written for the evening\n- Cooked in your kitchen, served at your table\n- Dietary needs planned into the menu, not added on\n- The washing-up done before we go',
      priceNote: 'A written menu and quote',
      questions: ['dinner_shape', 'guests', 'diet_vegetarian', 'diet_vegan', 'diet_gluten_free', 'diet_other', 'budget_band', 'event_date', 'date_flex', 'venue_kitchen'],
    },
    {
      slug: 'delivered-platters',
      name: 'Delivered platters',
      summary: 'Sharing boards, salads and sandwiches delivered ready to put out — no staff, labelled, and counted for your dietary needs.',
      description:
        'For a meeting, a small party or a family gathering that does not need anyone to serve. We make the food, deliver it ready to put out, and label every platter with what is in it.\n\nChoose what you would like, the rough numbers and when it should arrive. We reply with a menu and a quote.\n\n- Sandwiches, salads, grazing boards and something sweet\n- Delivered ready to put out\n- Every platter labelled, dietary platters made and packed separately\n- Platters collected afterwards, if we brought our own',
      priceNote: 'A written quote; delivery agreed with it',
      questions: ['platter_kinds', 'guests', 'diet_vegetarian', 'diet_vegan', 'diet_gluten_free', 'diet_other', 'event_date', 'delivery_window'],
    },
  ],
});

export default niche;
