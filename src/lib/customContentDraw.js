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
