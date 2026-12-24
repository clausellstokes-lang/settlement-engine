import { useEffect, useRef, useState } from 'react';
import { askTownEditChange } from '../../store/townEditSession.js';

/**
 * townPages/useAsked.js: WHAT THE CHOICES OF A PAGE WOULD CHANGE, ASKED OF THE ONE DOOR BEFORE SAVE TAKES THEM. For a page whose choices replace
 * one another ("Change powers": one ruler, one government). Where the forge stands on the server the door is there too
 * (store/townEditSession.js), so an answer takes its time and may not come.
 *
 * THE GUARANTEE: the choices are asked one after another, the first of the settlement as the working copy has it, each later one of the answer
 * before it; nothing is a step of the working copy until Save hands the same answers back, so nothing is worked twice and what was told is what is
 * written. One question is on its way at a time: a choice pressed away before its turn is never asked. An answer that came is kept, so a choice
 * pressed again is told at once. A question refused, or not answered, is told to the page once, while its choice still stands.
 *
 * @typedef {{ town: Record<string, any>, delta: any[], left: any[] }} Answer
 */

/** How many answers are kept beside those that stand: each holds a whole settlement. */
const KEPT = 8;

/**
 * @param {() => any} get the store's reader
 * @param {Record<string, any> | null} from the row the working copy stands at
 * @param {ReadonlyArray<Record<string, unknown>>} changes the choices that stand, in their order
 * @param {(refusal: { code: string, detail?: unknown }) => void} onRefused
 * @param {boolean} [hold] while Save works: nothing more is asked
 * @returns {{ laid: Answer[], waits: boolean }} the answers in the order of the choices; `waits`: one is still to come
 */
export function useAsked(get, from, changes, onRefused, hold = false) {
  const [answers, setAnswers] = useState(/** @type {Array<{ of: unknown, asked: string, answer: Answer }>} */ ([]));
  const line = useRef(Promise.resolve());
  const told = useRef(onRefused);
  useEffect(() => { told.current = onRefused; });
  const here = useRef(true);
  useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);

  /** @type {Answer[]} */
  const laid = [];
  let of = from;
  let next = null;
  for (const change of from ? changes : []) {
    const asked = JSON.stringify(change);
    const held = answers.find((a) => a.of === of && a.asked === asked);
    if (!held) { next = asked; break; }
    laid.push(held.answer);
    of = held.answer.town;
  }

  useEffect(() => {
    if (next === null || hold || !of) return undefined;
    const [town, asked] = [of, next];
    let stands = true;
    line.current = line.current.then(async () => {
      if (!stands) return;
      const result = await askTownEditChange(get, JSON.parse(asked), town).catch(() => ({ ok: false, code: 'refused' }));
      if (!here.current) return;
      if (result.ok) setAnswers((list) => [...list.filter((a) => a.answer.town === town), ...list.filter((a) => a.answer.town !== town).slice(-KEPT), { of: town, asked, answer: /** @type {any} */ (result) }]);
      else if (stands) told.current(/** @type {any} */ (result));
    });
    return () => { stands = false; };
  }, [get, of, next, hold]);

  return { laid, waits: next !== null };
}
