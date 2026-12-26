/**
 * editKit/eventsNamed.js: A PAST EVENT GOES BY THE NAME ITS MAKER GAVE IT, IN EVERY SENTENCE A PAGE COMPOSES (ROUND 3, COPIES). The maker's name for
 * an event stands beside the record, by the event's own part, and the History page prints it there. The sentences the record keeps take it with the
 * Save (namesFollow.js); a sentence worked out as the page is drawn reads the record alone, and said the old name still: the name over an event's
 * hooks, a line of the daily life, a voice. Such a page is handed this copy, in which the events alone go by their maker's names. The record itself is
 * not touched, and nothing that finds a part by its address is handed the copy.
 */
import { useOwnEdit } from './ownEdit.js';
import { cardPartAddress } from '../../domain/editKit/partFields.js';
import { ownWordsText } from '../../domain/editKit/ownWords.js';

/** The copies made, by record and by the names they hold: one record is handed one copy, whoever asks. @type {WeakMap<object, Map<string, object>>} */
const COPIES = new WeakMap();

/** The maker's name for one event, or null. @param {ReturnType<typeof useOwnEdit>} own @param {any} event @returns {string | null} */
export function ownEventName(own, event) {
  const edit = own(cardPartAddress('event', event), ['name']);
  return (edit && ownWordsText(edit.html)) || null;
}

/** The record with its events by the names their maker gave them; the record itself where there are none. @template T @param {T} record @returns {T} */
export function useEventsNamed(record) {
  const own = useOwnEdit();
  const events = /** @type {any} */ (record)?.history?.historicalEvents;
  if (!Array.isArray(events)) return record;
  const names = events.map((event) => ownEventName(own, event));
  if (!names.some(Boolean)) return record;
  const at = /** @type {object} */ (/** @type {unknown} */ (record));
  const key = JSON.stringify(names);
  if (!COPIES.has(at)) COPIES.set(at, new Map());
  const held = /** @type {Map<string, object>} */ (COPIES.get(at));
  if (!held.has(key)) held.set(key, { ...at, history: { .../** @type {any} */ (record).history, historicalEvents: events.map((event, i) => (names[i] ? { ...event, name: names[i] } : event)) } });
  return /** @type {T} */ (/** @type {unknown} */ (held.get(key)));
}
