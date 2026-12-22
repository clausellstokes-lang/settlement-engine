/**
 * versionsView.js: VERSIONS' READS, moved out of VersionsTab.jsx (LOOK NOTES B 1, 2026-12-15): a snapshot's time and
 * its printed name. `buildVersionTimeline` stays in VersionsTab.jsx, where its reads are registered
 * (tests/lint/observedShapeReaders.walker.test.js reads them there). The generation receipt left the page with NEW WORDS
 * 16 (sheet 10 row 1175); the receipt stays on the record and in the print.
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
