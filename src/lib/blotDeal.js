/**
 * lib/blotDeal.js: EVERY BLOT ITS OWN OUTLINE (BLOT EACH 1, (B2); the owner's words of 2026-12-19: "The same thing with the
 * ink blot buttons, every single one is unique to each other"; the twenty-third chair's Z-14 point 3 (e)).
 *
 * Started by the late chunk (lib/blotLate.js) once the late sheet has arrived, in the same task, before the sheet's rules are
 * first painted, so a blot's ink shows its own outline from the first frame (NO JUMP). Each control the late sheet names gets
 * a number from its own stable name alone (`nameOf`, FNV-1a, 32 bits). The number is fed into the one recipe
 * (lib/blotRecipe.js) for each of its two settings, calm and tight; a number whose outline would lay the words in the fade is
 * dealt again by the recipe's fixed rule, from the name alone. The outlines are written as two custom properties on the control (`--blot-own-calm`,
 * `--blot-own-tight`), which the sheets and the control's patch read before the generated set. A blot
 * keeps its outline while it stands: it is dealt once. Where no script runs the generated set stands as before.
 *
 * A CHOICE OF A SET is dealt a third image beside them, `--blot-own-faint`: its own tight outline as a wash that has dried (the
 * owner, 2026-12-23), which the sheet paints behind it while it is not chosen. Only a choice (`isChoice`): the string is about
 * 2 KB. Where no script runs there is none, and nothing is drawn.
 */
import { deal, faintSvg, urlOf, FAINT, FAINT_NIGHT } from './blotRecipe.js';
import { nightStands } from './look.js';
import { KINDS, schedule } from './blotReach.js';

/** The controls dealt: every control the late sheet names, and the Gallery's chosen name, which wears the chosen tab's ink; with them the dark
 *  name bar of a dossier drawn small (the front page, About), which no one presses: its ink has no straight side either. */
export const DEALT = `${KINDS}, .gv-mention__name, .sf-home-mini-bar`;

const dealt = new WeakSet();

/**
 * THE CONTROL'S OWN STABLE NAME, and nothing else (the chair's rule of 07:23 UTC: never of how many controls were drawn before
 * it, of what the store holds, of a measured size, of a count in its label, or of time): its kind (its classes, less the
 * state classes), its words with every figure taken out (or its label where it has no words), and its own stable attributes
 * where it has them: its label, its target, its value, its name (BLOT EACH 1, (U2)). The same control has the same outline on
 * every page, in every state of the store, on every render.
 */
export function nameOf(el) {
  const kind = [...el.classList].filter((c) => !/^(is-|oc-m-)/.test(c)).sort().join('.');
  const raw = (el.textContent || '').trim() || el.getAttribute('aria-label') || '';
  const plain = (v) => (v || '').replace(/[0-9][0-9.,:%]*/g, '#').replace(/\s+/g, ' ').trim().slice(0, 80);
  // (U2) its own stable attributes where it has them: its label, its target, its value, its name (each with figures taken
  // out); never an id made at mount, never its place, never anything of the page or the store
  const own = ['aria-label', 'href', 'value', 'name'].map((a) => plain(el.getAttribute(a))).join('|');
  return `${kind}|${plain(raw)}|${own}`;
}

const STATE = ['aria-pressed', 'aria-checked', 'aria-selected'];
const hasState = (el) => STATE.some((a) => el.hasAttribute(a));
/** No faint blot: the bookmark, the painted bars, the sign-in, the ready texts (lines of prose to pick), the purple of launch, a row of writing
 *  tools (bold, italic, a colour: they act on the words and are no choice of a set). A press that opens a fold is no choice either (`isChoice`). */
const NO_FAINT = '.lk-dr, .lk-sl-jump, .lk-dr-row__menu, [data-sf-arrow-header], [data-sf-bottom-nav], .sg-signin-sheet, [aria-labelledby="auth-modal-title"], .ek-ready__list, .is-launch, [data-skin="launch"], [role="toolbar"]';

