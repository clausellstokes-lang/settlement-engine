/**
 * WorldMapOverlays.jsx — floating overlays for the world map: toast, confirm
 * dialogs, simulation-rules dialog, guided tour, and the spinner keyframes.
 *
 * Extracted verbatim from WorldMap.jsx (no logic change). Pure presentational:
 * every piece of state and every handler lives in the parent WorldMap and is
 * passed in as props.
 */

import { Suspense } from 'react'; import { lazyAgain as lazy } from '../../lib/lazyAgain.js';
import { sans, FS, ELEV, swatch, aboveFooter, aboveBottomNav, seenThrough } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { ConfirmDialog } from '../primitives/Dialog.jsx';
import { t } from '../../copy/index.js';
import WorldMapTour from './WorldMapTour.jsx';
import { WORLD_MAP_TOUR_STEPS } from './WorldMapTourSteps.js';
import { realmHasAdvanced } from '../../lib/realmHeraldGate.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

const SimulationRulesDialog = lazy(() => import('./SimulationRulesDialog.jsx'));
// THE GATHERED ADJUDICATION SCREEN (realm directive 7 / J-D7). A lazy leaf: a
// session that never withholds a decision never loads the docket surface, its
// outcome cards, or the address-chain machinery behind them.
// @enforced-by tests/build/gatheredAdjudicationLazy.test.js
const GatheredAdjudication = lazy(() => import('./GatheredAdjudication.jsx'));
// THE HERALD WAITS FOR THE FIRST ADVANCE (owner order 2026-09-17). Its Dashboard
// door was the only live mount of the living-world controls, and the only mount at
// all of Map geography (the spatial canonize, which changes what the first advance
// computes). Until the realm has advanced they ride the Advance dialog, beside the
// Start the World Clock CTA: the one place every first advance passes through.
// Lazy, like the dialog's other leaves: only an opened pre-advance dialog loads it.
const LivingWorldGates = lazy(() => import('../settlements/LivingWorldGates.jsx'));

