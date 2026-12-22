/**
 * founders/RequestChairLetter.jsx — THE REQUEST FOR A CHAIR (§5b).
 *
 * "Claim a founder seat" is dead vocabulary. A chair is asked for by LETTER.
 *
 * THE LETTER IS THE FORM, AND THE FORM IS THE FILTER. Two prompts in the
 * covenant's register, framed around what a founder IS — a patron whose name the
 * Hall keeps for as long as SettlementForge runs — never around what a founder
 * GETS. There is no price anywhere, no "apply now", and deliberately NO
 * reach/audience/follower field: chairs will often go to prominent DMs, but a
 * form that smells like an influencer application attracts applicants, and a
 * letter attracts believers. The owner reads standing from a letter.
 *
 * EXPECTATION HONESTY (binding copy law): chairs are few, invitations are rare,
 * and a letter may not be answered with a chair. No queue position, no status
 * tracker, no implied timeline. ONE promise, and it is the only one that is
 * true — every letter is read.
 *
 * PRESENCE, NOT DISABLEMENT: this component is not rendered at all when the Hall
 * is full. The parent derives that from the same ledger read as the counter, so
 * a chair freed by any path reopens the letterbox with no code change here.
 *
 * SIGNED-IN REQUIRED — an honor needs a bearer. An anonymous visitor sees the
 * control and is asked to sign in first, on a real link that returns to the Hall.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from '../primitives/Button.jsx';
import {
  HALL_LETTER_PROMPTS, HALL_LETTER_MAX,
  validateChairLetterAnswer, HALL_CIVILITY_GUARD,
} from '../../lib/foundersHall.js';

const SIGN_IN_HREF = `/signin?next=${encodeURIComponent('/founders')}`;

/** Why a band-failed answer was refused, said plainly and without moralizing. */
function refusal(reason) {
  if (reason === 'empty') return 'Answer both questions.';
  if (reason === 'short') return 'Write a line or two more.';
  if (reason === 'long') return `Keep this under ${HALL_LETTER_MAX.toLocaleString('en-US')} characters.`;
  if (reason === 'blocked') return 'That wording cannot be used. If this is wrong, write to Support.';
  return null;
}

/**
 * @param {Object} props
 * @param {{ user?: { id?: string, email?: string } }|null} props.auth
 * @param {(letter: { userId: string, email: string, answers: Record<string,string> }) => Promise<{ok: boolean, error: string|null}>} props.onSubmit
 * @param {(userId: string) => Promise<import('../../lib/founderChairRequest.js').ChairRequestStanding>} props.onLoadStanding
 * @param {((text: string) => { blocked: boolean })|null} [props.civilityGuard]
 */
export default function RequestChairLetter({ auth, onSubmit, onLoadStanding, civilityGuard = HALL_CIVILITY_GUARD }) {
  const userId = auth?.user?.id || null;
  const [standing, setStanding] = useState(null);
  const [writing, setWriting] = useState(false);
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState(null);
  // THE LETTER'S FIELDS GROW WITH THEIR TEXT (CURES LOOK B 3, unit (60a); the chair's cure of 11:25 UTC on 2026-12-16): each
  // starts at two rows and grows as the house's notes field grows (organic/Devices.jsx FeintField `grow`, CURES LOOK 3: its
  // height set to its text's on each change and on a resize), with no scroll inside it and no drag handle
  // (styles/foundersHall.css).
  const fieldRefs = useRef({});
  useLayoutEffect(() => {
    if (!writing) return undefined;
    const fit = () => {
      for (const el of Object.values(fieldRefs.current)) {
        if (el) { el.style.height = 'auto'; el.style.height = `${el.scrollHeight}px`; }
      }
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [writing, answers]);

  useEffect(() => {
    let alive = true;
    (async () => {
      if (!userId || !onLoadStanding) { if (alive) setStanding(null); return; }
      const s = await onLoadStanding(userId);
      if (alive) setStanding(s);
    })();
    return () => { alive = false; };
  }, [userId, onLoadStanding]);

  const handleSubmit = async () => {
    const nextErrors = {};
    for (const p of HALL_LETTER_PROMPTS) {
      const r = validateChairLetterAnswer(answers[p.key], { civility: civilityGuard });
      if (!r.ok) nextErrors[p.key] = refusal(r.reason);
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSending(true);
    setSendError(null);
    const res = await onSubmit({ userId, email: auth?.user?.email || '', answers });
    setSending(false);
    if (res?.ok) { setSent(true); setWriting(false); } else setSendError(res?.error || 'Your letter was not sent. Try again.');
  };

  // COMPOSED IN THE SITE GRAMMAR (SITE-PAGE FOUNDERS 2): a section under the grammar's rule, its heading
  // the grammar's h2, its lines prose, its one way onward the page's one gold action (the sign-in as the
  // grammar's gold button; signed in, the shared Button, as it is); the letter's fields at the grammar's
  // measures (src/styles/foundersHall.css, 4).
  return (
    <section aria-label="Request a chair">
      <h2>Request a chair</h2>

      {/* EXPECTATION HONESTY — stated before the control, never after it. */}
      <div className="sg-prose">
        <p>Ask by letter. Not every letter is answered with a chair.</p>
      </div>

      {sent ? (
        <div className="sg-prose"><p>Letter sent.</p></div>
      ) : !userId ? (
        <div className="sg-actions">
          <a href={SIGN_IN_HREF} className="sg-btn sg-btn--main">Sign in</a>
        </div>
      ) : standing && standing.state === 'open' ? (
        <div className="sg-prose"><p>Your letter is waiting for an answer.</p></div>
      ) : standing && standing.state === 'cooling' ? (
        <div className="sg-prose"><p>You may write again in {standing.daysLeft} {standing.daysLeft === 1 ? 'day' : 'days'}.</p></div>
      ) : !writing ? (
        <div className="sg-actions">
          <Button variant="primary" size="lg" onClick={() => setWriting(true)}>
            Write your letter
          </Button>
        </div>
      ) : (
        <div className="sg-hall-letter">
          {HALL_LETTER_PROMPTS.map((p) => (
            <label key={p.key} htmlFor={`sf-hall-letter-${p.key}`} className="sg-field">
              <span className="sg-field-label">{p.label}</span>
              {p.help && <span className="sg-help-line">{p.help}</span>}
              <textarea
                id={`sf-hall-letter-${p.key}`}
                ref={(el) => { fieldRefs.current[p.key] = el; }}
                // The <label htmlFor> above already binds this control; the
                // explicit aria-label is here because the id is a template
                // literal the a11y linter cannot resolve statically, and a
                // control the linter cannot prove is labelled is one nobody can
                // prove is labelled.
                aria-label={p.label}
                rows={2}
                value={answers[p.key] || ''}
                onChange={(e) => setAnswers((a) => ({ ...a, [p.key]: e.target.value }))}
                className={errors[p.key] ? 'is-refused' : undefined}
              />
              {errors[p.key] && (
                <span role="alert" className="sg-help-line sg-hall-refusal">{errors[p.key]}</span>
              )}
            </label>
          ))}
          {sendError && <p role="alert" className="sg-help-line sg-hall-refusal">{sendError}</p>}
          <div className="sg-actions">
            <Button variant="primary" size="lg" onClick={handleSubmit} busy={sending}>
              Send the letter
            </Button>
            <Button variant="ghost" size="md" onClick={() => setWriting(false)}>
              Not now
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
