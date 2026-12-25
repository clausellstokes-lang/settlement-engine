/**
 * openPageAt.js - the search opens a page AT the thing it found (the lane SEARCH WORDS of 2026-12-25, S4). A thing of the entity
 * index is opened by the one navigator (useNavigateToEntity.js). The other kinds stand at an address of their page
 * (domain/dossier/searchPlaces.js): the page is opened, and once it has drawn that address it is brought to the top. A page's
 * chunk may still be loading, so the address is looked for over a few seconds and then let go: the page stands open at its head.
 *
 * @enforced-by tests/ui/dossierSearchNewKinds.test.jsx
 */

/** How long the address is looked for, and how often, in milliseconds. */
const LOOK = Object.freeze({ every: 60, tries: 80 });
/** The one search under way: a later opening ends the one before it. */
let last = 0;

/**
 * @param {(tabId: string) => void} openTab @param {string} tab @param {string | null | undefined} at  a DOM address of that page
 */
export function openPageAt(openTab, tab, at) {
  openTab(tab);
  last += 1;
  if (!at) return;
  const mine = last;
  let left = LOOK.tries;
  const look = () => {
    if (mine !== last || typeof document === 'undefined') return; // another page was opened, or the page is gone
    // the results stand in the page's place until the query is cleared, and draw the same piece under the same address
    const el = document.querySelector('[data-search-object]') ? null : document.getElementById(at);
    if (el) el.scrollIntoView?.({ block: 'start' });
    else if (left > 0) { left -= 1; setTimeout(look, LOOK.every); }
  };
  setTimeout(look, 0);
}

/** The address a found thing stands at on its page, or null (dossierSearchPages.js :: meta.at). @param {{ meta?: Record<string, unknown> }} object @returns {string | null} */
export const placeOf = (object) => (typeof object?.meta?.at === 'string' ? object.meta.at : null);
