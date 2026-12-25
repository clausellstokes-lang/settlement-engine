import { use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { applyTownEditChange, beginTownEdit, cancelTownEdit, TOWN_EDIT_KEY } from '../../store/townEditSession.js';
import { removalStepOf } from '../../domain/townEdit/removalStep.js';
import { partAt } from '../../domain/editKit/partFields.js';
import { savePairChoice } from './pairSave.js';
import { pairOf } from './pairs.js';
import { summary } from './changeSummary.js';
import { toldWhole } from './toldWhole.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/**
 * townPages/usePairChoice.js: WHO A TIE IS BETWEEN, AND ITS KIND, ON THE TIE'S OWN PAGE (R115; the owner's words of about 16:01 UTC on 2026-12-22:
 * "they want to edit which NPCs have what kind of relationship with who"), and the same of a conflict between two powers (R121), behind the two
 * parts that PairChoices.jsx draws. What differs between the two pages stands in pairs.js.
 *
 * Each choice is worked anew from the saved settlement, on the town editor's working copy, by the one door (domain/townEdit/setTie.js,
 * setQuarrel.js), so the page reads the card as it will stand: `town`, the settlement with the choice made, and `address`, the card in it. A
 * choice that is the saved one again is no change. Nothing is written until `save` (pairSave.js). The copy is thrown away with the page.
 *
 * Null where the part is neither, or one whose two and whose kind are not a maker's to choose.
 *
 * @typedef {Record<string, any>} Pick  one field for each of the pair's `keys`
 * @typedef {{ pick: Pick | null, base: any, town: any, address: string | null, of: string, told: null | import('./WhatChanges.jsx').Told, working: boolean, refused: null | { code: string, detail?: unknown } }} Held
 *   `of`: the two and the kind of the card as it was last worked, nothing for the saved ones
 */
/** @type {Held} */
const NONE = Object.freeze({ pick: null, base: null, town: null, address: null, of: '', told: null, working: false, refused: null });

/** @typedef {(settlement: any, id: string, now?: Pick) => import('./pairs.js').Choices | null} Lister */
/** What a maker may choose, by the engine's own rules, for each pair once: a page that could not load it goes without, and the next one asks again. @type {Map<string, Promise<Lister | null>>} */
const listing = new Map();
/** @param {import('./pairs.js').Pair} pair @returns {Promise<Lister | null>} */
const listerOf = (pair) => {
  const asked = listing.get(pair.change) ?? pair.list().catch((error) => { failed.add(pair.change); tellBroken('edit.page', error); return null; });
  listing.set(pair.change, /** @type {Promise<Lister | null>} */ (asked));
  return /** @type {Promise<Lister | null>} */ (asked);
};
/** @type {Set<string>} */
const failed = new Set();

/** Whether two choices are one: a field that is not named stands as it stood. @param {import('./pairs.js').Pair} pair @param {Pick} pick @param {Pick} saved */
const isSaved = (pair, pick, saved) => pair.keys.every((key) => (pick[key] ?? saved[key]) === saved[key]);

