/**
 * domain/institutions/houseBonds.js: WHAT PEOPLE AND QUARRELS MAKE OF A HOUSE'S ANSWER IN A CRISIS (the owner, 2026-12-23: "an institution
 * with a person that has a negative tie to a person in that power receiving from the crises (foiled if more in that institution balance it
 * out or flips) might give none or less than we thought. Or powers with current tension of that power").
 *
 * A house's bond with the power that rises is one sum, from -1 to 1:
 *   ITS PEOPLE   every tie between one of its people and one of that power's; whoever runs the house counts double, and so does whoever
 *                speaks for the power. Two friendships outweigh one feud.
 *   THE POWERS   the ties between the people of the power it backs most and that power's, on average and lightly;
 *   A QUARREL    a conflict between those two powers, a high one twice a moderate one;
 *   THE RULER    the houses of whoever rules deal with a power that only the crisis raised: each needs the other.
 *
 * SECRET TIES DO NOT COUNT: a debt, a hold over somebody, a handler's tie and any tie of a person who works in secret are left out (the
 * reader's face). Where a power stands by such answers alone, its members have moved already: a feud there slows and never stops.
 *
 * Pure: read off the record, nothing written.
 */
import { powerOfCrisis } from './crisisMoves.js';
import { backingArchetypeOf } from '../dossier/powerSupport.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { membersByRank, membershipIn } from '../people/membership.js';
import { governingFactionOf, nameOf } from '../rulingPower.js';
import { liveInstitutions } from './institutionRoster.js';

/** What a tie counts for, by its kind. A kind that is not here is a secret one or none of ours. @type {Readonly<Record<string, number>>} */
export const TIE_COUNTS = Object.freeze({ ally: 1, family: 1, mentor_student: 1, respect: 0.75, patron_client: 0.5, rival: -0.75, enemy: -1 });
/** Two people who both lead weigh four: a feud between them stops a house, and two plain friendships make up for it. */
const PEOPLE_SCALE = 4;
const POWERS_PART = 0.25;
/** @type {Readonly<Record<string, number>>} */
const QUARREL = Object.freeze({ high: -0.5, moderate: -0.25 });
const RULER_FAVOUR = 0.25;
const NEVER_STOPS = -0.5;

/** @typedef {{ id?: string, name?: string, institution?: { key?: string, veiled?: boolean } | null, [key: string]: unknown }} Person */
/** @typedef {{ house: string, power: string, value: number, tie: { a: Person, b: Person, type: string } | null, quarrel: [string, string] | null }} Bond */

/** @param {unknown} v @returns {any[]} */
const list = (v) => (Array.isArray(v) ? v : []);
/** @param {any} person @param {string} power */
const openMember = (person, power) => { const m = membershipIn(person, power); return Boolean(m) && /** @type {{ veiled?: boolean }} */ (m).veiled !== true; };

/** The power of a kind that stands openly and strongest, by name; the government's share goes to whoever rules. @param {any} settlement @returns {(kind: string) => string | null} */
export function openLeadersOf(settlement) {
  const ruler = nameOf(/** @type {never} */ (governingFactionOf(settlement))) || null;
  const open = list(settlement?.powerStructure?.factions).filter((f) => f && f.hidden !== true && nameOf(f)).sort((x, y) => (Number(y.power) || 0) - (Number(x.power) || 0));
  return (kind) => (kind === 'government' ? ruler : nameOf(open.find((f) => backingArchetypeOf(f) === kind)) || null);
}

/**
 * The reader of a place's bonds.
 * @param {any} settlement
 * @returns {(house: string, to: string, crisis: string) => Bond | null} null where the power a crisis lifts does not stand openly
 */
