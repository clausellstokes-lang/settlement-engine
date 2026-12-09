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
 * Nothing is lost when the icon goes: the TEXT label (P7) carries the kind, and
 * the label is what the pins and assistive tech already read. Since the badge
 * family's one drawing (shared controls, unit 5) the kind's colour is no longer a
 * channel of its own: every kind wears the strong ink but "pending", which wears
 * the rubric; a kind is told by its word, never by hue alone.
 *
 * ⚠ THE LABEL IS NO LONGER UPPERCASED (the label ladder, 2026-09-18). It is a rung-3
 * STATUS VALUE in a badge, where colour and weight already carry the meaning, and
 * `src/copy/en.js` writes these words in sentence case at the source. The badge was
 * shouting a word the copy table had already set correctly.
 */

import { tx } from '../../copy/index.js';
import { FS } from '../theme.js';

// THE BADGE FAMILY'S ONE DRAWING (shared controls, unit 5; the proposal's item 7): the label in
// one ink with a 1 px hairline of the same ink (`currentColor`), no ground, square, 14 px, weight
// 700, the suffix in the same ink. The strong ink for every kind but "pending", which wears the
// rubric; the kind is told by its word, never by hue alone. The inks are the house's own tokens,
// so the hairline follows them. Pinned by tests/components/badgeFamilyDrawing.test.jsx.
const STRONG = 'var(--oc-ink-strong)';
const KINDS = {
  draft:         { fg: STRONG },
  canon:         { fg: STRONG },
  preplay:       { fg: STRONG },
  event_pending: { fg: 'var(--oc-rubric)' },
  narrated:      { fg: STRONG },
  raw:           { fg: STRONG },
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
    ? { py: 2, px: 6 }
    : { py: 3, px: 8 };
  const label = tx('state.badges')?.[kind] || kind;
  const aria = tooltip || tx('state.tooltips')?.[kind] || `${label} state`;
  return (
    <span
      role="status"
      aria-label={aria}
      title={aria}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 4,
        padding: `${dim.py}px ${dim.px}px`,
        color: k.fg,
        border: '1px solid currentColor',
        fontSize: FS['14'], fontWeight: 700,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
      {suffix != null && (
        <span style={{ marginLeft: 4 }} aria-hidden="true">· {suffix}</span>
      )}
    </span>
  );
}
