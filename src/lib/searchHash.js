/**
 * lib/searchHash.js: THE WORDS A PERSON SEARCHED FOR, KEPT IN THE ADDRESS AFTER THE # (the owner's search of the whole site,
 * 2026-12-25). A browser never sends what stands after the # to a server, so Back and a reload find the words again and no request
 * holds them. The search page writes them; it and the Gallery (the line "Search the Gallery for ...") read them.
 */
import { useEffect } from 'react';

const NAME = 'q=';

/** The words an address's hash holds, '' where it holds none. @param {string} [hash] location.hash by default @returns {string} */
export function wordsInHash(hash = typeof window === 'undefined' ? '' : window.location.hash) {
  const at = String(hash || '').replace(/^#/, '');
  if (!at.startsWith(NAME)) return '';
  try { return decodeURIComponent(at.slice(NAME.length)); } catch { return ''; }
}

/** The hash that holds these words, '' for none; half a sign (an emoji cut in two) is left out, for an address cannot hold it. @param {string} words @returns {string} */
export const hashOfWords = (words) => { const whole = String(words || '').replace(/\p{Cs}/gu, ''); return whole ? `#${NAME}${encodeURIComponent(whole)}` : ''; };

/** Once a page has read the words it was handed, the address lets go of them, so that a reload brings none back (the Gallery). */
export function useWordsReadOnce() {
  useEffect(() => {
    if (wordsInHash()) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, []);
}
