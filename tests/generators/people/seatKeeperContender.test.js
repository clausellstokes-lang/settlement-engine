/**
 * seatKeeperContender.test.js — COHERENCE-POWERS-6 (item 2; THE CHAIR'S RULING OF 2026-11-13, vetoable by the owner): THE
 * KEEPER OF A VACANT SEAT HEADS NO CONTENDER. The lane already drops a keeper's memberships in the claimants' parties by
 * rule (castPowers.js :: keeperLeavesTheClaim); this is the same rule one step on: where a succession leaves the seat
 * empty, the governing power's first keeps it meanwhile and is first of no power the Power tab prints as contesting the
 * seat. The contender is headed by its own next person (a noble body by a noble: item 1), minted and named where the
 * roster has none.
 *
 * Before the cure, at the item-1 tree (e969a75b7 + item 1): 7 of 31 vacancies on the review's 720 and 25 of 194 on the
 * lane's 4,305 (Merchant Guilds 18, Landed Gentry 2, Noble Houses 2, Noble Families 2, Craft Guilds 1).
 *
 * Births through birthConfig with the browser's dials (the review's through DEFAULT_CONFIG, as the census births them),
 * on the review's seeds, the lane's and fresh ones (`pfu-*`); every expected word a literal.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { derivePowerStrata } from '../../../src/domain/dossier/powerStrata.js';
import { seatKeeperOf } from '../../../src/domain/people/seatKeeper.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { faceOfRole, titleForHolder } from '../../../src/data/holderTitleForms.js';

const DIALS = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat',
  nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true,
  magicExists: true, contentProfile: 'grounded',
});
const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const VOID = Object.freeze({ selectedStresses: ['succession_void'], selectedStressesRandom: false });
/** @param {string} settType @param {string} seed @param {boolean} [crisis] @param {boolean} [census] */
const born = (settType, seed, crisis = true, census = false) => generateSettlementPipeline(birthConfig({
  ...(census ? DEFAULT_CONFIG : {}), ...DIALS, settType, ...(crisis ? VOID : {}) }), null, { seed, customContent: {} });

/** The titles of the noble line and the lord's own houses' faces (item 1), literals. */
const NOBLE_FACES = Object.freeze(['the lord', 'the steward', "the lord's appointee", 'the governor', 'the reeve', 'the monarch']);
const NOBLE_BODIES = Object.freeze(['Noble Families', 'Noble Houses', 'Landed Gentry', 'Manor Household', 'Nobility', 'Gentry', 'Manor']);

/** RE-KEYED BY IDENTITY 2026-11-15 (TAIL-CLOSE-PEOPLE-1): TAIL-TITLES K-C's DECLARED MOVE 1036bf94 prints a face in its holder's
 *  form ("the lord" -> "the lady" for a woman; M-1b: the role is that title). The guard reads the card's FACE through the move's
 *  own reader (faceOfRole), and only where the printed title IS that face's holder form, so a wrong word still reds.
 *  @param {any} c */
const faceOf = (c) => { const f = faceOfRole(c); return c && c.title === titleForHolder(f, c.gender) ? f : c?.title; };
/** @param {any} s @param {string} power */
const firstOf = (s, power) => (s.npcs || []).find((c) => (c.memberships || []).some((m) => m.power === power && m.rank === 1)) || null;

