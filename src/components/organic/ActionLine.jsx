import { Children, isValidElement, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import Button from '../primitives/Button.jsx';
import { pillTipPlace } from './Devices.jsx';
import './actionLine.css';

/**
 * organic/ActionLine.jsx: ONE ACTION AS ONE LINE (DRAFT ACTIONS 7, S3; the owner's words of 2026-12-15, X-2 point 3 (c) and the
 * chair's messages of 16:44 to 17:36 UTC). THE ONE PART ANY HOST DRAWS AN ACTION WITH: the dossier's bookmarks
 * (organic/DossierRail.jsx, organic/DraftActions.jsx) and, later, any other page's list of actions, by importing `ActionLine`
 * (and `HelpMark` where a host draws a mark alone). Nothing here reads a store or knows which action it draws.
 *
 * THE LINE: the action's words drawn as a section link is (the section list's own sheet: the sans at --lk-t5, line height 1.35, 0.3rem
 * above and below; no underline at rest, the links' own underline under the pointer and on the keyboard's focus; the chair's ruling
 * of 20:46 UTC on 2026-12-15, the owner's words "consistent with the section links above in format"); after the words, on the same
 * line, A PRICE OR A STATE in the quiet ink ("5 credits", "At launch", a running action's progress words); after those, where the
 * action has an explanation, THE PAGE'S OWN HELP MARK (the "?" the section heads draw, organic/Devices.jsx `InfoPill`'s drawing):
 * under the pointer, on the keyboard's focus and on a press it shows the explanation, the same words as before; it has a spoken
 * name of its own ("About" and the action's words). NO SECOND LINE AT REST (the owner's word: the mark is there so that the lines
 * do not crowd the box): one line at rest is the rule. THE ACTION'S OWN WORDS ARE NEVER CUT (the chair's ruling of 20:17 UTC on
 * 2026-12-15, X-2 point 3 (c) (iv) as the last resort): where the line cannot hold all of itself, ONLY ITS QUIET WORD (the price or the
 * state) goes to a second line under the words, in the quiet ink, at the links' pitch; the words and the mark stay on the first line.
 * An UNAVAILABLE line (an act that cannot be done yet) is drawn in the quiet ink, never underlined, its mark kept.
 * A LINE THAT WAITS FOR LAUNCH prints "At launch" and carries no mark (its explanation stays in its data). A QUIET LINE (a state
 * that is not an act, such as a saved draft's "Saved to Library") is the line inert in the quiet ink, never underlined.
 */

/** The state of a line that waits for launch, as the box prints it (X-2 point 3 (c) (iv); the full "Available at launch" elsewhere). */
export const AT_LAUNCH = 'At launch';
/** The help mark's spoken name: this word and the action's words. */
export const ABOUT = 'About';
/** A price leading an explanation ("5 credits", "5 credits · replaces the current prose"): the price is the line's, the rest the mark's. */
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
 * Splits an explanation that opens with a price: `{ price, hint }`. Any other explanation is the mark's whole.
 * @param {any} hint
 */
export function priceOf(hint) {
  if (typeof hint !== 'string') return { price: null, hint };
  const m = PRICE.exec(hint.trim());
  return m ? { price: m[1], hint: m[2] ?? null } : { price: null, hint };
}

/** The house's Button with every inline mark of its box unset, so the line's sheet alone draws it (as the kit's "?" does). */
const AS_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });
const cx = (...a) => a.filter(Boolean).join(' ');
const NO_STORE = () => () => {};
const RUNNING = () => true;
const TYPESET = () => false;

/**
 * THE PAGE'S OWN HELP MARK with a spoken name of its own: the "?" drawn by the kit's own classes (`lk-pill`), working as the
 * section heads' mark works: hover or focus shows the words; a press toggles them (a phone has no hover); Escape and a press
 * outside close them; the words are its description; opened, they stand in the page's top layer where the browser has one,
 * placed inside the window.
 * @param {{ text: any, name: string }} props
 */
