// The Pass (src/site/pass.ts, DESIGN.md "The signature"). Built pages carry
// it in its starting state — every style's words readable, the counter laid
// for the starting numbers — so it is complete without JavaScript. In the
// browser the controls work: a style, the guests and the dietary counts, the
// plates redrawn, one sentence, and a link that opens the request with the
// numbers. It records nothing and sends nothing: the request form does that.
import { useState, type CSSProperties } from 'react';
import { useHref, useSite } from '../site/context';
import { flag, image, text } from '../site/model';
import { fitCounts, GUESTS, KINDS, plateSize, requestLink, sentence, START, STYLES, totalNeeds, type Counts, type KindId, type PassState, type StyleId } from '../site/pass';
import { BundledPicture, MediaPicture } from './Picture';

type Plate = KindId | 'none';

/** One plate per guest: the dietary ones first, kind by kind, then everyone else. */
function platesFor(state: PassState): Plate[] {
  const counts = fitCounts(state.guests, state.counts);
  const out: Plate[] = [];
  for (const k of KINDS) for (let i = 0; i < counts[k.id]; i++) out.push(k.id);
  while (out.length < state.guests) out.push('none');
  return out;
}

/** Trays (canapés, bowl food) and boards (grazing) hold ten each, and a dietary kind never shares one. */
function groups(plates: Plate[]): Plate[][] {
  const out: Plate[][] = [];
  let current: Plate[] = [];
  for (const p of plates) {
    if (current.length === 10 || (current.length && current[0] !== p)) {
      out.push(current);
      current = [];
    }
    current.push(p);
  }
  if (current.length) out.push(current);
  return out;
}

const SHORT: Record<Plate, string> = { vegetarian: 'V', vegan: 'Ve', 'gluten-free': 'GF', other: '+', none: '' };

function Counter({ state }: { state: PassState }) {
  const style = STYLES.find((s) => s.id === state.style)!;
  const plates = platesFor(state);
  const size = plateSize(state.guests);
  const vars = { '--plate-size': `${size}px` } as CSSProperties;
  const lettered = size >= 26;
  const item = (p: Plate, i: number) => (
    <span key={i} className={`plate plate--${p}`}>
      {lettered && p !== 'none' ? SHORT[p] : null}
    </span>
  );
  return (
    <div className={`pass-plates pass-plates--${style.glyph}`} style={vars} aria-hidden="true" data-plates={plates.length}>
      {style.glyph === 'bite' || style.glyph === 'bowl' || style.glyph === 'board' ? groups(plates).map((g, i) => (
        <span key={i} className={`pass-tray pass-tray--${g[0]}`}>
          {g.map(item)}
        </span>
      )) : plates.map(item)}
    </div>
  );
}

function StylePhoto({ id, className }: { id: StyleId; className?: string }) {
  const { data } = useSite();
  const own = image(data.values, `pass.${id}.image`);
  const style = STYLES.find((s) => s.id === id)!;
  return own ? <MediaPicture image={own} sizes="(min-width: 64em) 180px, 120px" className={className} /> : <BundledPicture id={style.photo} sizes="(min-width: 64em) 180px, 120px" className={className} />;
}

/** What one style means, in the owner's words. */
function StyleCard({ id, headingLevel = 3, hidden = false }: { id: StyleId; headingLevel?: 3 | 4; hidden?: boolean }) {
  const { data } = useSite();
  const v = data.values;
  const style = STYLES.find((s) => s.id === id)!;
  const H = headingLevel === 3 ? 'h3' : 'h4';
  const rows: Array<[string, string]> = [
    ['How guests eat', text(v, `pass.${id}.eats`)],
    ['Best for', text(v, `pass.${id}.suits`)],
    ['What the venue needs', text(v, `pass.${id}.venue`)],
    ['Dietary needs', text(v, `pass.${id}.diet`)],
  ];
  return (
    <div className="pass-style" id={`pass-style-${id}`} hidden={hidden}>
      <StylePhoto id={id} className="pass-style-photo" />
      <div className="pass-style-text">
        <H className="display pass-style-name">{style.name}</H>
        {text(v, `pass.${id}.line`) ? <p className="pass-style-line">{text(v, `pass.${id}.line`)}</p> : null}
        <dl className="pass-facts">
          {rows
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div key={label} className={label === 'Dietary needs' ? 'pass-fact pass-fact--diet' : 'pass-fact'}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
        </dl>
      </div>
    </div>
  );
}

function Stepper({ id, label, value, min, max, step, onChange, mark }: { id: string; label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; mark?: KindId }) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  return (
    <div className="pass-row">
      <label htmlFor={id} className="pass-row-label">
        {mark ? <span className={`plate plate--${mark} plate--key`} aria-hidden="true">{SHORT[mark]}</span> : null}
        {label}
      </label>
      <span className="pass-stepper">
        <button type="button" className="pass-step" onClick={() => onChange(clamp(value - step))} disabled={value <= min} aria-label={`${label}: one fewer`}>
          <span aria-hidden="true">−</span>
        </button>
        <input
          id={id}
          className="pass-number"
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => {
            const n = parseInt(e.target.value, 10);
            onChange(Number.isFinite(n) ? clamp(n) : min);
          }}
        />
        <button type="button" className="pass-step" onClick={() => onChange(clamp(value + step))} disabled={value >= max} aria-label={`${label}: one more`}>
          <span aria-hidden="true">+</span>
        </button>
      </span>
    </div>
  );
}

/**
 * The Pass. `service` (on a service page) opens the request with that service
 * chosen; `initialStyle` starts it on the style that service usually uses.
 */
