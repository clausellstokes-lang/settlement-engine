/**
 * domain/institutions/crisisAnswers.js: IN A CRISIS EACH HOUSE DECIDES FOR ITSELF (the owner, 2026-12-23: "temporarily some or all of the
 * institutions, or the relevant institutions, take their contributions from someplace else and give it to the military").
 *
 * ONE SCORE A HOUSE, and no single part of it decides:
 *   HOW CLOSE its work stands to the crisis (`data/crisisMoves.js`): 2, 1 or 0;
 *   HOW FAR THE PLACE RALLIES, one answer for all its houses, from -1 to 2 (`rallyOf`): what it lacks to meet the crisis, how far its people
 *     hold together (`standingOfPlace`), and one roll. So one besieged town has everybody on its walls, and another its smiths and stables alone;
 *   ITS RELATIONS with the side, from -1 to 1: the partners it trades with (`houseTrade.js`), as far as they stand behind that side or have
 *     joined it already, so that one house draws the next; and, once the place has its people, their ties and the powers' quarrels
 *     (`houseBonds.js`).
 * At a score of 1 the chance is even; each point more or less makes the odds nine times better or worse. The part follows the same score,
 * from a tenth of its backing to a half. A house whose people stand badly enough with that power gives nothing, but one whose work stands
 * close is slowed by it and never stopped.
 *
 * FROM WHOM: from every power it backs, in proportion, but never the part it owes Organized Crime. TO WHOM: the power the crisis calls for,
 * or whoever rules, where the crisis is not their doing: the dice pick, weighed by how close the house's work stands, by its people, and by how
 * far the ruler was trusted before; a crisis with two sides of its own is a pick among three. With several crises a house follows the one
 * that stands closest to it. A house that backs that power whole already, an outlaw house and one of no weight move nothing.
 *
 * THE CALL GOES OUT AGAIN until the power the crisis calls for has its floor (`crisisMoves.js :: hasItsFloor`) or nobody is left to ask: each
 * further call raises every house's score, and draws those with a choice to that power. So it always throws weight, and may stay weaker than
 * the ruler, outgrow them, or take the seat for as long as the crisis lasts.
 * NO CALL THAT IS NOT NEEDED: where two crises call, one of them is taken back if every floor holds without it.
 * ASKED ONCE MORE, after a change, the calls begin where the record has them, and one is made, or taken back, only where a floor is clearly
 * missed or clearly held without it: a power that stands just at its floor does not come and go with a figure's rounding.
 *
 * THE DICE ARE ROLLED ONCE: a house's own numbers, and the place's, are read off the settlement's seed. What every house decided is written
 * on the record (`crisisMoves.js`), and with the crisis it is gone.
 *
 * A CRISIS'S OWN POWER STANDS BY WHAT IT IS GIVEN: where no house moves to it, the one whose work stands closest does.
 *
 * Asked by the forge alone (`generators/power/crisisFigures.js`, `crisisBonds.js`). Pure: no draw, no store, no clock.
 */
import { KEPT_KIND, RULER_KIND, freeOf, risingKinds } from './crisisMoves.js';
import { ALWAYS_BACKED, CRISIS_MOVES, CRISIS_NEED, HOUSE_GROUPS, NEARNESS, NOT_THE_RULERS_DOING } from '../../data/crisisMoves.js';
import { GOVERNMENT_HOUSES } from '../../data/governmentGrid.js';
import { backingRowFor } from '../../data/institutionBacking.js';
import { familyOfInstitution } from '../../data/institutionalCatalog.js';
import { detPow } from '../../kernel/detPow.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { isCriminalInstitution } from '../corruption.js';
import { FORTUNE_LAW_TUNING } from '../fortune/fortuneLaw.js';

/** @typedef {import('../../data/crisisMoves.js').CrisisSide} CrisisSide */
/** @typedef {import('../../data/crisisMoves.js').MoveGrade} MoveGrade */
/** @typedef {import('./crisisMoves.js').HouseMove} HouseMove */
/** @typedef {{ name?: string, category?: string }} HouseRow */

