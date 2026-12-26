/**
 * editKit/editMarks.jsx: EDIT MODE'S MARKS (EDIT KIT 1, unit K1; the design's point (5), Y-9), each one outline drawing on the
 * 24 grid at the stroke of the site's line icons, in the ink of the words around it (`currentColor`). Drawings only: the
 * press, its name and its tooltip are the caller's (editKit/PartMarks.jsx). Every drawing is hidden from screen readers.
 *
 *   OPEN EYE      an eye with its pupil: a part that readers can see (Edit mode only).
 *   CLOSED LID    the same eye shut, its lashes down: a part hidden from readers. It replaces the slashed eye everywhere
 *                 but the Realm map's switches (tabled with the map).
 *   QUILL         the owner's choice B, "a nib over the line it writes", by its five paths, letter for letter.
 *   SIGNATURE     a name written on a line: words the maker typed (the owner's order of 2026-12-26, by its two paths). A sign and no button.
 *   CIRCLE ARROW  the rewind (Y-9). It belongs to the editing page (Z-5), which is held: drawn by no part yet.
 */

const BOX = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };

/** The quill's five paths (the design's point (5)). */
export const QUILL_PATHS = Object.freeze([
  'M21 2.5C15 3 9.6 7.2 8.6 14.6',
  'M21 2.5c-.4 5.6-4.6 10.3-12.4 12.1',
  'M18.4 5.1 5.4 18.1',
  'M5.4 18.1 3.6 20.6l2.6-1.6',
  'M10 21h10',
]);

/** @param {{ className?: string }} props */
export function OpenEye({ className }) {
  return (
    <svg {...BOX} className={className} data-mark="open-eye">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** @param {{ className?: string }} props */
export function ClosedLid({ className }) {
  return (
    <svg {...BOX} className={className} data-mark="closed-lid">
      <path d="M2 10c3 4 6.5 6 10 6s7-2 10-6" />
      <path d="M4.6 13.2 3 15.6" />
      <path d="M8.4 15.3 7.6 18" />
      <path d="M12 16v2.8" />
      <path d="M15.6 15.3l.8 2.7" />
      <path d="M19.4 13.2 21 15.6" />
    </svg>
  );
}

/** @param {{ className?: string }} props */
export function Quill({ className }) {
  return (
    <svg {...BOX} className={className} data-mark="quill">
      {QUILL_PATHS.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/** The signature's two paths, letter for letter. */
export const SIGNATURE_PATHS = Object.freeze([
  'M3 16.4c3.2-2.6 6.9-8 6.5-11.4C9.2 2.6 7 3.4 6.6 7.8c-.4 4.4.2 8.6 2.3 8.4 2.6-.2 3.4-4.8 5.6-4.4 2 .4-.4 4.4 6.5 3.4',
  'M3 21h18',
]);

/** @param {{ className?: string }} props */
export function Signature({ className }) {
  return (
    <svg {...BOX} className={className} data-mark="signature">
      {SIGNATURE_PATHS.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

/** @param {{ className?: string }} props */
export function CircleArrow({ className }) {
  return (
    <svg {...BOX} className={className} data-mark="circle-arrow">
      <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}
