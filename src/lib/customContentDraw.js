/**
 * customContentDraw.js — THE ONE QUESTION A DRAW ASKS: may a town draw on custom
 * content now?
 *
 * The answer is the doors registry's and nothing else (src/lib/underDevelopment.js):
 * while the custom content page is closed, no new town draws on the account's custom
 * content, its content tunables or its content environment, and no open page offers a
 * custom thing to a town. No environment variable, query parameter, stored flag or tier
 * changes the answer; removing the page's name from the registry reopens every draw.
 *
 * A leaf beside the registry: it imports nothing else, so any store path may ask it.
 */
import { DOOR, doorClosed } from './underDevelopment.js';

/**
 * @returns {boolean} true when a town may draw on custom content now
 */
export function customContentMayDraw() {
  return !doorClosed(DOOR.CUSTOM_CONTENT);
}

/** What a town's pages are given of the library's traditions while the door is closed: none. */
const NO_LIBRARY_TRADITIONS = Object.freeze([]);

/**
 * THE ONE READ of the library's traditions for what a town shows (its Traditions tab, the table
 * view, its voices, a search over it, a saved town's and a draft's export). While the custom
 * content page is closed a town shows only what its own record holds, so this answers what an
 * account whose library holds none gives: one stable empty list, never a new one, so a component
 * that selects it re-renders on nothing. Opened, it is the store's own value, as before the door.
 * @param {{ customContent?: { traditions?: unknown } } | null | undefined} state  the store's state
 * @returns {unknown} the library's traditions, or the closed answer
 */
export function shownCustomTraditions(state) {
  return customContentMayDraw() ? state?.customContent?.traditions : NO_LIBRARY_TRADITIONS;
}
