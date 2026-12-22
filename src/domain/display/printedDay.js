/**
 * printedDay.js: the day a file was made, as every file prints it: "21 December 2026" (row 1460).
 * Built from the day's own fields, so it reads the same on every machine. A caller that hands a
 * day already worded (a world's own calendar, a pinned test) has it printed as it is.
 */
import { wallClockNow } from '../clock.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** @param {string | Date | null} [now] @returns {string} */
export function printedDay(now = null) {
  if (typeof now === 'string' && now) return now;
  const day = now instanceof Date ? now : new Date(wallClockNow());
  return `${day.getDate()} ${MONTHS[day.getMonth()]} ${day.getFullYear()}`;
}
