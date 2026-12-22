import { Children, isValidElement, useId, useLayoutEffect, useRef } from 'react';
import Button from '../primitives/Button.jsx';
import './actionLine.css';

/**
 * organic/ActionLine.jsx: ONE ACTION AS ONE LINE (DRAFT ACTIONS 7, S3; the owner's words of 2026-12-15, X-2 point 3 (c) and the
 * chair's messages of 16:44 to 17:36 UTC). THE ONE PART ANY HOST DRAWS AN ACTION WITH: the dossier's bookmarks
 * (organic/DossierRail.jsx, organic/DraftActions.jsx) and, later, any other page's list of actions, by importing `ActionLine`
 * Nothing here reads a store or knows which action it draws.
 *
 * THE LINE: the action's words drawn as a section link is (the section list's own sheet: the sans at --lk-t5, line height 1.35, 0.3rem
 * above and below; no underline at rest, the links' own underline under the pointer and on the keyboard's focus; the chair's ruling
 * of 20:46 UTC on 2026-12-15, the owner's words "consistent with the section links above in format"); after the words, on the same
 * line, A PRICE OR A STATE in the quiet ink ("5 credits", "At launch", a running action's progress words). NO "?" AND NO
 * EXPLANATION (the owner's order of 2026-12-21: "Remove the ? And their associated text"): a line's explanation is drawn no more,
 * for any line (the chair's rulings of 05:37 and after on the five that named a plan, a sign-in, credits or an account). NO SECOND
 * LINE AT REST: one line at rest is the rule. THE ACTION'S OWN WORDS ARE NEVER CUT (the chair's ruling of 20:17 UTC on
 * 2026-12-15, X-2 point 3 (c) (iv) as the last resort): where the line cannot hold all of itself, ONLY ITS QUIET WORD (the price or the
 * state) goes to a second line under the words, in the quiet ink, at the links' pitch; the words stay on the first line.
 * An UNAVAILABLE line (an act that cannot be done yet) is drawn in the quiet ink, never underlined. THE ONE REASON PRINTED IN PLAIN
 * SIGHT (`reason`; the chair's ruling of 2026-12-21): where a line is closed for a reason said nowhere else, the reason and the
 * way out stand under the line in its own quiet ink, in the page's flow: no mark, no hover, no layer.
 * A LINE THAT WAITS FOR LAUNCH prints "At launch". A QUIET LINE (a state
 * that is not an act, such as a saved draft's "Saved to Library") is the line inert in the quiet ink, never underlined.
 */

/** The state of a line that waits for launch, as the box prints it (X-2 point 3 (c) (iv); the full "Available at launch" elsewhere). */
export const AT_LAUNCH = 'At launch';
/** A price leading an explanation ("5 credits", "5 credits · replaces the narration"): the price is the line's; the rest is drawn no more. */
const PRICE = /^(\d[\d,]*\s+credits?)(?:\s+·\s+(.+))?$/;

/** The words of a node, as text (for a spoken name and to tell a hover title that only repeats the words). */
export function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) return textOf(/** @type {any} */ (node.props).children);
  return '';
}

/**
 * Splits an explanation that opens with a price: `{ price, hint }`.
 * @param {any} hint
 */
export function priceOf(hint) {
  if (typeof hint !== 'string') return { price: null, hint };
  const m = PRICE.exec(hint.trim());
  return m ? { price: m[1], hint: m[2] ?? null } : { price: null, hint };
}

/** The house's Button with every inline mark of its box unset, so the line's sheet alone draws it. */
const AS_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });
const cx = (...a) => a.filter(Boolean).join(' ');

/**
 * ONE ACTION AS ONE LINE.
 * @param {{ words: any, onClick?: any, hint?: any, state?: any, launch?: boolean, quiet?: boolean, className?: string,
 *   [key: string]: any }} props
 *   words: what the line says; hint: its explanation (a leading price is printed on the line, the rest drawn nowhere);
 *   state: a price or state printed on the line in the quiet ink (a running action's progress words); launch: the line waits
 *   for launch ("At launch"); quiet: an inert state, not an act; running: the action runs (its state the progress words);
 *   unavailable: an act that cannot be done yet, drawn quiet; reason: why the line is closed and the way out, printed under it
 *   in the quiet ink; every other prop is the line's own button's.
 */
export function ActionLine({ words, hint = null, state = null, launch = false, quiet = false, running = false, unavailable = false,
  reason = null, className = '', 'aria-describedby': described, ...button }) {
  const stateId = `lk-act-state${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const reasonId = `lk-act-reason${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const lineRef = useRef(/** @type {HTMLSpanElement | null} */ (null));
  const split = priceOf(hint);
  const said = launch ? AT_LAUNCH : (state ?? split.price);
  const by = [described, said ? stateId : null, reason ? reasonId : null].filter(Boolean).join(' ') || undefined;
  // THE QUIET WORD'S SECOND LINE, the last resort: measured as the line's room changes; a mark of the part's own (`data-two`), so a
  // render of the line does not take it away. A LINE WITH NO QUIET WORD that one line cannot hold (`data-wrap`) stands on two lines
  // of whole words (the chair's ruling Z-8 point 8 (i) on 2026-12-18: only where the box is narrower than its full width).
  useLayoutEffect(() => {
    const el = lineRef.current;
    if (!el) return undefined;
    const fit = () => {
      el.removeAttribute('data-two');
      el.removeAttribute('data-wrap');
      if (el.scrollWidth > el.clientWidth + 0.5) el.setAttribute(said ? 'data-two' : 'data-wrap', '');
    };
    fit();
    const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    watch?.observe(el.parentElement ?? el);
    return () => watch?.disconnect();
  });
  return (
    <span ref={lineRef} className={cx('lk-act', launch && 'lk-act--launch', quiet && 'lk-act--quiet', unavailable && 'lk-act--unavailable',
      (running || button.busy) && 'lk-act--busy', className)}>
      <Button {...button} className="lk-act__press" style={AS_DRAWN} aria-describedby={by}>
        <span className="lk-act__words">{words}</span>
      </Button>
      {said && <span id={stateId} className="lk-act__state">{said}</span>}
      {reason && <span id={reasonId} className="lk-act__reason">{reason}</span>}
    </span>
  );
}

/** The words of a control's children, a launch pill among them set aside (the line prints its state itself). */
export function wordsOf(children, isPill) {
  return Children.toArray(children).filter((c) => !isPill(c));
}
