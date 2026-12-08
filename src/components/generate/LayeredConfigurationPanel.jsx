/**
 * LayeredConfigurationPanel — the ONE progressive Create panel. Collapses
 * the Basic/Advanced ModeSelector fork into a single layered surface:
 *
 *   Character (Tier-1 card)  — the 17 archetypes, promoted out of SliderPanel.
 *   Foundations (always-on)  — size up to metropolis + the essentials.
 *   Fine-tune (collapsible)  — sliders, culture, age, presets (inside the panel).
 *   Deep constraints         — Institutions / Services / Trade, each a collapsible
 *                              that ABSORBS the old per-step wizard panels.
 *
 * The controls and their config→generator mapping are UNCHANGED — this is a UI
 * reshuffle of the same inputs, so a given config produces the byte-identical
 * settlement (generatorGoldenMaster is the proof). No defaults change.
 *
 * Funnel continuity: each Deep-constraints disclosure keeps the wizard STEP ID
 * (`institutions` / `services` / `trade`) and fires `wizard_step_viewed` the
 * first time it is expanded, so the existing funnel analytics still fire even
 * though the linear step wizard is gone. The `config` step id corresponds to the
 * Foundations/Fine-tune block (always mounted) and is reported on mount.
 *
 * Size is NOT gated for an ACCOUNT — free accounts already generate up to metropolis.
 *
 * ⛔ THE PRE-GENERATION OPTIONS ARE LOCKED FOR AN ANONYMOUS VISITOR (the owner, §934.34:
 * "only hamlet, village, and town can be accessed without signing in and only with
 * everything on random"). NOTHING IS HIDDEN — the owner's law. Every control is drawn
 * exactly as an account sees it and DISABLED, with the reason written above them through
 * the estate's one refusal notice, so a visitor can see what an account is for instead of
 * meeting a shorter page and never learning there was more.
 *
 * ⚠ A DISABLED CONTROL IS A COURTESY, NEVER THE GATE. `config` is persisted, so a stored
 * or hand-edited config can still reach a forge; the RULE is enforced at the one point
 * every generation funnels through (store/settlementGenerateAction.js), which forces the
 * random configuration. This panel is the half a reader can see.
 *
 * @enforced-by tests/ui/anonPreGenLocked.test.jsx
 */

import { useEffect } from 'react';
import { track, EVENTS } from '../../lib/analytics.js';
import { useStore } from '../../store/index.js';
import ConfigurationPanel from '../ConfigurationPanel.jsx';
import InstitutionalGrid from '../InstitutionalGrid.jsx';
import ServicesTogglePanel from '../ServicesTogglePanel.jsx';
import TradeDynamicsPanel from '../TradeDynamicsPanel.jsx';
import CharacterPresetCard from './CharacterPresetCard.jsx';
import ResetConstraintsButton from './ResetConstraintsButton.jsx';
import PlaceInRegionCard from './PlaceInRegionCard.jsx';
import Disclosure from '../primitives/Disclosure.jsx';
import DesktopOnlyGate from '../primitives/DesktopOnlyGate.jsx';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import { REFUSAL_REASONS, refusalOf } from '../../lib/refusalReasons.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { INK, BODY, SECOND, BORDER, BORDER2, CARD_HDR, serif_, FS, SP } from '../theme.js';

// Deep-constraints sections — each keeps its wizard STEP ID so funnel analytics
// (wizard_step_viewed) still fire when the section is opened.
// `collapsedHint` names what each section SHAPES (information scent) rather than
// the bare "Optional" — a paying GM scanning the panel needs to see that this is
// the expert depth, not fine print (P1 progressive-disclosure-WITH-scent).
const DEEP_SECTIONS = [
  { id: 'institutions', label: 'Institutions', hint: 'Force or exclude specific institutions as hard constraints.', collapsedHint: 'Force or forbid', Panel: InstitutionalGrid },
  { id: 'services', label: 'Available Services', hint: 'Guarantee or forbid a service. Force one in, and the simulator adds whatever institution it takes to provide it.', collapsedHint: 'Guarantee or forbid', Panel: ServicesTogglePanel },
  { id: 'trade', label: 'Trade Dynamics', hint: 'Control which goods leave and which arrive. This feeds supply chains and trade between settlements.', collapsedHint: 'Exports & imports', Panel: TradeDynamicsPanel },
];

/**
 * One collapsible Deep-constraints section, built on the canonical Disclosure
 * primitive. Disclosure's onFirstOpen fires exactly once on first open (per
 * mount), which preserves the existing single-fire funnel analytics
 * (wizard_step_viewed) without a hand-rolled `fired` ref. The descriptive hint
 * renders inside the disclosure, above the absorbed wizard Panel.
 * @param {{ id: string, label: string, hint: string, collapsedHint: string, Panel: React.ComponentType, first?: boolean }} props
 */
