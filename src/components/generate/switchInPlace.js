/**
 * generate/switchInPlace.js: THE SAVED SETTLEMENT'S PAGE TAKES THE MADE DRAFT'S PLACE AND NOTHING JUMPS (SAVED ON CREATE, 2026-12-25). In one turn:
 * the lines under a phone's "Actions" fold as after any pressed line, the words being read are measured, the page is changed, what was open is opened
 * again (dossier/carriedOver.js), the same words are put back at the same height, and the keyboard's focus stands where it stood.
 */
import { flushSync } from 'react-dom';
import { beginCarry, endCarry } from '../dossier/carriedOver.js';
import { foldRows } from '../organic/useRowActions.js';

const PANEL = '[role="tabpanel"]';
/** An address the page itself gives a part, the same on both pages; React's own (`_r_7_`) are new with each. */
const OWN_ID = /^[A-Za-z][\w-]+$/;
const nameOf = (/** @type {Element} */ el) => el.getAttribute('aria-labelledby') || el.getAttribute('aria-label') || el.id || el.getAttribute('name') || '';
const foldName = (/** @type {Element} */ d) => d.querySelector(':scope > summary')?.textContent?.trim() || '';

/** The part of the page at the head of the window: the first marked part under it, else the nearest above, else the page itself. */
function partRead(/** @type {Element | null} */ panel) {
  if (!panel) return null;
  const parts = [...panel.querySelectorAll('[id]')].filter((el) => OWN_ID.test(el.id)).map((el) => ({ id: el.id, top: el.getBoundingClientRect().top, seen: el.getClientRects().length > 0 })).filter((p) => p.seen);
  const line = 90; // under the site's header
  return parts.find((p) => p.top >= line && p.top < window.innerHeight) ?? parts.filter((p) => p.top < line).at(-1) ?? { id: null, top: panel.getBoundingClientRect().top };
}

/** Where the keyboard's focus stands in the dossier: a field with its caret, or a control. */
function focusRead() {
  const el = document.activeElement;
  // the save's line is inert once it is pressed, and an inert line lets the focus go to the page
  if ((!el || el === document.body) && document.querySelector('[data-draft-action="save"] button:disabled')) return { field: null };
  if (!el?.closest('.lk-dossier-card')) return null;
  if (!(el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement)) return { field: null };
  let caret = null;
  try { caret = [el.selectionStart, el.selectionEnd]; } catch { /* a field with no caret */ }
  return { field: el.tagName, name: nameOf(el), caret };
}

function putFocus(/** @type {ReturnType<typeof focusRead>} */ was) {
  if (!was || (document.activeElement && document.activeElement !== document.body)) return;
  const card = document.querySelector('.lk-dossier-card');
  if (!card) return;
  const { field, name, caret } = /** @type {any} */ (was);
  const same = field && [...card.querySelectorAll(field)].find((/** @type {Element} */ el) => nameOf(el) === name);
  // the pressed line went with the draft's actions: the focus stands on the head of the actions that took their place
  const heads = [...card.querySelectorAll('.lk-dr__head[data-part="actions"] > summary, .lk-dr-row__ctl')];
  const to = /** @type {any} */ (same || heads.find((el) => el.getClientRects().length > 0));
  to?.focus({ preventScroll: true });
  if (same && caret && caret[0] != null) { try { same.setSelectionRange(caret[0], caret[1]); } catch { /* a field with no caret */ } }
}

/** @param {() => void} change what changes the page (a state set) */
export function switchInPlace(change) {
  foldRows();
  const panel = document.querySelector(PANEL);
  const folds = panel ? [...panel.querySelectorAll('details')].map((d) => ({ name: foldName(d), open: d.open })) : [];
  const part = partRead(panel);
  const focus = focusRead();
  const y = window.scrollY;
  beginCarry();
  try { flushSync(change); } finally { endCarry(); }
  const now = document.querySelector(PANEL);
  if (now) {
    const left = [...now.querySelectorAll('details')];
    for (const { name, open } of folds) {
      const at = left.findIndex((d) => foldName(d) === name);
      if (at < 0) continue;
      const [d] = left.splice(at, 1);
      if (d.open !== open) d.open = open;
    }
  }
  if (window.scrollY !== y) window.scrollTo({ top: y, behavior: 'instant' });
  // one at the head of the page stays there; one further down keeps the words before the eyes
  const same = part && now && (part.id ? document.getElementById(part.id) : now);
  if (y > 0 && same) {
    const moved = same.getBoundingClientRect().top - part.top;
    if (Math.abs(moved) >= 1) window.scrollTo({ top: window.scrollY + moved, behavior: 'instant' });
  }
  putFocus(focus);
}
