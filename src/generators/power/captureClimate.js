/**
 * power/captureClimate.js: the power step's safety ratio and the climate rung, moved whole out of rulingStructure.js on
 * 2026-12-23, letter for letter (F31's module-line ceiling: a split, never a raise). Pure of draws.
 */
import { getInstFlags } from '../helpers.js';
import { computeCriminalCaptureState } from '../factionDynamics.js';

/** The power step's safety ratio (military over criminal, floored at 8; 1 with no flags). @param {any} instFlags @returns {number} */
export function safetyRatioOf(instFlags) {
  return instFlags?.inst ? instFlags.militaryEffective / Math.max(8, instFlags.criminalEffective) : 1.0;
}

/**
 * THE CLIMATE RUNG (ALLEGIANCE-CAR2, the design §3.4): the strengths-only classifier (factionDynamics.js ::
 * computeCriminalCaptureState) over a settlement's CURRENT powers, institutions and config; draw-free. The
 * seam hands it to domain/people/hallCapture.js :: hallCaptureOf, which caps it at 'equilibrium'.
 * @param {{ config?: any, institutions?: any[], powerStructure?: { factions?: any[] } }} settlement @param {number | null} [safetyRatio] CRIME 4 (vi): the caller's ratio
 * @returns {'none'|'adversarial'|'equilibrium'|'corrupted'|'capture'}
 */
export function captureClimateOf(settlement, safetyRatio = null) {
  const instFlags = getInstFlags(settlement?.config || {}, settlement?.institutions || []);
  const factions = Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : [];
  return computeCriminalCaptureState(factions, safetyRatio ?? safetyRatioOf(instFlags), instFlags.inst || {});
}
