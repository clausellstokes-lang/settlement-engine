import { createContext, useContext } from 'react';

/**
 * townPages/townPagesOpen.js: THE ADDING PAGES' DOOR ON THE DOSSIER (TOWN PAGES 1). The dossier (OutputContainer.jsx) provides
 * the saved row's id and `open(kind)`, which draws that kind's adding page in the tab's place; wherever no provider stands the
 * value is null and a plus mark draws nothing. The plus mark also asks the edit kit (its owner and Edit mode on), so a
 * reader's page draws none.
 * @typedef {{ saveId: string | number, open: (kind: string) => void }} TownPagesDoor
 */
export const TownPagesOpen = createContext(/** @type {TownPagesDoor | null} */ (null));

/** @returns {TownPagesDoor | null} */
export function useTownPagesOpen() {
  return useContext(TownPagesOpen);
}
