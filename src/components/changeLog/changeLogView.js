/**
 * changeLog/changeLogView.js: WHAT THE CHRONICLE LISTS (CHRONICLE 1): the chosen dates and kind over the kept changes, by day, newest first. A day is the
 * reader's own day, as the dates they pick are. Pure.
 *
 * @typedef {import('../../domain/changeLog/changeLog.js').Entry} Entry
 * @typedef {import('../../domain/changeLog/changeLog.js').Kind} Kind
 * @typedef {{ id: string, at: string, entry: Entry | null }} Line `entry` null: the settlement's own creation
 */
const two = (/** @type {number} */ n) => String(n).padStart(2, '0');
/** A moment's day, as a date field holds it. @param {string | number | Date} at @returns {string} '' for no day */
export function dayOf(at) {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? '' : `${String(d.getFullYear()).padStart(4, '0')}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
/** A moment's time, 24 hours. @param {string} at @returns {string} */
export const timeOf = (at) => { const d = new Date(at); return `${two(d.getHours())}:${two(d.getMinutes())}`; };

/** The day the settlement was made, in the row's own words. @param {any} save @returns {string | null} */
export const createdAt = (save) => [save?.createdAt, save?.savedAt].map((v) => (v ? new Date(v) : null)).find((d) => d && !Number.isNaN(d.getTime()))?.toISOString() ?? null;

/** Every line, newest first: the kept changes and the creation. @param {ReadonlyArray<Entry>} log @param {string | null} created @returns {Line[]} */
export function linesOfLog(log, created) {
  const lines = log.map((entry) => ({ id: entry.id, at: entry.at, entry: /** @type {Entry | null} */ (entry) })).reverse();
  if (created) lines.push({ id: 'created', at: created, entry: null });
  return lines.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}

/**
 * The lines of the chosen dates and kind, by day. A date left empty asks nothing.
 * @param {ReadonlyArray<Line>} lines newest first @param {{ from: string, to: string, kind: Kind | 'all' }} choice
 * @returns {Array<{ day: string, lines: Line[] }>}
 */
export function daysOf(lines, { from, to, kind }) {
  /** @type {Array<{ day: string, lines: Line[] }>} */
  const days = [];
  for (const line of lines) {
    const day = dayOf(line.at);
    if ((from && day < from) || (to && day > to)) continue;
    if (kind !== 'all' && !line.entry?.kinds.includes(kind)) continue;
    const last = days[days.length - 1];
    if (last?.day === day) last.lines.push(line); else days.push({ day, lines: [line] });
  }
  return days;
}
