import { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { applyTownEditChange, beginTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { removalStepOf } from '../../domain/townEdit/removalStep.js';
import { saveTieChoice } from './tieSave.js';
import { summary } from './changeSummary.js';
import { toldOf } from './WhatChanges.jsx';

/**
 * townPages/useTieChoice.js: WHO A TIE IS BETWEEN, AND ITS KIND, ON THE TIE'S OWN PAGE (R115; the owner's words of about 16:01 UTC on 2026-12-22:
 * "they want to edit which NPCs have what kind of relationship with who"), behind the two parts that TieChoices.jsx draws.
 *
 * Each choice is worked anew from the saved settlement, on the town editor's working copy, by the one door (domain/townEdit/setTie.js), so
 * the page reads the tie as it will stand: `town`, the settlement with the choice made, and `address`, the tie's card in it. A choice that is
 * the saved one again is no change. Nothing is written until `save` (tieSave.js). The copy is thrown away with the page.
 *
 * Null where the part is no tie, or a tie whose people and kind are not a maker's to choose.
 *
 * @typedef {{ from: string, to: string, tie: string | null }} Pick
 * @typedef {{ pick: Pick | null, base: any, town: any, address: string | null, told: null | import('./WhatChanges.jsx').Told, working: boolean, refused: null | { code: string, detail?: unknown } }} Held
 */
/** @type {Held} */
const NONE = Object.freeze({ pick: null, base: null, town: null, address: null, told: null, working: false, refused: null });
/** The door's word for the change (`setTie.js :: SET_TIE`, held equal by its case): that module is not loaded with the site. */
const SET_TIE = 'set-tie';

/** @typedef {typeof import('../../domain/townEdit/setTie.js').tieChoices} Lister */
/** What a maker may choose, by the engine's own rules: it comes with the first tie's page. A page that could not load it goes without. @type {Promise<Lister | null> | null} */
let listing = null;
let failed = false;
const lister = () => (listing ??= import('../../domain/townEdit/setTie.js').then((m) => m.tieChoices, () => { failed = true; return null; }));

/** @param {{ saveId: string | number | null, address: string, record: any }} props */
export function useTieChoice({ saveId, address, record }) {
  const id = useMemo(() => { const step = saveId == null ? null : removalStepOf(address); return step?.kind === 'remove-tie' ? step.id : null; }, [saveId, address]);
  const list = id ? use(lister()) : null;
  useEffect(() => () => { if (failed) { failed = false; listing = null; } }, []); // asked for again by the next page
  const [state, setState] = useState(NONE);
  const held = useRef(state);
  const lay = useCallback((/** @type {Held} */ next) => { held.current = next; setState(next); }, []);
  const ours = useRef(false);
  const get = useStore.getState;
  const set = useStore.setState;
  const drop = useCallback(() => { if (ours.current) cancelTownEdit(get, set); ours.current = false; }, [get, set]);
  useEffect(() => drop, [drop]);

  // one choice at a time goes through the door, the newest alone
  const line = useRef(Promise.resolve());
  const work = useCallback((/** @type {Pick} */ pick) => {
    line.current = line.current.then(async () => {
      if (held.current.pick !== pick) return;
      drop();
      const begun = beginTownEdit(get, set, /** @type {string | number} */ (saveId));
      if (!begun.ok) { lay({ ...NONE, refused: { code: begun.code } }); return; }
      ours.current = true;
      const base = get()[TOWN_EDIT_KEY].base.settlement;
      const done = await applyTownEditChange(get, set, { kind: SET_TIE, id, ...pick });
      if (held.current.pick !== pick || !ours.current) return;
      if (!done.ok) { drop(); lay({ ...NONE, refused: { code: done.code, detail: done.detail } }); return; }
      const town = get()[TOWN_EDIT_KEY].steps[0].town.settlement;
      const now = done.delta.find((l) => l.op === 'add' && l.thing?.kind === 'tie')?.thing.id ?? id;
      const itself = (/** @type {any} */ l) => l.thing?.kind === 'tie' && (l.thing.id === id || l.thing.id === now);
      lay({ pick, base, town, address: `card:relationship:${now}`, told: toldOf(done, itself, base, town, summary), working: false, refused: held.current.refused });
    }).catch(() => { drop(); lay({ ...NONE, refused: { code: 'page_unavailable' } }); });
    return line.current;
  }, [drop, get, set, saveId, id, lay]);

  const from = state.base ?? record;
  const choices = useMemo(() => (list && id && from ? list(from, id, state.pick ?? {}) : null), [list, id, from, state.pick]);

  /** @param {Partial<Pick>} patch the one that is chosen: `from`, `to` or `tie` */
  const choose = useCallback((patch) => {
    if (!list || !choices) return;
    const saved = list(from, id);
    const next = { from: choices.from, to: choices.to, tie: choices.tie, ...patch };
    // the other's name in this place: the two change places
    if (patch.from === choices.to) next.to = choices.from;
    if (patch.to === choices.from) next.from = choices.to;
    if (saved && next.from === saved.from && next.to === saved.to && next.tie === saved.tie) { drop(); lay(NONE); return; }
    lay({ ...held.current, pick: next, working: true, refused: null });
    void work(next);
  }, [list, choices, from, id, drop, lay, work]);

  /** The page's other change, a deletion, works on the same copy: this one steps aside for it, and comes back. */
  const rest = useCallback(() => { drop(); }, [drop]);
  const wake = useCallback(() => { const { pick } = held.current; if (pick) { lay({ ...held.current, working: true }); void work(pick); } }, [lay, work]);

  /** @param {{ closed: boolean, entries: import('./tieSave.js').Entry[], savePart: (address: string, entries: any[]) => Promise<unknown> }} press */
  const save = useCallback(async (press) => {
    const to = /** @type {string} */ (held.current.address);
    lay({ ...held.current, working: true, refused: null });
    const done = await saveTieChoice(get, set, { from: address, to, ...press });
    if (done.ok) { ours.current = false; lay({ ...held.current, working: false }); return { ok: /** @type {const} */ (true), address: to }; }
    lay({ ...held.current, working: false, refused: done.code ? { code: done.code } : null });
    // the save may have closed the working copy before it had to lay the record back: the choice is worked again, so that Save can be pressed again
    if (held.current.pick && !get()[TOWN_EDIT_KEY]) { ours.current = false; await work(held.current.pick); }
    return { ok: /** @type {const} */ (false), address: to };
  }, [address, get, set, lay, work]);

  return choices ? { choices, choose, rest, wake, save, changed: !!state.pick, town: state.town, address: state.address, told: state.told, working: state.working, refused: state.refused } : null;
}
