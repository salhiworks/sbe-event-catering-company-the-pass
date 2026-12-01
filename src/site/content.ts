// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any careful event
// caterer: no business name, no town, no claim (the demo's Sea Beet and
// Brighton & Hove words are in demo.ts). Bounded on purpose: the owner changes
// content, never the layout. Field ids are permanent — rename a label, never
// an id. See CUSTOMIZE.md for what each section controls.
import { defineSiteContent, type ContentField } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT } from './palette';
import { STYLES, type StyleId } from './pass';

/** The owner's words about each service style in the Pass (the style's id and name are fixed in pass.ts). */
const STYLE_WORDS: Record<StyleId, { line: string; eats: string; suits: string; venue: string; diet: string }> = {
  canapes: {
    line: 'Small bites carried round on trays while guests stand and talk.',
    eats: 'Standing, a bite at a time, with a drink in the other hand.',
    suits: 'A drinks reception before a meal, a launch, or a party where people move around.',
    venue: 'Space to stand, and somewhere near the room to finish the trays — a small kitchen, or a corner for ours.',
    diet: 'Dietary canapés go out on their own trays, and the person carrying each tray can say what is on it.',
  },
  'bowl-food': {
    line: 'Small bowls of a proper dish — a fork and a few mouthfuls — carried round like canapés.',
    eats: 'Standing, with a fork and a small bowl, and coming back for another.',
    suits: 'A reception that is the meal, a launch, or the evening food at a wedding.',
    venue: 'Space to stand, a few high tables, and a kitchen — or room for ours.',
    diet: 'Bowls for dietary needs are made in their own batch and carried round separately.',
  },
  sharing: {
    line: 'Big dishes down the middle of the table, passed from hand to hand.',
    eats: 'Seated, helping themselves and each other.',
    suits: 'Long tables, weddings and birthdays that should feel like one big meal.',
    venue: 'Tables and chairs for everyone, and a kitchen — or room for ours.',
    diet: 'Some dishes are made for the dietary needs, and anyone who can’t share from the platters gets their own plate, brought to their place.',
  },
  plated: {
    line: 'A plate for every guest, served at their place, course by course.',
    eats: 'Seated, with a knife and fork, at the same pace as everyone else.',
    suits: 'A formal wedding breakfast, a company dinner, a dinner at home.',
    venue: 'Tables and chairs, space to plate up near the room, and more serving staff than any other style.',
    diet: 'Dietary plates are made separately and served to marked places from your table plan, which you send nearer the day — never through this website.',
  },
  buffet: {
    line: 'Food set out to help yourself from, or a few counters where a cook serves one dish each.',
    eats: 'A short queue, then seated or standing, and back for more.',
    suits: 'Large numbers, mixed ages, wakes and working lunches.',
    venue: 'Long tables or counters for the food, room to queue, and somewhere to sit.',
    diet: 'Every dish is labelled with what is in it; dietary dishes have their own spoons and their own end of the table.',
  },
  grazing: {
    line: 'Boards of cheese, bread, dips, fruit and vegetables to pick from.',
    eats: 'Standing or sitting, picking at it over an hour or two.',
    suits: 'Drinks receptions, evening food, and delivered food for a meeting.',
    venue: 'A long table or a counter out of the sun, and somewhere cool for the boards before they go out.',
    diet: 'Dietary boards are made and set out separately, and labelled, so nothing is shared by hand.',
  },
};

