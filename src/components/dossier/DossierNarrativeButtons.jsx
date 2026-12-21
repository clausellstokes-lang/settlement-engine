import { FS } from '../theme.js';
import Button from '../primitives/Button.jsx';
import { launchControlsShown } from '../../lib/launchGate.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize } from '../../design/proseScale.js';

// THE AI PASS wears the launch skin (X-39) only while the launch controls are drawn: it works today, so while the switch is
// off (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18) it is drawn as the AI kind, its words unchanged.
const AI_PASS_VARIANT = () => (launchControlsShown() ? 'launch' : 'ai');

// ── Button group state ─────────────────────────────────────────────────────
// Three distinct buttons replace the old single action so view-toggling
// can't accidentally spend credits.
//
// Extracted verbatim from OutputContainer's renderNarrativeButtons(); all
// state/handlers stay in the parent and arrive via props. Presentational only.
export default function DossierNarrativeButtons({
  narrativeEnabled,
  isConfigured,
  getCost,
  aiSettlement,
  aiLoading,
  aiRegenerating,
  displayProgress,
  storeShowNarrative,
  setShowNarrative,
  runNarrativeLayer,
  // When the NextActionRail owns the paid narrate/regenerate CTAs (the read-mode
  // dossier hero), the dossier header keeps ONLY the free raw/narrated view
  // toggle — the credit-spending Generate/Regenerate buttons are suppressed here
  // so a single narrate entry point competes for the focal (restored @ S2r-a).
  suppressNarrativeCta = false,
}) {
    // Unsaved settlements: render nothing here. The AI-enrichment affordance
    // moved to a slim hint line below the tab strip so the header stays
    // focused on what the user just generated. This avoids a teaser button
    // that can't actually fire.
    const mobile = useIsMobile();
    if (!narrativeEnabled) return null;

    const costLabel = isConfigured ? ` (${getCost('narrative')} credits)` : '';
    const btnBase = {
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '6px 14px',
      fontSize: chromeFontSize(FS.xs, mobile), fontWeight: 800,
      fontFamily: 'Nunito, sans-serif', letterSpacing: '0.04em',
      transition: 'all 0.2s', whiteSpace: 'nowrap',
      cursor: 'pointer',
    };

    // State 1: no narrative yet → single generate button
    if (!aiSettlement && !aiLoading) {
      // Suppressed in read mode (the rail owns the paid first-narrate CTA).
      if (suppressNarrativeCta) return null;
      return (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
          {/* THE AI PASS BUTTON wears the launch skin (the owner, 2026-11-01, X-39); the
              free view toggle below keeps the AI register. */}
          <Button
            variant={AI_PASS_VARIANT()}
            size="sm"
            onClick={runNarrativeLayer}
            title="Narrative Layer. Uses credits."
            icon={<span style={{ fontSize: chromeFontSize(FS.xs, mobile) }}>{'\u2726'}</span>}
          >
            {`Generate Narrative${costLabel}`}
          </Button>
        </div>
      );
    }

    // State 2: loading (first-time) → progress chip
    if (aiLoading && !aiRegenerating) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div
            style={{
              ...btnBase,
              background: 'rgba(90,42,138,0.3)',
              border: '1px solid rgba(160,100,220,0.35)',
              color: 'rgba(200,160,240,0.8)',
              cursor: 'default',
            }}
          >
            <span style={{ display: 'inline-block', animation: 'spin 1.2s linear infinite' }}>{'\u2726'}</span>
            {displayProgress || 'Weaving\u2026'}
          </div>
        </div>
      );
    }

    // State 3 or 4: narrative exists → toggle + regenerate pair
    // (Includes the aiLoading && aiRegenerating case — buttons appear but the
    // Regenerate one is disabled while the new narrative is brewing.)
    const inNarrativeView = storeShowNarrative;
    const regenerating = aiLoading && aiRegenerating;

    return (
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 6 }}>
        {/* Toggle view button — free action */}
        <Button
          variant={inNarrativeView ? 'gold' : 'ai'}
          size="sm"
          onClick={() => setShowNarrative(!inNarrativeView)}
          disabled={regenerating}
          title="No credits used."
        >
          {inNarrativeView ? 'View without narrative' : 'View Narrative'}
        </Button>
        {/* Regenerate button — spends credits. Suppressed in read mode (the
            rail owns the paid Regenerate rung); the free view toggle stays. */}
        {!suppressNarrativeCta && (
        <Button
          variant={AI_PASS_VARIANT()}
          size="sm"
          onClick={runNarrativeLayer}
          disabled={regenerating}
          busy={regenerating}
          title={`Regenerate the narrative: ${getCost('narrative')} credits.`}
        >
          {regenerating ? (displayProgress || 'Regenerating\u2026') : `Regenerate${costLabel}`}
        </Button>
        )}
      </div>
    );
}