function DeepSection({ id, label, hint, collapsedHint, Panel, first = false }) {
  const onFirstOpen = () => {
    try {
      track(EVENTS.WIZARD_STEP_VIEWED, { step_id: id, mode: 'layered', direction: 'expand' });
    } catch { /* analytics must never affect the panel */ }
  };
  return (
    // One stack under the section's header band: the first joins the band flush, the
    // rest overlap by the hairline so two borders never double into a 2px seam.
    <div data-section-id={id} style={{ marginTop: first ? 0 : -1 }}>
      <Disclosure title={label} hint={collapsedHint} onFirstOpen={onFirstOpen}>
        <div style={{ marginBottom: SP.sm, fontSize: FS.xs, color: SECOND, lineHeight: 1.5 }}>{hint}</div>
        <Panel />
      </Disclosure>
    </div>
  );
}

/**
 * @param {{ mode?: 'basic'|'advanced', showPlaceInRegion?: boolean }} [props]
 *   mode — 'basic' renders Character + Foundations only (the simulator rolls
 *     priorities, resources, stress, institutions, services, and trade from
 *     working defaults). 'advanced' (default) additionally exposes Fine-tune,
 *     the Deep-constraints sections, and Place in Region. This is the load-
 *     bearing difference between the two Create modes.
 *   showPlaceInRegion — render the premium "Place in Region" close-out card;
 *     only shown in advanced mode.
 */
