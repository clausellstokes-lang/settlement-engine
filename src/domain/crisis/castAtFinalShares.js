/**
 * crisis/castAtFinalShares.js: THE CAST'S WORDS ON A POWER'S WEIGHT, READ ON THE FINAL SHARES.
 *
 * A crisis is cast before its houses give their last answer (`generators/power/crisisBonds.js :: settleCrisisMoves`), which moves the
 * powers' shares. "Already carries more weight than whoever holds the seat" is said of a rival's stake and of whoever acts for it: where
 * the final shares deny it, the stake keeps its side and names what is still true. Who is cast and what each power stands to win or lose
 * do not move. No roll. Under the grid's law the cast is then read once more, whole, on the finished record
 * (`generators/people/crisisCastToday.js :: settleCastsToRecord`).
 */
import { CAST_REASONS, STAKE_REASONS } from './crisisCast.js';
import { powersAboveRulerOf } from '../dossier/powerStrata.js';
import { factionArchetype, FACTION_ARCHETYPES } from '../factionArchetypes.js';
import { membershipsOf } from '../people/membership.js';

/** @param {any} settlement the finished record, its casts written in place @returns {void} */
export function settleCastToFinalShares(settlement) {
  const entries = [settlement?.stress].flat().filter((/** @type {any} */ e) => e?.cast);
  if (!entries.length) return;
  const above = new Set(powersAboveRulerOf(settlement));
  const powers = new Map((settlement.powerStructure?.factions || []).map((/** @type {any} */ f) => [String(f.faction || f.name || ''), f]));
  const people = new Map((settlement.npcs || []).map((/** @type {any} */ n) => [String(n.id || n.name || ''), n]));
  for (const entry of entries) {
    const stakes = (entry.cast.stakes || []).map((/** @type {any} */ k) => (k.reason !== STAKE_REASONS.gainsRival || above.has(k.factionId) ? k
      : { ...k, reason: factionArchetype(powers.get(k.factionId)) === FACTION_ARCHETYPES.CRIMINAL ? STAKE_REASONS.gainsCrime : STAKE_REASONS.gainsClaim }));
    const sideOf = new Map(stakes.map((/** @type {any} */ k) => [k.factionId, k.stake]));
    const roles = (entry.cast.roles || []).map((/** @type {any} */ row) => {
      if (row.reason !== CAST_REASONS.instigatorRival) return row;
      const its = row.kind === 'npc' ? membershipsOf(people.get(String(row.id)) || {}).map((m) => String(m.power)) : [String(row.name)];
      if (its.some((name) => above.has(name))) return row;
      if (its.some((name) => sideOf.get(name) === 'gains')) return { ...row, reason: CAST_REASONS.instigatorGains };
      return its.some((name) => sideOf.get(name) === 'split') ? { ...row, reason: row.kind === 'faction' ? CAST_REASONS.wavererPower : CAST_REASONS.waverer } : row;
    });
    entry.cast = { ...entry.cast, stakes, roles };
  }
}
