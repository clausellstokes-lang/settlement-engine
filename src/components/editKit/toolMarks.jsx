/**
 * editKit/toolMarks.jsx: THE EDITING PAGE'S TOOL MARKS (EDIT KIT 2; the chair's ruling of 20:48 UTC on 2026-12-18, point 2: marks,
 * not words, by the owner's order of 2026-12-16, X-22). The kit's own outline drawings, inline as its eye and quill are, on the
 * 24 grid at the stroke 2, in the ink of the press around them (`currentColor`); every drawing is hidden from screen readers
 * (the press carries its spoken name and its tooltip). No icon library: this module imports nothing.
 *   BULLETS  three dots, each before a line.      NUMBERS  a figure one and a figure two, each before a line.
 *   LINK     two links of a chain.                CLEAR    the letter T struck through.
 *   APPLY    a tick.                              CANCEL   a cross.
 * The four letters (B, I, U, H) stay letters, each in its own style: a letter is no artwork.
 */

const BOX = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };

export function BulletsMark() {
  return (
    <svg {...BOX} data-mark="bullets">
      <path d="M9 6h12" /><path d="M9 12h12" /><path d="M9 18h12" />
      <path d="M4 6h.01" /><path d="M4 12h.01" /><path d="M4 18h.01" />
    </svg>
  );
}

export function NumbersMark() {
  return (
    <svg {...BOX} data-mark="numbers">
      <path d="M10 6h11" /><path d="M10 12h11" /><path d="M10 18h11" />
      <path d="M4 4.5l1.5-1v5" />
      <path d="M3.5 14.5c0-1 .8-1.5 1.6-1.5s1.4.6 1.4 1.3c0 1.2-3 2.2-3 3.7h3" />
    </svg>
  );
}

export function LinkMark() {
  return (
    <svg {...BOX} data-mark="link">
      <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
      <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
    </svg>
  );
}

export function ClearMark() {
  return (
    <svg {...BOX} data-mark="clear">
      <path d="M5 5h12" /><path d="M11 5v14" /><path d="M8 19h6" /><path d="M4 21 20 3" />
    </svg>
  );
}

export function ApplyMark() {
  return (
    <svg {...BOX} data-mark="apply">
      <path d="M4 12.5 9.5 18 20 6" />
    </svg>
  );
}

export function CancelMark() {
  return (
    <svg {...BOX} data-mark="cancel">
      <path d="M6 6l12 12" /><path d="M18 6 6 18" />
    </svg>
  );
}