export function WorldMapOverlays({
  toast,
  regenerateConfirm,
  performRegenerate,
  setRegenerateConfirm,
  mapSaveConfirm,
  setMapSaveConfirm,
  performSaveMap,
  advanceConfirm,
  advanceBody,
  // Advance-scaling Stage 4: extra content for the Advance confirm dialog (the
  // autoresolve toggle). null on the flag-OFF path, so the dialog is unchanged.
  advanceExtra = null,
  // #5: when the realm isn't canonized yet, the Advance dialog carries an inline
  // Canonize CTA (removed the instant worldCanonized flips true) so the GM never
  // has to leave the dialog, fail an advance, and hunt for the canonize control.
  worldCanonized = true,
  onCanonizeWorld,
  canonizeBusy = false,
  performAdvanceRealm,
  setAdvanceConfirm,
  importConfirm,
  performImportImage,
  cancelImportImage,
  showSimulationRules,
  activeCampaign,
  setShowSimulationRules,
  tourOpen,
  setTourOpen,
  // J-D7: { open, count, sinceTick, onClose, onOpen } from useAdvanceSession.
  // Inert default so every existing call site renders byte-identically.
  gatheredDocket = null,
}) {
  // Only a campaign manager can hold an active campaign on this surface
  // (useWorldMapCampaignModel), so a campaign here is a writable one; the store
  // actions re-check the entitlement at the call site regardless.
  const mobile = useIsMobile();
  const preAdvanceGates = !!activeCampaign?.id && !realmHasAdvanced(activeCampaign);
  return (
    <>
      {/* Toast — an optional `action` renders a recovery CTA (P10) so an error
          (e.g. "canonize first") offers a reachable next step, not a dead-end. */}
      {/* Persistent polite announcer (SB5): this toast previously carried NO live
          semantics at all — a save/advance confirmation was invisible to screen
          readers. Non-error text is announced as a TEXT CHANGE inside this
          always-mounted region (a role=status inserted with its text is read
          inconsistently); errors interrupt via role=alert on the visible box,
          which IS reliable on insertion. */}
      <div className="sr-only" role="status" aria-live="polite">
        {toast && toast.kind !== 'error' ? toast.text : ''}
      </div>
      {toast && (
        <div
          role={toast.kind === 'error' ? 'alert' : undefined}
          aria-live={toast.kind === 'error' ? 'assertive' : undefined}
          style={{
          // Lifted above the pinned desktop footer's links band (owner orders 2026-09-16)
          // and the bottom bar from 640 to 1023 px (the Realm workspace renders from 640;
          // phones get RealmMobileGate instead).
          position: 'fixed', bottom: aboveFooter(aboveBottomNav(20)), left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '10px 18px',
          background: toast.kind === 'error' ? swatch['#8A2A2A'] : toast.kind === 'info' ? swatch.info : swatch.success,
          color: swatch.white, fontSize: FS.sm, fontWeight: 700, fontFamily: sans,
          boxShadow: ELEV[2],
          zIndex: 100,
        }}>
          {/* Non-error text is aria-hidden here (the announcer above carries it);
              the action button must stay in the a11y tree, so only the text span
              is hidden, never the box. */}
          <span aria-hidden={toast.kind === 'error' ? undefined : true}>{toast.text}</span>
          {toast.action && (
            <Button
              variant="ghost"
              size="sm"
              onClick={toast.action.onClick}
              style={{
                flexShrink: 0,
                background: 'rgba(255,255,255,0.16)', color: swatch.white,
                border: '1px solid rgba(255,255,255,0.4)',
                padding: '4px 10px', fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800,
                minHeight: undefined,
              }}
            >
              {toast.action.label}
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!regenerateConfirm}
        tone="warning"
        title="Regenerate world?"
        body={regenerateConfirm || ''}
        confirmLabel="Regenerate"
        onConfirm={performRegenerate}
        onCancel={() => setRegenerateConfirm(null)}
      />

      <ConfirmDialog
        open={!!advanceConfirm}
        title="Advance the realm?"
        body={advanceBody || ''}
        extra={
          (!worldCanonized || advanceExtra || preAdvanceGates) ? (
            <>
              {!worldCanonized && (
                <div style={{
                  background: swatch['#FAF8F4'], border: `1px solid ${seenThrough(swatch.stressAmber, '55')}`,
                  borderLeft: `3px solid ${swatch.stressAmber}`,
                  padding: '10px 12px', marginBottom: (advanceExtra || preAdvanceGates) ? 10 : 0,
                }}>
                  <div style={{ fontSize: FS.sm, color: swatch.inkMag2, lineHeight: 1.5, marginBottom: 8 }}>
                    This realm's world clock hasn't started yet. Its history can't advance until it does.
                    Start the World Clock to lock the world and begin its timeline.
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={onCanonizeWorld}
                    disabled={canonizeBusy}
                  >
                    {canonizeBusy ? 'Starting…' : t('canon.startWorldClock')}
                  </Button>
                </div>
              )}
              {preAdvanceGates && (
                <div data-testid="advance-living-world" style={{ marginBottom: advanceExtra ? 10 : 0 }}>
                  {/* A perceptible wait inside an open dialog, so it is narrated. */}
                  <Suspense fallback={(
                    <div role="status" style={{ fontSize: chromeFontSize(FS.xs, mobile), color: swatch.inkMag2, fontFamily: sans }}>
                      Laying out the living-world controls…
                    </div>
                  )}>
                    <LivingWorldGates campaign={activeCampaign} canWrite />
                  </Suspense>
                </div>
              )}
              {advanceExtra}
            </>
          ) : null
        }
        confirmLabel="Advance Realm"
        confirmDisabled={!worldCanonized}
        onConfirm={performAdvanceRealm}
        onCancel={() => setAdvanceConfirm(false)}
      />

      <ConfirmDialog
        open={!!importConfirm}
        tone="warning"
        title="Import this image as the map?"
        body="The image takes the place of the land you see, and the Terrain and Routes tools are turned off. “Clear image” brings the land back."
        confirmLabel="Import image"
        onConfirm={performImportImage}
        onCancel={cancelImportImage}
      />

      <ConfirmDialog
        open={mapSaveConfirm}
        title="Save canonized map?"
        body="This campaign's world is canonized, so placed settlements can no longer be moved. Any settlements you've newly added will be saved where they sit. Continue?"
        confirmLabel="Save map"
        onConfirm={() => { setMapSaveConfirm(false); performSaveMap(); }}
        onCancel={() => setMapSaveConfirm(false)}
      />

      <Suspense fallback={null}>
        <SimulationRulesDialog
          open={showSimulationRules}
          campaign={activeCampaign}
          onClose={() => setShowSimulationRules(false)}
        />
      </Suspense>

      {/* THE GATHERED ADJUDICATION SCREEN — ONE surface for every matter the
          advance left unruled (never a sequential modal chain). Mounted only
          while open, so the lazy chunk is fetched on the first withheld decision
          and never on a full-auto realm. */}
      {gatheredDocket?.open && (
        <Suspense
          fallback={
            <div role="status" aria-live="polite" style={{ position: 'fixed', inset: 0, display: 'grid', placeItems: 'center', zIndex: 60 }}>
              Gathering the matters for your judgement…
            </div>
          }
        >
          <GatheredAdjudication
            open
            campaign={activeCampaign}
            sinceTick={gatheredDocket.sinceTick}
            onClose={gatheredDocket.onClose}
          />
        </Suspense>
      )}

      {/* §16 — guided help walkthrough */}
      <WorldMapTour open={tourOpen} steps={WORLD_MAP_TOUR_STEPS} onClose={() => setTourOpen(false)} />
    </>
  );
}