export function HelpMark({ text, name }) {
  const [open, setOpen] = useState(false);
  const running = useSyncExternalStore(NO_STORE, RUNNING, TYPESET);
  const pinned = useRef(false);
  const ref = useRef(/** @type {HTMLSpanElement | null} */ (null));
  const tipRef = useRef(/** @type {HTMLSpanElement | null} */ (null));
  const id = `lk-act-help${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const show = () => setOpen(true);
  const close = () => { pinned.current = false; setOpen(false); };
  const letGo = () => { if (!pinned.current) setOpen(false); };
  const press = () => { if (pinned.current) close(); else { pinned.current = true; setOpen(true); } };

  useLayoutEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (/** @type {PointerEvent} */ e) => { if (ref.current && !ref.current.contains(/** @type {Node} */ (e.target))) close(); };
    const onKey = (/** @type {KeyboardEvent} */ e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKey);
    const tip = tipRef.current;
    const lifted = !!(tip && typeof tip.showPopover === 'function');
    const place = () => {
      if (!tip || !ref.current) return;
      const q = ref.current.getBoundingClientRect();
      if (!q.width) return;
      tip.style.setProperty('--lk-pill-width', '');
      const r = tip.getBoundingClientRect();
      const view = { width: window.innerWidth, height: window.innerHeight };
      const at = pillTipPlace(q, { width: r.width, height: r.height }, view);
      tip.style.setProperty('--lk-pill-width', `${at.width}px`);
      const fit = pillTipPlace(q, { width: at.width, height: tip.getBoundingClientRect().height }, view);
      tip.style.setProperty('--lk-pill-x', `${lifted ? fit.left : fit.left - q.left}px`);
      tip.style.setProperty('--lk-pill-y', `${lifted ? fit.top : fit.top - q.top}px`);
    };
    if (lifted && tip) {
      tip.setAttribute('popover', 'manual');
      try { tip.showPopover(); } catch { /* already shown */ }
    }
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      if (lifted && tip) {
        try { tip.hidePopover(); } catch { /* already hidden */ }
        tip.removeAttribute('popover');
      }
    };
  }, [open]);

  return (
    <span ref={ref} className={cx('lk-pill', 'lk-act__help', running && 'lk-pill--running', open && 'lk-pill--open')}>
      <Button className="lk-pill__press" style={AS_DRAWN} aria-label={name} aria-describedby={id} aria-expanded={open}
        onClick={press} onMouseEnter={show} onMouseLeave={letGo} onFocus={show} onBlur={letGo}><span className="lk-pill__q" aria-hidden="true">?</span></Button>
      <span className="lk-pill__tip" id={id} role="tooltip" ref={tipRef}>{text}</span>
    </span>
  );
}

/**
 * ONE ACTION AS ONE LINE.
 * @param {{ words: any, onClick?: any, hint?: any, state?: any, launch?: boolean, quiet?: boolean, className?: string,
 *   [key: string]: any }} props
 *   words: what the line says; hint: its explanation (a leading price is printed on the line, the rest behind the mark);
 *   state: a price or state printed on the line in the quiet ink (a running action's progress words); launch: the line waits
 *   for launch ("At launch", no mark); quiet: an inert state, not an act; running: the action runs (its state the progress words);
 *   unavailable: an act that cannot be done yet, drawn quiet with its mark; every other prop is the line's own button's.
 */
export function ActionLine({ words, hint = null, state = null, launch = false, quiet = false, running = false, unavailable = false,
  className = '', 'aria-describedby': described, ...button }) {
  const stateId = `lk-act-state${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const lineRef = useRef(/** @type {HTMLSpanElement | null} */ (null));
  const split = priceOf(hint);
  const said = launch ? AT_LAUNCH : (state ?? split.price);
  const mark = launch || quiet ? null : split.hint;
  const by = [described, said ? stateId : null].filter(Boolean).join(' ') || undefined;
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
      {mark && <HelpMark text={mark} name={`${ABOUT} ${textOf(words)}`} />}
    </span>
  );
}

/** The words of a control's children, a launch pill among them set aside (the line prints its state itself). */
export function wordsOf(children, isPill) {
  return Children.toArray(children).filter((c) => !isPill(c));
}
