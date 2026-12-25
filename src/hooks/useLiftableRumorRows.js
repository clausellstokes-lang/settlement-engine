/**
 * useLiftableRumorRows: THE LIFT (N-145): the liftable rumours of the maker's own record, told (`{ id, telling, heard }`),
 * read while `on`; the rumours' words are reached by a dynamic import alone, so the page's chunk does not carry them.
 * A record with none, or not read yet, gives an empty list.
 */
import { useEffect, useState } from 'react';

/** @param {any} settlement the maker's record @param {boolean} on @returns {Array<{ id: string, telling: string, heard: string }>} */
export default function useLiftableRumorRows(settlement, on) {
  const [rows, setRows] = useState(/** @type {Array<{ id: string, telling: string, heard: string }>} */ ([]));
  useEffect(() => {
    let live = true;
    if (!on || !settlement) return undefined;
    Promise.all([import('../domain/rumors/rumorWords.js'), import('../domain/people/linesThatFit.js')]).then(([{ townRumorWordsOf, rumorLiftable }, { withPeopleShown }]) => {
      const shown = withPeopleShown(settlement); // as the Rumours tab reads it
      if (live) setRows(townRumorWordsOf(shown).filter((w) => rumorLiftable(shown, w.id)).map((w) => ({ id: w.id, telling: w.telling, heard: w.heard })));
    }).catch(() => { if (live) setRows([]); });
    return () => { live = false; };
  }, [on, settlement]);
  return rows;
}