/**
 * A CHOICE OF A SET (the owner, 2026-12-23): what the sheet may lay the faint blot behind while it is not chosen. A station of
 * the gauge, a tab of either row; any control of a marked set (`data-blot-set`, `data-blot-each`)
 * and of Create's grid of chips (the resources, which cycle through four states and say none); and, in a row nobody
 * marked, a control that says whether it is chosen and stands beside another that does (a press that says it alone, a lone
 * switch, is no set).
 */
export function isChoice(el) {
  if (el.closest(NO_FAINT) || el.hasAttribute('aria-expanded')) return false;
  if (el.matches('.sf-gauge-station, .lk-tabs__sub, .lk-tabs__group, .lk-edit-tab') || el.closest('[data-blot-set], [data-blot-each], .cr-chips')) return true;
  if (!hasState(el)) return false;
  const seat = el.closest('.lk-act') || el; // an action line stands in a box of its own
  return !!seat.parentElement && [...seat.parentElement.children].some((o) => {
    const press = o.matches('.lk-act') ? o.querySelector(':scope > .lk-act__press') : o;
    return o !== seat && !!press && press.matches(KINDS) && hasState(press);
  });
}

const more = () => typeof matchMedia === 'function' && matchMedia('(prefers-contrast: more)').matches;
/** The faint blot's ink and amounts by the look that stands: the ink is the chosen blot's own as the page has it, black by day and light by
 *  night (styles/night.css), read once for each look. @type {Record<string, import('./blotRecipe.js').FaintWash>} */
const WASHES = {};
function washNow() {
  const night = nightStands();
  return (WASHES[night ? 'night' : 'day'] ??= {
    ...(night ? FAINT_NIGHT : FAINT),
    ink: /^#[0-9a-f]{6}$/i.exec(getComputedStyle(document.documentElement).getPropertyValue('--oc-btn-blotchosen').trim())?.[0] ?? FAINT.ink,
  });
}
/** Deals a choice its faint blot: its own tight outline, dried (lib/blotRecipe.js), a breath darker than the paper by day, lighter by night. */
function dealFaint(el, p) {
  const wash = washNow();
  el.style.setProperty('--blot-own-faint', urlOf(faintSvg(p, more() ? wash.rimMore : wash.rim, wash)));
}
/** Deals the faint blots that stand once more, and nothing else. */
function dealFaintAgain() {
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[style*="--blot-own-faint"]'))) dealFaint(el, deal('tight', `${nameOf(el)}|tight`).p);
}

/** Deals every control not yet dealt. Returns how many were dealt now. */
export function dealAll(root = document) {
  let made = 0;
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (root.querySelectorAll(DEALT))) {
    if (dealt.has(el)) continue;
    dealt.add(el);
    const name = nameOf(el);
    el.style.setProperty('--blot-own-calm', deal('calm', `${name}|calm`).url);
    const tight = deal('tight', `${name}|tight`);
    el.style.setProperty('--blot-own-tight', tight.url);
    if (isChoice(el)) dealFaint(el, tight.p);
    made++;
  }
  return made;
}

let started = false;
/** Deals now, and again in the same microtask as any change of the page's tree, before the frame is painted. */
export function startDealing() {
  if (started || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  started = true;
  if (dealAll()) schedule(); // the faint blots' room is measured once they are dealt (lib/blotReach.js)
  // more contrast asked for, or no longer, or the look changed from light to dark (public/look.js), while the page stands: the
  // faint blots alone are drawn again
  if (typeof matchMedia === 'function') matchMedia('(prefers-contrast: more)').addEventListener?.('change', dealFaintAgain);
  new MutationObserver(dealFaintAgain).observe(document.documentElement, { attributes: true, attributeFilter: ['data-night'] });
  new MutationObserver(() => { dealAll(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
