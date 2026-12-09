/**
 * primitives/switchFace: THE SWITCH'S FACE, the one place it is written (shared controls unit 6b, the chair's
 * ruling (c): ONE DRAWING FOR EACH KIND OF CONTROL ACROSS THE SITE). A switch (`aria-pressed`, one of several
 * chosen) tells its chosen side by THE FILLED BOX, drawn as Create's mode switch draws it (read from
 * `generate/crChip.js` on the Create lane at 303794cb9b): the chosen side's ground and hairline the strong ink,
 * its letters the page's tone, weight 800; the others the button's plain face (its fill, its hairline, its ink),
 * weight 600; each side its own 1 px hairline; 14 px; square, written as Create's chip writes it (`borderRadius: 0`, so
 * the site's focus rule, `*:focus-visible { border-radius: 3px }` in a11y.css, does not round it under keyboard focus,
 * as it does not round Create's); no shadow; no gold. The ground
 * rides `--sf-btn-bg`, so the button state floor (`sf-btn`, a11y.css) gives the switch the shared Button's hover.
 * The face only: a caller keeps its own sizes (padding, height, the 44 px floor at a phone). Guarded by
 * tests/components/segmentedTabsDrawing.test.jsx.
 *
 * @param {boolean} chosen
 */
export function switchFace(chosen) {
  return {
    border: `1px solid ${chosen ? 'var(--oc-ink-strong)' : 'var(--oc-btn-border)'}`,
    '--sf-btn-bg': chosen ? 'var(--oc-ink-strong)' : 'var(--oc-btn-fill)',
    color: chosen ? 'var(--sem-page-bg)' : 'var(--oc-btn-ink)',
    borderRadius: 0,
    fontSize: 14,
    fontWeight: chosen ? 800 : 600,
  };
}