/** @type {ReadonlyMap<string, string>} a family's key -> its group */
const GROUP_OF_FAMILY = new Map(Object.entries(HOUSE_GROUPS).flatMap(([group, keys]) => keys.map((key) => /** @type {[string, string]} */ ([key, group]))));

/** A number from 0 to 1 read off a line: the same line, the same number. @param {string} line @returns {number} */
function unit(line) {
  let h = fnv1a32(line);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000;
}

/** How close a house's work stands to a side. @param {Readonly<CrisisSide>} s @param {string} family @param {string | undefined} group @returns {MoveGrade} */
function gradeOf(s, family, group) {
  const names = (/** @type {ReadonlyArray<string>} */ list) => list.includes(family) || (group !== undefined && list.includes(group));
  return names(s.close) ? 'close' : names(s.touched) ? 'touched' : 'other';
}

const bounded = (/** @type {number} */ v, /** @type {number} */ least, /** @type {number} */ most) => Math.min(most, Math.max(least, v));

/** What a house's score gives: the chance that it moves (even at 1, nine to one at 2), and the least and the most of its backing it moves. */
const chanceAt = (/** @type {number} */ score) => 1 / (1 + detPow(9, 1 - score));
const PART = Object.freeze({ least: 0.1, leastPer: 0.1, leastTop: 0.4, most: 0.2, mostPer: 0.15, mostTop: 0.5 });
const leastAt = (/** @type {number} */ score) => bounded(PART.least + PART.leastPer * score, PART.least, PART.leastTop);
const mostAt = (/** @type {number} */ score) => bounded(PART.most + PART.mostPer * score, PART.most, PART.mostTop);

/** What makes a place rally, and how much each part of it counts. */
const RALLY = Object.freeze({ base: -0.1, need: 0.5, unity: 0.4, luck: 0.5 });
/** What a quarrel counts that is not a high one, what a place counts whose quarrels are not known, how far from that is the whole way, and how hard a need pulls. */
const QUARRELS = Object.freeze({ lesser: 0.5, usual: 0.75, reach: 1.25 });
const NEED_PULL = 1.5;
/** What holds a place together, and how much each part of it counts. */
const UNITY = Object.freeze({ trust: 0.5, small: 0.25, concord: 0.25 });
/** @type {Readonly<Record<string, number>>} */
const SMALL = Object.freeze({ thorp: 1, hamlet: 0.6, village: 0.2, town: -0.2, city: -0.6, metropolis: -1 });

/** How far trade alone carries a house; where a bond stops one; how much a bond pulls towards a side. */
const TRADE_BOND = 0.5;
const BOND_STOPS = -0.6;
const BOND_PULL = 3;
/** How much whoever rules draws the houses that turn to them instead, with a house to rule from and without one; and by how much a full measure of trust multiplies it. */
const RULER_PULL = Object.freeze({ housed: 2.25, bare: 0.75 });
const TRUST_PULL = 3;
/** Each further call raises how far the place rallies by this much; so many calls and nobody is left to ask. */
const CALL = 0.5;
const CALLS = 8;

/**
 * HOW THE PLACE STANDS when the crisis comes, two numbers from -1 to 1.
 *   trust  how content it was with whoever rules before (legitimacy without a crisis is its prosperity's own points; a comfortable place is neither);
 *   unity  how far it holds together: that trust, how small it is, and, once they are made, the quarrels between its powers.
 * @param {{ tier: string, economicState?: { prosperityStanding?: unknown, prosperity?: unknown } | null, conflicts?: ReadonlyArray<{ intensity?: unknown }> | null }} place
 * @returns {{ trust: number, unity: number }}
 */
