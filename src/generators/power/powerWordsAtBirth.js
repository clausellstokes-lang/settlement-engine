/**
 * generators/power/powerWordsAtBirth.js — THE POWERS' WORDS AT BIRTH (POWER WORDS, the fifteenth chair's rulings P1, P3 and M1 of
 * 2026-12-05). Called by the assembly step (`steps/assembleSettlement.js :: conserveAheadOfReaders`) straight after the density
 * law's resize and the conserve, before the first reader of a word, and again after the last power write. Draw-free.
 */
import { withPowerWordsOfShares } from '../../domain/factions/powerBands.js';
import { isMaterializedCustomContent, nativeSemanticNames } from '../../domain/content/customContentSemanticAuthority.js';
import { settleClaimsToLabel } from './claimStanding.js';
import { seatHolderApartOf } from '../factionDynamics.js';

/**
 * Every power takes the word its stored share reads (`domain/factions/powerBands.js :: withPowerWordsOfShares`), and where a
 * word moved, the claim descriptions are settled again on the new words (`power/claimStanding.js :: settleClaimsToLabel`, the
 * power step's own pass, read on the roster and houses as they stand). Called ahead of the readers and again after the last
 * power write (where it finds every word true and leaves the roster by reference). Draw-free.
 * @param {any} settlement
 */
export function settlePowerWordsAtBirth(settlement) {
  const before = settlement.powerStructure;
  const worded = withPowerWordsOfShares(before);
  if (worded === before) return;
  const factions = worded.factions.map((/** @type {any} */ f) => (f && typeof f === 'object' ? { ...f } : f));
  const names = nativeSemanticNames((settlement.institutions || []).filter((/** @type {any} */ i) => !isMaterializedCustomContent(i))).map((n) => n.toLowerCase());
  settleClaimsToLabel(factions, settlement.tier, names, worded.publicLegitimacy ?? null, seatHolderApartOf(factions, settlement.config)?.holder.faction ?? null);
  settlement.powerStructure = { ...worded, factions };
}
