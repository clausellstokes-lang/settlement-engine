/**
 * FounderBadge.jsx — Small pill marking a Founder Lifetime account.
 *
 * The Founder tier is a 30-seat one-time-purchase Cartographer grant.
 * It's the sort of thing supporters appreciate visible acknowledgement
 * of, both on their own dossiers and (when Gallery ships) on public
 * pages.
 *
 * Usage:
 *   <FounderBadge />                     // shows only if current user is founder
 *   <FounderBadge force />               // always shows (e.g. for design-system docs)
 *   <FounderBadge size="lg" />           // bigger
 *
 * Props deliberately minimal — the badge is meant to drop in beside a
 * user name or settlement title without needing layout glue.
 */

import { Crown } from 'lucide-react';
import { FS, GOLD_TXT } from '../theme.js';
import { useStore } from '../../store/index.js';
import { useIconsOn } from './IconsContext.js';

// THE BADGE FAMILY'S ONE DRAWING (shared controls, unit 5; the proposal's item 7): the word in
// the gold text step (GOLD_TXT, gold-800) with a 1 px hairline of the same ink (`currentColor`),
// no ground, square, 14 px, weight 700, at every size and at a desk and a phone alike; the sizes
// differ by their padding and the crown's size alone. Pinned by
// tests/components/badgeFamilyDrawing.test.jsx.
const SIZES = {
  sm: { iconSize: 9,  pad: '1px 5px',  gap: 3 },
  md: { iconSize: 10, pad: '2px 7px',  gap: 4 },
  lg: { iconSize: 12, pad: '3px 9px',  gap: 5 },
};

export default function FounderBadge({ size = 'md', force = false, style }) {
  const isFounder = useStore(s => s.isFounder?.() ?? false);
  const iconsOn = useIconsOn();
  if (!force && !isFounder) return null;

  const s = SIZES[size] || SIZES.md;

  return (
    <span
      title="Founder Lifetime supporter"
      aria-label="Founder"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: s.gap,
        padding: s.pad,
        border: '1px solid currentColor',
        color: GOLD_TXT,
        fontSize: FS['14'],
        fontWeight: 700,
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        fontFamily: 'Nunito, system-ui, sans-serif',
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {iconsOn && <Crown size={s.iconSize} aria-hidden="true" />}
      Founder
    </span>
  );
}
