/**
 * domain/crisis/powerOfReason.js: WHICH OF A PERSON'S POWERS A CAST REASON SPEAKS OF (R1 CRISIS, class 18, 2026-12-25), a small reading of
 * `crisisCast.js`. Pure: no draw, no write.
 * @enforced-by tests/domain/coherence/round1CrisisCast.test.js
 */
import { BRUNT_SIBLINGS, CAST_REASONS, factionsOf, membersOf, raisedReasonOf, rosterOf, STAKE_REASONS, STIRRED_BY, SYSTEM_BASE } from './crisisCast.js';
import { factionArchetype, FACTION_ARCHETYPES as A } from '../factionArchetypes.js';
import { powerOrderOf, powersByRankOf } from '../people/membership.js';
import { governingFactionOf } from '../rulingPower.js';
import { outrankingRivalOf } from '../dossier/powerStrata.js';

/** @typedef {import('./crisisCast.js').CrisisCast} CrisisCast */
/** @typedef {import('./crisisCast.js').CastRow} CastRow */
/** @typedef {Parameters<typeof factionsOf>[0]} CastSettlement */
/** @typedef {ReturnType<typeof factionsOf>[number]} CastFaction */

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v : '');
/** @param {CastFaction} f */
const factionName = (f) => str(/** @type {{ faction?: unknown }} */ (f).faction) || str(/** @type {{ name?: unknown }} */ (f).name);

/** The system whose blow a brunt reason tells of, its declared twins included; null for a reason that names no system. @param {string} reason @returns {string | null} */
const systemOfReason = (reason) => Object.keys(CAST_REASONS.bruntBase).find((sys) => {
  const base = CAST_REASONS.bruntBase[sys];
  return base === reason || (/** @type {Record<string, ReadonlyArray<{ text?: unknown }>>} */ (BRUNT_SIBLINGS)[base] || []).some((row) => row.text === reason);
}) ?? null;

/**
 * THE POWER A CAST REASON SPEAKS OF (R1 CRISIS, class 18). A person may sit in several powers, and a reason tells of one of them: the
 * power that loses, the one that gains, the one that holds the seat. A sentence that names the person by a power names that one, read
 * from the cast's own stakes, so a settlement saved before is told so too. A reason that tells of no power leaves the person with their
 * first; '' where the reason tells of a power and the record shows none, and the name then stands alone.
 * @param {CastSettlement} s @param {string} kind @param {CrisisCast} cast @param {CastRow} row @param {string} reason the reason as it prints
 * @returns {string}
 */
export function powerOfReason(s, kind, cast, row, reason) {
  const npc = rosterOf(s).find((n) => (str(n.id) || str(n.name)) === row.id) || (Array.isArray(s.npcs) ? s.npcs : []).find((n) => !!n && (str(n.id) || str(n.name)) === row.id);
  const mine = powersByRankOf(npc, powerOrderOf(s)).map((m) => str(m.power)).filter(Boolean);
  const stakes = new Map((cast?.stakes || []).map((k) => [k.factionId, k]));
  const powers = new Map(factionsOf(s).map((f) => [factionName(f), f]));
  if (!stakes.size && !powers.size) return mine[0] ?? ''; // a record that keeps neither the stakes nor the powers names the person as before
  const loses = (/** @type {string} */ p) => { const k = stakes.get(p); return k?.stake === 'loses' || (k?.stake === 'split' && k.reason === STAKE_REASONS.split); };
  const archetypeOf = (/** @type {string} */ p) => { const f = powers.get(p); return f ? factionArchetype(f) : ''; };
  const governing = governingFactionOf(/** @type {never} */ (s));
  const seat = governing ? factionName(/** @type {CastFaction} */ (governing)) : '';
  /** @param {(p: string) => boolean} test */
  const first = (test) => mine.find(test) ?? '';
  const R = CAST_REASONS;
  if (reason === R.bruntLeast) return first((p) => loses(p) && membersOf(s, p).at(-1) === npc) || first(loses);
  if (reason === R.bruntOnly) return first((p) => loses(p) && membersOf(s, p).length === 1) || first(loses);
  if (reason === R.bruntMember) return first(loses);
  if (row.role === 'brunt') {
    const base = SYSTEM_BASE[systemOfReason(reason) ?? ''];
    if (base) return first((p) => loses(p) && ((!!base.governing && p === seat) || base.archetypes.includes(archetypeOf(p)))) || first(loses);
  }
  if (reason === R.instigatorRival) return first((p) => stakes.get(p)?.reason === STAKE_REASONS.gainsRival) || first((p) => p === outrankingRivalOf(/** @type {never} */ (s)));
  if (reason === R.instigatorGains || reason === R.instigatorBacked) return first((p) => stakes.get(p)?.stake === 'gains');
  if (reason === R.instigatorRaised) return first((p) => powers.has(p) && STIRRED_BY.has(raisedReasonOf(kind, /** @type {CastFaction} */ (powers.get(p)), false, undefined, s) ?? ''));
  if (reason === R.defenderMilitary) return first((p) => archetypeOf(p) === A.MILITARY);
  if (reason === R.treaterMerchantMember) return first((p) => archetypeOf(p) === A.MERCHANT);
  if (reason === R.targetSeat || reason === R.targetSeatContested || reason === R.treaterSeat) return first((p) => p === seat) || (mine[0] ?? '');
  return mine[0] ?? '';
}
