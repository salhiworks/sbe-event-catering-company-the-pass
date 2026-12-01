import { useHref, useSite } from '../site/context';
import { image, text } from '../site/model';
import { Headline } from './Blocks';
import { BundledPicture, MediaPicture } from './Picture';

/**
 * The six place settings of the bundled photograph, in percent of its 16:9
 * centre crop (the frame the hero shows from 48em up). They are marked only
 * on that photograph: an owner's own photo has its own table.
 */
const PLACES: Array<{ x: number; y: number; mark?: string }> = [
  { x: 21.5, y: 13 },
  { x: 51, y: 12 },
  { x: 74.5, y: 12.5, mark: 'V' },
  { x: 23.5, y: 78 },
  { x: 50.5, y: 79 },
  { x: 78, y: 79.5 },
];
/** Places in the top row carry their number on the side facing the middle of the table (the frame's edge would cut it). */
const TOP = 50;

export function Hero() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'home.heroImage');
  const eyebrow = text(v, 'home.eyebrow');
  const secondary = text(v, 'home.secondaryLabel');
  const caption = text(v, 'home.heroCaption');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-text">
        <div className="hero-head">
          {eyebrow ? (
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              {eyebrow}
            </p>
          ) : null}
          <h1 id="hero-title" className="display hero-title">
            <Headline text={text(v, 'home.headline') || 'Food for the whole table, *counted to the plate.*'} />
          </h1>
        </div>
        <div className="hero-side">
          {text(v, 'home.intro') ? <p className="hero-intro">{text(v, 'home.intro')}</p> : null}
          <div className="hero-actions">
            <a className="button button--accent button--large" href={href('/quote/')}>
              {text(v, 'home.primaryCta') || 'Start a request'}
            </a>
            {secondary ? (
              <a className="button button--line button--large" href={href(text(v, 'home.secondaryLink') || '#the-pass')}>
                {secondary}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <figure className={`hero-table${own ? ' hero-table--own' : ''}`}>
        <div className="hero-table-frame">
          {own ? (
            <MediaPicture image={own} sizes="100vw" priority className="hero-table-image" />
          ) : (
            <>
              <BundledPicture id="table-from-above" sizes="100vw" priority className="hero-table-image" />
              <span className="hero-places" aria-hidden="true">
                {PLACES.map((p, i) => (
                  <span key={i} className={`hero-place${p.y < TOP ? ' hero-place--top' : ''}${p.mark ? ' hero-place--marked' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }}>
                    <span className="hero-place-no">{i + 1}</span>
                    {p.mark ? <span className="hero-place-mark">{p.mark}</span> : null}
                  </span>
                ))}
              </span>
            </>
          )}
        </div>
        {caption ? <figcaption className="hero-caption">{caption}</figcaption> : null}
      </figure>
    </section>
  );
}
