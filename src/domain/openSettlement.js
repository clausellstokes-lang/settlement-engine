/**
 * domain/openSettlement.js: THE ONE DOOR A STORED SETTLEMENT COMES IN BY. Every road that takes a settlement from where it was kept (a
 * save, a version, an import, a shared page, a neighbour's copy) opens it here: brought to today's shape (`normalizeSettlement`), then
 * its government folded beside its power (`seat/foldSeat.js`). The fold is the LAST step, since the shape's own steps name a record
 * without an id by the count of its powers, and read its people's memberships by the names its powers were born with.
 *
 * Opening twice gives what opening once gives. A birth does not come by here: `normalizeSettlement` alone runs there.
 *
 * Lazy: it carries the migrations and the grid, so first paint reaches it only through `lib/settlementDoor.js`.
 *
 * @guarded-by tests/domain/openSettlement.test.js
 */
import { normalizeSettlement } from './normalizeSettlement.js';
import { foldSeat } from './seat/foldSeat.js';

export { foldSeat };

/** @typedef {Record<string, any>} Rec */
/** @param {unknown} v @returns {v is Rec} */
const isRec = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * A stored settlement, opened: with a neighbour's copy it carries (`neighborRelationship`), whose powers the readers join by name.
 * @param {Record<string, unknown> | null | undefined} settlement @returns {Record<string, unknown>}
 */
export function openSettlement(settlement) {
  return withNeighbourOpen(foldSeat(normalizeSettlement(settlement)));
}

/** @param {Record<string, unknown>} settlement @returns {Record<string, unknown>} */
function withNeighbourOpen(settlement) {
  const beside = settlement?.neighborRelationship;
  if (!isRec(beside) || !isRec(beside.powerStructure)) return settlement;
  const open = foldSeat(beside);
  return open === beside ? settlement : { ...settlement, neighborRelationship: open };
}

/**
 * The lists of powers an event's undo would bring back, folded with the town they stood in: an undo after the fold gives a folded town.
 * `raw` is the settlement as it was stored, whose people still belong to the powers those lists name.
 * @param {unknown} log the event log @param {Rec} raw @param {Rec} opened @returns {unknown}
 */
export function openEventLog(log, raw, opened) {
  if (!Array.isArray(log)) return log;
  let moved = false;
  const next = log.map((entry) => {
    const values = entry?.undo?.settlement?.values;
    if (!isRec(values?.powerStructure) || values.powerStructure.seat) return entry;
    const folded = foldSeat({ ...raw, ...values }, { twin: opened });
    if (!isRec(folded.powerStructure) || !folded.powerStructure.seat) return entry;
    moved = true;
    return { ...entry, undo: { ...entry.undo, settlement: { ...entry.undo.settlement, values: Object.fromEntries(Object.keys(values).map((key) => [key, /** @type {Rec} */ (folded)[key]])) } } };
  });
  return moved ? next : log;
}

/**
 * A whole save, opened: the settlement, the narrated copy beside it (both or neither), and what its events would undo.
 * @template {Rec} T @param {T} entry @returns {T}
 */
export function openSave(entry) {
  if (!isRec(entry) || !entry.settlement) return entry;
  const raw = normalizeSettlement(entry.settlement);
  const settlement = openSettlement(entry.settlement);
  /** @type {Rec} */
  const next = { ...entry, settlement };
  if (!isRec(settlement.powerStructure) || !/** @type {Rec} */ (settlement.powerStructure).seat) return /** @type {T} */ (next);
  if (isRec(entry.aiData?.aiSettlement)) {
    const aiSettlement = foldSeat(entry.aiData.aiSettlement, { twin: settlement });
    if (aiSettlement !== entry.aiData.aiSettlement) next.aiData = { ...entry.aiData, aiSettlement };
  }
  const log = entry.campaignState?.eventLog;
  const eventLog = openEventLog(log, raw, settlement);
  if (eventLog !== log) next.campaignState = { ...entry.campaignState, eventLog };
  return /** @type {T} */ (next);
}
