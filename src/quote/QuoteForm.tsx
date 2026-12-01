// The request form: the engine's headless form controller (…/form) through its
// React bindings (…/react), laid out as six short steps — the occasion, the
// numbers, the food, the date and the place, you, check — with a row of
// plates that fill in as the steps are done. The Pass's numbers (?style,
// ?guests, ?veg, ?vegan, ?gf, ?other) are filled in once each, only into empty
// answers and only where the chosen service asks that question (with an
// option it offers). The date step says that a preferred date is not a
// confirmed booking, and the review and the receipt say so again. The
// controller owns every rule — validation, the request key, retries, a
// changed form, a paused business, the receipt; this file only arranges the
// fields and the copy.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { fieldDomId } from '@profitstudio/service-business-engine/form';
import type { InquiryFormController, InquiryFormState } from '@profitstudio/service-business-engine/form';
import { bindField, InquiryAnnouncer, Turnstile, useInquiryForm, useTurnstile } from '@profitstudio/service-business-engine/react';
import type { ContactMethod, FormQuestion, ServiceEngine } from '@profitstudio/service-business-engine';
import { useSite } from '../site/context';
import { KINDS, otherNeedsText, readRequestLink } from '../site/pass';
import { telHref } from '../components/Layout';

export const STEPS = ['The occasion', 'The numbers', 'The food', 'The date and the place', 'You', 'Check and send'] as const;
/** The step strip's short names (the step's heading carries the full one). */
const SHORT_STEPS = ['Occasion', 'Numbers', 'Food', 'Date and place', 'You', 'Check'] as const;
/** Which step asks each question; any question not named here (an owner's own) goes with "the food". */
const OCCASION_KEYS = new Set(['wedding_parts', 'celebration_kind', 'work_kind', 'wake_when', 'dinner_shape', 'platter_kinds']);
const NUMBER_KEYS = new Set(['guests', 'diet_vegetarian', 'diet_vegan', 'diet_gluten_free', 'diet_other']);
const PLACE_KEYS = new Set(['event_date', 'date_flex', 'delivery_window', 'venue_status', 'venue_kitchen']);
const stepOfKey = (key: string) => (OCCASION_KEYS.has(key) ? 0 : NUMBER_KEYS.has(key) ? 1 : PLACE_KEYS.has(key) ? 3 : 2);
/** The answer that holds the preferred date (said again on the receipt: a preference, not a confirmed booking). */
const DATE_KEY = 'event_date';
const LAST = STEPS.length - 1;
/** Names for the fields a changed form can name that are not questions (questions carry their own label). */
const FIELD_NAMES: Record<string, string> = {
  service: 'The occasion',
  'location.area': 'Where is it, roughly?',
  'location.postcode': 'Postcode',
  'location.address': 'Address',
  description: 'Anything else about the food?',
  budget: 'Budget',
  consent: 'Your consent',
  'contact.preferred': 'How should we reply?',
  'contact.email': 'Email',
  'contact.phone': 'Phone',
};
const METHOD_LABEL: Record<ContactMethod, string> = { email: 'Email', phone: 'Phone call', text: 'Text message', whatsapp: 'WhatsApp' };
/**
 * The optional security check (Cloudflare Turnstile, README → "A security
 * check on the form"): what the form says when it is missing, refused or
 * unavailable. The same words are shown and announced.
 */
const CHECK_SAYS = {
  challengeRequired: 'Please complete the security check above, then send your request again.',
  challengeFailed: 'The security check did not go through, so nothing was sent. Please complete it again, then send your request.',
  challengeUnavailable: 'The security check is not available at the moment, so nothing was sent. Please try again in a few minutes, or call or email us.',
} as const;

type Bound = ReturnType<typeof bindField>;

/** The step strip: a plate per step; done plates are filled. */
function StepPlate({ n, state }: { n: number; state: 'done' | 'current' | 'todo' }) {
  return (
    <span className={`step-plate step-plate--${state}`} aria-hidden="true">
      {n}
    </span>
  );
}

/**
 * The form's first step, inert, in the same layout: shown while the form
 * loads (and in the built page) so nothing moves when the real form arrives.
 */
