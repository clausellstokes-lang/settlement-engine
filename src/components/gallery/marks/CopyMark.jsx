/**
 * gallery/marks/CopyMark.jsx: THE COPY MARK OF SHARING (EDIT PAGE 1; moved out of the Edit mode kit's folder by the chair's
 * ruling of 17:10 UTC, to stand beside its one user, MakerSharing.jsx). An outline mark on the 24 grid at the icon set's own
 * line (stroke 2, round ends), drawn inline so that they show on every surface (the icons-off gate governs lucide's glyphs,
 * primitives/IconsContext.js, never these). A mark is never a control's only name: its host carries the spoken name and
 * the tooltip.
 *
 * Two boxes, beside a shared page's address.
 */

/** @param {{ children: import('react').ReactNode, size?: number }} p */
function Mark({ children, size = 18 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/** Two boxes, the one behind the other: copy. @param {{ size?: number }} p */
export function CopyMark({ size }) {
  return (
    <Mark size={size}>
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
    </Mark>
  );
}
