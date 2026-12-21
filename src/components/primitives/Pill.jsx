/**
 * Pill.jsx — the one canonical badge/pill primitive.
 *
 * Before this, five pill variants coexisted across the Account surface
 * (RoleBadge, the 2FA "Coming soon" chip, the credit-pack discount badge, the
 * ticket StatusPill, FounderBadge) — each re-deciding radius, padding, font,
 * colour model, and whether to carry an icon. That forced the GM to relearn the
 * badge grammar mid-page and let some states ride colour alone (a P7 gap).
 *
 * This primitive enforces the shared rule once:
 *   • radius / padding / uppercase micro-label are fixed,
 *   • `tone` selects a colour-paired surface,
 *   • an optional `icon` gives the two-channel (icon + label) signal P7 wants
 *     for any state that carries meaning (open/closed, warning, role).
 *
 * `bg`/`color` can be passed directly for the rare tone the token set doesn't
 * name (e.g. the dynamic per-pack accent on the discount badge). `absolute`
 * supports the discount badge's corner-anchored layout variant.
 */
import { FS, sans } from '../theme.js';
import { useIconsOn } from './IconsContext.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// THE NEW LOOK (LOOK PANELS 5, unit 3): a pill is a word in the run of the line, as the shared badge is: no fill, no
// corner, no side inset. The ground a caller hands (`bg`) is no longer drawn; the ink a caller hands stays, being the
// page's existing ink, and without one the pill takes the root's secondary ink. Pinned in
// tests/components/lookPanelsPill.test.jsx.
export default function Pill({
  children,
  icon = null,
  bg: _ground, // kept in the signature so a caller's ground is not spread onto the span
  color = 'var(--oc-ink-secondary)',
  absolute = false,
  style,
  ...rest
}) {
  const mobile = useIsMobile();
  const iconsOn = useIconsOn();
  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 3,
        padding: '2px 0', color,
        fontFamily: sans, fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 700,
        whiteSpace: 'nowrap',
        ...(absolute ? { position: 'absolute' } : null),
        ...style,
      }}
      {...rest}
    >
      {iconsOn ? icon : null}
      {children}
    </span>
  );
}
