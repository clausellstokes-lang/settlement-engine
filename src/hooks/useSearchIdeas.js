/**
 * hooks/useSearchIdeas.js: THE TABLE OF THEMES, FETCHED WHEN A SEARCH IS FIRST USED (domain/search/searchIdeas.js). A page that holds a search
 * asks for it as soon as something is typed, and as soon as the field is entered where it hands `loadThemes` to its focus. The number it
 * gives moves once, when the table is there: a page names it among what its answer is made of, and the related things follow.
 */
import { useEffect, useState } from 'react';
import { loadThemes, themesVersion } from '../domain/search/searchIdeas.js';

export { loadThemes };

/** @param {boolean} wanted whether something is typed (or the page is itself the search) @returns {number} */
export function useSearchIdeas(wanted) {
  const [at, setAt] = useState(themesVersion);
  useEffect(() => {
    if (!wanted || at) return undefined;
    let here = true;
    loadThemes().then((v) => { if (here && v) setAt(v); });
    return () => { here = false; };
  }, [wanted, at]);
  return at;
}
