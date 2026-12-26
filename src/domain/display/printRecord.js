/**
 * domain/display/printRecord.js — THE RECORD A WHOLE-DOCUMENT SURFACE PRINTS FROM (SURVEY S-A-2, the chair's ruling:
 * THE WORKER CARRIES NO TABLE).
 *
 * The stored lines S-A re-answers on the final record (a house's description: `institutionDescShown.js`; a hook drawn at
 * birth: `dossier/storedHookShown.js :: storedHookGate`) are re-answered HERE, once, on the caller's thread where the
 * tables already live, and the PDF worker, the Foundry module and the campaign book are handed the gated record: they
 * print what they are given, so the page and the document read one answer and the worker carries no table (the state
 * prose's precedent: `utils/generateSettlementPDF.js` builds it on the caller's thread and posts plain data).
 * `tests/lint/finalLinesPrintGate.walker.test.js` holds every caller to it.
 *
 * A copy: the stored record is untouched (no birth moves). A hook the gate refuses with nothing admitted is dropped;
 * a hook that is not a string (the generators store strings) is handed on as it is. Memoised by record.
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/printRecord.test.js
 */
import { madeFrom } from './storedRecord.js'; import { isChosen } from '../people/chosenLines.js'; import { withHistoryShown } from './historyShown.js'; import { withPeopleShown } from '../people/linesThatFit.js';
import { descOfOrdinaryTimes, institutionDescShown } from './institutionDescShown.js';
import { storedHookGate } from '../dossier/storedHookShown.js';
import { plotHookText } from '../../lib/proseSeams.js'; import { churchLineShown } from './churchLinesElsewhere.js'; // SOUTH ASIAN BUILD 1, U1

/** @type {WeakMap<object, Map<string, object>>} the record → its print copy, per audience */
const MEMO = new WeakMap();

/** @param {unknown} hook a stored hook (the generators store strings) @param {string | null} shown @returns {unknown} */
const rehook = (hook, shown) => (typeof hook === 'string' ? shown : hook);

/**
 * @template T
 * @param {T} settlement the FINAL record (normalized where the caller normalizes)
 * @param {{ audience?: 'owner' | 'reader' }} [options] SURVEY S-E-1, the chair's ruling: THE AUDIENCE ITS CALLER STATES (S-A-4
 *   (1)'s rule at `printRecordOf`'s callers). `owner`, the owner's surfaces (every set re-answered, the hooks gated);
 *   `reader`, a reader's (the descriptions as a reader's page reads them, the hooks as stored, as its Plot Hooks tab prints
 *   them). NONE STATED FAILS CLOSED: the record as stored.
 * @returns {T} the record to print from
 */