export default function LayeredConfigurationPanel({ mode = 'advanced', showPlaceInRegion = true } = {}) {
  const advanced = mode === 'advanced';
  // Mobile pass (Phase 5): Advanced is a desktop authoring console — the
  // Deep-constraints editors (Institutions / Services / Trade) and Fine-tune are
  // dense, sub-44px, nested-scroll surfaces with no room on a phone. Per the
  // confirmed MIX rule we keep the BASIC authoring path on mobile (Character
  // chips + Foundations + name + Generate, which already collapse to one column)
  // and defer the hard constraints behind a calm "best on desktop" gate. The flag
  // is read reactively so the surface adapts on rotation; desktop is untouched
  // (advancedOnDesktop === advanced when not mobile), so its render is unchanged.
  const mobile = useIsMobile();
  const advancedOnDesktop = advanced && !mobile;
  // §934.34 — the pre-generation options belong to an account. Read through the store's
  // own selector so this panel carries no second copy of the rule.
  const canCustomize = useStore((s) => (typeof s.canCustomizePreGeneration === 'function'
    ? s.canCustomizePreGeneration() : true));
  // The Foundations/Fine-tune block is always mounted — report its step id once
  // on mount so the funnel's `config` step still registers without the linear wizard.
  useEffect(() => {
    try {
      track(EVENTS.WIZARD_STEP_VIEWED, { step_id: 'config', mode: 'layered', direction: 'mount' });
    } catch { /* analytics must never affect the panel */ }
  }, []);

  return (
    <div data-testid="layered-configuration-panel" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* ⛔ THE REASON, ABOVE THE CONTROLS IT EXPLAINS (§934.34). Rendered through the
          estate's ONE refusal notice so an anonymous visitor meets the same voice here as
          at every other gate, and the sentence names the sizes an account reaches from
          the same derivation the hero's does. */}
      {!canCustomize && (
        <div data-testid="pre-gen-locked-notice" style={{ marginBottom: SP.md }}>
          <RefusalNotice refusal={refusalOf(REFUSAL_REASONS.PRE_GEN_LOCKED)} />
        </div>
      )}
      {/* ⛔ ONE FIELDSET, NOT A DISABLED PROP ON EVERY CONTROL. `disabled` on a fieldset
          disables every form control inside it — including ones added tomorrow — which is
          the difference between a rule and a sweep somebody has to remember to extend.
          The border/padding/margin resets keep the rendered box identical to the <div> it
          replaces, so an account's panel is byte-identical to what it was. */}
      <fieldset
        disabled={!canCustomize}
        data-testid="pre-gen-options"
        data-pre-gen-locked={!canCustomize ? '' : undefined}
        style={{ border: 0, padding: 0, margin: 0, minWidth: 0, display: 'flex', flexDirection: 'column' }}
      >
      {/* Tier-1: Character preset. In Advanced this card also hosts the five
          always-on priority sliders (archetype chips + Random/Custom + sliders
          reconciled into one control); Basic shows archetype chips only. On
          mobile the Advanced slider/Custom surface defers to desktop, so the card
          renders its Basic chip-only form (the priorities still roll from
          defaults) — keeping the phone path to the Basic authoring shape. */}
      <CharacterPresetCard advanced={advancedOnDesktop} />

      {/* Foundations (always-on) + Fine-tune (collapsible). The outer bordered
          wrapper was removed: ConfigurationPanel already renders its OWN bordered
          card, so wrapping it produced card-in-card box-soup — do not bring it back.
          ⛔ THE "Foundations" LABEL IS THAT CARD'S HEADER BAND, NOT A BORDERLESS GROUP
          HEADER ON THE PAINTING (the owner, 2026-11-10: the configuration's headers "are
          hard to read"; its subtitle read 1.0–2.3:1 over `.page-bg.is-flow`). The band is
          the card-header surface in the card's own border (BORDER2), with NO bottom edge:
          the card's top border is the one divider, so header and body are one outline.
          @enforced-by tests/components/createHeadersOnPlates.test.jsx */}
      {/* ON THE SHEET (SITE-PAGE CREATE D, 2026-12-08): on the basic path (Basic, and Advanced on a phone, which
          is handed it as Character is) Foundations is a section of Create's working sheet: the grammar's h2 and its
          line, the fields in the section's grid (ConfigurationPanel's `sheet`). The band and the card below stay
          Advanced's at a desk, unchanged (a later seat's). The wash's paper is the plate the owner's 2026-11-10 order
          asks for. @enforced-by tests/components/createFormFrame.test.jsx, tests/components/createHeadersOnPlates.test.jsx */}
      {!advancedOnDesktop ? (
        <section data-section-id="config" className="cr-section" aria-labelledby="cr-foundations">
          <h2 id="cr-foundations" data-testid="foundations-band">Foundations</h2>
          <p className="sg-help-line">size, route, culture: the essentials</p>
          <ConfigurationPanel showFineTune={false} sheet />
        </section>
      ) : (
        <div data-section-id="config" style={{ marginBottom: SP.sm }}>
          <div data-testid="foundations-band" style={{ display: 'flex', alignItems: 'baseline', gap: SP.sm, padding: `${SP.sm}px ${SP.lg}px`, background: CARD_HDR, border: `1px solid ${BORDER2}`, borderBottom: 0, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: serif_, fontSize: FS.xl, fontWeight: 700, color: INK }}>Foundations</span>
            {/* Subtitles at the passing ink (BODY) and FS.sm, never MUTED (3.3:1 on these
                plates, the theme's own "fails 4.5:1"). 2026-11-10. */}
            <span style={{ fontSize: FS.sm, color: BODY }}>size, route, culture: the essentials</span>
          </div>
          <div>
            {/* Fine-tune (sliders, nearby-resource cycling, stress) is Advanced-only
                and, on mobile, a dense sub-44px / nested-scroll surface — so it
                defers to desktop. The phone keeps the Foundations select grids,
                which already collapse to one column. */}
            <ConfigurationPanel showFineTune={advancedOnDesktop} />
          </div>
        </div>
      )}

      {/* Deep constraints (Advanced only) — collapsibles absorbing
          Institutions / Services / Trade. Basic mode randomises these. */}
      {advancedOnDesktop && (
        <div style={{ marginTop: SP.md }}>
          {/* Keyword-first header with real information scent (P1): front-load
              WHAT this group controls at a visible tier, not a muted micro-cap
              that reads as fine print. This is the expert accelerator — sell that
              the depth exists, never bury it. */}
          {/* ⛔ THE HEADER BAND OF THE THREE DISCLOSURES BELOW (2026-11-10, as Foundations
              above): the card-header surface in the disclosures' own BORDER, no bottom
              edge, the first disclosure joined flush beneath it. Clear all keeps its place. */}
          <div data-testid="constraints-band" style={{ display: 'flex', alignItems: 'baseline', gap: SP.sm, padding: `${SP.sm}px ${SP.lg}px`, background: CARD_HDR, border: `1px solid ${BORDER}`, borderBottom: 0, flexWrap: 'wrap' }}>
            <span style={{ fontFamily: serif_, fontSize: FS.xl, fontWeight: 700, color: INK }}>
              Institutions, services and trade
            </span>
            <span style={{ fontSize: FS.sm, color: BODY }}>force or forbid specifics</span>
            {/* The group-level undo for the three grids below: each grid's own
                Reset clears one bag, this clears all three at once. */}
            <ResetConstraintsButton />
          </div>
          {DEEP_SECTIONS.map((s, i) => <DeepSection key={s.id} {...s} first={i === 0} />)}
        </div>
      )}

      {/* Mobile + Advanced: the hard-constraint editors (Institutions, Services,
          Trade) and the Fine-tune dials are raw authoring tools with no readable
          preview to teaser, so they get the plain "best on desktop" gate. Basic
          authoring stays fully usable on the phone above: pick a character, set
          the foundations, name it, and Generate. The constraints roll from
          working defaults until refined on a larger screen. */}
      {advanced && mobile && (
        <div style={{ marginTop: SP.md }} data-testid="deep-constraints-mobile-gate">
          <DesktopOnlyGate
            title="Hard constraints are best set on desktop"
            message="Forcing or forbidding specific institutions, services, and trade goods needs the full constraint console, which has room to work on a larger screen. On your phone you can pick a character, set the foundations, and generate a draft. The simulator rolls these constraints from working defaults until you refine them on desktop."
          />
        </div>
      )}

      {/* Premium "Place in Region" close-out (Advanced only) — assign to a
          campaign/region + an optional deity at birth. Self-gates for non-premium.
          Deferred to desktop on mobile alongside the rest of the Advanced console. */}
      {advancedOnDesktop && showPlaceInRegion && (
        <div style={{ marginTop: SP.md }}>
          <PlaceInRegionCard />
        </div>
      )}
      </fieldset>
    </div>
  );
}
