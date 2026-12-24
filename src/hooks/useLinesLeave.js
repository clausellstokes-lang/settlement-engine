import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * useLinesLeave: WHEN LINES LEAVE THE LIBRARY by a press on them (deleted, or taken out of a campaign), that press goes with
 * them and the keyboard would stand at the page's very start again. The focus goes to the name in the next line instead, or
 * the one before if there is no next, or the page's title if none is left. A focus that stands somewhere is not moved.
 * What was deleted is said once it is done, in the words `said` holds (a polite live line that is always on the page).
 *
 * @returns {{ said: string, leave: (ids: string[], act: () => any) => any, deleting: (rows: any[], act: () => Promise<any>) => Promise<any> }}
 *   leave: does an act that takes these lines away; deleting: the same for a deletion of these saved rows, told when it lands
 */
export default function useLinesLeave() {
  const [said, setSaid] = useState('');
  const leaving = useRef(/** @type {{ lines: Element[], rest: Element[] } | null} */ (null));
  // After every drawing: the lines leave in the drawing that the act brings about, whenever that is.
  useEffect(() => {
    const now = leaving.current;
    if (!now || now.lines.some(line => line.isConnected)) return;
    leaving.current = null;
    if (document.activeElement && document.activeElement !== document.body) return;
    const press = now.rest.find(line => line.isConnected)?.querySelector('button:not(:disabled)');
    const title = document.querySelector('.lib-sheet h1');
    if (!press && title) title.setAttribute('tabindex', '-1');
    /** @type {HTMLElement | null} */ (press || title)?.focus();
  });
  const leave = useCallback((ids, act) => {
    const goes = new Set(ids.map(String));
    const all = [...document.querySelectorAll('.lib-sheet [data-line]')];
    const isGoing = line => goes.has(line.getAttribute('data-line'));
    const first = all.findIndex(isGoing);
    leaving.current = first < 0 ? null : {
      lines: all.filter(isGoing),
      rest: [...all.slice(first), ...all.slice(0, first).reverse()].filter(line => !isGoing(line)),
    };
    setSaid('');
    return act();
  }, []);
  const deleting = useCallback(async (rows, act) => {
    const result = await leave(rows.map(row => row.id), act);
    if (result?.ok) setSaid(rows.length === 1 ? `${rows[0].name} deleted.` : `${rows.length} settlements deleted.`);
    else leaving.current = null;
    return result;
  }, [leave]);
  return { said, leave, deleting };
}
