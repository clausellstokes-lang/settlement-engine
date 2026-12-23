import { useCallback, useEffect, useRef } from 'react';
import { useStore } from '../../store/index.js';
import { leaveGuardNow } from '../../hooks/useRoute.js';
import { useScreenSteps } from '../../hooks/useScreenSteps.js';

/** Back on an adding page with a choice not saved: that page's own question stands first. @param {() => void} go */
function askTheAddingPage(go) {
  const guard = leaveGuardNow();
  return !!guard && !guard.stays && guard(go) === false;
}

/**
 * useDossierScreens: THE DOSSIER'S SCREENS FOR THE BROWSER'S BACK (the owner's order of 2026-12-23; hooks/useScreenSteps.js):
 * its tabs, and the page that adds to one, which stands in the tab's place (`tab|kind`).
 * @param {{ of: string, live: boolean, draft: boolean, activeTab: string, adding: string|null, setTab: (tab: string) => void,
 *   setAdding: (kind: string|null) => void, onHistory: (tab: string) => void }} page
 *   `onHistory`: told the tab that Back or Forward puts back. The answer's `open` opens an adding page over the tab.
 */
export function useDossierScreens({ of, live, draft, activeTab, adding, setTab, setAdding, onHistory }) {
  const screens = useScreenSteps('dossier', {
    of,
    live,
    alone: draft,
    at: adding ? `${activeTab}|${adding}` : activeTab,
    holds: adding ? askTheAddingPage : null,
    show: (at, fromHistory) => {
      const cut = at.indexOf('|');
      const tab = cut < 0 ? at : at.slice(0, cut);
      setTab(tab);
      setAdding(cut < 0 ? null : at.slice(cut + 1));
      if (!fromHistory) return;
      onHistory(tab);
      // the tab stands where it was left: a link's card, opened when the link was pressed, is not brought into view again
      if (useStore.getState().focusedEntity) useStore.getState().clearFocusedEntity();
    },
  });
  const { go, back } = screens;
  const tabNow = useRef(activeTab);
  useEffect(() => { tabNow.current = activeTab; }, [activeTab]);
  const open = useCallback((kind) => go(`${tabNow.current}|${kind}`), [go]);
  return { go, back, open };
}