export function printRecordOf(settlement, options = {}) {
  if (!settlement || typeof settlement !== 'object') return settlement;
  const audience = options.audience === 'owner' || options.audience === 'reader' ? options.audience : null;
  if (!audience) return settlement;
  settlement = withPeopleShown(withHistoryShown(settlement)); // the history's stored lines, and the people's, as every page prints them
  let byAudience = MEMO.get(/** @type {object} */ (settlement));
  const held = byAudience?.get(audience);
  if (held) return madeFrom(/** @type {T} */ (held), settlement);
  /** @typedef {Record<string, unknown> & { desc?: unknown, plotHooks?: unknown, type?: unknown }} Row */
  const s = /** @type {{ institutions?: unknown, npcs?: unknown, history?: { historicalEvents?: unknown } | null } & Record<string, unknown>} */ (/** @type {unknown} */ (settlement));
  const gate = storedHookGate(/** @type {Parameters<typeof storedHookGate>[0]} */ (/** @type {unknown} */ (s)));
  const hooksOf = (/** @type {unknown} */ hooks, /** @type {{ kind: 'npc' } | { kind: 'event', type: unknown }} */ where, /** @type {(i: number) => boolean} */ stands = () => false) => {
    if (!Array.isArray(hooks) || audience === 'reader') return hooks; // a reader's hooks print as stored
    const out = hooks.map((h, i) => (typeof h === 'string' && !stands(i) ? rehook(h, gate(plotHookText(h), where)) : h)).filter((h) => h !== null);
    return out.length === hooks.length && out.every((h, i) => h === hooks[i]) ? hooks : out;
  };
  const institutions = Array.isArray(s.institutions)
    ? s.institutions.map((/** @type {Row} */ inst) => {
      const own = typeof inst?.desc === 'string' ? inst.desc.trim() : '';
      const shown = own ? institutionDescShown(inst, /** @type {Parameters<typeof institutionDescShown>[1]} */ (s), { audience }) : own;
      // the line a chapter prints after a crisis's mark (`pdf/lib/crisisMarksOnPage.js`), carried where it is another one
      const calm = own ? descOfOrdinaryTimes(shown, /** @type {Parameters<typeof institutionDescShown>[1]} */ (s), { audience }) : own;
      if (calm !== shown) return { ...inst, desc: shown, descOrdinary: calm };
      return own && shown !== own ? { ...inst, desc: shown } : inst;
    })
    : s.institutions;
  const npcs = Array.isArray(s.npcs) ? s.npcs.map((/** @type {Row} */ n) => { const h = hooksOf(n?.plotHooks, { kind: 'npc' }, (i) => isChosen(n, `plotHooks.${i}`)); return h === n?.plotHooks ? n : { ...n, plotHooks: h }; }) : s.npcs;
  const events = s.history?.historicalEvents;
  const historicalEvents = Array.isArray(events) ? events.map((/** @type {Row} */ e) => { const h = hooksOf(e?.plotHooks, { kind: 'event', type: e?.type }); return h === e?.plotHooks ? e : { ...e, plotHooks: h }; }) : events;
  // S-A-4: the defence profile's copies of the houses (`defenseProfile.institutions.<kind>[]`), which the Defense chapter
  // prints, carry the same description and read the same way
  const dp = /** @type {{ institutions?: Record<string, unknown> } | null | undefined} */ (s.defenseProfile);
  const kinds = dp && dp.institutions && typeof dp.institutions === 'object' ? dp.institutions : null;
  const defenceCopies = kinds ? Object.fromEntries(Object.entries(kinds).map(([kind, rows]) => [kind, Array.isArray(rows)
    ? rows.map((/** @type {Row} */ row) => {
      const own = typeof row?.desc === 'string' ? row.desc.trim() : '';
      const shown = own ? institutionDescShown(row, /** @type {Parameters<typeof institutionDescShown>[1]} */ (s), { audience }) : own;
      return own && shown !== own ? { ...row, desc: shown } : row;
    })
    : rows])) : null;
  // SOUTH ASIAN BUILD 1, U1 (E-150): the governance conflict the tonight sheet and the PDF print, in the culture's words
  const ps = /** @type {{ recentConflict?: unknown } | null | undefined} */ (s.powerStructure);
  const conflictShown = ps && typeof ps === 'object' ? churchLineShown(ps.recentConflict, /** @type {never} */ (s)) : undefined;
  const out = {
    ...s,
    ...(ps && typeof ps === 'object' && conflictShown !== ps.recentConflict ? { powerStructure: { ...ps, recentConflict: conflictShown } } : {}),
    ...(kinds ? { defenseProfile: { ...dp, institutions: defenceCopies } } : {}),
    ...(Array.isArray(s.institutions) ? { institutions } : {}),
    ...(Array.isArray(s.npcs) ? { npcs } : {}),
    ...(Array.isArray(events) ? { history: { ...s.history, historicalEvents } } : {}),
  };
  if (!byAudience) MEMO.set(/** @type {object} */ (settlement), (byAudience = new Map()));
  byAudience.set(audience, madeFrom(out, settlement));
  return /** @type {T} */ (out);
}
