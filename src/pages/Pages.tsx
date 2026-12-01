import { useState } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { image, imagePairs, list, monthLabel, paragraphs, splitDescription, text } from '../site/model';
import { BundledPicture, MediaPicture } from '../components/Picture';
import { BeforeAfter, ClosingBand, DietNotes, Eyebrow, Faq, GoodToKnow, PageHead, Process, ProjectTile, SERVICE_STYLES, ServiceImage, ServicePlates, priceOf } from '../components/Blocks';
import { Hero } from '../components/Hero';
import { ThePass } from '../components/ThePass';
import { telHref } from '../components/Layout';

/** Service areas as a row of place cards: the name, then its postcode districts. */
function AreaList({ headingId }: { headingId?: string }) {
  const { data } = useSite();
  if (!data.areas.length) return null;
  return (
    <ul className="area-list" aria-labelledby={headingId}>
      {data.areas.map((a) => (
        <li key={a.name}>
          <span className="area-name">{a.name}</span>
          {a.postcodePrefixes.length ? <span className="area-codes">{a.postcodePrefixes.join(' · ')}</span> : null}
        </li>
      ))}
    </ul>
  );
}

// ---- Home -------------------------------------------------------------------

export function HomePage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const featured = data.projects.filter((p) => p.featured);
  const work = (featured.length ? featured : data.projects).slice(0, 3);
  return (
    <>
      <Hero />
      <ThePass />
      <section className="section services-home" id="services" aria-labelledby="services-title">
        <div className="section-head section-head--split">
          <div>
            <Eyebrow>Services</Eyebrow>
            <h2 id="services-title" className="display section-title">
              {text(v, 'home.servicesTitle') || 'What we cook for'}
            </h2>
          </div>
          {text(v, 'home.servicesIntro') ? <p className="section-intro">{text(v, 'home.servicesIntro')}</p> : null}
        </div>
        <ServicePlates services={data.services} />
        <p className="section-more">
          <a className="link-arrow" href={href('/services/')}>
            Every service in full
          </a>
        </p>
      </section>
      <DietNotes />
      {work.length ? (
        <section className="section work" id="examples" aria-labelledby="work-title">
          <div className="section-head section-head--split">
            <div>
              <Eyebrow>Examples</Eyebrow>
              <h2 id="work-title" className="display section-title">
                {text(v, 'home.workTitle') || 'Tables, trays and boards'}
              </h2>
            </div>
            {text(v, 'home.workIntro') ? <p className="section-intro">{text(v, 'home.workIntro')}</p> : null}
          </div>
          <div className={`work-grid work-grid--${work.length}`}>
            {work.map((p, i) => (
              <ProjectTile key={p.slug} project={p} large={i === 0} sizes={i === 0 ? '(min-width: 64em) 56vw, 100vw' : '(min-width: 64em) 34vw, 100vw'} />
            ))}
          </div>
          {data.projects.length > work.length ? (
            <p className="section-more">
              <a className="link-arrow" href={href('/projects/')}>
                All examples
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
      <Process eyebrow="How it works" />
      <section className="section know-areas" aria-label="Good to know, and where we cook">
        <GoodToKnow />
        {data.areas.length ? (
          <div className="home-areas">
            <h2 id="home-areas-title" className="display home-areas-title">
              {text(v, 'areas.title') || 'Where we cook'}
            </h2>
            <AreaList headingId="home-areas-title" />
            <a className="link-arrow" href={href('/areas/')}>
              Service areas
            </a>
          </div>
        ) : null}
      </section>
      <ClosingBand />
    </>
  );
}

// ---- Services ---------------------------------------------------------------

function ServiceRow({ index }: { index: number }) {
  const { data } = useSite();
  const href = useHref();
  const service = data.services[index]!;
  const price = priceOf(service, data.business);
  const { included } = splitDescription(service.description);
  return (
    <article className={`service-row${index % 2 ? ' service-row--flip' : ''}`}>
      <div className="service-row-photo">
        <ServiceImage service={service} sizes="(min-width: 64em) 380px, (min-width: 40em) 300px, 240px" />
      </div>
      <div className="service-row-text">
        <h2 className="display service-row-title">
          <a href={href(`/services/${service.slug}/`)}>{service.name}</a>
        </h2>
        {service.summary ? <p className="service-row-summary">{service.summary}</p> : null}
        {included.length ? (
          <ul className="ticks">
            {included.slice(0, 4).map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        ) : null}
        <dl className="spec">
          {price ? (
            <div>
              <dt>Price</dt>
              <dd>{price}</dd>
            </div>
          ) : null}
          {service.priceNote ? (
            <div>
              <dt>How it is priced</dt>
              <dd>{service.priceNote}</dd>
            </div>
          ) : null}
        </dl>
        <a className="link-arrow" href={href(`/services/${service.slug}/`)}>
          More about {service.name.toLowerCase()}
        </a>
      </div>
    </article>
  );
}

export function ServicesPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow="Services" title={text(data.values, 'home.servicesTitle') || 'What we cook for'} intro={text(data.values, 'home.servicesIntro')} />
      <div className="service-rows">
        {data.services.map((s, i) => (
          <ServiceRow key={s.slug} index={i} />
        ))}
        {!data.services.length ? <p className="empty">Services will appear here once they are published.</p> : null}
      </div>
      <ThePass />
      <Process />
      <Faq />
      <ClosingBand />
    </>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const service = data.services.find((s) => s.slug === slug);
  if (!service) return <NotFoundPage />;
  const price = priceOf(service, data.business);
  const { prose, included } = splitDescription(service.description);
  const related = data.projects.filter((p) => p.services.some((s) => s.slug === slug)).slice(0, 3);
  const others = data.services.filter((s) => s.slug !== slug);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/services/')}>Services</a>
          </li>
          <li aria-current="page">{service.name}</li>
        </ol>
      </nav>
      <section className="service-hero" aria-labelledby="service-title">
        <div className="service-hero-text">
          <Eyebrow>{text(data.values, 'brand.descriptor') || 'Services'}</Eyebrow>
          <h1 id="service-title" className="display page-title">
            {service.name}
          </h1>
          {service.summary ? <p className="page-intro">{service.summary}</p> : null}
          <dl className="spec spec--large">
            {price ? (
              <div>
                <dt>Price</dt>
                <dd>{price}</dd>
              </div>
            ) : null}
            {service.priceNote ? (
              <div>
                <dt>How it is priced</dt>
                <dd>{service.priceNote}</dd>
              </div>
            ) : null}
          </dl>
          <a className="button button--accent button--large" href={href(`/quote/?service=${encodeURIComponent(service.slug)}`)}>
            Ask about {service.name.toLowerCase()}
          </a>
        </div>
        <div className="service-hero-photo">
          <ServiceImage service={service} sizes="(min-width: 82em) 520px, (min-width: 48em) 42vw, 86vw" priority />
        </div>
      </section>
      {prose.length || included.length ? (
        <section className="section service-body" aria-label={`About ${service.name.toLowerCase()}`}>
          <div className="prose prose--large">
            {prose.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {included.length ? (
            <div className="included">
              <h2 className="included-title">Included</h2>
              <ul className="ticks">
                {included.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
      <ThePass service={service.slug} initialStyle={SERVICE_STYLES[service.slug]} />
      {related.length ? (
        <section className="section work" aria-labelledby="related-title">
          <div className="section-head">
            <h2 id="related-title" className="display section-title">
              {service.name}: examples
            </h2>
          </div>
          <div className="project-grid">
            {related.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 30vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      {others.length ? (
        <section className="section services-home services-home--others" aria-labelledby="others-title">
          <div className="section-head">
            <h2 id="others-title" className="display section-title">
              We also cook for
            </h2>
          </div>
          <ServicePlates services={others} />
        </section>
      ) : null}
      <ClosingBand service={service.slug} />
    </>
  );
}

// ---- Projects ---------------------------------------------------------------

export function ProjectsPage() {
  const { data } = useSite();
  const mounted = useMounted();
  const [filter, setFilter] = useState<string | null>(null);
  const used = data.services.filter((s) => data.projects.some((p) => p.services.some((ps) => ps.slug === s.slug)));
  const shown = filter ? data.projects.filter((p) => p.services.some((s) => s.slug === filter)) : data.projects;
  return (
    <>
      <PageHead eyebrow="Examples" title={text(data.values, 'home.workTitle') || 'Tables, trays and boards'} intro={text(data.values, 'home.workIntro')} />
      {mounted && used.length > 1 ? (
        <div className="filters" role="group" aria-label="Show examples by service">
          <button type="button" className="chip" aria-pressed={filter === null} onClick={() => setFilter(null)}>
            All
          </button>
          {used.map((s) => (
            <button key={s.slug} type="button" className="chip" aria-pressed={filter === s.slug} onClick={() => setFilter(s.slug)}>
              {s.name}
            </button>
          ))}
        </div>
      ) : null}
      <p className="visually-hidden" role="status">
        {mounted ? `${shown.length} ${shown.length === 1 ? 'example' : 'examples'} shown` : ''}
      </p>
      {shown.length ? (
        <div className="project-grid project-grid--page">
          {shown.map((p) => (
            <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" headingLevel={2} />
          ))}
        </div>
      ) : (
        <p className="empty">Examples will appear here once they are published.</p>
      )}
      <ClosingBand />
    </>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const project = data.project && data.project.slug === slug ? data.project : null;
  const summary = data.projects.find((p) => p.slug === slug);
  if (!project) {
    // Published after the last build and still loading — or not published at all.
    return summary ? <LoadingPage /> : <NotFoundPage />;
  }
  const { pairs, others } = imagePairs(project.images);
  const cover = pairs[0]?.after ?? others[0] ?? null;
  const gallery = pairs.length ? others : others.slice(1);
  const month = monthLabel(project.completedMonth, data.business.locale);
  const more = data.projects.filter((p) => p.slug !== slug).slice(0, 3);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/projects/')}>Examples</a>
          </li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>
      <section className="project-hero" aria-labelledby="project-title">
        <div className="project-hero-text">
          <h1 id="project-title" className="display page-title">
            {project.title}
          </h1>
          {project.summary ? <p className="page-intro">{project.summary}</p> : null}
          {data.mode !== 'live' ? <p className="demo-note">Demonstration example — stock photographs, not this business's own work.</p> : null}
        </div>
        {cover ? <MediaPicture image={cover} sizes="(min-width: 64em) 60vw, 100vw" priority className="project-cover" /> : null}
      </section>
      <section className="section project-body" aria-label="The example">
        <div className="prose prose--large">
          {paragraphs(project.story ?? '').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <dl className="spec spec--column">
          {project.place ? (
            <div>
              <dt>Place</dt>
              <dd>{project.place}</dd>
            </div>
          ) : null}
          {month ? (
            <div>
              <dt>Month</dt>
              <dd>{month}</dd>
            </div>
          ) : null}
          {project.services.length ? (
            <div>
              <dt>Services</dt>
              <dd>
                <ul className="plain-list">
                  {project.services.map((s) => (
                    <li key={s.slug}>
                      <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      </section>
      {pairs.length ? (
        <section className="section" aria-labelledby="before-after-title">
          <div className="section-head">
            <h2 id="before-after-title" className="display section-title">
              Before and after
            </h2>
          </div>
          {pairs.map((pair, i) => (
            <BeforeAfter key={i} before={pair.before} after={pair.after} sizes="(min-width: 80em) 1200px, 100vw" />
          ))}
        </section>
      ) : null}
      {gallery.length ? (
        <section className="section" aria-label="More photographs">
          <div className={`gallery gallery--${Math.min(gallery.length, 3)}`}>
            {gallery.map((img, i) => (
              <MediaPicture key={i} image={img} sizes="(min-width: 64em) 44vw, 100vw" className="gallery-image" />
            ))}
          </div>
        </section>
      ) : null}
      {more.length ? (
        <section className="section work" aria-labelledby="more-title">
          <div className="section-head">
            <h2 id="more-title" className="display section-title">
              More examples
            </h2>
          </div>
          <div className="project-grid">
            {more.map((p) => (
              <ProjectTile key={p.slug} project={p} sizes="(min-width: 64em) 30vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- About, areas, contact, privacy -----------------------------------------

export function AboutPage() {
  const { data } = useSite();
  const v = data.values;
  const own = image(v, 'about.image');
  const principles = list<{ title?: string; body?: string }>(v, 'about.principles').filter((p) => (p.title ?? '').trim());
  return (
    <>
      <PageHead eyebrow="About" title={text(v, 'about.title')} intro={text(v, 'about.intro')} />
      <section className="section about-body" aria-label="About the business">
        <div className="about-photo">
          {own ? <MediaPicture image={own} sizes="(min-width: 64em) 40vw, 100vw" /> : <BundledPicture id="grating-over-plates" sizes="(min-width: 64em) 40vw, 100vw" />}
        </div>
        <div className="prose prose--large">
          {paragraphs(text(v, 'about.body')).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>
      {principles.length ? (
        <section className="section principles-section" aria-labelledby="principles-title">
          <div className="section-head">
            <h2 id="principles-title" className="display section-title">
              How we work
            </h2>
          </div>
          <ol className="principles">
            {principles.map((p, i) => (
              <li key={i}>
                <span className="process-plate display" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{p.title}</h3>
                {p.body ? <p>{p.body}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <DietNotes />
      <section className="section know-areas know-areas--single" aria-label="Good to know">
        <GoodToKnow />
      </section>
      <ClosingBand />
    </>
  );
}

export function AreasPage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'areas.image');
  return (
    <>
      <PageHead eyebrow="Areas" title={text(v, 'areas.title') || 'Where we cook'} intro={text(v, 'areas.intro')} />
      <div className="wide-image">
        {own ? <MediaPicture image={own} sizes="(min-width: 90em) 1360px, 100vw" priority /> : <BundledPicture id="supper-laid" sizes="(min-width: 90em) 1360px, 100vw" priority />}
      </div>
      <section className="section areas-section" aria-labelledby="area-list-title">
        <div className="section-head">
          <h2 id="area-list-title" className="display section-title">
            Areas and postcode districts
          </h2>
        </div>
        {data.areas.length ? <AreaList headingId="area-list-title" /> : <p className="empty">Ask us whether we cook in your area.</p>}
        <p className="section-more">
          <a className="link-arrow" href={href('/quote/')}>
            Somewhere else? Ask anyway
          </a>
        </p>
      </section>
      <ClosingBand />
    </>
  );
}

export function ContactPage() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const hours = text(data.values, 'contact.hours');
  return (
    <>
      <PageHead eyebrow="Contact" title="Get in touch" intro={text(data.values, 'contact.intro')} />
      <section className="section contact-grid" aria-label="Ways to reach us">
        <div className="contact-card">
          <h2 className="display contact-card-title">{text(data.values, 'home.primaryCta') || 'Start a request'}</h2>
          <p>The occasion, roughly how many, how many with dietary needs, and how you would like it served. It is not a booking — a preferred date is not a confirmed booking until a quote is agreed in writing.</p>
          <a className="button button--accent button--large" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Start a request'}
          </a>
        </div>
        <dl className="spec spec--column contact-details">
          {b.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </dd>
            </div>
          ) : null}
          {b.email ? (
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </dd>
            </div>
          ) : null}
          {b.messagingUrl ? (
            <div>
              <dt>Message</dt>
              <dd>
                <a href={b.messagingUrl} rel="noopener">
                  Send a message
                </a>
              </dd>
            </div>
          ) : null}
          {b.address ? (
            <div>
              <dt>Address</dt>
              <dd>{b.address}</dd>
            </div>
          ) : null}
          {hours ? (
            <div>
              <dt>Hours</dt>
              <dd>{hours}</dd>
            </div>
          ) : null}
        </dl>
        <div className="contact-photo">
          <BundledPicture id="crudites-platter" sizes="(min-width: 64em) 300px, 60vw" />
        </div>
      </section>
      <Faq />
    </>
  );
}

export function PrivacyPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead eyebrow="Privacy" title="Privacy and your request" />
      <section className="section narrow prose" aria-label="Privacy">
        {data.mode !== 'live' ? <p className="demo-note">This is a demonstration website: requests sent here are not sent to anyone, and nothing leaves your browser.</p> : null}
        {paragraphs(text(data.values, 'privacy.body')).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { data } = useSite();
  const href = useHref();
  return (
    <>
      <PageHead eyebrow="404 · Not on the pass" title="Page not found" intro="This page never left the kitchen — it may have moved, or the address may have a typing mistake." />
      <section className="section narrow" aria-label="Where to go next">
        <ul className="plain-list link-list">
          <li>
            <a className="link-arrow" href={href('/')}>
              Home
            </a>
          </li>
          <li>
            <a className="link-arrow" href={href('/services/')}>
              Services
            </a>
          </li>
          {data.projects.length ? (
            <li>
              <a className="link-arrow" href={href('/projects/')}>
                Examples
              </a>
            </li>
          ) : null}
          <li>
            <a className="link-arrow" href={href('/contact/')}>
              Contact
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

export function LoadingPage() {
  return (
    <section className="section narrow loading" aria-busy="true">
      <p role="status">Loading…</p>
    </section>
  );
}

