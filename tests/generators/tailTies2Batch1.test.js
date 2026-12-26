/**
 * tests/generators/tailTies2Batch1.test.js — TAIL-TIES-2 batch 1 (the chair's rulings (T6) and (T7) of 2026-11-15 and
 * (T2) / (T3) of 2026-11-14, each vetoable by the owner), collected on births:
 *   (powerSiblings) a seat's own line claims no more than every town holding the seat bears: no "no lord stands over
 *     them" over an occupied hamlet's elders, no headman who "gives the orders" under an occupier.
 *   (T6) THE PAIR'S DIRECTION HAS ONE HOME: a second tie of one kind between the same two cards, drawn the other way
 *     round, is written in the first tie's order (the stored variant carries it: `npcData.js :: REVERSED_TIE`).
 *   (T6) A LINE ABOUT A VOTE NEEDS A RULING BODY: under one ruler the tie keeps its kind, its line resolves in its pool.
 *   (T3) the alliance "against a threat that has since passed" is not drawn while a threat or a war stands; nobody
 *     "from outside the settlement" is met under a siege or a plague.
 *   (T7) the representative cards' spare hook walk reads the crisis: no traveller and no cousin under a siege or plague.
 * NOT pairs: each printed at b8991a936 (the 720 census, by record); each names what prints instead.
 * KEEP pairs: a true print at the base that still prints.
 *
 * @enforced-by npx vitest run tests/generators/tailTies2Batch1.test.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { rulingBodyOf } from '../../src/domain/facts/rulingBody.js';
import { REVERSED_TIE, STRESS_ECONOMIC_EFFECTS, tieIndexOf } from '../../src/data/npcData.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
// RE-PICKED 2026-12-23 (a crisis raises a power of its own, 59e25f41d9; every major power for every settlement, 81215189b0): the lowest town of 400 whose second mentor tie is reversed: r2r-village-24 -> r2r-village-163, r2r-town-236 -> r2r-town-275; under one ruler, found by a plant that lets every line about a council or a vote through: the town where the real gate turns that very tie from the line: r2r-village-3 -> r2r-village-68, r2r-hamlet-5 -> r2r-hamlet-30, r2r-village-8 -> r2r-village-16, r2r-hamlet-33 -> r2r-village-180; a threat stands beside an alliance: r2r-hamlet-12 -> r2r-hamlet-16; the lowest that prints the line: r2r-hamlet-9 -> 12, 21 -> 10, 38 -> 1, r2r-thorp-166 -> r2r-thorp-17
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-hamlet-8 -> r2r-hamlet-109, r2r-village-12 -> r2r-village-16, r2r-hamlet-3 -> r2r-hamlet-5, r2r-village-21 -> r2r-village-8, r2r-hamlet-15 -> r2r-hamlet-7

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's births (`births.mjs :: cfgFor` and `seedcfg.mjs`'s r2s arm), as tailTiesBatch1 holds them. @param {string} seed @param {Record<string, number>} [laws] @returns {any} */
const born = (seed, laws = {}) => {
  const r2r = /^r2r-(\w+)-\d+$/.exec(seed);
  if (r2r) return generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: r2r[1] }), ...laws }, null, { seed, customContent: {} });
  const r2s = /** @type {RegExpExecArray} */ (/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed));
  return generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [r2s[1]], selectedStressesRandom: false, settType: r2s[2] }), ...laws }, null, { seed, customContent: {} });
};
/** @type {Map<string, any>} */
const cache = new Map();
const town = (/** @type {string} */ seed) => { if (!cache.has(seed)) cache.set(seed, born(seed)); return cache.get(seed); };
const ties = (/** @type {any} */ s) => /** @type {any[]} */ (s.relationships || []);
const tieText = (/** @type {any} */ t) => `${t.description} ${t.tension}`;
/** a town whose seat is a government's own power, born under the law before the grid of governments (2026-12-22) */
const older = (/** @type {string} */ seed) => born(seed, { _seatLawVersion: 2 });
const govDesc = (/** @type {any} */ s) => (s.powerStructure?.factions || []).find((/** @type {any} */ f) => f.isGoverning)?.desc;
const hooks = (/** @type {any} */ s) => (s.npcs || []).flatMap((/** @type {any} */ n) => n.plotHooks || []).map((/** @type {any} */ h) => (typeof h === 'string' ? h : h?.text ?? ''));

