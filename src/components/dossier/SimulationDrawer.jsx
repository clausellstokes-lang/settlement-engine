/**
 * SimulationDrawer.jsx — P135 / D-5 slide-out for "how this was simulated".
 *
 * The original Simulation tab lived as the last entry on the dossier
 * tab strip. The critique's D-5 calls this out as noise: most DMs
 * never open it, but it dilutes the strip and competes for attention
 * with the dossier-meaningful tabs. Moving it to a drawer:
 *
 *   • Removes the tab from the strip when the drawer is enabled.
 *   • Surfaces a small "How this was simulated" link below the
 *     dossier header so curious users still find it.
 *   • Renders the full PipelineRail inside a right-side panel that
 *     slides over the page chrome — no layout reflow.
 *
 * Fires EVENTS.SIMULATION_DRAWER_OPENED on first open so we can
 * measure whether the drawer's discoverability is acceptable.
 *
 * Pure visual; the rail itself is unchanged. If the flag is off, this
 * component renders nothing and the legacy Simulation tab path stays
 * the default.
 */

import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { FS, swatch } from '../theme.js';
import { Funnel, EVENTS } from '../../lib/analytics.js';
import Button from '../primitives/Button.jsx';
import IconButton from '../primitives/IconButton.jsx';
import { useDialogFocusTrap } from '../primitives/useDialogFocusTrap.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

const PipelineRail = lazy(() => import('../PipelineRail.jsx'));

const GOLD = swatch['#8C6F32'];
const INK = swatch['#1B1408'];
const BODY = swatch['#3A2F18'];
const MUTED = swatch['#9C8068'];
const PARCH = swatch['#FBF5E6'];
const BORDER = swatch['#E8D9B0'];
const sans = '"Nunito", system-ui, sans-serif';

/**
 * Trigger button + drawer pair. The trigger renders inline wherever
 * the consumer mounts it; the drawer is portal-style — fixed-position
 * over the page chrome — so it doesn't push content around.
 */
// §807(b): a READ-ONLY shared dossier passes its own `settlement` so the rail
// renders the settlement-derived simulation spine for a viewer whose store
// holds no pipelineHistory (the owner mounts keep the store path, unchanged).
export default function SimulationDrawer({ variant = 'inline', settlement = null }) {
  // 'inline' = the parchment owner-action band (ghost + light border) — the
  // default, byte-identical to the pre-variant render for existing mounts.
  // 'toolbar' = the dark sticky wizard toolbar, where the trigger joins Back /
  // Regenerate / New as a matching secondary button.
  const mobile = useIsMobile();
  const toolbar = variant === 'toolbar';
  const [open, setOpen] = useState(false);
  const firedRef = useRef(false);

  useEffect(() => {
    if (open && !firedRef.current) {
      firedRef.current = true;
      try { Funnel.track(EVENTS.SIMULATION_DRAWER_OPENED); } catch { /* silent */ }
    }
  }, [open]);

  // Back the aria-modal="true" promise with real focus management: move focus
  // into the panel on open, trap Tab, restore focus on close, and dismiss on
  // Escape (stack-aware — subsumes the old bespoke window keydown listener).
  const dialogRef = useDialogFocusTrap(open, () => setOpen(false));

  // The panel answers its own Escape and stops it there (site defects J, 2026-12-14): on a
  // phone the draft keeps this trigger in a menu that shuts on any Escape the document hears,
  // which took the trigger away and left the focus on nothing when the panel shut.
  useEffect(() => {
    const node = open ? dialogRef.current : null;
    if (!node) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    node.addEventListener('keydown', onKey);
    return () => node.removeEventListener('keydown', onKey);
  }, [open, dialogRef]);

  return (
    <>
      <Button
        variant={toolbar ? 'secondary' : 'ghost'}
        size={toolbar ? 'md' : 'sm'}
        onClick={() => setOpen(true)}
        title="See the stages and decisions that built this settlement"
        icon={toolbar ? undefined : <span style={{ color: GOLD }}>✦</span>}
        style={toolbar ? undefined : {
          border: `1px solid ${BORDER}`,
          color: MUTED,
        }}
      >
        How this was simulated
      </Button>

      {open && (
        <>
          {/* Scrim */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Close"
            onClick={() => setOpen(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setOpen(false);
            }}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.45)',
              zIndex: 90,
              animation: 'sf-sim-fade 0.18s ease-out',
            }}
          />
          {/* Panel */}
          <aside
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="How this was simulated"
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0,
              width: 'min(520px, 92vw)',
              background: swatch.white,
              borderLeft: `1px solid ${BORDER}`,
              boxShadow: '-12px 0 36px rgba(0,0,0,0.30)',
              zIndex: 100,
              display: 'flex', flexDirection: 'column',
              animation: 'sf-sim-slide 0.22s ease-out',
            }}
          >
            <header style={{
              padding: '14px 18px',
              background: PARCH,
              borderBottom: `1px solid ${BORDER}`,
              display: 'flex', alignItems: 'center',
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, color: GOLD,
                  letterSpacing: '0.14em', textTransform: 'uppercase',
                  fontFamily: sans,
                }}>
                  Behind the curtain
                </div>
                <div style={{
                  fontFamily: '"Crimson Text", Georgia, serif',
                  fontSize: FS['18'], fontWeight: 600, color: INK,
                  marginTop: 2, lineHeight: 1.2,
                }}>
                  How this was simulated
                </div>
                <div style={{
                  marginTop: 4, fontSize: proseFontSize(FS['11.5'], mobile), color: BODY,
                  lineHeight: 1.5, fontFamily: sans,
                }}>
                  The same choices and seed rebuild the same settlement.
                  Open a stage to see what it decided and why.
                </div>
              </div>
              <IconButton
                glyph="×"
                label="Close"
                tone="ghost"
                size="lg"
                onClick={() => setOpen(false)}
                style={{ marginLeft: 8 }}
              />
            </header>

            <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
              <Suspense fallback={
                <div style={{
                  padding: 16, color: MUTED, fontSize: FS.sm,
                  fontFamily: sans, textAlign: 'center',
                }}>
                  Loading simulation record…
                </div>
              }>
                <PipelineRail compact={false} settlement={settlement} />
              </Suspense>
            </div>
          </aside>

          <style>{`
            @keyframes sf-sim-fade {
              from { opacity: 0; }
              to   { opacity: 1; }
            }
            @keyframes sf-sim-slide {
              from { transform: translateX(100%); }
              to   { transform: translateX(0); }
            }
          `}</style>
        </>
      )}
    </>
  );
}
