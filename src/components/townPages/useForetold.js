import { useEffect, useState } from 'react';
import { useAsked } from './useAsked.js';

/** How long after the last letter a change is worked, in milliseconds: writing is never kept waiting (as on "Change settlement"). */
export const TYPED_WAIT = 700;

/**
 * townPages/useForetold.js: WHAT ONE CHANGE WOULD DO, ASKED OF THE ONE DOOR ONCE THE LINES HAVE RESTED (WHAT CHANGES, 2026-12-25). For the pages whose change is
 * written in lines: a new NPC, a rumour. While anything is still being written nothing is asked, and from the first letter until the answer the page has one word for it (`waits`); the answer is the door's
 * own (useAsked.js), so a page that takes the change hands the very answer back. A refusal is told while the same words stand.
 * @param {() => any} get the store's reader @param {Record<string, any> | null} from the row the working copy stands at
 * @param {Record<string, unknown> | null} change the change as the lines have it now, null for none @param {boolean} [hold] while the page works
 * @returns {{ answer: import('./useAsked.js').Answer | null, waits: boolean, refused: null | { code: string, detail?: unknown }, asked: string }} `asked`: the change the answer is of
 */
export function useForetold(get, from, change, hold = false) {
  const wish = change && from ? JSON.stringify(change) : '';
  const [rested, setRested] = useState('');
  const [no, setNo] = useState(/** @type {null | { of: string, code: string, detail?: unknown }} */ (null));
  useEffect(() => {
    const timer = setTimeout(() => setRested(wish), wish ? TYPED_WAIT : 0);
    return () => clearTimeout(timer);
  }, [wish]);
  const asks = wish && rested === wish && no?.of !== wish;
  const { laid, waits } = useAsked(get, from, asks ? [JSON.parse(wish)] : [], (why) => setNo({ of: wish, ...why }), hold);
  const refused = wish && no?.of === wish ? no : null;
  const answer = asks && !waits ? laid[0] ?? null : null;
  return { answer, waits: !!wish && !answer && !refused, refused, asked: wish };
}
