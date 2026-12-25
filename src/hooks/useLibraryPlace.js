import { useCallback, useLayoutEffect, useRef } from 'react';

/**
 * useLibraryPlace: THE READER'S PLACE IN THE LIBRARY, kept while a dossier is open. The browser's Back puts the scroll back
 * itself, but it does so while the dossier still stands, and a dossier shorter than the list cuts it off. So the Library's
 * own history entry keeps where the reader stood when the dossier was opened (`history.state.libraryPlace`), and once the
 * lines are drawn again on that entry the page goes there. It is spent by that. An entry that holds none (the Library
 * pressed in the header, a dossier closed by its own press) is left as it is.
 *
 * @param {boolean} listed  the list stands, and no dossier in its place
 * @returns {() => void} keeps the place, called as a dossier is opened from the list
 */
export default function useLibraryPlace(listed) {
  const stood = useRef(listed);
  useLayoutEffect(() => {
    const comesBack = listed && !stood.current;
    stood.current = listed;
    const { libraryPlace, ...rest } = (comesBack && window.history.state) || {};
    if (typeof libraryPlace !== 'number') return;
    window.history.replaceState(rest, '');
    const go = () => window.scrollTo({ top: libraryPlace, behavior: 'instant' });
    go();
    // where the lines were drawn first, the browser's own answer comes after this one, still cut to the dossier's height
    window.requestAnimationFrame(() => { if (Math.abs(window.scrollY - libraryPlace) >= 1) go(); });
  }, [listed]);
  return useCallback(() => {
    window.history.replaceState({ ...window.history.state, libraryPlace: window.scrollY }, '');
  }, []);
}
