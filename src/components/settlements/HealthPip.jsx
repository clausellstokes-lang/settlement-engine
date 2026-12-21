/**
 * HealthPip — the 4-dim resilience band dot on a Library card (UX overhaul
 * Phase 3, plan §4.2). A single colored dot summarising the settlement's worst
 * health band (from deriveSystemState via healthPip()), paired with the
 * "Needs attention" sort key that floats strained/critical settlements up.
 *
 * DORMANCY-QUIET: the caller only renders this dot when the worst band reaches
 * the attention threshold (Vulnerable/Critical) — a peaceful, healthy town shows
 * NO pip, so its card stays byte-identical to today. The component itself is a
 * pure projection over healthPip() and renders nothing for a null pip.
 *
 * THE DOT LEFT (LOOK SITE 2, 2026-12-15): by the look's laws no round mark stands beside a word that says
 * the same; the band's word, in the band's own ink, is the pip now.
 */

import { sans } from '../theme.js';

/** LOOK 1, the one pass, P1: the band's word at a sentence's floor of 14, at a desk and on a phone (was FS.xs, 12). */
const BAND_WORD_SIZE = 14;

/**
 * @param {{ pip: ReturnType<typeof import('./livingWorldSignals.js').healthPip> }} props
 */
export default function HealthPip({ pip }) {
  if (!pip) return null;
  // The band's word is plain text: its "?" and the glossary note it opened left the site (the owner's order of 2026-12-21,
  // "Remove the ? And their associated text"). No title, no hover note stands in their place.
  return (
    <span
      data-testid="health-pip"
      data-band={pip.band}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        fontSize: BAND_WORD_SIZE, fontWeight: 700, fontFamily: sans, color: pip.color,
      }}
    >
      {pip.band}
    </span>
  );
}
