/**
 * compendium/frontPageBehind.js: "BACK TO THE COMPENDIUM" GOES BACK, IT DOES NOT ADD (the owner's order of 2026-12-23, back goes back one
 * screen). Where the reader came from the front page, the button returns to that very entry of the browser's history, at the place
 * they left it; it added the front page a second time, and the browser's Back then led into the section again.
 *
 * Each entry of a section's page holds `history.state.compendiumUp`: how many entries behind it the front page stands; 0 where it
 * does not (a page opened by its address, or from elsewhere on the site). A link to a part of the page makes the browser's own
 * entry, which holds nothing: it is one further. The same link pressed again makes none (hooks/sameAddress.js). @enforced-by e2e/compendium-wide.spec.js
 */
import { useCallback, useEffect, useRef } from 'react';
import { keepSameAddress } from '../../hooks/sameAddress.js';

const held = () => window.history.state?.compendiumUp;
const hold = (up) => { try { window.history.replaceState({ ...window.history.state, compendiumUp: up }, ''); } catch { /* the browser's own limit */ } };

/**
 * @param {boolean} live whether the panel is a page of its own
 * @returns {{ opened: (fromFront: boolean) => void, back: () => boolean }} `opened`: a section's page was just opened from here;
 *   `back`: goes back to the front page, or answers false where it is not behind
 */
export function useFrontPageBehind(live) {
  const here = useRef({ up: 0, path: '' });
  const read = useCallback(() => {
    const path = window.location.pathname;
    if (held() === undefined) hold(here.current.path === path && here.current.up ? here.current.up + 1 : 0);
    here.current = { up: held() || 0, path };
  }, []);
  useEffect(() => {
    if (!live) return undefined;
    read();
    keepSameAddress();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [live, read]);
  const opened = useCallback((fromFront) => {
    const { up } = here.current;
    hold(fromFront ? 1 : up && up + 1);
    here.current = { up: held() || 0, path: window.location.pathname };
  }, []);
  const back = useCallback(() => {
    const { up } = here.current;
    if (up) window.history.go(-up);
    return up > 0;
  }, []);
  return { opened, back };
}