export function standingOfPlace({ tier, economicState, conflicts = null }) {
  const points = /** @type {Record<string, number>} */ (FORTUNE_LAW_TUNING.standing.prosperityPoints)[String(economicState?.prosperityStanding ?? economicState?.prosperity)] ?? 0;
  const trust = bounded((points - 8) / 12, -1, 1);
  const quarrels = conflicts ? conflicts.reduce((sum, c) => sum + (String(c?.intensity).toLowerCase() === 'high' ? 1 : QUARRELS.lesser), 0) : QUARRELS.usual;
  return { trust, unity: UNITY.trust * trust + UNITY.small * (SMALL[tier] ?? 0) + UNITY.concord * bounded((QUARRELS.usual - quarrels) / QUARRELS.reach, -1, 1) };
}

/**
 * HOW FAR THE PLACE RALLIES in a crisis, from -1 (a few of those it touches) to 2 (everyone who bears no grudge).
 * @param {ReadonlyArray<{ row: { weight: number }, group: string | undefined }>} houses @param {string} type
 * @param {{ seed: unknown, unity: number }} at @returns {number}
 */
export function rallyOf(houses, type, { seed, unity }) {
  const { groups, usual, everyone } = CRISIS_NEED[type] ?? { groups: [], usual: 1 };
  const weigh = (/** @type {typeof houses} */ list) => list.reduce((sum, h) => sum + h.row.weight, 0);
  const all = weigh(houses);
  const held = all > 0 ? weigh(houses.filter((h) => h.group !== undefined && groups.includes(h.group))) / all : 0;
  const need = bounded(NEED_PULL * (1 - held / usual), -1, 1);
  const luck = 2 * unit(`${seed ?? ''}|houses|${type}|rally`) - 1;
  const r = bounded(RALLY.base + RALLY.need * need + RALLY.unity * unity + RALLY.luck * luck, -1, 1);
  return r > 0 && everyone ? 2 * r : r;
}

/**
 * EVERY HOUSE'S ANSWER to the crises that stand. A house that moves nothing of itself is absent; one its bonds hold back is written at nought.
 * @param {ReadonlyArray<HouseRow>} institutions
 * @param {ReadonlyArray<{ type: string }>} crises
 * @param {{ seed: unknown, raised: (type: string) => boolean, unity?: number, trust?: number, stands?: (kind: string) => boolean, partners?: ReadonlyMap<string, readonly string[]>, bond?: (house: string, to: string, crisis: string) => number, enough?: (type: string, moves: ReadonlyMap<string, HouseMove>, leave?: -1 | 0 | 1) => boolean, were?: ReadonlyMap<string, HouseMove> | null }} at
 *   raised: the crisis's own power stands on the list; unity, trust: how the place stands (`standingOfPlace`); stands: a power of the kind stands openly, once the list is made;
 *   partners: who trades with whom; bond: what people and quarrels make of it, -1 to 1; enough: with these answers the power the crisis calls for has its floor (the call goes out again until it does), with some leave either way;
 *   were: the answers as the record has them, where the houses are asked once more
 * @returns {Map<string, HouseMove>} by the house's name
 */
