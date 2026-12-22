/**
 * primitives/InstitutionCard: the institution's profile PAGE (Wave E, E2; a page since POP-UPS 9, UNIT (4) P1).
 *
 * Its name, an optional one-liner (rendered ONLY when present: Phase 5 authors real copy; we invent none), and the concrete
 * contributions deriveInstitutionProfile pulled from the settlement's real data (economy / defence / power / services).
 *
 * A PAGE IN THE TAB'S PLACE, NOT A POP-UP (the owner's order of 13:01:52 UTC on 2026-12-20; the chair's ruling: YES): drawn by
 * InstitutionPageHost.jsx where the tab stood (or by InstitutionLink.jsx in the name's own place where no host stands), on the
 * tab's paper: no ground, no dialog, no frame, no Close. Its way back is its one action, "Back" (the site's own word,
 * `common.back`), handed to the bookmark (organic/DossierRail.jsx :: useHandRailActions), which then lists it alone; where no
 * bookmark stands the page draws that one line itself. The mark goes to the page's heading on open.
 */

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Landmark } from 'lucide-react';
import {
  BODY, BORDER, CARD, FS, GOLD, INK, MUTED, SP, sans,
} from '../theme.js';
import { useIconsOn } from './IconsContext.js';
import { deriveInstitutionProfile } from '../../domain/display/institutionProfile.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';
import { useHandRailActions } from '../organic/DossierRail.jsx';
import { ActionLine } from '../organic/ActionLine.jsx';
import { t } from '../../copy/index.js';

// Per-domain accent for a contribution row's tag chip.
const DOMAIN_STYLE = {
  economy: { fg: '#8a5a10', label: 'Economy' },
  defense: { fg: '#8b1a1a', label: 'Defence' },
  power: { fg: '#5a3a8a', label: 'Power' },
  services: { fg: '#1a5a28', label: 'Services' },
};

/**
 * @param {Object} props
 * @param {boolean} [props.open]       Drawn while true (true by default).
 * @param {any} props.institution      The institution object to profile.
 * @param {any} [props.settlement]     The settlement it belongs to (for derivation).
 * @param {'owner' | 'reader'} [props.audience] Whose page opens the profile (DESC-EYE: the one-liner on a reader's
 *   page follows `houseDescriptionLine.js`; none stated prints as before).
 * @param {() => void} props.onClose   The way back.
 */
export default function InstitutionCard({ open = true, institution, settlement, audience, onClose }) {
  const mobile = useIsMobile();
  const iconsOn = useIconsOn();
  const headRef = useRef(/** @type {HTMLHeadingElement | null} */ (null));
  const latest = useRef(onClose);
  useLayoutEffect(() => { latest.current = onClose; });
  // THE WAY BACK IS THE BOOKMARK'S ONE ACTION while the page stands.
  const acts = useMemo(() => (open ? [{ id: 'institution-page-back', words: t('common.back'), onAction: () => latest.current?.() }] : null), [open]);
  const inRail = useHandRailActions(acts);
  // The mark goes to the page's heading on open.
  useEffect(() => { if (open) headRef.current?.focus(); }, [open]);

  if (!open) return null;

  const profile = deriveInstitutionProfile(institution || {}, settlement || {}, { audience });

  return (
    <section data-institution-page="" aria-label={`${profile.name} (institution profile)`}>
        <header style={{
          display: 'flex', alignItems: 'flex-start', gap: SP.md,
          padding: `${SP.lg}px 0 ${SP.md}px`,
        }}>
          {/* Icons-off (IconsContext): the decorative Landmark medallion goes,
              and its 32px box goes WITH it — leaving the box would keep an
              empty bordered square eating the header's gap (the lane IC
              dead-slot lesson). Same shape as Dialog/DesktopOnlyGate. */}
          {iconsOn && (
            <div style={{
              width: 32, height: 32, border: `1px solid ${BORDER}`,
              background: CARD, display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: GOLD, flexShrink: 0,
            }}>
              <Landmark size={16} aria-hidden="true" />
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 ref={headRef} tabIndex={-1} style={{ margin: 0, color: INK, fontFamily: sans, fontSize: FS.lg, lineHeight: 1.25, fontWeight: 900 }}>
              {profile.name}
            </h2>
            {/* oneLiner renders ONLY when authored copy exists (Phase 5). */}
            {profile.oneLiner && (
              <p style={{ margin: `${SP.xs}px 0 0`, color: BODY, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.45 }}>
                {profile.oneLiner}
              </p>
            )}
          </div>
        </header>

        <div style={{ padding: `${SP.md}px 0` }}>
          {profile.contributions.length === 0 ? (
            <p style={{ margin: 0, color: MUTED, fontFamily: sans, fontSize: FS.sm, lineHeight: 1.5 }}>
              No derived role for this institution yet.
            </p>
          ) : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: SP.md }}>
              {profile.contributions.map((c, i) => {
                const ds = DOMAIN_STYLE[c.domain] || { fg: MUTED, label: c.domain };
                return (
                  <li key={`${c.domain}-${i}`} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: SP.sm, flexWrap: 'wrap' }}>
                      {/* Sort 14 (N-105 point 5): the chip goes where the head beside it already holds its word. */}
                      {!String(c.label || '').toLowerCase().includes(String(ds.label || '').toLowerCase()) && <span style={{
                        fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, color: ds.fg, textTransform: 'uppercase',
                        letterSpacing: '0.06em', background: `${ds.fg}12`, border: `1px solid ${ds.fg}33`,
                        borderRadius: 3, padding: '1px 5px', flexShrink: 0,
                      }}>
                        {ds.label}
                      </span>}
                      <span style={{ fontSize: FS.sm, fontWeight: 800, color: INK, fontFamily: sans }}>{c.label}</span>
                    </div>
                    <span style={{ fontSize: FS.sm, color: BODY, fontFamily: sans, lineHeight: 1.45 }}>{c.detail}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {/* No bookmark stands here (a tab drawn alone): the page draws its one way back itself, a line like every other. */}
        {!inRail && <ActionLine words={t('common.back')} onClick={onClose} />}
    </section>
  );
}
