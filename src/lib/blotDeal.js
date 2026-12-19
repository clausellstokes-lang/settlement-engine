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
 */
import { deal } from './blotRecipe.js';
import { KINDS } from './blotReach.js';

/** The controls dealt: every control the late sheet names, and the Gallery's chosen name, which wears the chosen tab's ink. */
export const DEALT = `${KINDS}, .gv-mention__name`;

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

/** Deals every control not yet dealt. Returns how many were dealt now. */
export function dealAll(root = document) {
  let made = 0;
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (root.querySelectorAll(DEALT))) {
    if (dealt.has(el)) continue;
    dealt.add(el);
    const name = nameOf(el);
    el.style.setProperty('--blot-own-calm', deal('calm', `${name}|calm`).url);
    el.style.setProperty('--blot-own-tight', deal('tight', `${name}|tight`).url);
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