export function ThePass({ service, initialStyle, headingLevel = 2 }: { service?: string; initialStyle?: StyleId; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const [state, setState] = useState<PassState>({ ...START, style: initialStyle ?? START.style });
  if (!flag(v, 'pass.show')) return null;
  const counts = fitCounts(state.guests, state.counts);
  const style = STYLES.find((s) => s.id === state.style)!;
  const setCount = (k: KindId, n: number) => setState((s) => ({ ...s, counts: fitCounts(s.guests, { ...s.counts, [k]: n } as Counts) }));
  const setGuests = (n: number) => setState((s) => ({ ...s, guests: n, counts: fitCounts(n, s.counts) }));
  const link = requestLink(state) + (service ? `&service=${encodeURIComponent(service)}` : '');
  const rest = state.guests - totalNeeds(counts);
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <section className="pass" id="the-pass" aria-labelledby="pass-title">
      <div className="pass-inner">
        <header className="pass-head">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            The Pass
          </p>
          <H id="pass-title" className="display pass-title">
            {text(v, 'pass.title') || 'Count the plates before you ask.'}
          </H>
          <div className="pass-intro-row">
            <BundledPicture id="plates-on-the-pass" sizes="(min-width: 64em) 132px, 96px" className="pass-intro-photo" alt="" />
            {text(v, 'pass.intro') ? <p className="pass-intro">{text(v, 'pass.intro')}</p> : null}
          </div>
        </header>

        <div className="pass-body">
          <form className="pass-controls js-only" onSubmit={(e) => e.preventDefault()} aria-label="Your numbers">
            <fieldset className="pass-styles">
              <legend className="pass-legend-title">How will the food be served?</legend>
              <div className="pass-chips">
                {STYLES.map((s) => (
                  <label key={s.id} className="pass-chip">
                    <input type="radio" name="pass-style" value={s.id} checked={state.style === s.id} onChange={() => setState((x) => ({ ...x, style: s.id }))} aria-controls="pass-counter" />
                    <span>{s.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="pass-guests">
              <span className="pass-legend-title" id="pass-guests-title">
                Roughly how many guests?
              </span>
              <div className="pass-guests-row">
                <button type="button" className="pass-step" onClick={() => setGuests(Math.max(GUESTS.min, state.guests - 1))} disabled={state.guests <= GUESTS.min} aria-label="Guests: one fewer">
                  <span aria-hidden="true">−</span>
                </button>
                <input
                  id="pass-guests"
                  className="display pass-guests-number"
                  type="number"
                  inputMode="numeric"
                  min={GUESTS.min}
                  max={GUESTS.max}
                  value={state.guests}
                  aria-labelledby="pass-guests-title"
                  onChange={(e) => {
                    const n = parseInt(e.target.value, 10);
                    setGuests(Number.isFinite(n) ? Math.max(GUESTS.min, Math.min(GUESTS.max, n)) : GUESTS.min);
                  }}
                />
                <button type="button" className="pass-step" onClick={() => setGuests(Math.min(GUESTS.max, state.guests + 1))} disabled={state.guests >= GUESTS.max} aria-label="Guests: one more">
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              <input
                id="pass-guests-range"
                className="pass-range"
                type="range"
                min={GUESTS.min}
                max={GUESTS.max}
                step={GUESTS.step}
                value={state.guests}
                aria-label="Guests, roughly (slider)"
                aria-valuetext={`${state.guests} guests`}
                onChange={(e) => setGuests(Number(e.target.value))}
                style={{ '--fill': `${((state.guests - GUESTS.min) / (GUESTS.max - GUESTS.min)) * 100}%` } as CSSProperties}
              />
              <span className="pass-range-ends" aria-hidden="true">
                <span>{GUESTS.min}</span>
                <span>{GUESTS.max}</span>
              </span>
            </div>

            <fieldset className="pass-needs">
              <legend className="pass-legend-title">Of those, roughly how many are…</legend>
              {KINDS.map((k) => (
                <Stepper key={k.id} id={`pass-${k.id}`} label={k.label} mark={k.id} value={counts[k.id]} min={0} max={state.guests - totalNeeds(counts) + counts[k.id]} step={1} onChange={(n) => setCount(k.id, n)} />
              ))}
            </fieldset>
          </form>

          <div className="pass-counter" id="pass-counter">
            <div className="pass-styles-read">
              {STYLES.map((s) => (
                <StyleCard key={s.id} id={s.id} headingLevel={headingLevel === 2 ? 3 : 4} hidden={s.id !== state.style} />
              ))}
            </div>
            <div className="pass-board">
              <Counter state={state} />
              <ul className="pass-key" aria-label="On the counter">
                {KINDS.filter((k) => counts[k.id] > 0).map((k) => (
                  <li key={k.id}>
                    <span className={`plate plate--${k.id} plate--key`} aria-hidden="true">
                      {SHORT[k.id]}
                    </span>
                    {counts[k.id]} {k.id === 'other' ? (counts[k.id] === 1 ? 'other need or allergy' : 'other needs or allergies') : k.label.toLowerCase()}
                  </li>
                ))}
                <li>
                  <span className="plate plate--none plate--key" aria-hidden="true" />
                  {rest} with no particular needs
                </li>
              </ul>
            </div>
            <p className="pass-sentence" aria-live="polite">
              {sentence(state, style.name)}
            </p>
            <div className="pass-actions">
              <a className="button button--accent button--large" href={href(link)}>
                Start a request with these numbers
              </a>
              {text(v, 'pass.footnote') ? <p className="pass-footnote">{text(v, 'pass.footnote')}</p> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
