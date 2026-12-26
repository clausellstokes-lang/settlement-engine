/**
 * lib/publicAddress.js: THE ONE MAKER OF THE ADDRESSES THE SITE HANDS OUT, asked by every button that copies or shares one. In the dark
 * look the address carries the mark of it, so that the link's card is the dark one (lib/cardMark.js). It is asked at the press, because
 * the look can turn while a page stands. An address shown on a page as text is written without the mark.
 */
import { withCardMark } from './cardMark.js';
import { nightStands } from './look.js';

/** The whole address of a page of the site, in the look that stands now. @param {string} path from the root, with its query @returns {string} */
export function publicAddress(path) {
  const marked = withCardMark(path, nightStands());
  return typeof window === 'undefined' ? marked : `${window.location.origin}${marked}`;
}

/** The address a shared settlement or map opens at, in the Gallery and by a private link alike. @param {string} slug */
export const sharedAddress = (slug) => publicAddress(`/gallery?slug=${encodeURIComponent(slug || '')}`);
