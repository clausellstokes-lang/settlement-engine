/**
 * domain/seat/wayOfRuling.js: THE ONE ROLL (GOVERNMENT TWO 5). Which power holds the seat follows from the ranking of the
 * powers and from legitimacy; HOW it rules (a crown, an office, a council, an assembly, a steward) is drawn once, by weight,
 * out of that power's own row of the grid (`data/governmentGrid.js`).
 *
 * AT A BIRTH (`wayOfABirth`) the row's five weights are multiplied by the leanings that hold (`leaningsThatHold`: the makeup of
 * the powers, what stands in the place, its past): for each way the product is kept between two fifths and two and a half, an
 * open way never falls under two in a hundred and a closed one stays closed. ONE number is drawn; where the box has two forms
 * the ruler's sex is a second number of the same stream. A government house the maker forced binds the way, whoever holds
 * the seat, and then no way is rolled. The answer and its reasons are stored and never drawn again.
 *
 * IN THE REALM (`rollWayOnce`) a new holder rolls its way once, from its own row, with no leaning.
 *
 * Pure: every draw is a keyed stream of the settlement's own seed, so no other draw moves.
 * @enforced-by tests/domain/seat/wayOfRuling.test.js
 */
import { createPRNG } from '../../kernel/prng.js';
import { detPow } from '../../kernel/detPow.js';
import { GOVERNMENT_HOUSES, WAYS, boxFor, boxHasTwoForms, gridPowerOf, wayRowOf } from '../../data/governmentGrid.js';

/** @typedef {import('../../data/governmentGrid.js').Way} Way */
/** @typedef {import('../../data/governmentGrid.js').GridFacts} GridFacts */
/** @typedef {{ way: Way, share: number, sex: 'male'|'female'|null }} RolledWay
 *   share: where the number fell inside the way it drew (0 to 1), which names the box where two names stand in it */

/**
 * The way five weights give for one number of 0 to 1; null where every weight is 0.
 * @param {ReadonlyArray<number>} weights in the order of WAYS @param {number} n
 * @returns {{ way: Way, share: number } | null}
 */
export function wayAt(weights, n) {
  const total = weights.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return null;
  let left = n * total;
  let last = -1;
  for (let i = 0; i < WAYS.length; i += 1) {
    if (!(weights[i] > 0)) continue;
    if (left < weights[i]) return { way: WAYS[i], share: left / weights[i] };
    left -= weights[i];
    last = i;
  }
  return { way: WAYS[last], share: 1 };
}

/**
 * THE WAY OF A NEW HOLDER (R-14): a power that takes the seat in the Realm rolls its way once, out of its own row and with no
 * leaning, on the stream the settlement's seed and the event name. The caller stores the answer; an undo and a replay read it.
 * @param {{ kind: string, tier: string, seed: string|number, at: string|number, facts?: GridFacts }} from
 *   at: what names the event; facts: what stands in the place (`boxFor`), where the caller knows it
 * @returns {RolledWay | null} null where the power has no row at that size
 */
export function rollWayOnce({ kind, tier, seed, at, facts }) {
  const row = wayRowOf({ kind, tier, facts });
  const rng = createPRNG(`${seed}::way-of-ruling::${at}`);
  const drawn = row && wayAt(row, rng.random());
  if (!drawn) return null;
  const sexed = boxHasTwoForms(boxFor({ kind, tier, ...drawn, facts }));
  return { ...drawn, sex: sexed ? (rng.random() < WOMAN_RULES ? 'female' : 'male') : null };
}

/**
 * THE LEANINGS, in hundredths, in the order of WAYS (100 leans nothing): what each does to the five weights where it holds.
 * @type {Readonly<Record<string, ReadonlyArray<number>>>}
 */
export const WAY_LEANINGS = Object.freeze({
  far_ahead: [150, 130, 70, 65, 100],
  near_equal: [55, 100, 150, 100, 100],
  many_small: [60, 100, 100, 200, 100],
  walls: [115, 115, 100, 80, 100],
  garrison: [120, 120, 100, 75, 100],
  monsters: [125, 130, 100, 60, 100],
  port: [100, 100, 130, 100, 65],
  crossroads: [100, 100, 130, 100, 65],
  wealth: [100, 100, 135, 100, 60],
  tyranny: [30, 100, 145, 220, 100],
  siege_held: [135, 140, 100, 60, 100],
  academy: [100, 100, 160, 100, 100],
  lone_tower: [220, 100, 75, 100, 100],
  magic_disaster: [40, 75, 100, 100, 100],
});
/** The bounds of the roll: the product of a way's leanings, and the least an open way keeps. */
const ROLL_BOUNDS = Object.freeze({ least: 0.4, most: 2.5, open: 0.02 });
/** The bounds of the powers' makeup, as shares: the next power of the holder's weight (far ahead at or under, near equal at or over),
 *  the largest of all the weights together (many small at or under). `whyThisGovernment.js` reads the same three. */
export const MAKEUP_BOUNDS = Object.freeze({ farAhead: 0.4, nearEqual: 0.75, manySmall: 0.255 });
/** How much of a leaning of the past is left: past a hundred years, and past two hundred and fifty. */
const PAST_FADES = Object.freeze({ long: 0.75, longer: 0.5 });
/** Of two forms of one box, how often the ruler is a woman. */
const WOMAN_RULES = 0.5;

/** @typedef {{ key: string, years?: number }} Leaning  years: how long ago, for a leaning of the past */
/** @typedef {{ walls?: boolean, citadel?: boolean, garrison?: boolean, monsters?: boolean, port?: boolean, crossroads?: boolean, wealth?: boolean, academy?: boolean, loneTower?: boolean }} WhatStands */