/** Every miss of the rule in one birth, as a line. @param {any} s @param {string} key */
function missesOf(s, key) {
  const keeper = seatKeeperOf(s);
  if (!keeper) return [];
  const out = [];
  for (const p of derivePowerStrata(s).powers.filter((x) => x.role === 'contender')) {
    const first = firstOf(s, p.name);
    if (first && first.id === keeper.id) out.push(`${key}: the keeper ${keeper.name} heads ${p.name}, which contests the seat`);
    if (first && NOBLE_BODIES.includes(p.name) && !NOBLE_FACES.includes(faceOf(first))) out.push(`${key}: ${p.name} is faced by ${first.title}`);
  }
  return out;
}

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('COHERENCE-POWERS-6 item 2: the keeper of a vacant seat heads no contender', () => {
  it('the review\'s seven keepers and the lane\'s', () => {
    const census = [['village', 'r2r-village-57', false], ['town', 'r2s-succession_void-town-0', true], ['city', 'r2s-succession_void-city-2', true],
      ['metropolis', 'r2s-succession_void-metropolis-0', true], ['metropolis', 'r2s-succession_void-metropolis-1', true],
      ['metropolis', 'r2s-succession_void-metropolis-2', true], ['metropolis', 'r2s-succession_void-metropolis-3', true]];
    const lane = [['town', 'rvf-succession_void-town-4'], ['metropolis', 'rvf-succession_void-metropolis-4'], ['hamlet', 'l2-succession_void-hamlet-15'],
      ['village', 'l2-succession_void-village-11'], ['town', 'l2-succession_void-town-3'], ['city', 'l2-succession_void-city-3']];
    const misses = [...census.map(([t, seed, crisis]) => missesOf(born(t, seed, crisis, true), seed)).flat(),
      ...lane.map(([t, seed]) => missesOf(born(t, seed), seed)).flat()];
    expect(misses).toEqual([]);
  });

  // RE-PICKED BY THE PREMISE (the flip, 2026-11-23, CLOSE-5 F-SEAT): lit, Landed Gentry no longer contests the seat of
  // rvf-succession_void-town-4 (its keeper heads it, which the rule allows: the arm above passes there); town-63 is the
  // lowest of its family (of 200, lit) whose keeper is a member of Landed Gentry while Landed Gentry contests the seat (the
  // premise's own predicate), and its keeper's title is the lit birth's value (was "the lord's appointee", at town-4)
  // RE-AIMED 2026-12-22 (the grid of governments): no keeper of the family is a member of a contending noble power any more, so the
  // rule is read on r2s-succession_void-city-2, whose keeper is a member of the contending Merchants, and the noble power's lord on
  // rvf-succession_void-town-8, the lowest of its family whose Gentry contests the seat (was rvf-succession_void-town-63, both in one)
  // RE-KEYED 2026-12-25: r2s-succession_void-city-2 -> 5, the lowest city of the family whose keeper is a member of a contending power: in city-2 the Merchants contest
  // no seat today (the ranks follow what each institution gives, 7b38d8bb4)
  it('the contender keeps its people: the keeper of r2s-succession_void-city-5 stays a member of the Merchants and heads them no longer; a lord leads the Gentry that contests', () => {
    const s = born('city', 'r2s-succession_void-city-5', true, true);
    const contenders = (/** @type {any} */ town) => derivePowerStrata(town).powers.filter((x) => x.role === 'contender').map((x) => x.name);
    const keeper = seatKeeperOf(s);
    expect(keeper?.title).toBe('the senior guild master');
    expect(contenders(s)).toContain('Merchants');
    const held = (keeper?.memberships || []).find((m) => m.power === 'Merchants');
    expect(held, 'the keeper stays a member of the body his house backs').toBeTruthy();
    expect(held?.rank, 'the keeper heads no contender').not.toBe(1);
    expect(firstOf(s, 'Merchants'), 'somebody else heads it').toBeTruthy();
    const gentry = born('town', 'rvf-succession_void-town-8');
    expect(contenders(gentry)).toContain('Gentry');
    expect(faceOf(firstOf(gentry, 'Gentry'))).toBe('the lord');
  });

  it('on fresh succession births at every size', () => {
    // RE-AIMED 2026-12-23 (every major power for every settlement, 81215189b0): a small place holds powers its few people cannot each
    // head, and where nobody else stands in one its rung stays with the keeper (domain/seat/rulerOfOnePower.js, the rule's own word):
    // five births, named here; everywhere else the keeper heads no contender
    // RE-AIMED 2026-12-24 (RANKS B: nobody leads two powers): such a power has no first now and prints its line, so the keeper heads none anywhere
    const misses = []; const alone = [];
    for (const t of TIERS) for (let i = 0; i < 8; i += 1) {
      const seed = `pfu-void-${t}-${i}`; const s = born(t, seed); const keeper = seatKeeperOf(s);
      for (const miss of missesOf(s, seed)) {
        const power = / heads (.+), which contests the seat$/.exec(miss)?.[1];
        const members = (s.npcs || []).filter((c) => (c.memberships || []).some((m) => m.power === power));
        if (power && members.length === 1 && members[0].id === keeper?.id) alone.push(`${seed}: ${power}`); else misses.push(miss);
      }
    }
    expect(misses).toEqual([]);
    expect(alone).toEqual([]);
    const thorp = born('thorp', 'pfu-void-thorp-0');
    const own = seatKeeperOf(thorp)?.memberships.find((m) => m.power === 'Merchants');
    expect([own?.rank, firstOf(thorp, 'Merchants')], 'NOT VACUOUS: the keeper is still a member of a body with nobody else').toEqual([2, null]);
  }, 300000);
});
