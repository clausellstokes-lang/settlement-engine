/**
 * versionsView.js: VERSIONS' READS, moved UNCHANGED out of VersionsTab.jsx (LOOK NOTES B 1, 2026-12-15; the look's
 * method, LOOK-ALL-COMMON point B) so the rebuilt tab reads what it read, through the same helpers, field by field, and
 * draws it with the kit. `buildVersionTimeline` stays in VersionsTab.jsx, unchanged, where its reads are registered
 * (tests/lint/observedShapeReaders.walker.test.js reads them there).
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
    ? `Formal judgements: ${supported.length}/${judgments.length} supported`
      + (review.length > 0 ? ` · ${review.length} need${review.length === 1 ? 's' : ''} review` : '')
    : null;
  const fails = (receipt.checks || []).filter(item => item.status === 'fail').map(item => ({
    key: item.id, line: `${item.label}: ${item.findings.length} finding${item.findings.length === 1 ? '' : 's'}`,
  }));
  const reviews = review.map(judgment => ({
    key: judgment.id, line: `${judgment.label}: ${judgment.summary || 'Formal judgement needs review.'}`,
  }));
  return { needsReview, title, profile, counts, formal, fails, reviews };
}
