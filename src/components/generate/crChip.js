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

/**
 * CREATE'S CHIPS AS INK ON THE PAPER (CURES LOOK B 2, unit (36)'s add; the chair's order of 03:47 UTC on 2026-12-16,
 * "one black for every chosen option on Create"; the style guide's LINES AND BLOTS). A chosen chip wears the kit's
 * chosen blot (the class `sf-blot`, whose patch and mask the late sheet styles/blot.css draws, filled with
 * `--oc-btn-blotchosen`, its words `--oc-btn-blotchosenink`), as the shared Button draws a chosen option and as the
 * sizes on Create's first screen are drawn; an unchosen chip is the kit's plain words in the body's ink, marked
 * `data-sf-words` so that the site's hover sign (styles/a11y.css) reaches it. No square edge in either state. The
 * chosen one stays heavier (800 against 600 unless the caller names a weight), so a choice is never told by ink alone.
 * Spread on the shared Button: `<Button aria-pressed={on} {...crInkChip(on)}>`; a caller adding to the face merges
 * its own keys into `.style`. `crChipStyle` above is left as it is for its callers off Create.
 */
const CHOSEN_INK = 'var(--oc-btn-blotchosen)';
const CHOSEN_WORDS = 'var(--oc-btn-blotchosenink)';
const INK_FACE = { minHeight: 44, padding: '8px 16px', fontSize: 14, lineHeight: 1.2 };
export function crInkChip(chosen, { weight } = {}) {
  if (chosen) {
    return {
      className: 'sf-blot',
      style: {
        ...INK_FACE,
        // BLOT EACH 1 (B3): no line and no fill until the late sheet; the words in the body's ink until then
        border: '1px solid var(--blot-line, transparent)',
        '--sf-btn-bg': CHOSEN_INK,
        backgroundColor: 'var(--blot-fill, transparent)',
        '--blot-ink': CHOSEN_INK,
        '--blot-words': CHOSEN_WORDS,
        color: 'var(--blot-on, var(--oc-ink-body))',
        fontWeight: weight ?? 800,
      },
    };
  }
  return {
    'data-sf-words': '',
    style: {
      ...INK_FACE,
      border: '1px solid transparent',
      '--sf-btn-bg': 'transparent',
      color: 'var(--oc-ink-body)',
      fontWeight: weight ?? 600,
    },
  };
}
