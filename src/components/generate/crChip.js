/**
 * crChip.js: THE CHOICE CHIP of Create's forms on the grammar's sheet (SITE-PAGE CREATE C, 2026-12-08), as the style a
 * caller hands the shared Button (which is drawn by inline style, so the chip's face rides the caller's `style`, the
 * Button's own prop for it; the Button itself is unchanged). Carried from the accepted sample's extra.css (A): square,
 * a hairline-strong edge, the instrument's face; the chosen chip is inked (the strong ink for its ground, the page's
 * tone for its letters) AND set heavier, so a choice is never told by a hue alone. House tokens only.
 */
export function crChipStyle(pressed) {
  return {
    minHeight: 44,
    padding: '8px 16px',
    borderRadius: 0,
    border: `1px solid ${pressed ? 'var(--oc-ink-strong)' : 'var(--oc-btn-border)'}`,
    '--sf-btn-bg': pressed ? 'var(--oc-ink-strong)' : 'var(--oc-btn-fill)',
    color: pressed ? 'var(--sem-page-bg)' : 'var(--oc-btn-ink)',
    fontSize: 14,
    fontWeight: pressed ? 800 : 600,
    lineHeight: 1.2,
  };
}
