import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { applyTownEditChange, layTownEditSteps, selectTownEdit, stepBackTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';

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
 * The presses are worked one after another, so a second press made while the first is worked is never lost. When the last is
 * worked, what the page shows as chosen is set to what the working copy holds.
 *
 * A choice may be READ ANEW as it is laid (`anew`: its change for the town as it then stands), so one laid after another that moved what it
 * rests on says what is so then.
 *
 * THE LAST PRESS TAKEN BACK (UNDO 1): the steps and the choices as they stood before the last press that changed them, and once taken back
 * as they stood after it, laid whole and never made again.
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

  // THE LAST PRESS THAT CHANGED THE STEPS, not yet saved: the steps and choices before it, and after it once it is taken back
  const [last, setLast] = useState(/** @type {null | { before: Laid, after: Laid | null }} */ (null));
  const standing = useCallback(() => ({ steps: get()[TOWN_EDIT_KEY]?.steps ?? [], laid: [...laid.current] }), [get]);
  const chosenOf = (/** @type {Choice[]} */ list) => list.map((c) => ({ key: c.key, name: c.name, change: c.change }));

  const work = useCallback(async (/** @type {Choice} */ choice, /** @type {boolean} */ yes) => {
    /** @param {Choice} c */
    const lay = async (c) => {
      const change = c.anew ? c.anew(selectTownEdit(get())?.town?.settlement) : c.change;
      const result = await applyTownEditChange(get, set, change);
      if (!open.current) return;
      if (result.ok) { laid.current.push({ ...c, delta: result.delta, left: result.left }); return; }
      setRefused((r) => ({ ...r, [c.key]: { name: c.name, code: result.code, detail: result.detail } }));
      setChosen((list) => list.filter((x) => x.key !== c.key));
    };
    const at = laid.current.findIndex((c) => c.key === choice.key);
    if (yes) { if (at < 0) await lay(choice); return; }
    if (at < 0) return;
    const later = laid.current.slice(at + 1);
    for (let n = laid.current.length; n > at; n -= 1) stepBackTownEdit(get, set);
    laid.current = laid.current.slice(0, at);
    for (const c of later) { if (!open.current) return; await lay({ key: c.key, name: c.name, change: c.change, anew: c.anew }); }
  }, [get, set]);

  const press = useCallback((/** @type {Choice} */ choice, /** @type {boolean} */ yes) => {
    setChosen((list) => (yes ? [...list.filter((c) => c.key !== choice.key), choice] : list.filter((c) => c.key !== choice.key)));
    setRefused((r) => { if (!r[choice.key]) return r; const next = { ...r }; delete next[choice.key]; return next; });
    waiting.current += 1;
    setWorking(true);
    line.current = line.current.then(async () => {
      if (!open.current) return;
      const before = standing();
      await work(choice, yes);
      if (open.current && standing().steps !== before.steps) setLast({ before, after: null });
    }).catch(() => {}).then(() => {
      waiting.current -= 1;
      if (waiting.current || !open.current) return;
      settled.current(laid.current);
      setChosen(chosenOf(laid.current));
      setWorking(false);
    });
  }, [work, standing]);

  const back = useCallback(() => {
    if (!last || waiting.current) return;
    const to = last.after ?? last.before;
    const from = standing();
    if (!layTownEditSteps(get, set, to.steps).ok) return;
    laid.current = [...to.laid];
    setLast({ before: last.before, after: last.after ? null : from });
    setRefused({});
    settled.current(laid.current);
    setChosen(chosenOf(laid.current));
  }, [last, get, set, standing]);
  const undo = useMemo(() => (last ? { undone: !!last.after, working, press: back } : null), [last, working, back]);

  return { chosen, refused, working, press, undo };
}
/** @typedef {{ steps: any[], laid: Array<Choice & { delta: any[], left: any[] }> }} Laid */

/** The causes the seam of weight tells of the whole town: the last change's word stands for all. */
const OF_THE_WHOLE = ['not_fit', 'larger_hold_most'];

/**
 * WHAT SEVERAL CHANGES DO TOGETHER, against the saved town: a thing one adds and a later one removes is told as neither, a thing
 * removed and then added as changed; each line once.
 * @param {ReadonlyArray<{ delta: any[], left: any[] }>} steps
 * @returns {{ delta: any[], left: any[] }}
 */
export function tellTogether(steps) {
  /** @type {Map<string, any>} */
  const delta = new Map();
  /** @type {Map<string, any>} */
  const left = new Map();
  steps.forEach((step, i) => {
    for (const told of step.delta) {
      if (told.op === 'change') { delta.set(JSON.stringify([told.thing, told.field ?? null, 'change']), told); continue; }
      const thing = JSON.stringify([told.thing, null, 'whole']);
      const was = delta.get(thing);
      if (was && was.op === 'add' && told.op === 'remove') delta.delete(thing);
      else if (was && was.op === 'remove' && told.op === 'add') delta.set(thing, { ...told, op: 'change' });
      else delta.set(thing, was || told);
    }
    for (const told of step.left) {
      if (OF_THE_WHOLE.includes(told.cause) && i < steps.length - 1) continue;
      left.set(JSON.stringify([told.thing, told.cause, told.where ?? null]), told);
    }
  });
  return { delta: [...delta.values()], left: [...left.values()] };
}
