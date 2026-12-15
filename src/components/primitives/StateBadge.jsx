/**
 * primitives/StateBadge — One badge to rule the lifecycle states.
 *
 * Replaces ad-hoc badge styles scattered across PhaseBadge and the
 * Narrated/Raw chip in SettlementDetail. The audit's vocabulary is
 * normative: DRAFT, CANON,
 * PREPLAY, EVENT_PENDING, NARRATED, RAW. Every status visible
 * to the user should reduce to one of these kinds. (LOCKED, "Survives an NPC
 * reroll", was never rendered and left with the padlocks on owner order
 * 2026-09-17.)
 *
 * Accessibility: the badge announces itself with role="status" so
 * screen readers pick up phase changes. The label inside is the
 * authoritative text for assistive tech; the icon is decorative.
 *
 * ICONS-OFF (lane LU): this primitive is one of the five IconsContext.js NAMED
 * as consulting the gate that in fact never did — every StateBadge in the app
 * had been rendering its lucide glyph straight through the ratified icons-off
 * redesign.
 *
 * ⚠️ IT DOES NOT CONSULT THE GATE. It has no gate to consult: the icon channel
 * was DELETED, not gated. LU-1 removed the `Icon:` field from all seven KINDS
 * rows, the glyph at the badge head, and the literal space beside it, and this
 * file left lucide altogether — because none of its call sites is inside the map
 * Provider, so an icons-ON branch would have been unreachable code pretending to
 * be a feature. (An earlier version of this note claimed "it consults the gate
 * now", which would have sent the next reader looking for a useIconsOn call that
 * is not here and never was.) The absence is pinned: StateBadge is a row in
 * tests/lint/lucideTotality.test.js's NO_ICON_CHANNEL, held at zero lucide
 * imports, and roster C of IconsContext.js names it for the same reason.
 *
 * Nothing is lost when the icon goes: the two channels IconsContext documents as
 * surviving — the kind's COLOR and the TEXT label (P7) — are both still here, and
 * the label is what the pins and assistive tech already read.
 *
 * ⚠ THE LABEL IS NO LONGER UPPERCASED (the label ladder, 2026-09-18). It is a rung-3
 * STATUS VALUE in a badge, where colour and weight already carry the meaning, and
 * `src/copy/en.js` writes these words in sentence case at the source. The badge was
 * shouting a word the copy table had already set correctly.
 */

import { tx } from '../../copy/index.js';

// THE NEW LOOK (LOOK PANELS 1, part 1; the owner's order of 2026-12-14): a state word, never a
// box. Each kind keeps its word and takes one of the page's own inks, read from the root
// (`src/styles/organicVars.css`, which the first paint already loads): no fill, no edge, no
// rounded corner, no new colour. Pinned in tests/components/lookPanelsStateBadge.test.jsx.
const KINDS = {
  draft:         { fg: 'var(--oc-entry)' },
  canon:         { fg: 'var(--oc-ink-deepest)' },
  preplay:       { fg: 'var(--oc-entry)' },
  event_pending: { fg: 'var(--oc-rubric)' },
  narrated:      { fg: 'var(--oc-ink-strong)' },
  raw:           { fg: 'var(--oc-ink-secondary)' },
};

/**
 * @param {Object} props
 * @param {keyof typeof KINDS} props.kind
 * @param {'sm'|'md'} [props.size='md']
 * @param {string} [props.tooltip]    overrides the default tooltip
 * @param {string} [props.suffix]     small extra text appended after the label, e.g. event count
 */
export default function StateBadge({ kind, size = 'md', tooltip, suffix }) {
  const k = KINDS[kind];
  if (!k) return null;
  const dim = size === 'sm'
    ? { fs: 9,  py: 2 }
    : { fs: 11, py: 3 };
  const label = tx('state.badges')?.[kind] || kind;
  const aria = tooltip || tx('state.tooltips')?.[kind] || `${label} state`;
  return (
    <span
      role="status"
      aria-label={aria}
      title={aria}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: `${dim.py}px 0`,
        color: k.fg,
        fontSize: dim.fs, fontWeight: 800,
        fontFamily: "'Nunito', system-ui, sans-serif",
        letterSpacing: '0.08em',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
      {suffix != null && (
        <span style={{ opacity: 0.7, marginLeft: 4 }} aria-hidden="true">· {suffix}</span>
      )}
    </span>
  );
}