const styleFields: ContentField[] = STYLES.flatMap((s) => [
  { id: `pass.${s.id}.line`, type: 'text', label: `${s.name}: in one line`, default: STYLE_WORDS[s.id].line, maxLength: 120 },
  { id: `pass.${s.id}.eats`, type: 'text', label: `${s.name}: how guests eat`, default: STYLE_WORDS[s.id].eats, maxLength: 140 },
  { id: `pass.${s.id}.suits`, type: 'text', label: `${s.name}: best for`, default: STYLE_WORDS[s.id].suits, maxLength: 140 },
  { id: `pass.${s.id}.venue`, type: 'text', label: `${s.name}: what the venue needs`, default: STYLE_WORDS[s.id].venue, maxLength: 160 },
  { id: `pass.${s.id}.diet`, type: 'longText', label: `${s.name}: dietary needs in this style`, default: STYLE_WORDS[s.id].diet, maxLength: 240 },
  { id: `pass.${s.id}.image`, type: 'image', label: `${s.name}: photo`, default: null, aspect: '1:1, seen from above', help: 'Square, at least 800 px, ideally food seen from directly above. Without one, the bundled demonstration photograph is shown.' },
]) as ContentField[];

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide. Without one, the business name is set as the wordmark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: [...ACCENTS], help: 'Buttons, links and the headline’s emphasis on the light parts of the page. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Event catering', maxLength: 40, required: true, help: 'Shown under your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Event catering', maxLength: 60, help: 'For example what you do and where.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Food for the whole table, *counted to the plate.*', maxLength: 70, required: true, help: 'Put a few words between *asterisks* to set them in the accent colour.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'Weddings, parties, work events and dinners at home — cooked for the number you give us, with every dietary need counted before the day, never guessed on it.', maxLength: 300 },
        { id: 'home.heroImage', type: 'image', label: 'Main photo', default: null, aspect: 'wide, about 5:2, seen from above', help: 'Wide, at least 2000 px across: a table or a spread you laid, ideally seen from above. Without one, the bundled demonstration photograph is shown.' },
        { id: 'home.heroCaption', type: 'text', label: 'Caption under the main photo', default: '', maxLength: 90, help: 'Optional, e.g. what the photo shows. Leave empty to hide it.' },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Start a request', maxLength: 30, required: true, help: 'Opens the request form.' },
        { id: 'home.secondaryLabel', type: 'text', label: 'Second link', default: 'Count your plates', maxLength: 30 },
        { id: 'home.secondaryLink', type: 'link', label: 'Second link goes to', default: '#the-pass', allow: ['path', 'anchor'] },
      ],
    },
    {
      id: 'pass',
      label: 'The Pass',
      description: 'The plate counter on the home page and the service pages. Visitors choose how the food is served, set their guests and dietary counts, see them as plates, and open the request with those numbers. The six styles and the counter are fixed; the words and photos for each style are yours.',
      fields: [
        { id: 'pass.show', type: 'toggle', label: 'Show the Pass', default: true },
        { id: 'pass.title', type: 'text', label: 'Title', default: 'Count the plates before you ask.', maxLength: 60 },
        { id: 'pass.intro', type: 'longText', label: 'Introduction', default: 'In a kitchen, the pass is where every plate is checked before it goes out. Here it is where you count yours: choose how the food is served, set your numbers, and see them as plates.', maxLength: 300 },
        { id: 'pass.footnote', type: 'text', label: 'Small print', default: 'Counts and kinds only — never guests’ names or medical details. Final numbers usually come about two weeks before the day.', maxLength: 160 },
        ...styleFields,
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'home.servicesTitle', type: 'text', label: 'Services: title', default: 'What we cook for', maxLength: 60 },
        { id: 'home.servicesIntro', type: 'longText', label: 'Services: introduction', default: 'Six kinds of occasion, each with its own questions, so the request asks only what we need for yours.', maxLength: 300 },
        { id: 'diet.title', type: 'text', label: 'Dietary needs: title', default: 'Every need counted, none promised away.', maxLength: 70 },
        { id: 'diet.intro', type: 'longText', label: 'Dietary needs: introduction', default: 'Dietary needs and allergies are the part of catering we take most seriously — and the part where being plain matters most.', maxLength: 300 },
        {
          id: 'diet.items',
          type: 'list',
          label: 'Dietary needs: how you handle them',
          itemLabel: 'Point',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 320 },
          ],
          default: [
            { title: 'Counts and kinds, not names', body: 'Tell us how many and what kind — about 6 vegetarian, 2 gluten-free. Names and seating come nearer the day, from you or your planner, never through a website form.' },
            { title: 'Every allergy talked through', body: 'Before the menu is final we go through each allergy with you: what it is, how serious it is, and what we would change for it.' },
            { title: 'Plain about what we can’t promise', body: 'Like most kitchens, ours uses nuts, gluten, milk, sesame and the other major allergens. We keep dietary food apart wherever we can and tell you where we can’t, so we never call a dish allergen-free.' },
            { title: 'Labelled on the day', body: 'Every dish carries what is in it, and the people serving it know. Dietary plates, trays and boards go out on their own.' },
          ],
        },
        { id: 'home.workTitle', type: 'text', label: 'Examples: title', default: 'Tables, trays and boards', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Examples: introduction', default: 'How food can be laid out and served — from a long table in a garden to bites carried round on slate.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How it works: title', default: 'From your numbers to the last plate cleared', maxLength: 70 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How it works: steps',
          itemLabel: 'Step',
          maxItems: 5,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'You send the numbers', body: 'The occasion, roughly how many, the dietary counts and how you would like it served. A few minutes, and it commits you to nothing.' },
            { title: 'A conversation', body: 'A call about the food, the place and the kitchen there — for a wedding, often a visit.' },
            { title: 'A written menu and quote', body: 'What we would cook and serve, and what it costs, to read in your own time. Nothing is booked until you accept it in writing.' },
            { title: 'Final numbers', body: 'About two weeks before, the final guest count and every dietary need and allergy, confirmed with you.' },
            { title: 'The day', body: 'We arrive, cook, serve and clear away.' },
          ],
        },
        { id: 'home.plainTitle', type: 'text', label: 'Good to know: title', default: 'Good to know', maxLength: 60 },
        {
          id: 'home.plainItems',
          type: 'list',
          label: 'Good to know',
          itemLabel: 'Note',
          maxItems: 6,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 70, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'A preferred date is not a confirmed booking', body: 'Telling us a date holds nothing. A date is booked only once you have accepted a written quote — and a venue’s date only once the venue has confirmed it.' },
            { title: 'Nothing is ordered or paid here', body: 'This website asks for a menu and a quote. Prices and payments are agreed in writing, never taken through the website.' },
            { title: 'A quote, not a price list', body: 'Every menu is written for its event, so the price is in the quote, not on the website.' },
            { title: 'Ask for our paperwork', body: 'Venues often ask a caterer for its food business registration, hygiene records and insurance. Ask us and we will send them.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us how many, and we will write the menu.', maxLength: 80 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'A request is not a booking. It starts a conversation and a written quote; you decide once you have read it.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'A kitchen that cooks for a crowd — and counts.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'We cook for weddings, parties, work events and dinners at home — small suppers and large receptions, in kitchens of every size.', maxLength: 400 },
        {
          id: 'about.body',
          type: 'longText',
          label: 'Text',
          default:
            'Catering is cooking for a number you only roughly know yet, in a kitchen that is not yours, for people you have not met. So we start with the numbers — how many, how many with dietary needs, how it should be served and what the place has — and write the menu after.\n\nWe cook with what is in season, write every menu for its event and put everything in writing: the menu, the quote, the final numbers and every allergy. On the day, the people who planned the food are the people cooking and serving it.',
          maxLength: 2000,
        },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '4:5, portrait', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Numbers first', body: 'The menu follows the count, the dietary needs and the place — not the other way round.' },
            { title: 'Written down', body: 'The menu, the quote, the final numbers and every allergy, in writing, before the day.' },
            { title: 'Plain about allergies', body: 'We say what we can keep apart and what we can’t, rather than promise what no shared kitchen can.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we cook', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'These are the places we cook in most often. Somewhere further? Ask anyway — we will say straight away whether we can.', maxLength: 400 },
        { id: 'areas.image', type: 'image', label: 'Photo', default: null, aspect: '2:1, landscape', help: 'Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to a menu and a quote is the request form. For anything else — a question, or a date that is very close — call or email.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 9 am to 5 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Questions', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'If I give you a date, is it booked?', answer: 'No — a preferred date is not a confirmed booking. It tells us what you have in mind and lets us say whether we are free. A date is booked only once you have accepted a written quote.' },
            { question: 'How do you handle allergies?', answer: 'We go through each allergy with you before the menu is final, keep dietary food apart wherever our kitchen can, label every dish, and tell you plainly what we can’t promise. Our kitchen uses the major allergens, so we never describe food as allergen-free. Please don’t send guests’ medical details through this website — we talk them through properly.' },
            { question: 'What is the difference between canapés and bowl food?', answer: 'A canapé is a bite or two; bowl food is a small bowl of a proper dish, eaten with a fork. Canapés suit a drink before a meal; bowl food can be the meal. The Pass on the home page compares all six ways of serving.' },
            { question: 'Does the venue need a kitchen?', answer: 'Not always. A full kitchen is easiest and a small kitchen or a prep room is often enough. With no kitchen at all we bring our own set-up, which needs space and power — we check that with you, or on a visit.' },
            { question: 'When do you need final numbers?', answer: 'Usually about two weeks before the day, with every dietary need confirmed. Until then, rough numbers are fine.' },
            { question: 'Do you do tastings?', answer: 'For weddings, usually once the menu has taken shape. For other events, ask us.' },
            { question: 'Can you bring staff, drinks and tableware?', answer: 'If you would like them: serving staff, a bar team, plates, glasses, cutlery and linen. Each is set out in the quote.' },
            { question: 'Are you registered and insured?', answer: 'Ask us and we will send our food business registration, hygiene records and insurance details in writing — venues often ask for them too.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a request through this website, we receive what you enter: your name, your email address and/or phone number, the area where the event might be, your answers about it (the occasion, roughly how many guests, how many with dietary needs as counts and kinds, how you would like the food served, a preferred date and the venue) and any notes. We use them only to reply to you and to prepare a menu and a quote.\n\nWe do not ask for payment details, or for the names, health or medical details of your guests — please do not put them in the notes. Allergies are talked through with you directly before the menu is final.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and the request form does not save what you type in your browser.\n\nWe keep requests for as long as we need them to reply, to prepare a quote and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Food for the whole table, counted to the plate.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.instagram', type: 'link', label: 'Instagram address', default: '', allow: ['https'], help: 'Optional: https://www.instagram.com/…' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Event catering for weddings, parties, work events, food after a funeral, dinners at home and delivered platters — canapés, bowl food, sharing dishes, plated meals, buffets and grazing boards.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;
