/**
 * versionsView.js: VERSIONS' READS: a version's time and its printed name, as the page's line, the preview's bar and the Chronicle print them.
 */
import { EMPTY_VALUE } from '../theme.js';
import { formatDate } from '../gallery/galleryUtils.js';

/** Default label for a manual snapshot the user did not name. */
export const DEFAULT_SNAPSHOT_LABEL = 'Snapshot';

/**
 * A snapshot's name as it is printed (NEW WORDS 16, row 1156): a copy stored under "Before revert to ..." keeps its stored
 * name and is turned here. @param {unknown} label @returns {string}
 */
export function shownLabel(label) {
  const text = typeof label === 'string' && label ? label : DEFAULT_SNAPSHOT_LABEL;
  return text
    .replace(/^Before revert to (snapshot|Manual snapshot|Snapshot)$/, 'Before restoring a snapshot')
    .replace(/^Before revert to /, 'Before restoring ');
}

export function formatTs(ts) {
  if (!ts) return EMPTY_VALUE;
  // A date with its time (the chair's ruling of 14:24 UTC on 2026-12-21, LOOK 2): the site's day form, then the
  // 24-hour time, "12 Dec 2026, 15:45".
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  const two = (n) => String(n).padStart(2, '0');
  return `${formatDate(d)}, ${two(d.getHours())}:${two(d.getMinutes())}`;
}

/** @typedef {import('./versionPreview.js').Version} Version */
/** What stands after a version's time on its line: a snapshot's name, or the word for one; nothing after a daily one. @param {Version} v @returns {string} */
export const nameOf = (v) => (v.kind === 'daily' ? '' : shownLabel(v.name));
/** A version in one line, with its name where it has one. @param {Version} v @returns {string} */
export const wordsOf = (v) => [formatTs(v.at), v.name ? shownLabel(v.name) : ''].filter(Boolean).join(' \u00b7 ');
