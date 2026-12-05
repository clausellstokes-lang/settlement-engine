/**
 * domain/display/refusedForcesShown.js — FORCED-A (2) (the chair's rulings of 2026-12-05 on the owner's questions about forced
 * houses): ON THE OWNER'S INSTITUTIONS TAB, QUIETLY, ONCE PER HOUSE, what became of a house the user required or excluded
 * that the town did not honour:
 *   - a house REQUIRED and not on the final roster: "Not placed: <house>." (with the reason where the record states one);
 *   - a house EXCLUDED and still on the final roster (a tier-keyed require beats an `all::` exclude of the same house):
 *     "Kept although excluded: <house>."
 * The houses come from the record's own user-intent judgment (`generators/generationReceiptJudgments.js ::
 * userIntentAssessment`, the judgment the history page's receipt stores; imported, never edited, never re-judged here),
 * read by each finding's STRUCTURED fields only: `evidence` (the house's name) and `path` (the toggle's key); never its
 * words (a printing file reads no finding's detail: tests/lint/presumedThings.walker.test.js). A finding's house absent from
 * the final roster is a refused requirement, present a kept exclusion. A refused house's reason is given only where the
 * record states one: the world's law (`generators/generationContext.js :: createGenerationWorldLaw`), asked again on the
 * record's own config, refuses it and admits it once magic works (the record's magic is off) or once the place has sea
 * access (the record's water is not the sea's). A house the law admits gives no reason.
 * The owner's page only (never a players' page, never the PDF). Pure: no randomness, no write.
 * @enforced-by tests/components/refusedForcesShown.test.jsx
 */
import { createGenerationWorldLaw } from '../../generators/generationContext.js';
import { userIntentAssessment } from '../../generators/generationReceiptJudgments.js';
import { waterAccessKind } from '../tradeRouteSemantics.js';

/** Each reason's sentence. NEW WORDINGS under the owner's veto (FORCED-A). */
export const REFUSED_FORCE_REASONS = Object.freeze({
  magic: 'This world has no working magic.',
  water: 'This settlement has no sea access.',
  law: "The world's rules do not allow it here.",
});

/** The toggle keys' path in the judgment (`_config._institutionToggles.<key>`). */
const TOGGLE_PATH = '_config._institutionToggles.';

/**
 * @param {unknown} settlement the record the owner's page reads
 * @returns {Array<{ name: string, kind: 'notPlaced' | 'kept', reason: 'magic' | 'water' | 'law' | null, line: string }>} the
 *   refused houses first, then the kept ones, each in the judgment's order ([] where there is none)
 */
export function refusedForcesOf(settlement) {
  const record = /** @type {{ institutions?: unknown, config?: Record<string, unknown>, tier?: unknown } | null} */ (
    settlement && typeof settlement === 'object' ? settlement : null);
  if (!record) return [];
  const findings = /** @type {Array<{ path?: unknown, evidence?: unknown }>} */ (userIntentAssessment(record).findings || []);
  const onRoster = new Set((Array.isArray(record.institutions) ? record.institutions : [])
    .map((i) => (i && typeof i === 'object' ? String(/** @type {{ name?: unknown }} */ (i).name ?? '').trim().toLowerCase() : '')).filter(Boolean));
  /** @type {string[]} */ const refused = []; /** @type {string[]} */ const kept = [];
  for (const f of findings) {
    if (typeof f?.path !== 'string' || !f.path.startsWith(TOGGLE_PATH) || typeof f.evidence !== 'string' || !f.evidence.trim()) continue;
    const name = f.evidence.trim();
    const list = onRoster.has(name.toLowerCase()) ? kept : refused;
    if (!list.includes(name)) list.push(name);
  }
  if (!refused.length && !kept.length) return [];
  const config = record.config && typeof record.config === 'object' ? record.config : {};
  const resolved = { tier: typeof record.tier === 'string' ? record.tier : null };
  const asIs = createGenerationWorldLaw(config, resolved);
  const withMagic = createGenerationWorldLaw({ ...config, magicExists: true, priorityMagic: Math.max(50, Number(config.priorityMagic) || 0) }, resolved);
  const withSea = createGenerationWorldLaw({ ...config, terrainType: 'coastal', tradeRouteAccess: 'port' }, resolved);
  const seaHeld = waterAccessKind(String(config.terrainType ?? ''), String(config.tradeRouteAccess ?? '')) === 'maritime';
  return [
    ...refused.map((name) => {
      /** @type {'magic' | 'water' | 'law' | null} */ let reason = null;
      if (!asIs.allowsInstitution(name)) {
        if (!asIs.magicEnabled && withMagic.allowsInstitution(name)) reason = 'magic';
        else if (!seaHeld && withSea.allowsInstitution(name)) reason = 'water';
        else reason = 'law';
      }
      return { name, kind: /** @type {const} */ ('notPlaced'), reason, line: reason ? `Not placed: ${name}. ${REFUSED_FORCE_REASONS[reason]}` : `Not placed: ${name}.` };
    }),
    ...kept.map((name) => ({ name, kind: /** @type {const} */ ('kept'), reason: null, line: `Kept although excluded: ${name}.` })),
  ];
}