export function QuoteSkeleton({ className = '' }: { className?: string }) {
  const { data } = useSite();
  return (
    <div className={`quote-skeleton ${className}`.trim()} aria-hidden="true">
      <ol className="steps">
        {STEPS.map((label, i) => (
          <li key={label} className={i === 0 ? 'current' : ''}>
            <span>
              <StepPlate n={i + 1} state={i === 0 ? 'current' : 'todo'} />
              <span className="steps-label">{SHORT_STEPS[i]}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="quote-step-title">{STEPS[0]}</p>
      <div className="field">
        <p className="field-label">What is the occasion?</p>
        <div className="choices choices--cards">
          {data.services.map((s) => (
            <div key={s.slug} className="choice choice--card">
              <span className="choice-radio" />
              <span>
                <span className="choice-title">{s.name}</span>
                {s.summary ? <span className="choice-help">{s.summary}</span> : null}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="quote-nav">
        <span />
        <span className="button button--accent button--large">Continue</span>
      </div>
    </div>
  );
}

function Field({ b, label, optional, help, children }: { b: Bound; label: string; optional?: boolean; help?: string | null; children: ReactNode }) {
  return (
    <div className={`field${b.error ? ' field--error' : ''}`}>
      <label className="field-label" htmlFor={b.id}>
        {label}
        {optional ? <span className="optional"> (optional)</span> : null}
      </label>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      {children}
    </div>
  );
}

function Group({ b, legend, optional, help, children, columns = false }: { b: Bound; legend: string; optional?: boolean; help?: string | null; children: ReactNode; columns?: boolean }) {
  const describedBy = [help ? `${b.id}-help` : null, b.error ? b.errorId : null].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className={`field${b.error ? ' field--error' : ''}`} aria-describedby={describedBy}>
      <legend className="field-label">
        {legend}
        {optional ? <span className="optional"> (optional)</span> : null}
      </legend>
      {help ? (
        <p className="field-help" id={`${b.id}-help`}>
          {help}
        </p>
      ) : null}
      {b.error ? (
        <p className="field-error" id={b.errorId}>
          <span className="visually-hidden">Error: </span>
          {b.error}
        </p>
      ) : null}
      <div className={`choices${columns ? ' choices--columns' : ''}`}>{children}</div>
    </fieldset>
  );
}

function Choice({ id, type, name, checked, onChange, children }: { id?: string; type: 'radio' | 'checkbox'; name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="choice">
      <input id={id} type={type} name={name} checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}

/** The dietary kind a count question belongs to (its plate colour beside the label). */
const KIND_OF: Record<string, (typeof KINDS)[number]> = Object.fromEntries(KINDS.map((k) => [k.question, k]));

function Question({ q, state, form, units }: { q: FormQuestion; state: InquiryFormState; form: InquiryFormController; units: 'metric' | 'imperial' }) {
  const field = `answers.${q.key}`;
  const b = bindField(form, state, field, { helpId: q.help ? `${fieldDomId(field)}-help` : undefined });
  const draft = state.values.answers[q.key];
  const optional = !q.required;
  const set = (value: Parameters<InquiryFormController['setAnswer']>[1]) => form.setAnswer(q.key, value);
  switch (q.kind) {
    case 'select':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help} columns={q.options.length > 4}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="radio" name={b.id} checked={draft === o.id} onChange={() => set(o.id)}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    case 'multiSelect': {
      const chosen = Array.isArray(draft) ? draft : [];
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help ?? 'Choose all that apply.'} columns={q.options.length > 4}>
          {q.options.map((o, i) => (
            <Choice key={o.id} id={i === 0 ? b.id : undefined} type="checkbox" name={b.id} checked={chosen.includes(o.id)} onChange={() => set(chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id])}>
              {o.label}
            </Choice>
          ))}
        </Group>
      );
    }
    case 'yesNo':
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <Choice id={b.id} type="radio" name={b.id} checked={draft === true} onChange={() => set(true)}>
            Yes
          </Choice>
          <Choice type="radio" name={b.id} checked={draft === false} onChange={() => set(false)}>
            No
          </Choice>
        </Group>
      );
    case 'number': {
      const unit = q.config.unit === 'area' ? (units === 'imperial' ? 'sq ft' : 'm²') : q.config.unit === 'length' ? (units === 'imperial' ? 'ft' : 'm') : null;
      const value = typeof draft === 'string' ? draft : '';
      const kind = KIND_OF[q.key];
      // Counts get − and + beside the box (whole numbers only); anything typed is kept as typed for the controller to check.
      const counted = q.config.unit === 'count' && q.config.integer;
      const current = /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;
      const min = q.config.min ?? 0;
      const max = q.config.max ?? 100000;
      const step = (d: number) => set(String(Math.max(min, Math.min(max, (current ?? (d > 0 ? min - 1 : min + 1)) + d))));
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <span className={`input-count${kind ? ` input-count--${kind.id}` : ''}`}>
            {kind ? (
              <span className={`plate plate--${kind.id} plate--key`} aria-hidden="true">
                {kind.short}
              </span>
            ) : null}
            {counted ? (
              <button type="button" className="count-step" onClick={() => step(-1)} disabled={current !== null && current <= min} aria-label={`${q.label}: one fewer`}>
                <span aria-hidden="true">−</span>
              </button>
            ) : null}
            <input {...b.inputProps} className="input input--count" type="text" inputMode={q.config.integer ? 'numeric' : 'decimal'} autoComplete="off" value={value} onChange={(e) => set(e.target.value)} />
            {counted ? (
              <button type="button" className="count-step" onClick={() => step(1)} disabled={current !== null && current >= max} aria-label={`${q.label}: one more`}>
                <span aria-hidden="true">+</span>
              </button>
            ) : null}
            {unit ? <span className="unit">{unit}</span> : null}
          </span>
        </Field>
      );
    }
    case 'longText':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <textarea {...b.inputProps} className="input" rows={5} maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'date':
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <input {...b.inputProps} className="input input--short" type="date" value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
        </Field>
      );
    case 'place': {
      const place = draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : { area: '', postcode: '' };
      const area = bindField(form, state, `${field}.area`);
      const postcode = bindField(form, state, `${field}.postcode`);
      return (
        <Group b={b} legend={q.label} optional={optional} help={q.help}>
          <div className="place-pair">
            <Field b={area} label="Area or town">
              <input {...area.inputProps} className="input" type="text" autoComplete="off" value={place.area} onChange={(e) => set({ ...place, area: e.target.value })} />
            </Field>
            {q.config.postcode !== 'hidden' ? (
              <Field b={postcode} label="Postcode" optional={q.config.postcode !== 'required'}>
                <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" value={place.postcode} onChange={(e) => set({ ...place, postcode: e.target.value })} />
              </Field>
            ) : null}
          </div>
        </Group>
      );
    }
    default: {
      const kind = KIND_OF[q.key];
      return (
        <Field b={b} label={q.label} optional={optional} help={q.help}>
          <span className={kind ? `input-count input-count--wide input-count--${kind.id}` : undefined}>
            {kind ? (
              <span className={`plate plate--${kind.id} plate--key`} aria-hidden="true">
                {kind.short}
              </span>
            ) : null}
            <input {...b.inputProps} className="input" type="text" maxLength={q.config.maxLength} value={typeof draft === 'string' ? draft : ''} onChange={(e) => set(e.target.value)} />
          </span>
        </Field>
      );
    }
  }
}

