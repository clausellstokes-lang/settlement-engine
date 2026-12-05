/**
 * domain/display/refusedForcesShown.js — FORCED-A (2) (the chair's ruling of 2026-12-05 on the owner's question): A HOUSE
 * THE USER REQUIRED AND THE WORLD REFUSED IS SAID ON THE OWNER'S INSTITUTIONS TAB, quietly, once per house.
 * The houses are read from the record's own judgment, the one its history page prints (the stored receipt
 * `generationCoherenceReceipt.checks` → `user_intent`, "Explicitly required institution is absent from the final roster.",
 * written by `generators/generationReceiptJudgments.js :: userIntentAssessment`), never judged again here. A reason is given
 * only where the record states one: the world's law (`generators/generationContext.js :: createGenerationWorldLaw`), asked
 * again on the record's own config, refuses the house and admits it once magic works (the record's magic is off) or once
 * the place has sea access (the record's water is not the sea's). A house the law admits gives no reason.
 * The owner's page only (never a players' page, never the PDF). Pure: no randomness, no write.
 * @enforced-by tests/domain/display/refusedForcesShown.test.js
 */
import { createGenerationWorldLaw } from '../../generators/generationContext.js';
import { waterAccessKind } from '../tradeRouteSemantics.js';

/** The judgment's own words for a required house the final roster does not hold. */
const ABSENT = 'Explicitly required institution is absent from the final roster.';

/** Each reason's sentence. NEW WORDINGS under the owner's veto (FORCED-A). */
export const REFUSED_FORCE_REASONS = Object.freeze({
  magic: 'This world has no working magic.',
  water: 'This settlement has no sea access.',
  law: "The world's rules do not allow it here.",
});

/**
 * @param {unknown} settlement the record the owner's page reads
 * @returns {Array<{ name: string, reason: 'magic' | 'water' | 'law' | null, line: string }>} one per refused house, in the
 *   judgment's order ([] where the record stores no such judgment)
 */
export function refusedForcesOf(settlement) {
  const record = /** @type {{ generationCoherenceReceipt?: { checks?: unknown }, config?: Record<string, unknown>, tier?: unknown } | null} */ (
    settlement && typeof settlement === 'object' ? settlement : null);
  const checks = record?.generationCoherenceReceipt?.checks;
  if (!Array.isArray(checks)) return [];
  const intent = /** @type {{ findings?: unknown } | undefined} */ (checks.find((c) => c && typeof c === 'object' && /** @type {{ id?: unknown }} */ (c).id === 'user_intent'));
  const findings = Array.isArray(intent?.findings) ? intent.findings : [];
  const names = [...new Set(findings
    .filter((f) => f && typeof f === 'object' && f.detail === ABSENT && typeof f.evidence === 'string' && f.evidence.trim())
    .map((f) => /** @type {string} */ (f.evidence).trim()))];
  if (!names.length) return [];
  const config = record?.config && typeof record.config === 'object' ? record.config : {};
  const resolved = { tier: typeof record?.tier === 'string' ? record.tier : null };
  const asIs = createGenerationWorldLaw(config, resolved);
  const withMagic = createGenerationWorldLaw({ ...config, magicExists: true, priorityMagic: Math.max(50, Number(config.priorityMagic) || 0) }, resolved);
  const withSea = createGenerationWorldLaw({ ...config, terrainType: 'coastal', tradeRouteAccess: 'port' }, resolved);
  const seaHeld = waterAccessKind(String(config.terrainType ?? ''), String(config.tradeRouteAccess ?? '')) === 'maritime';
  return names.map((name) => {
    /** @type {'magic' | 'water' | 'law' | null} */ let reason = null;
    if (!asIs.allowsInstitution(name)) {
      if (!asIs.magicEnabled && withMagic.allowsInstitution(name)) reason = 'magic';
      else if (!seaHeld && withSea.allowsInstitution(name)) reason = 'water';
      else reason = 'law';
    }
    return { name, reason, line: reason ? `Not placed: ${name}. ${REFUSED_FORCE_REASONS[reason]}` : `Not placed: ${name}.` };
  });
}