export function houseBondsOf(settlement) {
  const factions = list(settlement?.powerStructure?.factions);
  const people = /** @type {Person[]} */ (list(settlement?.npcs)).filter((n) => n && n.id && n.institution?.veiled !== true);
  const byId = new Map(people.map((n) => [String(n.id), n]));
  const ties = list(settlement?.relationships).flatMap((t) => {
    const count = TIE_COUNTS[t?.type];
    const a = byId.get(String(t?.from));
    const b = byId.get(String(t?.to));
    return count && a && b && !String(t.archetypeKey || '').startsWith('handler') ? [{ a, b, count, type: String(t.type) }] : [];
  });
  const leader = openLeadersOf(settlement);
  const ruler = leader('government');
  const backedByAHouse = (/** @type {string} */ power) => liveInstitutions(settlement).some((i) => Object.entries(backingRowFor(String(i?.name || ''))?.shares || {}).some(([kind, v]) => v > 0 && leader(kind) === power));
  /** @type {Map<string, number>} */
  const between = new Map();
  const powersBond = (/** @type {string} */ p, /** @type {string} */ q) => {
    const key = `${p}\u0000${q}`;
    if (!between.has(key)) {
      const counts = ties.filter(({ a, b }) => (openMember(a, p) && openMember(b, q)) || (openMember(b, p) && openMember(a, q))).map((t) => t.count);
      between.set(key, counts.length ? counts.reduce((x, y) => x + y, 0) / counts.length : 0);
    }
    return /** @type {number} */ (between.get(key));
  };
  return (house, to, crisis) => {
    const row = to === 'own' ? powerOfCrisis(factions, crisis) : null;
    const power = row ? (row.hidden === true ? null : nameOf(row)) : to === 'own' ? null : leader(to);
    if (!power) return null;
    const inside = people.filter((n) => n.institution?.key === house);
    const head = inside.map((n) => ({ n, at: Math.min(...list(n.memberships).map((m) => Number(m?.rank) || 9), 9) })).sort((x, y) => x.at - y.at)[0]?.n;
    const speaker = membersByRank(people, power)[0];
    /** @type {Array<{ value: number, tie: { a: Person, b: Person, type: string } }>} */
    const own = ties.flatMap(({ a, b, count, type }) => {
      const [mine, theirs] = a.institution?.key === house && b.institution?.key !== house ? [a, b] : b.institution?.key === house && a.institution?.key !== house ? [b, a] : [null, null];
      if (!mine || !theirs || !openMember(theirs, power)) return [];
      return [{ value: count * (mine === head ? 2 : 1) * (theirs === speaker ? 2 : 1), tie: { a: mine, b: theirs, type } }];
    });
    const shares = Object.entries(backingRowFor(house)?.shares || {}).filter(([kind]) => kind !== 'criminal' && kind !== to).sort((x, y) => y[1] - x[1]);
    const mostly = shares.length ? leader(shares[0][0]) : null;
    const quarrel = mostly && mostly !== power ? list(settlement?.conflicts).find((c) => list(c?.parties).includes(mostly) && list(c?.parties).includes(power)) : null;
    const sum = own.reduce((acc, t) => acc + t.value, 0) / PEOPLE_SCALE
      + (mostly && mostly !== power ? POWERS_PART * powersBond(mostly, power) : 0)
      + (quarrel ? QUARREL[String(quarrel.intensity).toLowerCase()] || QUARREL.moderate : 0)
      + (to === 'own' && mostly === ruler ? RULER_FAVOUR : 0);
    const worst = own.filter((t) => t.value < 0).sort((x, y) => x.value - y.value)[0] || null;
    return {
      house, power, value: Math.max(to === 'own' || !backedByAHouse(power) ? NEVER_STOPS : -1, Math.min(1, sum)),
      tie: worst ? worst.tie : null, quarrel: quarrel && mostly ? [mostly, power] : null,
    };
  };
}

/**
 * THE HOUSES THAT HOLD BACK, power by power, each with the reason the record at hand can name: two people at odds, or two powers in conflict.
 * A house whose reason is not on this record is left out, and so is a ruined one: it holds nothing back.
 * @param {any} settlement
 * @returns {Map<string, Array<{ house: string, tie: Bond['tie'], quarrel: Bond['quarrel'] }>>}
 */
export function heldBackOf(settlement) {
  /** @type {Map<string, Array<{ house: string, tie: Bond['tie'], quarrel: Bond['quarrel'] }>>} */
  const out = new Map();
  const written = list(settlement?.crisisHolds).filter((m) => m && m.house);
  if (!written.length) return out;
  const live = new Set(liveInstitutions(settlement).map((i) => String(i?.name || '')));
  const bondOf = houseBondsOf(settlement);
  for (const m of written) {
    const bond = live.has(m.house) ? bondOf(m.house, m.to, m.crisis) : null;
    if (!bond || !(bond.tie || bond.quarrel)) continue;
    out.set(bond.power, [...(out.get(bond.power) || []), { house: m.house, tie: bond.tie, quarrel: bond.tie ? null : bond.quarrel }]);
  }
  return out;
}
