import { useState, type ReactNode } from 'react';
import { currencyExponent, formatMoney, type Business, type ProjectImage, type ProjectSummary, type Service } from '@profitstudio/service-business-engine';
import { useHref, useMounted, useSite } from '../site/context';
import { coverImage, emphasis, imagePairs, list, monthLabel, paragraphs, text } from '../site/model';
import type { StyleId } from '../site/pass';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture, MediaPicture } from './Picture';

/** The bundled photograph for each of the six default services (used until the owner uploads one). */
export const SERVICE_PHOTOS: Record<string, PhotoId> = {
  weddings: 'table-in-the-sun',
  celebrations: 'feast-with-oysters',
  'work-events': 'breakfast-spread',
  'after-a-funeral': 'tea-and-cake',
  'dinners-at-home': 'dinner-for-eight',
  'delivered-platters': 'crudites-platter',
};

/** The way each default service is most often served: the Pass on its page starts there. */
export const SERVICE_STYLES: Record<string, StyleId> = {
  weddings: 'sharing',
  celebrations: 'canapes',
  'work-events': 'bowl-food',
  'after-a-funeral': 'buffet',
  'dinners-at-home': 'plated',
  'delivered-platters': 'grazing',
};

export function ServiceImage({ service, sizes, priority, className }: { service: Service; sizes: string; priority?: boolean; className?: string }) {
  if (service.image) return <MediaPicture image={service.image} sizes={sizes} priority={priority} className={className} />;
  const bundled = SERVICE_PHOTOS[service.slug];
  return bundled ? <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} /> : <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
}

