/**
 * lib/cardMark.js: THE LOOK A LINK IS SHARED IN, WRITTEN IN ITS ADDRESS (the owner, 2026-12-26: the dark card is for a link shared by
 * somebody whose site stands in the dark look). A chat app fetches one picture for a link and never learns the look of the one who
 * reads it, so the address carries the sharer's. The mark is `card=dark` and nothing else; the light look has none. No other value is
 * read or written.
 *
 * PURE: no window, no import. The server's two functions read it (api/_galleryMeta.js, api/_metaShell.js) and so does the browser
 * (lib/publicAddress.js for what a button hands out, lib/barMark.js for the address bar).
 */
const KEY = 'card';
const DARK = 'dark';
/** A part of a query that is the mark, whole. */
const MARK = `${KEY}=${DARK}`;

/** The parts of a query, without the mark. @param {string} search */
const others = (search) => search.replace(/^\?/, '').split('&').filter((part) => part && part !== MARK);

/** Whether a query carries the mark. @param {string | URLSearchParams} [search] */
export const hasCardMark = (search = '') => new URLSearchParams(search).getAll(KEY).includes(DARK);

/**
 * An address with the mark, or without it; its path, the rest of its query and its hash stay to the letter, and so does an address
 * that stands as asked already.
 * @param {string} address a path or a whole address
 * @param {boolean} dark
 * @returns {string}
 */
export function withCardMark(address, dark) {
  const [, path, search = '', hash = ''] = /** @type {RegExpMatchArray} */ (String(address).match(/^([^?#]*)(\?[^#]*)?(#[\s\S]*)?$/));
  if (hasCardMark(search) === dark) return String(address);
  const parts = dark ? [...others(search), MARK] : others(search);
  return `${path}${parts.length ? `?${parts.join('&')}` : ''}${hash}`;
}

/** An address without the mark. @param {string} address */
export const withoutCardMark = (address) => withCardMark(address, false);