/**
 * THE MAKEUP OF THE POWERS, one of three or none: far ahead (the next power has two fifths of the holder's weight or less, or
 * no other power counts at all, as in most thorps),
 * many small (five powers or more, the largest at 25.5 in a hundred or less), near equal (the next has three quarters or more).
 * It is read on the powers' OWN weights.
 * @param {number} seat the holder's own weight @param {ReadonlyArray<number>} others every other power's
 * @returns {'far_ahead'|'near_equal'|'many_small'|null}
 */
export function makeupOf(seat, others) {
  const stand = others.filter((n) => n > 0);
  if (!(seat > 0)) return null;
  if (!stand.length) return 'far_ahead';
  const next = Math.max(...stand);
  if (next <= seat * MAKEUP_BOUNDS.farAhead) return 'far_ahead';
  const all = stand.reduce((a, b) => a + b, seat);
  if (stand.length >= 4 && Math.max(seat, next) <= all * MAKEUP_BOUNDS.manySmall) return 'many_small';
  return next >= seat * MAKEUP_BOUNDS.nearEqual ? 'near_equal' : null;
}

/**
 * Every leaning that holds. Walls and a garrison stand in every city and larger place, so there the citadel speaks for both.
 * @param {{ kind: string, tier: string, seat: number, others: ReadonlyArray<number>, stands: WhatStands, past?: ReadonlyArray<Leaning> }} of
 *   past: what the past says (`seat/pastReasons.js :: pastReasonsOf`)
 * @returns {Leaning[]}
 */
export function leaningsThatHold({ kind, tier, seat, others, stands, past = [] }) {
  const large = tier === 'city' || tier === 'metropolis';
  const mages = gridPowerOf(kind) === 'mages';
  const makeup = makeupOf(seat, others);
  /** @type {Array<[string, unknown]>} */
  const plain = [
    ['walls', large ? stands.citadel : stands.walls], ['garrison', !large && stands.garrison], ['monsters', stands.monsters],
    ['port', stands.port], ['crossroads', stands.crossroads], ['wealth', stands.wealth],
    ['academy', mages && stands.academy], ['lone_tower', mages && stands.loneTower && !stands.academy],
  ];
  return [
    ...(makeup ? [{ key: makeup }] : []),
    ...plain.filter(([, holds]) => holds).map(([key]) => ({ key })),
    ...past.filter((r) => mages || r.key !== 'magic_disaster').map(({ key, years }) => ({ key, years })),
  ];
}

/** What a leaning does to one way: the past counts whole for a hundred years, three quarters to 250, half beyond.
 *  @param {Leaning} l @param {number} i @returns {number} */
function factorOf(l, i) {
  const f = (WAY_LEANINGS[l.key]?.[i] ?? 100) / 100;
  const years = l.years ?? 0;
  return years > 250 ? detPow(f, PAST_FADES.longer) : years > 100 ? detPow(f, PAST_FADES.long) : f;
}

/**
 * The odds of the five ways, summing to one, for a row under its leanings.
 * @param {ReadonlyArray<number>} row @param {ReadonlyArray<Leaning>} leanings @returns {number[]}
 */
export function wayOdds(row, leanings) {
  const { least, most, open } = ROLL_BOUNDS;
  const leant = row.map((w, i) => w * Math.min(most, Math.max(least, leanings.reduce((f, l) => f * factorOf(l, i), 1))));
  const total = leant.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return row.map(() => 0);
  const odds = leant.map((w) => w / total);
  const low = odds.map((o) => o > 0 && o < open);
  const kept = odds.reduce((a, o, i) => a + (low[i] ? 0 : o), 0);
  const left = 1 - open * low.filter(Boolean).length;
  return odds.map((o, i) => (low[i] ? open : (o / kept) * left));
}

/** The way a government house the maker forced binds, where it is open to the holder; null where none binds.
 * @param {ReadonlyArray<string>} forced @param {ReadonlyArray<number>} row @returns {Way|null} */
export function wayBoundBy(forced, row) {
  for (const h of forced) {
    const house = Object.hasOwn(GOVERNMENT_HOUSES, h) ? GOVERNMENT_HOUSES[h] : null;
    if (house?.binds && row[WAYS.indexOf(house.way)] > 0) return house.way;
  }
  return null;
}

/**
 * THE WAY OF A BIRTH, once: the row under its leanings, one number, and the ruler's sex where the box has two forms.
 * @param {{ kind: string, tier: string, seed: string|number, leanings: ReadonlyArray<Leaning>, forced?: ReadonlyArray<string>, facts?: GridFacts }} from
 *   forced: the government houses the maker forced
 * @returns {(RolledWay & { bound: boolean }) | null} `bound`: a forced house gave it; null where the power has no row at that size
 */
export function wayOfABirth({ kind, tier, seed, leanings, forced = [], facts }) {
  const row = wayRowOf({ kind, tier, facts });
  if (!row) return null;
  const rng = createPRNG(`${seed}::generatePower::way-of-ruling`);
  const n = rng.random();
  const bound = wayBoundBy(forced, row);
  const drawn = bound ? { way: bound, share: 0 } : wayAt(wayOdds(row, leanings), n);
  if (!drawn) return null;
  const box = boxFor({ kind, tier, ...drawn, facts });
  return {
    ...drawn,
    sex: boxHasTwoForms(box) ? (rng.random() < WOMAN_RULES ? 'female' : 'male') : null,
    bound: bound !== null,
  };
}
