/**
 * lib/blotDeal.js: EVERY BLOT ITS OWN OUTLINE (BLOT EACH 1, (B2); the owner's words of 2026-12-19: "The same thing with the
 * ink blot buttons, every single one is unique to each other"; the twenty-third chair's Z-14 point 3 (e)).
 *
 * Started by the late chunk (lib/blotLate.js) once the late sheet has arrived, in the same task, before the sheet's rules are
 * first painted, so a blot's ink shows its own outline from the first frame (NO JUMP). Each control the late sheet names gets
 * a number from what it is: the page's address, its words, and its place among the blots of the same words on that page
 * (FNV-1a, 32 bits). The number is fed into the one recipe (lib/blotRecipe.js) for each of its two settings, calm and tight;
 * a number whose outline would lay the words in the fade, or whose noise another blot of the page already wears, is dealt
 * again by the recipe's fixed rule. The outlines are written as two custom properties on the control (`--blot-own-calm`,
 * `--blot-own-tight`), which the sheets and the control's patch read before the generated set. A blot
 * keeps its outline while it stands: it is dealt once. Where no script runs the generated set stands as before.
 */
import { deal } from './blotRecipe.js';
import { KINDS } from './blotReach.js';

/** The controls dealt: every control the late sheet names, and the Gallery's chosen name, which wears the chosen tab's ink. */
export const DEALT = `${KINDS}, .gv-mention__name`;

const dealt = new WeakSet();
let page = '';
/** @type {Map<string, number>} */ let counts = new Map();
/** @type {Record<'calm'|'tight', Set<number>>} */ let taken = { calm: new Set(), tight: new Set() };

/** The key of a control: the page's address, its words, and its place among the dealt blots of the same words. */
function keyOf(el) {
  const words = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80) || (el.getAttribute('aria-label') || '');
  const n = counts.get(words) || 0;
  counts.set(words, n + 1);
  return `${page}|${words}|${n}`;
}

/** Deals every control not yet dealt, in the page's order. Returns how many were dealt now. */
export function dealAll(root = document) {
  if (location.pathname !== page) { page = location.pathname; counts = new Map(); taken = { calm: new Set(), tight: new Set() }; }
  let made = 0;
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (root.querySelectorAll(DEALT))) {
    if (dealt.has(el)) continue;
    dealt.add(el);
    const key = keyOf(el);
    el.style.setProperty('--blot-own-calm', deal('calm', `${key}|calm`, taken.calm).url);
    el.style.setProperty('--blot-own-tight', deal('tight', `${key}|tight`, taken.tight).url);
    made++;
  }
  return made;
}

let started = false;
/** Deals now, and again in the same microtask as any change of the page's tree, before the frame is painted. */
export function startDealing() {
  if (started || typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  started = true;
  dealAll();
  new MutationObserver(() => { dealAll(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