/** @param {{ saveId: string | number | null, address: string, record: any }} props */
export function usePairChoice({ saveId, address, record }) {
  const step = useMemo(() => (saveId == null ? null : removalStepOf(address)), [saveId, address]);
  const pair = pairOf(step?.kind);
  const id = pair ? /** @type {{ id: string }} */ (step).id : null;
  const list = pair ? use(listerOf(pair)) : null;
  useEffect(() => () => { for (const change of failed) listing.delete(change); failed.clear(); }, []);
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
      if (held.current.pick !== pick || !pair || !list) return;
      drop();
      const begun = beginTownEdit(get, set, /** @type {string | number} */ (saveId));
      if (!begun.ok) { lay({ ...NONE, refused: { code: begun.code } }); return; }
      ours.current = true;
      const base = get()[TOWN_EDIT_KEY].base.settlement;
      const done = await applyTownEditChange(get, set, { kind: pair.change, id, ...pick });
      if (held.current.pick !== pick || !ours.current) return;
      if (!done.ok) { drop(); lay({ ...NONE, refused: { code: done.code, detail: done.detail } }); return; }
      const town = get()[TOWN_EDIT_KEY].steps[0].town.settlement;
      const now = done.delta.find((l) => l.op === 'add' && l.thing?.kind === pair.thing)?.thing.id ?? id;
      const itself = (/** @type {any} */ l) => pair.isIt(l, [String(id), now]);
      const saved = list(base, String(id));
      const of = saved && [pair.key, 'from', 'to'].every((key) => pick[key] === saved[key]) ? '' : `${pick.from}>${pick.to}::${pick[pair.key]}`;
      lay({ pick, base, town, address: `card:${pair.card}:${now}`, of, told: toldWhole(done, itself, base, town, summary), working: false, refused: held.current.refused });
    }).catch((error) => { tellBroken('edit.page', error, get()[TOWN_EDIT_KEY]?.base?.settlement?._seed); drop(); lay({ ...NONE, refused: { code: 'refused' } }); });
    return line.current;
  }, [drop, get, set, saveId, id, lay, pair, list]);

  const from = state.base ?? record;
  const choices = useMemo(() => (list && id && from ? list(from, id, state.pick ?? {}) : null), [list, id, from, state.pick]);
  /** The kind the saved card has: grey while another stands in its place. */
  const own = useMemo(() => (list && id && from && pair ? list(from, id, {})?.[pair.key] ?? null : null), [list, id, from, pair]);
  const card = useMemo(() => (choices && pair ? partAt(state.town ?? record, state.address ?? address)?.part ?? null : null), [choices, pair, state.town, record, state.address, address]);
  const between = useMemo(() => (card && pair ? pair.between(card) : null), [card, pair]);

  /** @param {Pick} patch the one that is chosen: `from`, `to`, the kind by its key, or a ready one of that kind */
  const choose = useCallback((patch) => {
    if (!list || !choices || !pair) return;
    const saved = list(from, String(id));
    const next = { from: choices.from, to: choices.to, [pair.key]: choices[pair.key], ...(state.pick?.take ? { take: state.pick.take } : {}), ...patch };
    // the other's name in this place: the two change places
    if (patch.from === choices.to) next.to = choices.from;
    if (patch.to === choices.from) next.from = choices.to;
    if (saved && isSaved(pair, next, saved)) { drop(); lay(NONE); return; }
    lay({ ...held.current, pick: next, working: true, refused: null });
    void work(next);
  }, [list, choices, state.pick, from, id, drop, lay, work, pair]);

  /** The page's other change, a deletion, works on the same copy: this one steps aside for it, and comes back. */
  const rest = useCallback(() => { drop(); }, [drop]);
  const wake = useCallback(() => { const { pick } = held.current; if (pick) { lay({ ...held.current, working: true }); void work(pick); } }, [lay, work]);

  /** @param {{ closed: boolean, entries: import('./pairSave.js').Entry[], savePart: (address: string, entries: any[]) => Promise<unknown> }} press */
  const save = useCallback(async (press) => {
    const to = /** @type {string} */ (held.current.address);
    lay({ ...held.current, working: true, refused: null });
    const done = await savePairChoice(get, set, { from: address, to, ...press }).catch((error) => {
      tellBroken('edit.page', error, get()[TOWN_EDIT_KEY]?.base?.settlement?._seed);
      return { ok: /** @type {const} */ (false), code: 'save_failed' };
    });
    if (done.ok) { ours.current = false; lay({ ...held.current, working: false }); return { ok: /** @type {const} */ (true), address: to }; }
    lay({ ...held.current, working: false, refused: done.code ? { code: done.code } : null });
    // the save may have closed the working copy before it had to lay the record back: the choice is worked again, so that Save can be pressed again
    if (held.current.pick && !get()[TOWN_EDIT_KEY]) { ours.current = false; await work(held.current.pick); }
    return { ok: /** @type {const} */ (false), address: to };
  }, [address, get, set, lay, work]);

  return choices && pair ? { pair, between, choices, own, choose, rest, wake, save, changed: !!state.pick, town: state.town, address: state.address, of: state.of, told: state.told, working: state.working, refused: state.refused } : null;
}