export function crisisMovesOf(institutions, crises, { seed, raised, unity = 0, trust = 0, stands = () => true, partners = new Map(), bond = () => 0, enough = () => true, were = null }) {
  const known = crises.filter((e) => CRISIS_MOVES[e.type]?.length);
  if (!known.length) return new Map();
  const houses = institutions.flatMap((inst) => {
    const name = String(inst?.name || '');
    const row = name ? backingRowFor(name) : null;
    if (!row || !(row.weight > 0) || isCriminalInstitution(inst)) return [];
    const family = String(familyOfInstitution(/** @type {never} */ (inst))?.key || name);
    return [{ name, row, family, group: GROUP_OF_FAMILY.get(family) }];
  });
  const backedKinds = [...new Set(houses.flatMap(({ row }) => Object.entries(row.shares).filter(([kind, v]) => v > 0 && kind !== KEPT_KIND && kind !== 'government').map(([kind]) => kind)))].sort();
  /** @param {{ type: string }} e */
  const sidesOf = (e) => CRISIS_MOVES[e.type].filter((s) => (s.to === 'own' ? raised(e.type) : (!s.alone || !raised(e.type)) && (s.to === 'any' || stands(s.to))));
  const hall = institutions.some((i) => Object.hasOwn(GOVERNMENT_HOUSES, String(i?.name || '')));
  /** What draws a house to whoever rules, where the crisis is not their doing: more, the more they were trusted, and less where they have no house to rule from. @param {string} type */
  const rulerPull = (type) => (NOT_THE_RULERS_DOING.includes(type) && risingKinds(type, raised(type)).length > 0 && stands(RULER_KIND) ? (hall ? RULER_PULL.housed : RULER_PULL.bare) * detPow(TRUST_PULL, trust) : 0);
  const rally = new Map(known.map((e) => [e.type, rallyOf(houses, e.type, { seed, unity })]));
  const byName = new Map(houses.map((h) => [h.name, h]));
  /** @type {Map<string, number>} how often each crisis has called: from the start, or as the record has it */
  const called = new Map(known.map((e) => [e.type, Math.max(0, ...[...(were ? were.values() : [])].flatMap((m) => (m.crisis === e.type ? [m.call ?? 0] : [])))]));
  const calls = (/** @type {string} */ type) => /** @type {number} */ (called.get(type));
  const leave = were ? 1 : 0;
  let moves = ask();
  for (;;) {
    const short = known.filter((e) => calls(e.type) < CALLS && !enough(e.type, moves, leave));
    if (!short.length) break;
    for (const e of short) called.set(e.type, calls(e.type) + 1);
    moves = ask();
  }
  // a call is taken back where every floor that holds would hold without it: a change may have made it needless, or another crisis's later call
  if (were || known.length > 1) for (const { type } of known) while (calls(type) > 0) {
    called.set(type, calls(type) - 1);
    const fewer = ask();
    if (!known.every((e) => (e.type !== type && !enough(e.type, moves, leave)) || enough(e.type, fewer, leave === 1 ? -1 : 0))) { called.set(type, calls(type) + 1); break; }
    moves = fewer;
  }
  return new Map([...moves].map(([house, move]) => [house, calls(move.crisis) > 0 ? { ...move, call: calls(move.crisis) } : move]));

  /** Every house asked once, at the rally that stands. @returns {Map<string, HouseMove>} */
  function ask() {
    /** @type {Map<string, HouseMove>} */
    const moves = new Map();

    // to which side each house would go, and what it scores but for its trade
    const asked = houses.flatMap(({ name, row, family, group }) => {
      /** @type {{ e: { type: string }, sides: Array<{ s: Readonly<CrisisSide>, near: number }>, near: number } | null} */
      let nearest = null;
      for (const e of known) {
        const sides = sidesOf(e).map((s) => ({ s, near: NEARNESS[gradeOf(s, family, group)] }));
        if (!sides.length) continue;
        const near = Math.max(...sides.map((x) => x.near)) + CALL * /** @type {number} */ (called.get(e.type)); // a call that goes out again draws houses from the other crisis too
        if (!nearest || near > nearest.near) nearest = { e, sides, near };
      }
      if (!nearest) return [];
      const { e, sides } = nearest;
      const roll = (/** @type {string} */ what) => unit(`${seed ?? ''}|houses|${e.type}|${name}|${what}`);
      const again = /** @type {number} */ (called.get(e.type));
      const rising = risingKinds(e.type, raised(e.type));
      const pulls = sides.map(({ s, near }) => (1 + 5 * near / 2) * detPow(BOND_PULL, bond(name, s.to, e.type) + (rising.includes(s.to) ? again : 0)));
      const ruler = rulerPull(e.type) * detPow(BOND_PULL, bond(name, RULER_KIND, e.type));
      let at = roll('side') * pulls.reduce((sum, p) => sum + p, ruler) - ruler;
      const loyal = at < 0;
      const { s, near } = loyal ? sides.reduce((x, y) => (y.near > x.near ? y : x)) : sides[pulls.findIndex((p) => (at -= p) < 0)] ?? sides[sides.length - 1];
      const to = loyal ? RULER_KIND : s.to !== 'any' ? s.to
        : backedKinds.filter((kind) => !(row.shares[kind] > 0) && stands(kind)).map((kind) => ({ kind, r: roll(kind) })).sort((x, y) => y.r - x.r)[0]?.kind;
      const from = loyal ? null : s.from ?? null;
      if (!to || !(freeOf(row.shares, to, from) > 0)) return [];
      const people = bounded(bond(name, to, e.type), -1, 1);
      return [{ name, type: e.type, to, from, near, base: near + /** @type {number} */ (rally.get(e.type)) + CALL * again, people, whether: roll('whether'), much: roll('part') }];
    });

    /** The part of a house's trade that is with houses behind its side: those that back that power by their nature, and those that have joined it. */
    const joined = new Map();
    const tradeOf = (/** @type {typeof asked[0]} */ h) => {
      const others = (partners.get(h.name) || []).flatMap((n) => { const o = byName.get(n); return o ? [o] : []; });
      const all = others.reduce((sum, o) => sum + o.row.weight, 0);
      return all > 0 ? TRADE_BOND * others.reduce((sum, o) => sum + o.row.weight * (joined.get(o.name) === `${h.type}|${h.to}` ? 1 : o.row.shares[h.to] || 0), 0) / all : 0;
    };
    const stopped = (/** @type {typeof asked[0]} */ h) => h.people <= BOND_STOPS && h.near < NEARNESS.close;
    /** A close house is never stopped by its bonds: they weigh on its part alone. */
    const scoreOf = (/** @type {typeof asked[0]} */ h, /** @type {number} */ trade, /** @type {number} */ people) => h.base + bounded(trade + people, -1, 1);
    const moving = (/** @type {typeof asked[0]} */ h) => !stopped(h) && h.whether < chanceAt(scoreOf(h, tradeOf(h), h.near === NEARNESS.close ? Math.max(0, h.people) : h.people));
    for (let more = true; more;) { // each round asks those who have not joined again; nobody leaves, so it ends
      const next = asked.filter((h) => !joined.has(h.name) && moving(h));
      for (const h of next) joined.set(h.name, `${h.type}|${h.to}`);
      more = next.length > 0;
    }

    for (const h of asked) {
      const trade = tradeOf(h);
      const plain = scoreOf(h, trade, 0);
      if (!joined.has(h.name) && !(h.people < 0 && h.whether < chanceAt(plain))) continue;
      const held = !joined.has(h.name);
      const part = (/** @type {number} */ score) => Math.round((leastAt(score) + (mostAt(score) - leastAt(score)) * h.much) * 100) / 100;
      const gives = held ? 0 : h.people <= BOND_STOPS ? leastAt(0) : part(scoreOf(h, trade, h.people));
      moves.set(h.name, { crisis: h.type, to: h.to, from: h.from, part: gives, ...(h.people < 0 && gives < part(plain) ? { less: true } : {}) });
    }

    for (const e of known) {
      if (!ALWAYS_BACKED.includes(e.type) || !raised(e.type) || [...moves.values()].some((m) => m.part > 0 && m.crisis === e.type && m.to === 'own')) continue;
      const own = CRISIS_MOVES[e.type].find((s) => s.to === 'own');
      const first = own && houses.filter(({ row }) => freeOf(row.shares, 'own', null) > 0)
        .map((h) => ({ h, r: unit(`${seed ?? ''}|houses|${e.type}|${h.name}|first`), near: NEARNESS[gradeOf(own, h.family, h.group)] }))
        .sort((x, y) => y.near - x.near || y.h.row.weight - x.h.row.weight || y.r - x.r)[0];
      if (first) moves.set(first.h.name, { crisis: e.type, to: 'own', from: null, part: leastAt(first.near) });
    }
    return moves;
  }
}
