/**
 * The look of the custom content page (rows 1446 to 1448): entries on the paper, a hairline between two, headings in the
 * hand and the ink of the page's other headings. No box, no tint, no colour of a kind.
 */
import { BODY, FS, INK, serif_ } from '../theme.js';

export const HAIRLINE = '1px solid var(--oc-ink-hairline)';
/** A heading over a part of the page. */
export const PART_HEAD = Object.freeze({ fontFamily: serif_, fontSize: FS['18'], fontWeight: 700, color: INK, lineHeight: 1.3, marginBottom: 4 });
/** A smaller heading inside a part. */
export const SMALL_HEAD = Object.freeze({ fontFamily: serif_, fontSize: FS.md, fontWeight: 700, color: INK, lineHeight: 1.35, marginBottom: 4 });
/** A part of the page, set off by the hairline over it. */
export const PART = Object.freeze({ borderTop: HAIRLINE, padding: '10px 0', marginBottom: 10 });
/** One entry of a list. */
export const ENTRY = Object.freeze({ borderTop: HAIRLINE, padding: '10px 0' });
/** The marks of an entry, in one line of plain words. */
export const MARKS = Object.freeze({ color: BODY, lineHeight: 1.45, marginTop: 4 });
