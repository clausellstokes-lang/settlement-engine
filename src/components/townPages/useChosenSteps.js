import { useCallback, useEffect, useRef, useState } from 'react';
import { applyTownEditChange, layBackTownEdit, selectTownEdit, stepBackTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { isUnanswered } from '../../lib/townChangeRefusal.js';
export { tellTogether } from './tellTogether.js';

/**
 * townPages/useChosenSteps.js: SEVERAL CHOICES IN ONE WORKING COPY (NO FOLDS, unit G; the owner's words of 2026-12-22, "Add anyway
 * should be two side by side mutually exclusive buttons ... yes and no ... Save in the action is the final button that adds those
 * that are chosen. The default for add anyway is no.").
 *
 * THE GUARANTEE: the working copy's steps are the choices that stand at "Yes", in the order they were taken, and nothing here
 * writes the save. "Yes" takes one change through the one door (`applyTownEditChange`). "No" steps back to that change, leaves it
 * out and lays the later ones again, each through the door on the town as it then stands. A change the door refuses, at its press
 * or when it is laid again, is no step: its choice goes back to "No" and its reason is kept for the page.
 *
 * A PRESS NO DOOR ANSWERED (EDIT SERVICE, 2026-12-23) is no refusal: the working copy and every choice stand as they stood before that
 * press, "Yes" or "No" alike, and the press says why. So where one of the later choices is not answered after a "No", the
 * whole press is taken back, what the door refused on the way with it.
 *
 * The presses are worked one after another, so a second press made while the first is worked is never lost. When the last is
 * worked, what the page shows as chosen is set to what the working copy holds.
 *
 * A choice may be READ ANEW as it is laid (`anew`: its change for the town as it then stands), so one laid after another that moved what it
 * rests on says what is so then.
 *
 * @typedef {{ key: string, name: string, change: Record<string, unknown>, anew?: (settlement: any) => Record<string, unknown> }} Choice
 * @typedef {{ name: string, code: string, detail?: unknown }} Refusal
 */

/**
 * @param {() => any} get @param {(fn: (draft: any) => void) => void} set
 * @param {(laid: Array<Choice & { delta: any[], left: any[] }>) => void} onSettled told when every press is worked
 */
export function useChosenSteps(get, set, onSettled) {
  const [chosen, setChosen] = useState(/** @type {Choice[]} */ ([]));
  const [refused, setRefused] = useState(/** @type {Record<string, Refusal>} */ ({}));
  const [working, setWorking] = useState(false);
  const laid = useRef(/** @type {Array<Choice & { delta: any[], left: any[] }>} */ ([]));
  const line = useRef(Promise.resolve());
  const waiting = useRef(0);
  const open = useRef(true);
  const settled = useRef(onSettled);
  useEffect(() => { settled.current = onSettled; });
  // a page that is gone lays nothing more: the working copy it began is thrown away, and another may stand in its place
  useEffect(() => { open.current = true; return () => { open.current = false; }; }, []);

  const chosenOf = (/** @type {Choice[]} */ list) => list.map((c) => ({ key: c.key, name: c.name, change: c.change }));

  const work = useCallback(async (/** @type {Choice} */ choice, /** @type {boolean} */ yes) => {
    const before = { edit: get()[TOWN_EDIT_KEY], laid: laid.current };
    /** What the door refused on this press, told once the whole press is answered. @type {Record<string, Refusal>} */
    const refusals = {};
    /** One change through the door; whether it was answered. @param {Choice} c */
    const lay = async (c) => {
      const change = c.anew ? c.anew(selectTownEdit(get())?.town?.settlement) : c.change;
      const result = await applyTownEditChange(get, set, change);
      if (!open.current) return true;
      if (result.ok) { laid.current = [...laid.current, { ...c, delta: result.delta, left: result.left }]; return true; }
      const refusal = { name: c.name, code: result.code, detail: result.detail };
      if (isUnanswered(result.code)) {
        if (before.edit && laid.current !== before.laid) { layBackTownEdit(get, set, before.edit); laid.current = before.laid; }
        setRefused((r) => ({ ...r, [choice.key]: { ...refusal, name: choice.name } }));
        return false;
      }
      refusals[c.key] = refusal;
      return true;
    };
    const at = laid.current.findIndex((c) => c.key === choice.key);
    // a "Yes" that changes something else than the same choice laid before takes that one's place
    const other = yes && at >= 0 && JSON.stringify(laid.current[at].change) !== JSON.stringify(choice.change);
    if (yes ? at >= 0 && !other : at < 0) return;
    const after = at < 0 ? [] : laid.current.slice(at + 1).map((c) => ({ key: c.key, name: c.name, change: c.change, anew: c.anew }));
    const later = yes ? [choice, ...after] : after;
    if (at >= 0) {
      for (let n = laid.current.length; n > at; n -= 1) stepBackTownEdit(get, set);
      laid.current = laid.current.slice(0, at);
    }
    for (const c of later) { if (!open.current || !await lay(c)) return; }
    if (!Object.keys(refusals).length || !open.current) return;
    setRefused((r) => ({ ...r, ...refusals }));
    setChosen((list) => list.filter((x) => !refusals[x.key]));
  }, [get, set]);

  const press = useCallback((/** @type {Choice} */ choice, /** @type {boolean} */ yes) => {
    setChosen((list) => (yes ? [...list.filter((c) => c.key !== choice.key), choice] : list.filter((c) => c.key !== choice.key)));
    // the choice's own line goes with its next press, and with any press a line of one that was not answered
    setRefused((r) => Object.fromEntries(Object.entries(r).filter(([key, told]) => key !== choice.key && !isUnanswered(told.code))));
    waiting.current += 1;
    setWorking(true);
    line.current = line.current.then(async () => { if (open.current) await work(choice, yes); }).catch((error) => {
      if (open.current) setRefused((r) => ({ ...r, [choice.key]: { code: 'refused', name: choice.name } }));
      tellBroken('edit.page', error, get()[TOWN_EDIT_KEY]?.base?.settlement?._seed);
    }).then(() => {
      waiting.current -= 1;
      if (waiting.current || !open.current) return;
      settled.current(laid.current);
      setChosen(chosenOf(laid.current));
      setWorking(false);
    });
  }, [work, get]);

  return { chosen, refused, working, press };
}
