/**
 * lib/barMark.js: THE MARK OF THE DARK LOOK IN THE ADDRESS BAR (lib/cardMark.js says what the mark is). A page can be shared without a
 * button of the site: its address copied out of the bar, or by the phone's own share button, which on an iPhone hands out the page's
 * rel=canonical (and by one report its og:url). So in the dark look all three carry the mark on the public pages, and in the light look
 * all three lose it, a marked link opened by day included.
 *
 * ONLY AFTER THE READER'S FIRST TOUCH of the page. A search engine's renderer may stand in the dark look by its clock; it touches
 * nothing, and must never see a marked canonical.
 *
 * The entry one stands on is written over with its own state (history.replaceState), so Back and Forward have no step more, and no
 * word goes to the router: the mark names no page. An address that may hold something of its own (a payment's return, a sign-in's hash,
 * a legacy ?view=, the words of a search) is left alone whole, and so is every page that is not open to a search engine.
 * The listeners ride the lazy chunk of components/FloatingAffordances.jsx. @enforced-by tests/lib/barMark.test.js
 */
import { withCardMark } from './cardMark.js';
import { nightStands } from './look.js';
import { guardForView, resolveLocation } from './routes.js';
import { NOINDEX_VIEWS, ORIGIN } from './seo.js';

const TOUCHES = ['pointerdown', 'keydown', 'touchstart'];
/** The only parts of a query the mark stands beside: the mark, a shared settlement's slug, and where a visitor came from. */
const KNOWN_PART = /^(?:card|slug|utm_[a-z_]+)$/;
/** A hash that names a part of a page, and holds nothing. */
const PART_OF_PAGE = /^#[A-Za-z][\w-]*$/;

/**
 * Whether an address is a public page of the site and nothing more.
 * @param {{ pathname: string, search: string, hash: string }} at
 * @returns {boolean}
 */
export function mayCarryMark({ pathname, search, hash }) {
  if (pathname === '/') return false; // on its way to /home (App.jsx), or a return with something to read
  if (hash && !PART_OF_PAGE.test(hash)) return false;
  for (const key of new URLSearchParams(search).keys()) if (!KNOWN_PART.test(key)) return false;
  try {
    const { view, notFound, legacy } = resolveLocation(pathname);
    return !notFound && !legacy && !guardForView(view) && !NOINDEX_VIEWS.has(view);
  } catch { return false; } // an address that cannot be read
}

const FRONT = `${ORIGIN}/`;
const FRONT_DARK = withCardMark(`${ORIGIN}/home`, true);
/**
 * The canonical address in a look. The front door's is the bare root, which is served as a file and would lose the mark: by night it is
 * /home, the same page.
 * @param {string} href @param {boolean} dark
 */
export function canonicalInLook(href, dark) {
  if (dark) return href === FRONT ? FRONT_DARK : withCardMark(href, true);
  return href === FRONT_DARK ? FRONT : withCardMark(href, false);
}

function write() {
  if (!mayCarryMark(window.location)) return;
  const dark = nightStands();
  const here = window.location.pathname + window.location.search + window.location.hash;
  const inLook = withCardMark(here, dark);
  try {
    if (inLook !== here) window.history.replaceState(window.history.state, '', inLook);
  } catch { /* a browser that refuses many writes keeps the last */ }
  for (const [tag, holds] of [['link[rel="canonical"]', 'href'], ['meta[property="og:url"]', 'content']]) {
    const el = document.head.querySelector(tag);
    const said = el?.getAttribute(holds);
    if (!el || !said) continue;
    const address = canonicalInLook(said, dark);
    if (address !== said) el.setAttribute(holds, address);
  }
}

/** Keeps the mark in the bar and in the canonical address from the reader's first touch on. @returns {() => void} stops keeping it */
export function keepBarMark() {
  /** @type {MutationObserver | null} */
  let eye = null;
  const begin = () => {
    for (const touch of TOUCHES) window.removeEventListener(touch, begin, true);
    write();
    window.addEventListener('sf:navigate', write); // another page of the site (hooks/useRoute.js)
    window.addEventListener('popstate', write);
    // the look turns, and a page writes its own canonical address after it is drawn (lib/seo.js, lib/seoCompendium.js)
    eye = new MutationObserver(write);
    eye.observe(document.documentElement, { attributes: true, attributeFilter: ['data-night'] });
    eye.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'content'] });
  };
  for (const touch of TOUCHES) window.addEventListener(touch, begin, { capture: true, passive: true });
  return () => {
    for (const touch of TOUCHES) window.removeEventListener(touch, begin, true);
    window.removeEventListener('sf:navigate', write);
    window.removeEventListener('popstate', write);
    eye?.disconnect();
  };
}