/** "From £450", or null without a price or a currency. */
export function priceOf(service: Service, business: Business): string | null {
  if (service.startingPriceMinor === null || !business.currency) return null;
  const major = service.startingPriceMinor / 10 ** currencyExponent(business.currency);
  const label = Number.isInteger(major)
    ? new Intl.NumberFormat(business.locale || 'en-GB', { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(major)
    : formatMoney(service.startingPriceMinor, business.currency, business.locale);
  return `From ${label}`;
}

/** "Food for the whole table, *counted to the plate.*" → the asterisked words set apart. */
export function Headline({ text: value }: { text: string }) {
  return (
    <>
      {emphasis(value).map((part, i) => (part.em ? <em key={i}>{part.text}</em> : <span key={i}>{part.text}</span>))}
    </>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow">
      <span className="eyebrow-dot" aria-hidden="true" />
      {children}
    </p>
  );
}

/** The services laid out like plates on a table: a round photograph, the name, what it is. */
export function ServicePlates({ services, headingLevel = 3 }: { services: Service[]; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const H = headingLevel === 2 ? 'h2' : 'h3';
  if (!services.length) return <p className="empty">Services will appear here once they are published.</p>;
  return (
    <ul className="service-plates">
      {services.map((s) => (
        <li key={s.slug} className="service-plate">
          <a className="service-plate-link" href={href(`/services/${s.slug}/`)}>
            <span className="service-plate-photo">
              <ServiceImage service={s} sizes="(min-width: 64em) 260px, (min-width: 40em) 200px, 112px" />
            </span>
            <H className="display service-plate-name">{s.name}</H>
          </a>
          {s.summary ? <p className="service-plate-summary">{s.summary}</p> : null}
          <p className="service-plate-price">{priceOf(s, data.business) ?? s.priceNote ?? 'A written menu and quote'}</p>
        </li>
      ))}
    </ul>
  );
}

const sentenceCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export function ProjectMeta({ project }: { project: ProjectSummary }) {
  const { data } = useSite();
  const month = monthLabel(project.completedMonth, data.business.locale);
  const parts = [project.place, month].filter(Boolean);
  return parts.length ? <p className="meta">{parts.join(' · ')}</p> : null;
}

export function ProjectTile({ project, sizes, large = false, headingLevel = 3 }: { project: ProjectSummary; sizes: string; large?: boolean; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const cover = coverImage(project);
  const hasPair = imagePairs(project.images).pairs.length > 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`project-tile${large ? ' project-tile--large' : ''}`}>
      <a href={href(`/projects/${project.slug}/`)} className="project-tile-link">
        <div className="project-tile-image">
          {cover ? <MediaPicture image={cover} sizes={sizes} alt="" /> : <div className="picture-blank" aria-hidden="true" />}
          <span className="project-tile-tags" aria-hidden="true">
            {hasPair ? <span className="tag">Before / after</span> : null}
            {data.mode !== 'live' ? <span className="tag">Demonstration</span> : null}
          </span>
        </div>
        <Heading className="display project-tile-title">{project.title}</Heading>
      </a>
      {project.summary ? <p className="project-tile-summary">{sentenceCase(project.summary.replace(/^Example:\s*/, ''))}</p> : null}
      <ProjectMeta project={project} />
      {project.services.length ? <p className="project-tile-services">{project.services.map((s) => s.name).join(' · ')}</p> : null}
    </article>
  );
}

/**
 * Before and after, side by side as built. Once the page is interactive it
 * becomes one frame with a slider (a native range input: keyboard and
 * screen reader friendly). Only for a genuine pair the owner uploads.
 */
export function BeforeAfter({ before, after, sizes }: { before: ProjectImage; after: ProjectImage; sizes: string }) {
  const mounted = useMounted();
  const [split, setSplit] = useState(50);
  if (!mounted) {
    return (
      <div className="before-after before-after--static">
        <figure>
          <MediaPicture image={before} sizes={sizes} />
          <figcaption>Before</figcaption>
        </figure>
        <figure>
          <MediaPicture image={after} sizes={sizes} />
          <figcaption>After</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <figure className="before-after before-after--slider" style={{ ['--split' as string]: `${split}%` }}>
      <div className="before-after-frame">
        <MediaPicture image={after} sizes={sizes} className="before-after-after" />
        <MediaPicture image={before} sizes={sizes} className="before-after-before" />
        <span className="before-after-label before-after-label--before" aria-hidden="true">
          Before
        </span>
        <span className="before-after-label before-after-label--after" aria-hidden="true">
          After
        </span>
        <span className="before-after-handle" aria-hidden="true" />
      </div>
      <label className="before-after-control">
        <span className="visually-hidden">Compare before and after: percentage of the before photo shown</span>
        <input type="range" min={0} max={100} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-valuetext={`${split}% before, ${100 - split}% after`} />
      </label>
      <figcaption className="visually-hidden">
        Before: {before.alt}. After: {after.alt}.
      </figcaption>
    </figure>
  );
}

/** How it works: plates along a counter, one per step. */
export function Process({ eyebrow }: { eyebrow?: string }) {
  const { data } = useSite();
  const steps = list<{ title?: string; body?: string }>(data.values, 'process.steps').filter((s) => (s.title ?? '').trim());
  if (!steps.length) return null;
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="section-head">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2 id="process-title" className="display section-title">
          {text(data.values, 'process.title') || 'From your numbers to the last plate cleared'}
        </h2>
      </div>
      <ol className={`process-steps process-steps--${steps.length}`}>
        {steps.map((s, i) => (
          <li key={i} className="process-step">
            <span className="process-plate display" aria-hidden="true">
              {i + 1}
            </span>
            <h3 className="process-step-title">{s.title}</h3>
            {s.body ? <p>{s.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** How dietary needs and allergies are handled, in plain words (counts, not names; no promises a kitchen can't keep). */
export function DietNotes({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const v = data.values;
  const items = list<{ title?: string; body?: string }>(v, 'diet.items').filter((i) => (i.title ?? '').trim());
  if (!items.length) return null;
  const H = headingLevel === 2 ? 'h2' : 'h3';
  // A count, another need, the fourteen major allergens, a label: one plate each.
  const marks = ['6', '+', '14', 'V'];
  return (
    <section className="section diet" id="dietary-needs" aria-labelledby="diet-title">
      <div className="diet-head">
        <Eyebrow>Dietary needs and allergies</Eyebrow>
        <H id="diet-title" className="display section-title">
          {text(v, 'diet.title') || 'Every need counted, none promised away.'}
        </H>
        {text(v, 'diet.intro') ? <p className="section-intro">{text(v, 'diet.intro')}</p> : null}
      </div>
      <ol className="diet-list">
        {items.map((item, i) => (
          <li key={i} className="diet-item">
            <span className={`plate plate--diet plate--diet-${i % 4}`} aria-hidden="true">
              {marks[i % 4]}
            </span>
            <h3 className="diet-item-title">{item.title}</h3>
            {item.body ? <p>{item.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Good to know: what a request is and is not (a preferred date is not a confirmed booking; nothing paid here…). */
export function GoodToKnow({ compact = false }: { compact?: boolean }) {
  const { data } = useSite();
  const items = list<{ title?: string; body?: string }>(data.values, 'home.plainItems').filter((i) => (i.title ?? '').trim());
  if (!items.length) return null;
  const id = compact ? 'good-to-know-aside' : 'good-to-know-title';
  return (
    <section className={`good-to-know${compact ? ' good-to-know--compact' : ''}`} aria-labelledby={id}>
      <h2 id={id} className={compact ? 'aside-title' : 'display good-to-know-title'}>
        {text(data.values, 'home.plainTitle') || 'Good to know'}
      </h2>
      <dl className="good-to-know-list">
        {items.map((i, n) => (
          <div key={n}>
            <dt>{i.title}</dt>
            {i.body ? <dd>{i.body}</dd> : null}
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Faq({ headingId = 'faq-title' }: { headingId?: string }) {
  const { data } = useSite();
  const items = list<{ question?: string; answer?: string }>(data.values, 'faq.items').filter((q) => (q.question ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section faq" aria-labelledby={headingId}>
      <div className="section-head">
        <h2 id={headingId} className="display section-title">
          {text(data.values, 'faq.title') || 'Questions'}
        </h2>
      </div>
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i} className="faq-item">
            <summary>{q.question}</summary>
            {paragraphs(q.answer ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

/** The closing call, on the dark ground: a row of plates, the title, the button. */
export function ClosingBand({ title, body, service }: { title?: string; body?: string; service?: string }) {
  const { data } = useSite();
  const href = useHref();
  const heading = title ?? text(data.values, 'home.closingTitle');
  const lead = body ?? text(data.values, 'home.closingBody');
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing-inner">
        <span className="closing-plates" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className={i === 6 ? 'plate plate--closing plate--closing-mark' : 'plate plate--closing'} />
          ))}
        </span>
        <h2 id="closing-title" className="display closing-title">
          {heading || 'Tell us how many, and we will write the menu.'}
        </h2>
        <div className="closing-side">
          {lead ? <p>{lead}</p> : null}
          <a className="button button--shell button--large" href={href(service ? `/quote/?service=${encodeURIComponent(service)}` : '/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Start a request'}
          </a>
        </div>
      </div>
    </section>
  );
}

export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: ReactNode; title: ReactNode; intro?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h1 className="display page-title">{title}</h1>
      {intro ? <p className="page-intro">{intro}</p> : null}
      {children}
    </header>
  );
}
