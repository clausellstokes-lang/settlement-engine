/**
 * domain/seat/pastReasons.js: WHAT A PLACE'S PAST SAYS ABOUT HOW IT IS RULED (the governments, TWO 4).
 *
 * Three things in a history lean on the way of ruling: a tyranny, a siege that held, a disaster of magic. This leaf is
 * the ONE reading of them, for the roll (which asks the past before the government), for the line that says why (which
 * strikes a reason whose event the town does not print) and for "Reroll history" (which keeps the events a stored
 * reason names). An event is read by its template (`templateType`), never by its printed name.
 *
 * Pure. No roll, no clock, no import.
 *
 * @typedef {{ templateType?: unknown, name?: unknown, severity?: unknown, yearsAgo?: unknown, campaignEra?: unknown }} PastEvent
 * @typedef {'tyranny'|'siege_held'|'magic_disaster'} PastReasonKey
 * @typedef {{ key: PastReasonKey, years: number, type: string }} PastReason
 */

/** Which templates speak for a reason, and which severities (null: any). A catastrophic siege did not hold (R-11). */
const PAST_REASON_EVENTS = Object.freeze({
  tyranny: Object.freeze({ types: Object.freeze(['tyranny']), severity: null }),
  siege_held: Object.freeze({ types: Object.freeze(['external_threat']), severity: 'major' }),
  magic_disaster: Object.freeze({ types: Object.freeze(['wild_magic', 'magical_controversy']), severity: 'major' }),
});

/** @type {ReadonlyArray<PastReasonKey>} */
export const PAST_REASON_KEYS = Object.freeze(/** @type {PastReasonKey[]} */ (Object.keys(PAST_REASON_EVENTS)));

/** @param {PastEvent} event @param {PastReasonKey} key @returns {boolean} */
function speaksFor(event, key) {
  const row = PAST_REASON_EVENTS[key];
  return event.campaignEra !== true && typeof event.yearsAgo === 'number'
    && /** @type {ReadonlyArray<unknown>} */ (row.types).includes(event.templateType)
    && (row.severity === null || event.severity === row.severity);
}

/** @param {unknown} events @returns {PastEvent[]} */
const rowsOf = (events) => (Array.isArray(events) ? events.filter((e) => e !== null && typeof e === 'object') : []);

/**
 * The reasons a past gives, one a key, the nearest event of each.
 * @param {unknown} events `history.historicalEvents`, or the events of `pastBeforeTheGovernment`
 * @returns {PastReason[]}
 */
export function pastReasonsOf(events) {
  /** @type {PastReason[]} */ const out = [];
  for (const key of PAST_REASON_KEYS) {
    let nearest = null;
    for (const e of rowsOf(events)) if (speaksFor(e, key) && (nearest === null || Number(e.yearsAgo) < Number(nearest.yearsAgo))) nearest = e;
    if (nearest) out.push({ key, years: Number(nearest.yearsAgo), type: String(nearest.templateType) });
  }
  return out;
}

/**
 * The event a stored reason names, or null where the town does not print it. A reason that is not of the past (a port,
 * an academy) names no event: null.
 * @template {PastEvent} T
 * @param {ReadonlyArray<T>|null|undefined} events
 * @param {{ key?: unknown, years?: unknown }|null|undefined} reason one row of `powerStructure.seat.why.way`
 * @returns {T|null}
 */
export function eventOfReason(events, reason) {
  const key = PAST_REASON_KEYS.find((k) => k === reason?.key);
  if (!key) return null;
  return /** @type {T[]} */ (rowsOf(events)).find((e) => speaksFor(e, key) && e.yearsAgo === reason?.years) ?? null;
}

/**
 * The events the stored reasons of a settlement's government name: what a reroll of its history keeps.
 * @param {any} settlement
 * @returns {any[]}
 */
export function eventsTheSeatNames(settlement) {
  const way = settlement?.powerStructure?.seat?.why?.way;
  if (!Array.isArray(way)) return [];
  const events = settlement?.history?.historicalEvents;
  return [...new Set(way.map((reason) => eventOfReason(events, reason)).filter(Boolean))];
}
