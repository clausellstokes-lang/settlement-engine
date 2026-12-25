/**
 * CascadePreviewPanel.jsx — side-panel cascade preview.
 *
 * Opens when the user clicks "Preview cascade" in PendingChangesBar.
 * Reads the live settlement + pending queue, calls
 * the lazy preview read model, and renders the structured
 * delta: counts, narrative impact, warnings.
 *
 * The point is "no mystery edits". Before commit:
 *   - what counts change (institutions, resources, stressors)
 *   - what gets renamed
 *   - what the narrative layer's status becomes
 *   - any warnings (e.g. removing institutions leaves hooks anchored)
 *
 * K3 IN PLACE (POP-UPS 7, unit (5); the owner's order of 13:01:52 UTC on
 * 2026-12-20, the sign-in the one pop-up kept): drawn in the page's flow under
 * the pending changes' line, no layer, no dim, nothing modal. The mark goes into
 * it when it opens; Escape inside it answers Cancel.
 */

import { useEffect, useMemo, useRef } from 'react';
import { useStore } from '../../store/index.js';
import { previewCascade } from '../../domain/pendingEditsPreview.js';
import {
  pendingEditOwnerScope,
  selectPendingEditOwnerScope,
} from '../../domain/pendingEditIntents.js';
import { sans, serif_, FS, SP, swatch, GOLD_DEEP } from '../theme.js';
import { INK as OINK } from '../../design/organic/ink.js';
import { RUBRIC } from '../../design/organic/rubrication.js';
import Button from '../primitives/Button.jsx';
import useIsMobile from '../../hooks/useIsMobile.js';
import { chromeFontSize, proseFontSize } from '../../design/proseScale.js';

// THE PREVIEW INSTRUMENT PLATE (Deep Craft — the dossier's instrument register):
// the cascade preview reads as a rule-framed plate of labeled impact lines, not
// tinted SaaS callout washes stacked in a shadowed panel. Print has no z-axis —
// the plate edge is a rule, never elevation. The apparatus speaks in TWO rationed
// rubric tones (both contrast-PINNED as text on parchment): the gold entry mark
// for the informational lines, the oxblood for the critical Warning line. The
// category is carried by each line's title word, never colour alone.
const APPARATUS = RUBRIC.entry;   // informational impact lines — the gold entry apparatus
const CRITICAL = RUBRIC.rubric;   // the Warning line — oxblood, the critical voice
const RULE = OINK.hairline;       // the feint ledger rule between lines (decorative)
const INK = swatch['#1B1408'];
const BORDER = swatch['#E8D9B0'];

function ImpactRow({ accent, title, body }) {
  const mobile = useIsMobile();
  return (
    // WRITTEN ON THE PAPER (CARDS 2, AA-9 point 4; the chair's ruling of 06:56 UTC: "A question as STEP 2"): the side bar
    // goes and its 3 px join the left padding, so the words keep their place; the ledger's hairline beneath stays.
    <div style={{
      padding: SP.sm,
      paddingLeft: SP.sm + 3,
      borderBottom: `1px solid ${RULE}`,
      fontSize: proseFontSize(FS.xs, mobile),
      color: OINK.body,
      lineHeight: 1.5,
    }}>
      <b style={{ color: accent }}>{title}</b>{' '}
      {body}
    </div>
  );
}

function structuralDeltaText(delta) {
  const verb = delta?.direction === 'remove' ? 'Would remove' : 'Would add';
  const subject = String(delta?.subject || 'item');
  const label = String(delta?.targetLabel || '').trim();
  return label
    ? `${verb} ${subject}: ${label}`
    : `${verb} ${subject}; the queued change did not record a display name.`;
}

