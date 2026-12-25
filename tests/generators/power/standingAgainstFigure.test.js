/**
 * standingAgainstFigure.test.js — COHERENCE-POWERS-7 (the cold list REVIEW-W2A-3, MEDIUM #460 #638 #881 #1005 #291 #109
 * #713; the census's pattern 4): A POWER'S STANDING SENTENCE AGREES WITH THE FIGURES THE PAGE PRINTS BESIDE IT.
 *
 * Three causes, one arm each, each red on the tree before its own cure:
 *  (a) "Three powers stand almost level here, and no one leads" was given to the third power whenever it sat within five
 *      of its two neighbours, though the leader stood far clear of them all (City-State Council 39 against 17/13/12,
 *      rw3-metropolis-calm-1). The line is refused where the leader stands clear of the second (factionStanding.js), and
 *      the third power takes its band's own true line: "They are always at the table, but cannot set their own terms."
 *  (b) A density-law rival (`contestsNiche`) is minted as a copy of its host, its host's standing sentence included, and the
 *      settle to the final roster skipped it, so The Garrison Bloc (12) read "The gap between them and Ducal Governorship
 *      (24) is narrow", its host's line (rw3-metropolis-under_siege-1). The rival is settled like any power, from its host's
 *      old sentence to its own (rosterText.js :: settleStandingToRoster).
 *  (c) The settle kept a power's old sentence wherever its rank did not change, though the figures did: the military's "A
 *      slow war with the criminals" (then "the guild") stayed after the density law removed the Thieves' Guild (rw3-metropolis-politically_
 *      fractured-1, rw3-city-wartime-1). A sentence that differs from the final roster's is settled.
 * No draw: the standing table is a pure function of the roster. Births in the reviewer's app shape; literal words.
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): (b) rw3-city-calm-11 -> rw3-metropolis-calm-167: none of rw3-city-calm 0..499 holds a rival that keeps its host's general description under a standing of its own, so the next family the file uses; the host is again Artisans, the rival The Merchant Bloc, both sentences the same
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { annotateFactionStanding } from '../../../src/generators/power/factionStanding.js';

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

/** @param {string} seed */
function born(seed) {
  const m = seed.match(/^rw3-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-\d+$/);
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false,
    selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} });
}
/** The roster by figure, strongest first. @param {any} s */
const byFigure = (s) => [...s.powerStructure.factions].sort((a, b) => (Number(b.power) || 0) - (Number(a.power) || 0));
const LEVEL = 'Three powers stand almost level here, and no one leads';

describe('(a) "no one leads" is refused where a leader stands clear', () => {
  // RE-KEYED BY IDENTITY 2026-11-15 (TAIL-POWERS-B-4, the chair's P31 (4), a declared move): the level powers are those within
  // five of the first AT ITS RUNG; 20/18/16/15 crosses a rung (Significant over Minor) and now takes the band's own line; the
  // level table is 24/22/20/15 (three at Significant)
  it('the table: 39/17/13/12 gives the third power its band\'s own line; 24/22/20/15 keeps the level line; 20/18/16/15 crosses a rung', () => {
    const clear = [{ faction: 'Ruler', power: 39, isGoverning: true }, { faction: 'B', power: 17 }, { faction: 'C', power: 13 }, { faction: 'D', power: 12 }];
    annotateFactionStanding(clear);
    expect(clear[2].desc).toBe('They are always at the table, but cannot set their own terms.');
    const level = [{ faction: 'Ruler', power: 24, isGoverning: true }, { faction: 'B', power: 22 }, { faction: 'C', power: 20 }, { faction: 'D', power: 15 }];
    annotateFactionStanding(level);
    expect(level[2].desc).toContain(LEVEL);
    const acrossRung = [{ faction: 'Ruler', power: 20, isGoverning: true }, { faction: 'B', power: 18 }, { faction: 'C', power: 16 }, { faction: 'D', power: 15 }];
    annotateFactionStanding(acrossRung);
    expect(acrossRung[2].desc).toBe('They are always at the table, but cannot set their own terms.');
  });
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  it('every seed: no power says no one leads beside a leader clear of the second by more than five', () => {
    expectNoSeedFailures(collectSeedFailures(['rw3-metropolis-calm-1', 'rw3-city-infiltrated-1', 'rw3-town-under_siege+famine-1', 'rw3-town-under_siege-1'], (seed) => {
      const s = born(seed);
      const [first, second] = byFigure(s);
      expect(first.power - second.power, 'premise: the leader stands clear').toBeGreaterThan(5);
      expect(s.powerStructure.factions.filter((f) => String(f.desc || '').includes(LEVEL)).map((f) => f.faction)).toEqual([]);
    }), 'every seed: no power says no one leads beside a leader clear of the second by more than five');
  }, 240_000);
});

