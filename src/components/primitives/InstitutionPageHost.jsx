/**
 * primitives/InstitutionPageHost.jsx: THE HOUSE PROFILE AS A PAGE IN THE TAB'S PLACE (POP-UPS 9, UNIT (4) P1; the owner's order of
 * 13:01:52 UTC on 2026-12-20: the sign-in is the one pop-up the site keeps; the chair's ruling: YES).
 *
 * A tab that holds house names (the Services and Power tabs, the dossier's search) is drawn inside this host. A name pressed
 * (primitives/InstitutionLink.jsx) asks the host's door to open that house's profile: the host draws the profile page
 * (primitives/InstitutionCard.jsx: the same derive, the same audience, the same h2 and line) where the tab stood, and keeps the tab
 * mounted under it, drawn for no eye, so what was open on the tab is open again on the way back. The page's way back is its one
 * action ("Back"); on the way back the mark returns to the name that was pressed.
 *
 * Where no host stands, a name opens the page in its own place (InstitutionLink.jsx), so no name is ever a dead end.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import InstitutionCard from './InstitutionCard.jsx';

/**
 * @typedef {{ institution: any, settlement?: any, audience?: 'owner' | 'reader' }} InstitutionPageAsk
 * @typedef {{ open: (ask: InstitutionPageAsk, from?: HTMLElement | null) => void }} InstitutionPageDoorValue
 */
const InstitutionPageDoor = createContext(/** @type {InstitutionPageDoorValue | null} */ (null));

/** The nearest host's door, or null where none stands. */
export function useInstitutionPageDoor() {
  return useContext(InstitutionPageDoor);
}

/** @param {{ children: import('react').ReactNode }} props */
export default function InstitutionPageHost({ children }) {
  const [page, setPage] = useState(/** @type {InstitutionPageAsk | null} */ (null));
  const returnTo = useRef(/** @type {HTMLElement | null} */ (null));
  const door = useMemo(() => /** @type {InstitutionPageDoorValue} */ ({
    open: (ask, from) => { returnTo.current = from || null; setPage(ask); },
  }), []);
  const back = useCallback(() => setPage(null), []);
  // The way back: the mark returns to the name pressed, once the tab is drawn again.
  useEffect(() => {
    if (page || !returnTo.current) return;
    const el = returnTo.current;
    returnTo.current = null;
    if (el.isConnected) el.focus();
  }, [page]);
  return (
    <InstitutionPageDoor.Provider value={door}>
      <div data-institution-page-host="" style={{ display: page ? 'none' : 'contents' }}>{children}</div>
      {page && <InstitutionCard institution={page.institution} settlement={page.settlement} audience={page.audience} onClose={back} />}
    </InstitutionPageDoor.Provider>
  );
}
