/**
 * domain/display/tensionOfToday.js: A TENSION OF TODAY WHOSE OWN EVENT IS LONG OVER (slip 65 of 2026-12-25). The tensions and the timeline
 * are drawn each by itself; `historyShown.js` already tells such a tension's sentence in today's words, and its sides and its hooks take
 * them here too (`data/historyData.js :: byMemory.unanchored`). It carries the table, so it is read by `historyShown.js` alone, on the
 * caller's thread, and never by the hooks' collector, which the PDF worker reaches (tests/lint/finalLinesPrintGate.walker.test.js).
 *
 * Pure: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/historyBesideItself.test.js
 */
import { HISTORICAL_EVENTS_DATA } from '../../data/historyData.js';
import { stressTypesOf } from '../people/stressPowerFaces.js';
import { hookWithPapers, LAST_CENTURY } from './historyBesideItself.js';

/** @typedef {import('./historyBesideItself.js').EventRow} EventRow */
/** @typedef {import('./historyBesideItself.js').HistoryRow} HistoryRow */

/** @param {HistoryRow | null | undefined} h @returns {EventRow[]} */
const eventsOf = (h) => (Array.isArray(h?.historicalEvents) ? h.historicalEvents.filter((e) => e && typeof e === 'object') : []);

/** @param {unknown} type @returns {any} the event's own row of the table */
const templateOf = (type) => HISTORICAL_EVENTS_DATA.find((e) => e.type === type);

/** The timeline's event of a tension's own kind, more than a generation old. @param {{ type?: unknown }} tension @param {HistoryRow} history @returns {EventRow | undefined} */
const oldEventOf = (tension, history) => eventsOf(history).find((e) => e.templateType === tension?.type && Number(e.yearsAgo) > LAST_CENTURY);

/** The line that foretells a danger, and what is said once it is here: the words of its own causes (`data/tensionCauses.js :: external_threat`), by the crisis in force. */
const DANGER_FORETOLD = /^There is news of approaching danger, and people disagree about what to do(?=\.?$)/;
/** @type {ReadonlyArray<readonly [ReadonlyArray<string>, string]>} */
const DANGER_HERE = Object.freeze([
  // ROUND 3, crises: nobody flees through a siege, and an occupier has come already
  [['under_siege'], 'The enemy stands outside, and the people are divided over whether to hold out, bargain or give in'],
  [['occupied'], 'What was feared has happened, and the people are divided over whether to resist, bargain or lie low'],
  [['wartime'], 'The war has come close, and the people are divided over whether to fight, bargain or flee'],
  [['monster_pressure'], 'Beasts and raiders are pressing on the place, and the people cannot agree on how to answer them'],
]);

/**
 * The general danger beside the crisis in force (round 2 of 2026-12-25, again-place.md class 6): nobody has news of what stands at the door.
 * @param {string} line @param {unknown} settlement @returns {string}
 */
export function dangerBeside(line, settlement) {
  if (!DANGER_FORETOLD.test(line)) return line;
  const crises = stressTypesOf(settlement);
  const here = DANGER_HERE.find(([kinds]) => kinds.some((kind) => crises.has(kind)));
  return here ? line.replace(DANGER_FORETOLD, here[1]) : line;
}

/** The table's words for a tension that lives on when its event is long over, or null. @param {{ type?: unknown }} tension @param {HistoryRow} history */
const wordsOfToday = (tension, history) => (oldEventOf(tension, history) ? templateOf(tension.type)?.byMemory?.unanchored ?? null : null);

/**
 * The sides of a tension of today: where its own event is more than a generation old they are today's sides, as its sentence is already
 * told of today (slip 65). A list that is not the table's own (a maker's, a renamed power's) stands.
 * @param {unknown} sides @param {{ type?: unknown }} tension @param {HistoryRow} history @returns {unknown}
 */
export function sidesBeside(sides, tension, history) {
  const today = wordsOfToday(tension, history)?.factions;
  const own = templateOf(tension?.type)?.factions;
  if (!Array.isArray(sides) || !Array.isArray(today) || !Array.isArray(own)) return sides;
  return sides.every((s) => own.includes(s)) ? sides.map((s) => today[own.indexOf(s)] ?? s) : sides;
}

/** @param {unknown} hook @returns {string} */
const textOfHook = (hook) => String(typeof hook === 'string' ? hook : /** @type {{ text?: unknown } | null} */ (hook)?.text ?? '');

/**
 * A tension's hook: as its sides, today's where its event is long over. Only a line of today that asks for nothing is taken.
 * @param {string} words @param {{ type?: unknown }} tension @param {HistoryRow | null | undefined} history @returns {string}
 */
export function tensionHookBeside(words, tension, history) {
  if (!history) return words;
  const today = wordsOfToday(tension, history)?.plotHooks;
  const at = Array.isArray(today) ? (templateOf(tension?.type)?.plotHooks || []).findIndex((/** @type {unknown} */ h) => textOfHook(h) === words) : -1;
  const row = at >= 0 ? today[at] : undefined;
  if (typeof row === 'string') return row;
  return hookWithPapers(words, eventsOf(history).filter((e) => e.templateType === tension?.type));
}
