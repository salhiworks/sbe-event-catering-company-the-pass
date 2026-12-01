import { useMounted, useSite } from '../site/context';
import { text } from '../site/model';
import { Faq, PageHead } from '../components/Blocks';
import { telHref } from '../components/Layout';
import { BundledPicture } from '../components/Picture';
import { QuoteForm, QuoteSkeleton } from '../quote/QuoteForm';

export function QuotePage() {
  const { data, env } = useSite();
  const mounted = useMounted();
  const b = data.business;
  return (
    <>
      <PageHead
        eyebrow={text(data.values, 'home.primaryCta') || 'Start a request'}
        title="Tell us how many, and how you’d like it served"
        intro="The occasion, roughly how many guests, how many of them have dietary needs, how you see the food served and where it will be — about four minutes. Rough answers are fine: we talk before anything is quoted."
      />
      <div className="quote-layout">
        <div className="quote-main">
          {mounted && env.engine ? (
            <QuoteForm engine={env.engine} turnstileSiteKey={env.turnstileSiteKey ?? null} />
          ) : (
            <div className="quote-card" aria-busy="true">
              <QuoteSkeleton className="js-only" />
              <p className="js-only visually-hidden" role="status">
                Loading the form…
              </p>
              <div className="nojs-only">
                <p>The request form needs JavaScript, which is switched off in this browser.</p>
                {b.phone || b.email ? (
                  <p>
                    You can ask for a menu and a quote by {b.phone ? <a href={telHref(b.phone)}>phone ({b.phone})</a> : null}
                    {b.phone && b.email ? ' or ' : null}
                    {b.email ? <a href={`mailto:${b.email}`}>email ({b.email})</a> : null}. Tell us the occasion, roughly how many guests, how many have dietary needs (counts and kinds — no names) and where it will be.
                  </p>
                ) : null}
              </div>
            </div>
          )}
        </div>
        <aside className="quote-aside" aria-label="About asking for a quote">
          <section>
            <h2 className="aside-title">A request, not a booking</h2>
            <p>Sending this form asks for a menu and a quote. Nothing is ordered, booked or paid — and a preferred date is not a confirmed booking.</p>
          </section>
          <section>
            <h2 className="aside-title">What happens next</h2>
            <ol className="next-steps">
              <li>We reply to talk through the food, the place and the kitchen there.</li>
              <li>You receive a written menu and quote.</li>
              <li>You decide. Final numbers and every allergy are confirmed nearer the day.</li>
            </ol>
          </section>
          <div className="aside-photo">
            <BundledPicture id="saucing-plates" sizes="(min-width: 64em) 320px, 100vw" />
          </div>
          {b.phone || b.email ? (
            <section>
              <h2 className="aside-title">Rather talk?</h2>
              <ul className="plain-list contact-alt">
                {b.phone ? (
                  <li>
                    <a href={telHref(b.phone)}>{b.phone}</a>
                  </li>
                ) : null}
                {b.email ? (
                  <li>
                    <a href={`mailto:${b.email}`}>{b.email}</a>
                  </li>
                ) : null}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
      <Faq headingId="quote-faq-title" />
    </>
  );
}