describe('two powers of one figure: neither says it is ahead of the other', () => {
  const said = (rows, ruler) => { const list = rows.map(([faction, power]) => ({ faction, power, desc: '', isGoverning: faction === ruler })); annotateFactionStanding(list); return Object.fromEntries(list.map((f) => [f.faction, f.desc])); };
  const OF_EACH_OTHER = /The artisans (?:currently carry more|are close behind|are present but)|The merchants consistently outvote|Running close behind the merchants|Ahead of the (?:merchants|religious)|cannot accept it|in the clergy's shadow|The clergy have more say/;
  it('the merchants and the artisans, the clergy and the mages, on the figures the page prints', () => {
    for (const [one, other] of [['Merchants', 'Artisans'], ['Religion', 'Arcane']]) {
      for (const [a, b] of [[24, 24], [6, 6], [14.2, 13.8]]) {
        const cards = said([['Gentry', 40], [one, a], [other, b]], 'Gentry');
        for (const name of [one, other]) expect(cards[name], `${name} at ${a} and ${b}`).not.toMatch(OF_EACH_OTHER);
      }
      const cards = said([['Gentry', 40], [one, 15], [other, 14]], 'Gentry');
      for (const name of [one, other]) expect(cards[name], name).toMatch(OF_EACH_OTHER);
    }
  });
});

describe('(b) a rival of the density law carries its own standing, never its host\'s', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  // 2026-11-18 BAR8-K-WATCH-2 (the chair's BR30 (1)): RE-ANCHORED BY IDENTITY, the same claim. The old anchor, The Garrison Bloc of
  // rw3-metropolis-under_siege-1, left: after rule 14a that rival takes its twin WHOLE (applyDensityLaw.js :: RIVAL_DESC_OF_HOST) and
  // carries no standing at all, so its host's "is narrow" could no longer reach it and the arm was green with the settle's host
  // path cut (`const host = null;` in rosterText.js :: settleStandingToRoster). The path still runs for a rival whose host's
  // description is general to its kind (rivalDescOf gives it none): it is minted with its host's description AND standing, and
  // the settle must give it its own. Here the host's sentence differs from the rival's own settled one, so the host's on the rival
  // is the fault the claim forbids; the anchor is the shared description, present with the path cut or not.
  // RE-PICKED 2026-12-04 BY MEANING (FAITH-CURE AR-13c, the fifteenth chair's rulings of 19:57 and 21:22 UTC): in
  // rw3-metropolis-calm-9 the rival (The Commercial Circle) HOLDS the Grand Council's seat, and the anchor, the host's general
  // description "Merchants trade here in number but carry little weight in how the place is run", is a line the power that
  // holds the seat is no longer told (claimStanding.js :: settleArcaneToPractitioners). Measured before the move: with the
  // settle's host path cut (`const host = null;` in rosterText.js :: settleStandingToRoster) that town's arm stayed GREEN at
  // 44ae1dda5 (the seat law's holder line replaces the rank line either way), so it no longer guarded its claim. The claim moves
  // to a rival that does not hold the seat: rw3-city-calm-11, The Merchant Bloc (a rival of Craft Guilds), which keeps its
  // host's general description and settles its own standing; with the path cut it carries its host's "worth buying" line, and
  // this arm reds.
  // RE-KEYED 2026-12-25: rw3-metropolis-calm-167 -> rw3-city-calm-78, the lowest city whose rival keeps its host's general description under a standing of its own
  // (the city family holds one again); measured: with the settle's host path cut the bloc carries its host's sentence, and this arm reds
  it('rw3-city-calm-78: The Landed Bloc (a rival of Nobility) does not read its host\'s standing sentence', () => {
    const s = born('rw3-city-calm-78');
    const circle = s.powerStructure.factions.find((f) => f.faction === 'The Landed Bloc');
    const host = s.powerStructure.factions.find((f) => f.faction === 'Nobility');
    expect(circle?.contestsNiche, 'premise: the bloc is the density law\'s rival').toBe('Nobility');
    const HOSTS = 'The Merchant oligarchy has more say now: the noble families keep their titles, their land and their precedence, but the money has moved.';
    expect(String(host?.desc), 'premise: the host carries its own standing sentence').toContain(HOSTS);
    expectAbsentWithAnchor(String(circle.desc), HOSTS, 'Landed families increasingly outpaced by merchant capital; they compete for council seats, marriage alliances, and royal appointments to maintain relevance.',
      'the rival keeps its host\'s general description, never its host\'s standing');
    expect(String(circle.desc), 'the rival\'s own settled standing').toContain('They have a say on only a few matters; on everything else they side with whoever will deal with them that week.');
  }, 60_000);
});

describe('(c) a standing settled to the final roster wherever its sentence changes, not only its rank', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  it('every seed: no "slow war with the criminals" where no thieves\' guild stands', () => {
    expectNoSeedFailures(collectSeedFailures(['rw3-metropolis-politically_fractured-1', 'rw3-city-wartime-1'], (seed) => {
    const s = born(seed);
    expect(s.powerStructure.factions.some((f) => /thieves/i.test(f.faction)), 'premise: no thieves\' guild on the roster').toBe(false);
    expect(s.powerStructure.factions.filter((f) => String(f.desc || '').includes('A slow war with the criminals')).map((f) => f.faction)).toEqual([]);
  }), 'every seed: no "slow war with the criminals" where no thieves\' guild stands');
  }, 120_000);
});
