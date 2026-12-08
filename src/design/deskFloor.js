/**
 * design/deskFloor.js — WHERE THE DESK FLOOR IS ON (wave 2 of the site's rebuild, the
 * type floor; the seventeenth chair's rulings T-38 and T-41).
 *
 * The owner's item 5: at desk width working text has a floor of 14 px and a mark one of
 * 12 px; at phone width nothing moves. The sizes themselves are `deskWorkingSize` and
 * `deskMarkSize` in `./proseScale.js`; this leaf only says WHERE they act. A page family
 * that has taken the floor sets `<DeskFloor>` once at its root; every site inside reads
 * `useDeskFloor()` once at the top of its component (never passed down as a prop) and
 * wraps its present size expression whole: `fontSize: deskWorkingSize(<expr>, deskFloor)`.
 * Outside a floored family (the dossier, every page not yet rebuilt) the flag is false
 * and every site answers what it answered before, so a shared component (Button, Pill,
 * PageHeader) can carry the wrapper in its own line and move only the families that
 * opted in.
 *
 * No JSX and no import of the token module, for the reasons `./proseScale.js` gives:
 * a leaf nobody has a reason to mock, and no token module dragged into every consumer.
 */
import { createContext, createElement, useContext } from 'react';
import useIsMobile from '../hooks/useIsMobile.js';

const DeskFloorContext = createContext(false);

/** Turns the desk floor on for everything under it (a page family's root). */
export function DeskFloor({ children }) {
  return createElement(DeskFloorContext.Provider, { value: true }, children);
}

/** True only inside a `<DeskFloor>` AND at desk width (not `useIsMobile()`). */
export function useDeskFloor() {
  const on = useContext(DeskFloorContext);
  const mobile = useIsMobile();
  return on && !mobile;
}