describe('TAIL-TIES-2 batch 1', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  it('NOT (powerSiblings): the occupied hamlets\' seat lines claim no lord-free elders and no headman\'s orders; KEEP: a free hamlet\'s elders', () => {
    const elders = govDesc(older('r2s-occupied-hamlet-2'));
    // RE-KEYED BY IDENTITY (TAIL-CLOSE-TESTS-C): the powers' DECLARED MOVE a708f0cf (TAIL-POWERS-2 batch 1, P4: under an
    // occupation the seat does not govern; governingStressVignettes.js :: occupiedSeatLine) gives an occupied town's seat line
    // its twin, so both occupied hamlets print it; the NOT arms keep what must not print there
    expect(elders).toBe("The Free Elder Council keeps the seat, but under the occupation nothing it decides stands without the occupiers' approval."); // NAMES-1 (CN1): the article
    expect(elders).not.toMatch(/no lord stands over them/); // anchored: the line above asserts the same line's exact value
    // RE-KEYED 2026-12-25: occupied-hamlet-1 -> 4, the lowest with a headman's house; a Feudal Stewardship keeps the seat of 1 now
    const headman = govDesc(older('r2s-occupied-hamlet-4'));
    expect(headman).toBe("The Headman's Authority keeps the seat, but under the occupation nothing it decides stands without the occupiers' approval."); // NAMES-1 (CN1): the article
    expect(headman).not.toMatch(/gives the orders here/); // anchored: the line above asserts the same line's exact value
    expect(govDesc(older('r2r-hamlet-21'))).toBe('The elders of the hamlet decide things together, and none of them rules alone.');
  });

  it('NOT (T6): the reversed mentor ties no longer say the pair backwards; each second tie is written in the first tie\'s order', () => {
    const NOT = [
      // RE-KEYED 2026-12-25 (a tie follows its people's places, 7b38d8bb43, so no mentor of 800 towns and villages has a second tie the other way round): the
      // lowest three towns with a reversed pair of a kind that gives its two ends different parts, counsel and favour; each base is the pair said backwards
      ['r2r-town-35', 'Deinolochos son of Isidotos takes hard questions to Telesilla daughter of Eukarpos'],
      ['r2r-town-62', "Diarmait the Miller calls on Coileán O'Fogarty most weeks"],
      // RE-KEYED BY THE WRITTEN ORDER (PDF-CURE AR-24, 3079fdeecc, the chair's ruling (a'): a mentor tie is written elder
      // first): the first tie now reads "Cassius Corvinus made Junia Corvinus's career", so the base's line ("Junia Corvinus
      // owes their place to Cassius Corvinus") is the pair said the RIGHT way round; the backwards claim today is its mirror
      ['r2r-town-132', "Ayshūna al-Walīdiyya looks after Nadr ibn al-Dahhān's interests"],
    ];
    const failures = collectSeedFailures(NOT, ([seed, base]) => {
      const s = town(seed);
      expect(ties(s).filter((t) => tieText(t).includes(base)).map(tieText), seed).toEqual([]);
      const byId = new Map((s.npcs || []).map((/** @type {any} */ n) => [n.id, n]));
      const list = ties(s);
      let reversed = 0;
      list.forEach((second, j) => {
        const first = list.slice(0, j).find((t) => t.from === second.to && t.to === second.from && t.archetypeKey === second.archetypeKey);
        if (!first) return;
        reversed += 1;
        const kind = /** @type {any} */ (STRESS_ECONOMIC_EFFECTS)[second.archetypeKey];
        // RE-KEYED BY THE WRITTEN ORDER (PDF-CURE AR-24, 3079fdeecc): the first tie's order is the order it is WRITTEN in (a
        // variant of REVERSED_TIE or more exchanges its two cards; AR-24 may write the first tie so, elder first), and the
        // second tie stores the same written order (was: the second tie always stores REVERSED_TIE, the first never does)
        const writtenOrder = (/** @type {any} */ t) => (t.proseVariant >= REVERSED_TIE ? [t.to, t.from] : [t.from, t.to]);
        const [w0, w1] = writtenOrder(first);
        expect(writtenOrder(second), `${seed}: the second tie stores its order`).toEqual([w0, w1]);
        const i = tieIndexOf(second.proseVariant);
        // written as desc(w0, w1): the first tie's written order
        expect(second.description, seed).toBe(kind.desc(byId.get(w0), byId.get(w1), i));
        expect(second.tension, seed).toBe(kind.tension(byId.get(w0), byId.get(w1), i));
      });
      expect(reversed, `${seed}: a reversed pair still stands (no tie re-drawn)`).toBeGreaterThan(0);
    });
    expectNoSeedFailures(failures, "every reversed mentor town writes its second tie in the first tie's order");
  });

  it('NOT (T6): under one ruler no tie line is about a vote; the tie keeps its kind; KEEP: a ruling body\'s town still prints it', () => {
    const NOT = [
      // RE-KEYED 2026-12-25, the lowest where the line is drawn with its rule lifted: village-11 -> 3, village-180 -> 21
      ['r2r-village-3', 'who cast the single vote that settled', 'peer_rivalry'], ['r2r-village-68', 'who cast the single vote that settled', 'peer_rivalry'],
      // RE-KEYED BY IDENTITY (TAIL-CLOSE-TESTS-C): r2r-hamlet-4 and r2r-village-16 left the case when the powers' declared move
      // d6880513 ("Headman's Authority" only where the roster holds a headman's house) made both an Elder Council's town, so a
      // ruling body stands there. The same tiers, still under one ruler, each holding a mutual_leverage tie (census r2r arm):
      ['r2r-hamlet-30', "'s vote goes to", 'mutual_leverage'], ['r2r-village-16', "'s vote next week.", 'mutual_leverage'],
      ['r2r-hamlet-56', 'they have not lost a vote that mattered', 'wary_alliance'], ['r2r-village-21', 'has voted with', 'old_debt'],
      ['r2r-hamlet-7', 'for a vote against', 'old_debt'], ['r2r-village-3', 'for a vote against', 'old_debt'],
    ];
    const failures = collectSeedFailures(NOT, ([seed, frag, key]) => {
      const s = town(seed);
      expect(rulingBodyOf(s), seed).toBe(false);
      expect(ties(s).filter((t) => tieText(t).includes(frag)).map(tieText), `${seed}: ${frag}`).toEqual([]);
      expect(ties(s).some((t) => t.archetypeKey === key), `${seed}: a ${key} tie still stands`).toBe(true);
      expect(ties(s).filter((t) => /\bvot(?:e|es|ed)\b|\bmajority\b/.test(tieText(t))).map(tieText), seed).toEqual([]);
    });
    expectNoSeedFailures(failures, 'under one ruler no tie line is about a vote and the tie keeps its kind');
    // 2026-11-15 BAR3-PEOPLE-2: RE-KEYED BY IDENTITY: r2r-hamlet-10's "for a vote against" is cast by a card the roster seats in no
    // power (BAR3-PEOPLE batch 1, the chair's P5: a vote only from a seat; it takes its twin there); the same line, the same
    // ruling-body state, from a seated voter: r2r-hamlet-42.
    // RE-KEYED 2026-12-25 to the lowest hamlet a body rules that draws each: 12 -> 41, 10 -> 15, 1 -> 57
    // 2026-12-25 (SLIPS PEOPLE): the vote settled "the last question", since a rival of any trade may have won it and not a contract alone; the same tie of the same town
    // RE-KEYED 2026-12-25 (R1 TIES: a vote is cast by one who sits in the council, and by nobody else): the lowest hamlet where one does, 41 stays, 15 -> 115, 57 -> 86
    // RE-KEYED 2026-12-25 (R2 PERSONS: whoever rules is not after a patron's favour, and does not back openly one whom the hall hunts): the lowest hamlet where neither is so, 41 -> 1098, 86 -> 145, 115 stays
    const kept = collectSeedFailures([['r2r-hamlet-1098', 'who cast the single vote that settled'], ['r2r-hamlet-115', 'for a vote against'], ['r2r-hamlet-145', 'they have not lost a vote that mattered']], ([seed, frag]) => {
      const s = town(seed);
      expect(rulingBodyOf(s), seed).toBe(true);
      expect(ties(s).some((t) => tieText(t).includes(frag)), `${seed}: ${frag}`).toBe(true);
    });
    expectNoSeedFailures(kept, "a ruling body's town still prints its vote line");
  });

  it('NOT (T3): no passed threat while one stands; nobody from outside under a siege; KEEP: the calm alliance', () => {
    // RE-AIMED BY THE NEW KINDS (TIES 3, the owner's order of 2026-12-21): r2r-hamlet-9 (a monster presses) holds no
    // alliance now; r2r-hamlet-10 is the lowest r2r-hamlet with a threat standing and an alliance drawn
    // RE-AIMED 2026-12-24 (RANKS: the final places re-deal who is tied to whom): r2r-hamlet-36 draws no alliance now; r2r-hamlet-9 is the lowest r2r-hamlet a monster
    // presses with an alliance drawn
    const passed = collectSeedFailures(['r2r-thorp-40', 'r2r-city-47', 'r2r-hamlet-16', 'r2r-hamlet-9'], (seed) => {
      const s = town(seed);
      expect(ties(s).filter((t) => /against a threat that has passed|The threat that brought .* is gone/.test(tieText(t))).map(tieText), seed).toEqual([]);
      expect(ties(s).some((t) => t.archetypeKey === 'wary_alliance'), `${seed}: the alliance still stands`).toBe(true);
    });
    expectNoSeedFailures(passed, 'no passed threat is drawn while one stands, and the alliance still stands');
    // RE-AIMED BY THE NEW KINDS (TIES 3): r2r-thorp-13's alliance is now dealt Shared Allegiance; r2r-thorp-8 is the lowest
    // r2r-thorp of 200 that prints the calm alliance's line (no threat stands there)
    // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): r2r-thorp-106 is now the lowest r2r-thorp of 200 that prints the calm line (was r2r-thorp-8)
    expect(ties(town('r2r-thorp-17')).some((t) => tieText(t).includes('joined against a threat that has passed')), 'r2r-thorp-17').toBe(true);
    const outside = collectSeedFailures(['r2s-under_siege-city-0', 'r2s-under_siege-metropolis-0', 'r2s-plague_onset-city-0', 'r2r-thorp-45'], (seed) => {
      expect(hooks(town(seed)).filter((h) => h.includes('someone from outside the settlement') || h.includes('toward a visitor from outside')), seed).toEqual([]);
    });
    expectNoSeedFailures(outside, 'nobody from outside the settlement is met under a siege or a plague');
  });

  it('NOT (T7): the representative cards under a siege or a plague take no traveller and no cousin', () => {
    const failures = collectSeedFailures(['r2s-under_siege-metropolis-2', 'r2s-plague_onset-metropolis-3', 'r2s-under_siege-metropolis-0', 'r2s-under_siege-metropolis-3'], (seed) => {
      const h = hooks(town(seed));
      expect(h.filter((l) => /A traveller passed through asking|A cousin who came to stay|An outsider has offered to buy the best field/.test(l)), seed).toEqual([]);
      expect(h.length, `${seed}: every card still holds a hook`).toBeGreaterThan(0);
    });
    expectNoSeedFailures(failures, 'the representative cards under a siege or a plague take no traveller and no cousin');
  });
});
