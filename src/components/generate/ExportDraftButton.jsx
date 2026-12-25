/**
 * ExportDraftButton.jsx — "Export PDF" for the just-generated, unsaved draft.
 *
 * On the Create page post-generation, an export-capable user (Cartographer /
 * Founder / elevated) can export the in-memory draft to a PDF WITHOUT saving it
 * first. generateSettlementPDF takes the settlement object directly, and an
 * unsaved draft passes `campaign: null` (no worldState) + `faithUnlocked: false`,
 * so the base draft_brief PDF renders — no live-campaign faith/war chapter.
 *
 * GATE — OUR floor, not THEIRS. THEIRS routed through a `useDossierExportAccess`
 * hook built on `tierHasUnlimitedPdfExport` (a pricing helper OUR tree does not
 * have). OUR export ladder lives in the store gates `canExport()` / `isElevated()`
 * (the same pair BuyThisDossier's resolveExportAccess folds into
 * `canExportFreely`). For an UNSAVED draft (no saveId) only those unlimited-export
 * tiers can export in place — a free account must SAVE first (then its per-save
 * durable right or purchase applies on the saved view), and anon gets the
 * one-shot Buy CTA on the hero. So this button self-hides for free + anon and
 * never competes with Buy.
 *
 * Reuses OUR worker-based PDF render (F41) via the shared generateSettlementPDF
 * (dynamic import keeps the PDF chunk out of first paint). Opens the shared
 * ExportSheet variant picker, which defaults to draft_brief and disables the
 * canon-only variants in draft.
 */
import { useState, lazy, Suspense } from 'react'; import { endedAction } from '../../lib/usage.js';
import { useStore } from '../../store/index.js'; import { shownCustomTraditions } from '../../lib/customContentDraw.js';
import { t } from '../../copy/index.js';
import Button from '../primitives/Button.jsx';
import LaunchGatedExport from '../primitives/LaunchGatedExport.jsx';
import { selectCanExportFreely } from '../primitives/exportLaunchGate.js';
import { sans, FS, SP, swatch } from '../theme.js';
import { track, EVENTS } from '../../lib/analytics.js';

// Lazy so the PDF chunk only loads when the user actually exports.
const generateSettlementPDF = (...args) =>
  import('../../utils/generateSettlementPDF.js').then(m => m.generateSettlementPDF(...args));
const ExportSheet = lazy(() => import('../settlement/ExportSheet.jsx'));

/**
 * @param {{ as?: import('react').ElementType }} [props] `as` is the control it draws with, its one prop of form (the house button by
 *   default; the dossier's bookmarks hand their own, organic/DraftActions.jsx): what it does, gates and says is the same with either.
 */
export default function ExportDraftButton({ as: Control = Button } = {}) {
  const settlement = useStore(s => s.settlement);
  // OUR export-access seam: elevated roles or an export-capable tier gate. For a
  // null (unsaved) draft this is the only rung that can export in place.
  const canExportFreely = useStore(selectCanExportFreely);

  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);

  // Unlimited-export tiers only; nothing to export without a settlement.
  if (!settlement || !canExportFreely) return null;

  const handleExport = async (variant, useAi) => {
    if (exporting) return;
    setExporting(true);
    setError(null);
    try {
      // Read live at export time so refines/edits since open are included.
      const s = useStore.getState();
      // THE FUNNEL'S DENOMINATOR. `PDF_EXPORT_COMPLETED` fires from inside the
      // exporter; this is its intent counterpart, and it was defined, documented
      // and mirrored to the edge bundle while being emitted NOWHERE. It fires
      // HERE, before the exporter's dynamic import, so a chunk that never loads
      // still counts as an export the user asked for.
      track(EVENTS.PDF_EXPORT_CLICKED, { scope: 'settlement' });
      await generateSettlementPDF(s.settlement, {
        aiSettlement: s.aiSettlement,
        aiDailyLife: s.aiDailyLife,
        narrativeMode: useAi,
        systemState: s.systemState,
        eventLog: s.eventLog,
        phase: s.phase,
        customTraditions: shownCustomTraditions(s) ?? null,
        // Unsaved draft: no owning campaign, so no live worldState / faith chapter.
        campaign: null,
        faithUnlocked: false,
        variant,
        isFounder: s.isFounder?.() ?? false,
      });
      s.markExported?.(); endedAction('export', 'done', { reason: 'pdf' });
      setOpen(false);
    } catch (err) {
      console.error('[draft PDF export] failed:', err); endedAction('export', 'failed', { reason: 'pdf' });
      setError(t('errors.pdfExportFail', { detail: err?.message || String(err) || 'unknown error' }));
    } finally {
      setExporting(false);
    }
  };

  // AS A LINE OF THE BOOKMARK it fills its row from the row's left edge, so that it stands on the edge of the lines above it and
  // knows its room: centred, a line wider than its room ran out at both its ends (LAST CHECKS 1).
  const line = Control !== Button;
  return (
    <div style={line ? { display: 'flex', flexDirection: 'column', width: '100%', gap: SP.xs } : { display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: SP.xs }}>
      {/* Before launch, the launch teaser for every non-staff account (X-53). */}
      <LaunchGatedExport block={line}>
        <Control
          variant="secondary"
          size="lg"
          onClick={() => { setError(null); setOpen(true); }}
          title="Without saving"
        >
          Export dossier
        </Control>
      </LaunchGatedExport>
      {error && (
        // role=alert (SB5): the export failure appears after the user acts, so
        // it must interrupt assistive tech (WCAG 4.1.3).
        <span role="alert" style={{ color: swatch.danger, fontSize: FS.sm, fontFamily: sans, maxWidth: 320, textAlign: line ? 'start' : 'center' }}>
          {error}
        </span>
      )}
      {open && (
        <Suspense fallback={null}>
          <ExportSheet
            open
            onClose={() => { setOpen(false); setError(null); }}
            onExport={handleExport}
            exporting={exporting}
          />
        </Suspense>
      )}
    </div>
  );
}