function display(q: FormQuestion, draft: unknown, units: 'metric' | 'imperial', locale: string): string {
  if (draft === null || draft === undefined || draft === '') return '—';
  if (q.kind === 'select') return q.options.find((o) => o.id === draft)?.label ?? '—';
  if (q.kind === 'multiSelect') return Array.isArray(draft) && draft.length ? q.options.filter((o) => draft.includes(o.id)).map((o) => o.label).join(', ') : '—';
  if (q.kind === 'yesNo') return draft === true ? 'Yes' : draft === false ? 'No' : '—';
  if (q.kind === 'place' && typeof draft === 'object') {
    const p = draft as { area: string; postcode: string };
    return [p.area, p.postcode].filter((x) => x.trim()).join(', ') || '—';
  }
  if (q.kind === 'date' && typeof draft === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(draft)) {
    const [y, m, d] = draft.split('-').map(Number) as [number, number, number];
    return new Intl.DateTimeFormat(locale || 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
  }
  if (q.kind === 'number' && q.config.unit === 'area') return `${String(draft)} ${units === 'imperial' ? 'sq ft' : 'm²'}`;
  return String(draft).trim() || '—';
}

/** "60 guests, 7 vegetarian, 3 vegan…" — the Pass's numbers in words, for the first step's note. */
function passWords(fromPass: ReturnType<typeof readRequestLink>): string | null {
  const parts: string[] = [];
  if (fromPass.guests) parts.push(`${fromPass.guests} guests`);
  for (const k of KINDS) {
    const n = fromPass.counts[k.id];
    if (n) parts.push(k.id === 'other' ? `${n} ${n === 1 ? 'other need' : 'other needs'}` : `${n} ${k.label.toLowerCase()}`);
  }
  return parts.length ? parts.join(', ') : null;
}

export function QuoteForm({ engine, turnstileSiteKey = null }: { engine: ServiceEngine; turnstileSiteKey?: string | null }) {
  const { data } = useSite();
  const query = useRef(new URLSearchParams(location.search)).current;
  const fromPass = useRef(readRequestLink(query)).current;
  const initialService = query.get('service');
  /** The question keys the Pass's numbers were already applied to (each once). */
  const applied = useRef(new Set<string>());
  // Off (no site key): no challenge, no markup, no script. Demo and preview: the engine's simulated check.
  const turnstile = useTurnstile({ siteKey: turnstileSiteKey, engine });
  const [state, form] = useInquiryForm({ engine, initialService, sourcePage: location.pathname, challenge: turnstile.challenge, announcements: CHECK_SAYS });
  const [step, setStep] = useState(0);
  const [stepErrors, setStepErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const handled = useRef<InquiryFormState | null>(null);
  const moved = useRef(false);

  const f = state.form;
  const service = f?.services.find((s) => s.slug === state.service) ?? null;
  const units = f?.units ?? 'metric';
  const demo = engine.mode === 'demo';
  const b = data.business;
  const questionsOn = (n: number) => (service?.questions ?? []).filter((q) => stepOfKey(q.key) === n);
  const fromPassWords = passWords(fromPass);

  const stepFields = (n: number): string[] => {
    if (!f) return [];
    const keys = questionsOn(n).map((q) => `answers.${q.key}`);
    if (n === 0) return ['service', ...keys];
    if (n === 1) return keys;
    if (n === 2) return [...keys, ...(f.description !== 'hidden' ? ['description'] : [])];
    if (n === 3) return [...(['area', 'postcode', 'address'] as const).filter((p) => f.location[p] !== 'hidden').map((p) => `location.${p}`), ...keys];
    if (n === 4) return ['contact.name', 'contact.email', 'contact.phone', 'contact.emailOrPhone', 'contact.preferred', ...(f.consent ? ['consent'] : [])];
    return [];
  };
  const stepOf = (field: string): number | null => {
    for (let n = 0; n < LAST; n++) if (stepFields(n).some((s) => field === s || field.startsWith(`${s}.`))) return n;
    return null;
  };
  // Scrolls are instant: the step's content is replaced at once, and a smooth scroll still running
  // under the visitor's next tap could move a choice away from their finger (WebKit, Batch 03).
  const focusField = (field: string) => {
    const el = document.getElementById(fieldDomId(field)) ?? document.getElementById(fieldDomId(field.replace(/\.(area|postcode)$/, '')));
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: 'center', behavior: 'auto' });
  };

  // The controller asks for focus after a submission (an invalid field, the receipt…): go to its step first.
  useEffect(() => {
    if (!state.focus || handled.current === state) return;
    handled.current = state;
    const target = state.focus;
    const n = stepOf(target);
    if (n !== null && n !== step) {
      pendingFocus.current = target;
      setStep(n);
      return;
    }
    requestAnimationFrame(() => focusField(target));
  });
  useEffect(() => {
    if (pendingFocus.current) {
      const target = pendingFocus.current;
      pendingFocus.current = null;
      requestAnimationFrame(() => focusField(target));
    } else if (moved.current) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    moved.current = false;
  }, [step]);

  // From the Pass: once a service is chosen (here or by ?service), its numbers and style go into the
  // questions this service asks — each key once, only into an empty answer, only with an option it offers.
  useEffect(() => {
    if (state.status !== 'ready' || !service) return;
    const draftOf = (key: string) => state.values.answers[key];
    for (const q of service.questions) {
      if (applied.current.has(q.key)) continue;
      const kind = KINDS.find((k) => k.question === q.key);
      if (q.key === 'guests' && q.kind === 'number' && fromPass.guests) {
        applied.current.add(q.key);
        if (draftOf(q.key) === '') form.setAnswer(q.key, String(fromPass.guests));
      } else if (kind && fromPass.counts[kind.id]) {
        applied.current.add(q.key);
        const n = fromPass.counts[kind.id]!;
        if (q.kind === 'number' && draftOf(q.key) === '') form.setAnswer(q.key, String(n));
        else if ((q.kind === 'text' || q.kind === 'longText') && draftOf(q.key) === '') form.setAnswer(q.key, otherNeedsText(n));
      } else if (q.key === 'style' && q.kind === 'multiSelect' && fromPass.style) {
        applied.current.add(q.key);
        const current = draftOf(q.key);
        if (Array.isArray(current) && current.length === 0 && q.options.some((o) => o.id === fromPass.style)) form.setAnswer(q.key, [fromPass.style]);
      }
    }
  }, [state, service, form, fromPass]);

  // The summary of a step's problems goes once they are all fixed.
  useEffect(() => {
    if (stepErrors.length && !stepErrors.some((k) => state.errors[k])) setStepErrors([]);
  }, [state, stepErrors]);

  const go = (n: number) => {
    setStepErrors([]);
    moved.current = true;
    setStep(n);
  };
  const next = () => {
    const fields = stepFields(step);
    for (const field of fields) form.touch(field);
    const errors = Object.keys(form.getState().errors).filter((k) => fields.some((s) => k === s || k.startsWith(`${s}.`)));
    if (errors.length) {
      setStepErrors(errors);
      requestAnimationFrame(() => focusField(errors[0]!));
      return;
    }
    go(step + 1);
  };

  const contactBlock = (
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
  );

  if (state.status === 'idle' || state.status === 'loading') {
    return (
      <div className="quote-card" aria-busy="true">
        <InquiryAnnouncer state={state} />
        <QuoteSkeleton />
      </div>
    );
  }
  if (state.status === 'unavailable') {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">The form could not be loaded</h2>
        <p>{state.loadError?.code === 'NETWORK' ? 'Check your connection and try again.' : 'Please try again in a moment.'} You can also call or email us:</p>
        {contactBlock}
        <button type="button" className="button button--accent" onClick={() => void form.load()}>
          Try again
        </button>
      </div>
    );
  }
  if (state.status === 'paused' || (f && !f.accepting && state.status !== 'submitted')) {
    return (
      <div className="quote-card">
        <InquiryAnnouncer state={state} />
        <h2 className="quote-card-title">Online requests are paused</h2>
        <p>We are not taking requests through the website right now. Please call or email instead:</p>
        {contactBlock}
      </div>
    );
  }
  if (state.status === 'submitted' && state.receipt) {
    const received = new Intl.DateTimeFormat(b.locale || 'en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: b.timezone || undefined }).format(new Date(state.receipt.receivedAt));
    const preferred = state.values.contact.preferred;
    const chosen = f?.services.find((s) => s.slug === state.service);
    const dateQ = chosen?.questions.find((q) => q.key === DATE_KEY);
    const dateDraft = state.values.answers[DATE_KEY];
    const preferredDate = dateQ && typeof dateDraft === 'string' && dateDraft ? display(dateQ, dateDraft, units, b.locale) : null;
    const guestsDraft = state.values.answers.guests;
    const guests = chosen?.questions.some((q) => q.key === 'guests') && typeof guestsDraft === 'string' && guestsDraft.trim() ? guestsDraft.trim() : null;
    return (
      <div className="quote-card receipt" id={fieldDomId('receipt')} tabIndex={-1}>
        <InquiryAnnouncer state={state} />
        <div className="ticket">
          <p className="receipt-kicker">{demo ? 'Demo request recorded' : 'Request received'}</p>
          <h2 className="display quote-card-title">{demo ? 'Recorded in this demo — not sent to anyone.' : 'Thank you — your numbers are with us.'}</h2>
          {demo ? <p className="demo-note">{DEMO_NOTICE.receipt}</p> : null}
          <dl className="ticket-lines">
            <div>
              <dt>Reference</dt>
              <dd className="receipt-reference">{state.receipt.reference}</dd>
            </div>
            <div>
              <dt>Received</dt>
              <dd>{received}</dd>
            </div>
            {chosen ? (
              <div>
                <dt>The occasion</dt>
                <dd>{chosen.name}</dd>
              </div>
            ) : null}
            {guests ? (
              <div>
                <dt>Guests, roughly</dt>
                <dd>{guests}</dd>
              </div>
            ) : null}
            {preferredDate ? (
              <div>
                <dt>Your preferred date</dt>
                <dd>{preferredDate}</dd>
              </div>
            ) : null}
          </dl>
          <p className="receipt-date-note">
            <strong>{preferredDate ? 'Your preferred date is not a confirmed booking.' : 'Nothing is booked yet.'}</strong> No date, menu or price is held or agreed by this request. A date is booked only once you have accepted a written quote.
          </p>
        </div>
        <h3>What happens next</h3>
        <ol className="next-steps">
          <li>We read your request and reply{preferred ? ` by ${METHOD_LABEL[preferred].toLowerCase()}` : ''}, usually to suggest a short conversation about the food and the place.</li>
          <li>You receive a written menu and quote.</li>
          <li>Nothing is booked unless you accept the quote. Final numbers and every allergy are confirmed with you nearer the day.</li>
        </ol>
        <button type="button" className="button button--quiet" onClick={() => { form.reset(); go(0); }}>
          Start another request
        </button>
      </div>
    );
  }
  if (!f) return null;

  const values = state.values;
  const bf = (field: string, help = false) => bindField(form, state, field, help ? { helpId: `${fieldDomId(field)}-help` } : {});
  const area = bf('location.area', true);
  const postcode = bf('location.postcode');
  const address = bf('location.address');
  const notes = bf('description', true);
  const name = bf('contact.name');
  const email = bf('contact.email');
  const phone = bf('contact.phone', f.contact.mode === 'email_or_phone');
  /** What a field is called in the error summary: "Where is it, roughly?: This is required." */
  const nameOf = (field: string): string | null => {
    if (field === 'service') return null;
    const part = /\.(area|postcode)$/.exec(field)?.[1];
    const partName = part === 'area' ? 'area or town' : part === 'postcode' ? 'postcode' : null;
    if (field.startsWith('location.')) return FIELD_NAMES[field] ?? 'Where is it, roughly?';
    if (field.startsWith('answers.')) {
      const key = field.slice(8).replace(/\.(area|postcode)$/, '');
      const label = service?.questions.find((q) => q.key === key)?.label;
      return label ? (partName ? `${label}, ${partName}` : label) : null;
    }
    return FIELD_NAMES[field] ?? (field === 'contact.name' ? 'Your name' : null);
  };
  const errorSummary = stepErrors.length ? (
    <div className="error-summary" role="alert">
      <p>
        <strong>Check {stepErrors.length === 1 ? 'this answer' : `these ${stepErrors.length} answers`}:</strong>
      </p>
      <ul>
        {stepErrors.map((k) => (
          <li key={k}>
            <a href={`#${fieldDomId(k)}`} onClick={(e) => { e.preventDefault(); focusField(k); }}>
              {nameOf(k) ? `${nameOf(k)!.replace(/\?$/, '')}: ` : ''}
              {state.errors[k] ?? 'Check this answer.'}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;

  const progress = (
    <ol className="steps" aria-label="Steps">
      {STEPS.map((label, i) => (
        <li key={label} className={i < step ? 'done' : i === step ? 'current' : ''} aria-current={i === step ? 'step' : undefined}>
          {i < step ? (
            <button type="button" className="steps-back" onClick={() => go(i)}>
              <StepPlate n={i + 1} state="done" />
              <span className="steps-label">{SHORT_STEPS[i]}</span>
              <span className="visually-hidden"> (done — change)</span>
            </button>
          ) : (
            <span>
              <StepPlate n={i + 1} state={i === step ? 'current' : 'todo'} />
              <span className="steps-label">{SHORT_STEPS[i]}</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );

  const services = data.services;
  const reviewRow = (q: FormQuestion) => (
    <div key={q.key}>
      <dt>{q.label}</dt>
      <dd>{display(q, values.answers[q.key], units, b.locale)}</dd>
    </div>
  );
  const change = (n: number, what: string) => (
    <dd className="review-change">
      <button type="button" className="link-button" onClick={() => go(n)}>
        Change<span className="visually-hidden"> {what}</span>
      </button>
    </dd>
  );
  const questions = (n: number) => questionsOn(n).map((q) => <Question key={q.key} q={q} state={state} form={form} units={units} />);
  const empty = (what: string) => <p className="quote-step-empty">Nothing to ask about {what} for {service ? service.name.toLowerCase() : 'this occasion'} — continue.</p>;
  return (
    <form
      className="quote-card quote-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step < LAST) next();
        else void form.submit();
      }}
    >
      <InquiryAnnouncer state={state} />
      {progress}
      <h2 className="display quote-step-title" ref={headingRef} tabIndex={-1}>
        <span className="visually-hidden">Step {step + 1} of {STEPS.length}: </span>
        {STEPS[step]}
      </h2>
      {state.urgent && f.urgentNotice ? (
        <div className="notice notice--urgent" role="note">
          <p>{f.urgentNotice}</p>
          {b.phone ? (
            <p>
              <a href={telHref(b.phone)}>Call {b.phone}</a>
            </p>
          ) : null}
        </div>
      ) : null}
      {state.status === 'review' ? (
        <div className="notice" id={fieldDomId('changes')} tabIndex={-1}>
          <p>
            <strong>The form changed while you were filling it in.</strong> Check these answers, then send again:
          </p>
          <ul>
            {state.changes.map((c, i) => (
              <li key={i}>
                <button type="button" className="link-button" onClick={() => { const n = stepOf(c.field); if (n !== null) go(n); }}>
                  {c.label ?? FIELD_NAMES[c.field] ?? 'An answer'}
                </button>{' '}
                — {c.kind === 'service_unavailable' ? 'this service is no longer offered online' : c.kind === 'answer_removed' ? 'an option you chose was removed' : c.kind === 'newly_required' ? 'now needs an answer' : c.kind === 'field_hidden' ? 'no longer asked' : 'the consent text changed'}
              </li>
            ))}
          </ul>
          <button type="button" className="button button--quiet" onClick={() => form.confirmReview()}>
            I’ve checked them
          </button>
        </div>
      ) : null}
      {errorSummary}

      <div className="quote-step" hidden={step !== 0}>
        {fromPassWords ? (
          <div className="pass-note" role="note">
            <p>
              <strong>Your numbers from the Pass</strong> — {fromPassWords} — {service ? 'are filled in on the next step, where you can change them.' : 'are filled in once you choose the occasion.'}
            </p>
          </div>
        ) : null}
        <Group b={bindField(form, state, 'service')} legend="What is the occasion?">
          {f.services.map((s, i) => {
            const summary = services.find((x) => x.slug === s.slug)?.summary;
            return (
              <label key={s.slug} className="choice choice--card">
                <input id={i === 0 ? fieldDomId('service') : undefined} type="radio" name="service" checked={state.service === s.slug} onChange={() => form.selectService(s.slug)} />
                <span>
                  <span className="choice-title">{s.name}</span>
                  {summary ? <span className="choice-help">{summary}</span> : null}
                </span>
              </label>
            );
          })}
        </Group>
        {questions(0)}
      </div>

      <div className="quote-step" hidden={step !== 1}>
        <div className="counts-note" role="note">
          <p>
            <strong>Counts and kinds only.</strong> Rough numbers are fine. Please don’t send guests’ names or medical details — we go through every allergy with you properly before the menu is final.
          </p>
        </div>
        {questionsOn(1).length ? questions(1) : empty('numbers')}
      </div>

      <div className="quote-step" hidden={step !== 2}>
        {questions(2)}
        {f.description !== 'hidden' ? (
          <Field b={notes} label="Anything else about the food?" optional={f.description !== 'required'} help="A dish you love, a tradition to keep, a time it needs to be ready. Please don’t include payment details or your guests’ names, health or medical details.">
            <textarea {...notes.inputProps} className="input" rows={5} value={values.description} onChange={(e) => form.setDescription(e.target.value)} />
          </Field>
        ) : null}
      </div>

      <div className="quote-step" hidden={step !== 3}>
        <div className="date-note" role="note">
          <p>
            <strong>A preferred date is not a confirmed booking.</strong> Telling us a date holds nothing — not us, not a venue. A date is booked only once you have accepted a written quote.
          </p>
        </div>
        {f.location.area !== 'hidden' ? (
          <Field b={area} label="Where is it, roughly?" optional={f.location.area !== 'required'} help={`The area or town — no street address needed.${data.areas.length ? ` For example ${data.areas.slice(0, 3).map((a) => a.name).join(', ')}.` : ''}`}>
            <input {...area.inputProps} className="input" type="text" autoComplete="off" list={data.areas.length ? 'area-suggestions' : undefined} value={values.location.area} onChange={(e) => form.setLocation('area', e.target.value)} />
            {data.areas.length ? (
              <datalist id="area-suggestions">
                {data.areas.map((a) => (
                  <option key={a.name} value={a.name} />
                ))}
              </datalist>
            ) : null}
          </Field>
        ) : null}
        {f.location.postcode !== 'hidden' ? (
          <Field b={postcode} label="Postcode" optional={f.location.postcode !== 'required'}>
            <input {...postcode.inputProps} className="input input--short" type="text" autoComplete="off" value={values.location.postcode} onChange={(e) => form.setLocation('postcode', e.target.value)} />
          </Field>
        ) : null}
        {f.location.address !== 'hidden' ? (
          <Field b={address} label="Address" optional={f.location.address !== 'required'}>
            <input {...address.inputProps} className="input" type="text" autoComplete="street-address" value={values.location.address} onChange={(e) => form.setLocation('address', e.target.value)} />
          </Field>
        ) : null}
        {questions(3)}
      </div>

      <div className="quote-step" hidden={step !== 4}>
        <Field b={name} label="Your name">
          <input {...name.inputProps} className="input" type="text" autoComplete="name" value={values.contact.name} onChange={(e) => form.setContact('name', e.target.value)} />
        </Field>
        {state.errors['contact.emailOrPhone'] ? (
          <p className="field-error field-error--block" id={fieldDomId('contact.emailOrPhone')} tabIndex={-1}>
            {state.errors['contact.emailOrPhone']}
          </p>
        ) : null}
        <Field b={email} label="Email" optional={f.contact.mode === 'phone_required' || f.contact.mode === 'email_or_phone'}>
          <input {...email.inputProps} className="input" type="email" autoComplete="email" spellCheck={false} value={values.contact.email} onChange={(e) => form.setContact('email', e.target.value)} />
        </Field>
        <Field b={phone} label="Phone" optional={f.contact.mode === 'email_required' || f.contact.mode === 'email_or_phone'} help={f.contact.mode === 'email_or_phone' ? 'An email address or a phone number is enough.' : null}>
          <input {...phone.inputProps} className="input" type="tel" autoComplete="tel" value={values.contact.phone} onChange={(e) => form.setContact('phone', e.target.value)} />
        </Field>
        {f.contact.preferred.length > 1 ? (
          <Group b={bindField(form, state, 'contact.preferred')} legend="How should we reply?" optional>
            {f.contact.preferred.map((m, i) => (
              <Choice key={m} id={i === 0 ? fieldDomId('contact.preferred') : undefined} type="radio" name="preferred" checked={values.contact.preferred === m} onChange={() => form.setContact('preferred', m)}>
                {METHOD_LABEL[m]}
              </Choice>
            ))}
          </Group>
        ) : null}
        {f.consent ? (
          <div className={`field${state.errors.consent ? ' field--error' : ''}`}>
            {state.errors.consent ? (
              <p className="field-error" id={`${fieldDomId('consent')}-error`}>
                {state.errors.consent}
              </p>
            ) : null}
            <label className="choice">
              <input id={fieldDomId('consent')} type="checkbox" checked={values.consent} onChange={(e) => form.setConsent(e.target.checked)} aria-describedby={state.errors.consent ? `${fieldDomId('consent')}-error` : undefined} />
              <span>
                {f.consent.text}
                {f.consent.privacyPolicyUrl ? (
                  <>
                    {' '}
                    <a href={f.consent.privacyPolicyUrl}>Privacy</a>
                  </>
                ) : null}
              </span>
            </label>
          </div>
        ) : null}
        <div className="hp" aria-hidden="true">
          <label>
            Leave this empty
            <input tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => form.setHoneypot(e.target.value)} />
          </label>
        </div>
      </div>

      <div className="quote-step" hidden={step !== LAST}>
        <dl className="review">
          <div className="review-group">
            <dt>The occasion</dt>
            <dd>{service?.name ?? '—'}</dd>
            {change(0, 'the occasion')}
          </div>
          {questionsOn(0).map(reviewRow)}
          <div className="review-group">
            <dt>The numbers</dt>
            <dd />
            {change(1, 'the numbers')}
          </div>
          {questionsOn(1).map(reviewRow)}
          <div className="review-group">
            <dt>The food</dt>
            <dd />
            {change(2, 'the food')}
          </div>
          {questionsOn(2).map(reviewRow)}
          {f.description !== 'hidden' ? (
            <div>
              <dt>Notes</dt>
              <dd className="review-long">{values.description.trim() || '—'}</dd>
            </div>
          ) : null}
          <div className="review-group">
            <dt>The date and the place</dt>
            <dd>{[values.location.area, values.location.postcode, values.location.address].filter((x) => x.trim()).join(', ') || '—'}</dd>
            {change(3, 'the date and the place')}
          </div>
          {questionsOn(3).map(reviewRow)}
          <div className="review-group">
            <dt>You</dt>
            <dd>{[values.contact.name, values.contact.email, values.contact.phone].filter((x) => x.trim()).join(' · ') || '—'}</dd>
            {values.contact.preferred ? <dd>Reply by {METHOD_LABEL[values.contact.preferred].toLowerCase()}</dd> : null}
            {change(4, 'your details')}
          </div>
        </dl>
        <div className="quote-terms">
          <p>
            <strong>This asks for a menu and a quote — it is not a booking or an order.</strong> A preferred date is not a confirmed booking, and you are not agreeing to any menu, price or payment. We reply to talk it through, then send a written menu and quote; nothing is booked unless you accept it.
          </p>
          {f.acknowledgment && !demo ? <p>If you give an email address, a confirmation is normally sent to it.</p> : null}
          {demo ? <p className="demo-note">{DEMO_NOTICE.website}</p> : null}
        </div>
        {step === LAST ? <Turnstile turnstile={turnstile} className="quote-check" unavailableText="The security check could not load. Please reload the page, or call or email us." /> : null}
        {state.submitError && (state.submitError.code === 'PREVIEW_MODE' || state.submitError.code === 'NOT_CONFIGURED') ? (
          <div className="notice" id={fieldDomId('submit-error')} tabIndex={-1} role="status">
            <p>
              <strong>Preview — nothing was sent or saved.</strong> The form works once the website is connected to its Supabase project (README, steps 5–7).
            </p>
          </div>
        ) : state.submitError ? (
          <div className="notice notice--error" id={fieldDomId('submit-error')} tabIndex={-1} role="alert">
            {state.retrySafe ? (
              <p>We could not confirm that your request arrived. Check your connection and send again — it will not be sent twice.</p>
            ) : state.submitError.code === 'RATE_LIMITED' ? (
              <p>Too many requests have been sent from this connection. Please wait a few minutes, or call or email us.</p>
            ) : state.submitError.code === 'VERIFICATION_REQUIRED' ? (
              <p>{CHECK_SAYS.challengeRequired}</p>
            ) : state.submitError.code === 'VERIFICATION_FAILED' ? (
              <p>{CHECK_SAYS.challengeFailed}</p>
            ) : state.submitError.code === 'VERIFICATION_UNAVAILABLE' ? (
              <p>{CHECK_SAYS.challengeUnavailable}</p>
            ) : (
              <p>Your request could not be sent. Please try again, or call or email us.</p>
            )}
          </div>
        ) : null}
      </div>

      <div className="quote-nav">
        {step > 0 ? (
          <button type="button" className="button button--quiet" onClick={() => go(step - 1)}>
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="button button--accent button--large" disabled={state.status === 'submitting'}>
          {step < LAST ? 'Continue' : state.status === 'submitting' ? 'Sending…' : state.submitError && state.retrySafe ? 'Send again' : 'Send request'}
        </button>
      </div>
    </form>
  );
}
