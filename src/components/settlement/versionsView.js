/**
 * versionsView.js: VERSIONS' READS, moved UNCHANGED out of VersionsTab.jsx (LOOK NOTES B 1, 2026-12-15; the look's
 * method, LOOK-ALL-COMMON point B) so the rebuilt tab reads what it read, through the same helpers, field by field, and
 * draws it with the kit. `buildVersionTimeline` stays importable from VersionsTab.jsx under its name.
 */
import { EMPTY_VALUE } from '../theme.js';
import { tokenCase } from '../new/labelLadder.js';

/** Default label for a manual snapshot the user did not name. */
export const DEFAULT_SNAPSHOT_LABEL = 'Manual snapshot';

export function formatTs(ts) {
  if (!ts) return EMPTY_VALUE;
  try {
    // §69.2 / J-TC21-4: `en-GB` was one of THREE outliers against 24 explicit
    // `en-US` renders, the locale the Wave-4h ruling already pins. The options
    // are unchanged, so only the field ORDER and separators move.
    return new Date(ts).toLocaleString('en-US', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return String(ts);
  }
}

/** Build the displayed timeline entries from a save's campaignState +
 *  explicit versionHistory + the most-recent edit. Pure for testability. */
export function buildVersionTimeline(save) {
  const entries = [];
  if (!save) return entries;

  const cs = save.campaignState || {};

  // Explicit snapshots (if present): these are the user-saved or auto-
  // saved checkpoints we'd revert TO.
  if (Array.isArray(save.versionHistory)) {
    for (const v of save.versionHistory) {
      // PAYLOAD SPELLING. `recordSnapshot` writes the frozen content under
      // `settlement` (settlementSlice.js); this builder only ever read
      // `snapshot`, so every REAL store-written entry arrived here with an
      // undefined payload. Nothing noticed while revert addressed snapshots by
      // id alone, but the comparison view reads the payload, so the two
      // spellings are reconciled here: the store's `settlement` first, the
      // legacy/fixture `snapshot` as fallback.
      const payload = v.settlement ?? v.snapshot;
      entries.push({
        id: v.id || `snap_${v.ts || ''}`,
        ts: v.ts,
        label: v.label || 'Snapshot',
        kind: 'snapshot',
        revertable: true,
        snapshot: payload,
        // Only an entry that actually carries content can be compared.
        comparable: payload != null,
      });
    }
  }

  // Lifecycle milestones, derived from campaignState fields.
  if (cs.canonizedAt) {
    entries.push({
      id: 'canonized',
      ts: cs.canonizedAt,
      label: 'Canonized. Every event from here forward joins the campaign log',
      kind: 'canonize',
      revertable: false,
    });
  }
  if (cs.lastExportAt) {
    entries.push({
      id: 'exported',
      ts: cs.lastExportAt,
      label: 'Exported (PDF / JSON / AI prompt)',
      kind: 'export',
      revertable: false,
    });
  }
  if (cs.editedAt) {
    entries.push({
      id: 'edited',
      ts: cs.editedAt,
      label: 'Last edited',
      kind: 'edit',
      revertable: false,
    });
  }
  if (save.savedAt) {
    entries.push({
      id: 'saved',
      ts: typeof save.savedAt === 'number' ? new Date(save.savedAt).toISOString() : save.savedAt,
      label: 'Saved',
      kind: 'save',
      revertable: false,
    });
  }

  // Sort most-recent first.
  return entries.sort((a, b) => {
    const at = a.ts ? new Date(a.ts).getTime() : 0;
    const bt = b.ts ? new Date(b.ts).getTime() : 0;
    return bt - at;
  });
}

// Rung-3 tags on a timeline ENTRY, not the timeline's axis words: sentence case. The engine keys are untouched.
export const KIND_LABEL = {
  snapshot: 'Snapshot',
  canonize: 'Canon',
  export:   'Export',
  edit:     'Edit',
  save:     'Save',
};

/** A moment's margin words, as the old line printed them: its kind, then its time. */
export function momentKeyOf(e) {
  return `${KIND_LABEL[e.kind] || 'Event'} · ${formatTs(e.ts)}`;
}

/**
 * THE GENERATION RECEIPT's reads (the old tab's GenerationReceipt, unchanged): null with no receipt, else every line the
 * old block printed, in its order. `review` marks a line the old block set in its red.
 * @param {any} settlement
 */
export function receiptLinesOf(settlement) {
  const receipt = settlement?.generationCoherenceReceipt || null;
  if (!receipt) return null;
  const judgments = Array.isArray(receipt.judgments) ? receipt.judgments : [];
  const supported = judgments.filter(j => j?.status === 'pass' || j?.status === 'pass_with_tension');
  const review = judgments.filter(j => j?.status === 'needs_review');
  const needsReview = receipt.status === 'needs_review';
  const title = needsReview
    ? 'Generation receipt: needs review'
    : receipt.status === 'coherent_with_authored_tensions'
      ? 'Generation receipt: coherent, with authored tensions'
      : 'Generation receipt: coherent';
  // The record stores the profile KEY; the settlement's identity carries its label.
  const profile = `culture ${settlement.culturalIdentity?.label || tokenCase(receipt.cultureProfile)} · themes ${tokenCase(receipt.contentProfile)}`;
  const counts = `${(receipt.checks || []).filter(item => item.status === 'pass').length}/${(receipt.checks || []).length} checks passed`
    + ((receipt.repairs || []).length > 0 ? ` · ${(receipt.repairs || []).length} repair${receipt.repairs.length === 1 ? '' : 's'}` : '')
    + ((receipt.authoredTensions || []).length > 0 ? ` · ${(receipt.authoredTensions || []).length} explicit tension${receipt.authoredTensions.length === 1 ? '' : 's'} preserved` : '');
  const formal = judgments.length > 0
    ? `Formal judgments: ${supported.length}/${judgments.length} supported`
      + (review.length > 0 ? ` · ${review.length} need${review.length === 1 ? 's' : ''} review` : '')
    : null;
  const fails = (receipt.checks || []).filter(item => item.status === 'fail').map(item => ({
    key: item.id, text: `${item.label}: ${item.findings.length} finding${item.findings.length === 1 ? '' : 's'}`,
  }));
  const reviews = review.map(judgment => ({
    key: judgment.id, text: `${judgment.label}: ${judgment.summary || 'Formal judgment needs review.'}`,
  }));
  return { needsReview, title, profile, counts, formal, fails, reviews };
}