export default function CascadePreviewPanel({ onClose, onCommit }) {
  const mobile = useIsMobile();
  const settlement = useStore(s => s.settlement);
  const queue = useStore(s => s.pendingEditsQueue || []);
  const ownerKey = useStore(s => pendingEditOwnerScope(s).ownerKey);
  const savedSettlements = useStore(s => s.savedSettlements || []);
  const scopedQueue = useMemo(
    () => selectPendingEditOwnerScope(queue, ownerKey),
    [queue, ownerKey],
  );

  // Re-derive the preview whenever the queue or settlement changes. Pure
  // function — no side effects, safe to call on every render.
  const preview = useMemo(
    () => previewCascade(settlement, scopedQueue),
    [settlement, scopedQueue],
  );

  // The domain module can't see saved settlements; we fill linkedSaves
  // count here from the store-side data.
  const linkedSaves = useMemo(() => {
    if (!settlement || !Array.isArray(savedSettlements)) return 0;
    // The neighbour list lives at settlement.neighbourNetwork (mirrored to the
    // Supabase row's neighbour_links); the old top-level save.neighbourLinks
    // field never exists, so the previous read always returned 0. A neighbour
    // entry carries the linked save's id as `id` (see useChangeQueueCascade),
    // with `targetId` as the alternate key (see map/RelationshipEdges).
    return savedSettlements.filter(s =>
      (s.settlement?.neighbourNetwork || s.neighbour_links || [])
        .some(link => (link?.id ?? link?.targetId) === settlement.id)
    ).length;
  }, [settlement, savedSettlements]);

  // K3 IN PLACE: the mark goes into the part when it opens (its heading); Escape inside it answers Cancel. No trap.
  const partRef = useRef(/** @type {HTMLElement | null} */ (null));
  useEffect(() => { partRef.current?.querySelector('h2')?.focus(); }, []);

  // Older preview adapters may omit the richer proof fields. Treat those as the
  // established available shape; only an explicit unavailable state may claim
  // that the model could not complete its work.
  const availability = preview.availability || { status: 'available', reason: null };
  const structural = preview.structural || { status: 'none', deltas: [] };
  const exactDeltas = Array.isArray(structural.deltas) ? structural.deltas : [];
  const summaryLines = Array.isArray(preview.summaryLines) ? preview.summaryLines : [];
  const warnings = Array.isArray(preview.warnings) ? preview.warnings : [];
  const previewComplete = availability.status === 'available';
  const previewClass = preview.epistemic?.class || (
    availability.status === 'unavailable'
      ? 'unavailable'
      : availability.status === 'partial'
        ? 'partial_projection'
        : 'bounded_projection'
  );
  const scopeCount = Number(preview.scope?.count);
  const reviewedCount = Number.isFinite(scopeCount) ? scopeCount : scopedQueue.length;
  const summaryText = availability.status === 'unavailable'
    ? 'Preview unavailable.'
    : availability.status === 'partial' && summaryLines.length === 0
      ? 'Some effects remain unassessed.'
      : summaryLines.length
        ? summaryLines.join(' · ')
        : structural.status === 'balanced'
          ? `${exactDeltas.length} structural changes balance to no net count change.`
          : 'No structural effect is projected for this supported review.';
  const visibleWarnings = warnings.filter(
    warning => warning !== availability.reason,
  );

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape inside answers Cancel, as the dialog's did
    <section
      ref={partRef}
      aria-label="Cascade preview"
      data-preview-class={previewClass}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose?.(); } }}
      style={{
        margin: `0 auto ${SP.sm}px`,
        maxWidth: 720,
        borderBottom: `1px solid ${BORDER}`,
        display: 'flex', flexDirection: 'column',
        fontFamily: sans,
      }}
    >
        <header style={{
          padding: SP.lg,
          borderBottom: `1px solid ${BORDER}`,
          display: 'flex', alignItems: 'baseline', gap: SP.sm,
        }}>
          <h2 tabIndex={-1} style={{
            margin: 0, fontFamily: serif_, fontWeight: 600,
            fontSize: FS.xl, color: INK, flex: 1,
          }}>
            Cascade preview
          </h2>
        </header>

        <div style={{ padding: SP.lg }}>
          <div style={{
            fontSize: chromeFontSize(FS.xxs, mobile), fontWeight: 800, letterSpacing: '0.14em',
            textTransform: 'uppercase', color: GOLD_DEEP,
            marginBottom: SP.xs,
          }}>
            Expected effect
          </div>
          <div style={{
            fontFamily: serif_, fontSize: FS.md,
            color: INK, lineHeight: 1.5, marginBottom: SP.lg,
          }}>
            {summaryText}
          </div>

          <ImpactRow
            accent={APPARATUS}
            title="Known scope"
            body={`Exactly ${reviewedCount} queued ${reviewedCount === 1 ? 'change' : 'changes'} in this review.`}
          />

          <div style={{ height: SP.sm }} />

          <ImpactRow
            accent={APPARATUS}
            title="Preview class"
            body={
              previewClass === 'unavailable'
                ? 'Unavailable. No effect claim is made.'
                : previewClass === 'partial_projection'
                  ? 'Partial preview.'
                  : 'Preview. Not yet applied.'
            }
          />

          <div style={{ height: SP.sm }} />

          {availability.status === 'unavailable' && (
            <>
              <ImpactRow
                accent={CRITICAL}
                title="Preview unavailable"
                body={availability.reason || 'The requested changes could not be evaluated.'}
              />
              <div style={{ height: SP.sm }} />
            </>
          )}

          {availability.status === 'partial' && (
            <>
              <ImpactRow
                accent={CRITICAL}
                title="Partial preview"
                body={availability.reason || 'Some downstream effects could not be evaluated.'}
              />
              <div style={{ height: SP.sm }} />
            </>
          )}

          {exactDeltas.map((delta, index) => (
            <div
              key={delta.intentId || `${delta.kind || 'structural'}:${index}`}
              data-testid="cascade-exact-delta"
              style={{ marginTop: SP.sm }}
            >
              <ImpactRow
                accent={APPARATUS}
                title="Expected change"
                body={structuralDeltaText(delta)}
              />
            </div>
          ))}

          {structural.status === 'balanced' && previewComplete && (
            <div style={{ marginTop: SP.sm }}>
              <ImpactRow
                accent={APPARATUS}
                title="Expected balance"
                body="Overall counts are expected to balance, while every named addition and removal remains part of the queued batch."
              />
            </div>
          )}

          {previewComplete && (
            <>
              <div style={{ height: SP.sm }} />
              <ImpactRow
                accent={APPARATUS}
                title="Known related records"
                body={
                  `The current settlement contains ${preview.downstreamCounts.npcs ?? 0} NPCs, ` +
                  `${preview.downstreamCounts.factions ?? 0} powers, ` +
                  `and ${preview.downstreamCounts.hooks ?? 0} hooks. This is context, not a claim that every record will change.`
                }
              />
              <div style={{ height: SP.sm }} />
            </>
          )}

          {previewComplete && preview.narrativeImpact !== 'none' && (
            <>
              <ImpactRow
                accent={APPARATUS}
                title="Expected narrative effect"
                body={
                  preview.narrativeImpact === 'regenerate-needed'
                    ? 'A fresh Narrative Layer pass is expected to be needed after these changes.'
                    : 'A narrative pass is expected to carry the prose forward over the renames.'
                }
              />
              <div style={{ height: SP.sm }} />
            </>
          )}

          {previewComplete && linkedSaves > 0 && (
            <>
              <ImpactRow
                accent={APPARATUS}
                title="Known links"
                body={`${linkedSaves} ${linkedSaves === 1 ? 'save links' : 'saves link'} to this settlement; those links may need review after apply.`}
              />
              <div style={{ height: SP.sm }} />
            </>
          )}

          {visibleWarnings.map((w, i) => (
            <div key={i} style={{ marginBottom: SP.sm }}>
              <ImpactRow
                accent={CRITICAL}
                title="Warning"
                body={w}
              />
            </div>
          ))}
        </div>

        <footer style={{
          padding: SP.lg,
          borderTop: `1px solid ${BORDER}`,
          display: 'flex', gap: SP.sm,
        }}>
          <Button
            variant="primary"
            onClick={onCommit}
            style={{ flex: 1 }}
          >
            Apply
          </Button>
          <Button
            variant="secondary"
            onClick={onClose}
          >
            Cancel
          </Button>
        </footer>
    </section>
  );
}
