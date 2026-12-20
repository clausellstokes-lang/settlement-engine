/**
 * generators/power/placeSeams.js: THE SEAMS OF THE TAIL OF THE RULER'S PLACE (POWER LAW; the chair's ruling of 15:34 UTC
 * on 2026-12-20, point 4 (b)). The making's draw-free, idempotent word-writers that read the band of legitimacy, handed
 * to `domain/factions/legitimacyPlace.js :: settleRulerPlace`, which re-runs them where, and only where, the cut of the
 * ruler's place moved the word. The census in the lane's STATE names every writer that reads the band; those that draw
 * (the pressure sentence, the crisis cast) or are not idempotent (the people's conditions, the shares' multipliers) are
 * not seams. The town editor's builder hands the same seams in Edit mode.
 */
import { withCaptureRelations } from '../factionDynamics.js';
import { settleStandingToLegitimacy } from './rosterText.js';
import { withSeatUnderCrisis } from './claimStanding.js';
import { stabilityUnderLegitimacy } from './rulingStructure.js';
import { legitimacyHeldTensions } from '../../data/historyData.js';

/** @type {import('../../domain/factions/legitimacyPlace.js').PlaceSeams} */
export const PLACE_SEAMS = Object.freeze({
  recapture: withCaptureRelations,
  restand: settleStandingToLegitimacy,
  reseat: withSeatUnderCrisis,
  restability: (ps) => {
    const stability = stabilityUnderLegitimacy(ps.stability, ps.publicLegitimacy);
    return stability === ps.stability ? ps : { ...ps, stability };
  },
  retension: legitimacyHeldTensions,
});
