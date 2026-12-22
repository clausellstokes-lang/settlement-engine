import { keptGuardLine, purseWordOfBand } from '../safetyProfile.js';
import { economicSurvivalBandOf } from '../../domain/display/defenseScoreBands.js';
import { standingLabelOf } from '../../domain/facts/keep.js';

/**
 * THE GUARD ASSESSMENT SAYS WHAT THE TOWN CAN PAY FROM ONE HOME (COHERENCE-UPKEEP-6, the chair's ruling A on the
 * third read): the Economic Survival band of the defence profile just written (`economicSurvivalBandOf`), so it is
 * resolved here, after the profile. It reads defence; nothing defence reads is written by it (the power
 * fingerprint reads the safety label, not this text). Moved letter for letter out of
 * steps/assembleSettlement.js by QUILLS 2, so that the forge and the ready texts read one.
 * @param {any} settlement @returns {any} the economic state, its guard assessment resolved
 */
export function withGuardPaidFromDefence(settlement) {
  const es = settlement.economicState;
  const safety = es?.safetyProfile;
  if (!safety || typeof safety.guardEffectivenessDesc !== 'string') return es;
  const pay = purseWordOfBand(economicSurvivalBandOf(settlement), standingLabelOf(es));
  return { ...es, safetyProfile: { ...safety, guardEffectivenessDesc: keptGuardLine(safety.guardEffectivenessDesc, settlement.institutions || [], pay, { survivalBand: economicSurvivalBandOf(settlement), forceScore: settlement.defenseProfile?.scores?.military, tradeDependencies: es.tradeDependencies, militaryGate: settlement.defenseProfile?.economicGates?.military }) } }; // UPKEEP-8: the guard line's two readings of the record
}
