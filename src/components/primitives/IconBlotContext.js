import { createContext } from 'react';

/**
 * IconBlotContext: the opt-in that draws the shared IconButton as an ink blot (LOOK BUTTONS 2, U7; the chair's word of
 * 23:11 UTC on 2026-12-15). Default false: with no provider the IconButton emits exactly what it emitted before. The
 * app opts in at its root and opts out around the sign-in pop-up and the Realm map, which keep their look as it stands.
 */
export const IconBlotContext = createContext(false);
