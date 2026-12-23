/**
 * tests/generators/rosterDuplicateDraws.test.js — REVIEW-INTAKE-4 (the chair's ruling): the
 * same secret or the same short goal on two named figures of ONE roster is cured at the DRAW
 * SITES, not filtered after.
 *
 * Every writer of `npc.secret.what` and `npc.goal.short` refuses a text another figure of the
 * roster already holds and falls through its own pool in seed order (the index the seeded roll
 * landed on, then the next row, wrapping), with no further roll; a pool with every row held
 * leaves the figure without one from that writer rather than repeating. The writers: the
 * population draws (`npc/factionLeaderSecret.js`, `npcGenerator.js :: generateNPCGoal`), the
 * coherence overlay's secret (`npcGenerator.js :: generateCrimeLevel`), and the three goal
 * rewriters (`mergeNPCLists`' stress override, `npcStructure.js :: enrichNPCsWithStructure`,
 * `steps/corruptionPass.js`).
 *
 * MEASURED over the 1,000 soak births (`scripts/audit/soak-review/corpus.mjs :: birth`), by the
 * soak's own instrument (`checks.mjs :: rosterDuplicate`, the `coh:roster-duplicate-*` checks):
 * at the parent (the review-intake lane merged onto rung 1's tip, 5fa38798a) 428 rosters
 * carried a repeated secret and 609 a repeated goal.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { rosterDuplicate } from '../../scripts/audit/soak-review/checks.mjs';

const BIRTHS = 1000;
/** @type {{secret: string[], goal: string[]}} */
const offenders = { secret: [], goal: [] };
let rosters = 0;

beforeAll(async () => {
  await ensureLaws();
  for (let i = 0; i < BIRTHS; i++) {
    const { settlement } = birth(i);
    if ((settlement.npcs || []).length >= 2) rosters += 1;
    const secret = rosterDuplicate(settlement.npcs, (npc) => npc?.secret?.what);
    const goal = rosterDuplicate(settlement.npcs, (npc) => npc?.goal?.short);
    if (secret) offenders.secret.push(`soak1k-${i}: "${secret.text}" (${secret.first} · ${secret.second})`);
    if (goal) offenders.goal.push(`soak1k-${i}: "${goal.text}" (${goal.first} · ${goal.second})`);
  }
}, 600_000);

describe('REVIEW-INTAKE-4 — no roster carries one secret or one goal twice', () => {
  it('the corpus is live: the 1,000 births carry rosters of two or more', () => {
    // 2026-11-07 PEOPLE-1 CAST: 101 thorps and hamlets of the 1,000 carry ONE card (a roster with one face-bearing
    // house and no `other` power to mint beside it; the envelope thorp 0–5), measured at the lane's tip; 899 carry
    // two or more (the 952 read at 5f455dcb9 counted the population-step mints of powers the record did not carry).
    // RE-MEASURED 2026-11-12, COHERENCE-POWERS cure (i) (the chair's ruling of 2026-11-11, "ONE PERSON, ONE FACE"): where a
    // house of the town leads, the seat's house bears no face and no seat is minted beside it, so 65 more births (thorps and
    // hamlets whose one house now leads) carry ONE card: 834 carry two or more, measured by this file at the lane's tip.
    // RE-MEASURED 2026-11-12, COHERENCE-POWERS 2B (5915e3af0, the council of a kind): 11 thorps and hamlets drawn as Priestly
    // Guidance with no religious house become Household or Elder Councils; their leader is then a house of the town (the dual
    // hat) and no seat is minted beside it, so they carry ONE card (soak1k-18, -24, -108, -223, -391, -565 and five more):
    // 823 carry two or more, measured by this file at the lane's tip.
    // RE-MEASURED 2026-11-12 (COHERENCE-POWERS-4, by the commit, on this file's own 1,000 births): 823 -> 826 at 97759b837
    // (COHERENCE-POWERS-3 F1, the dual hat does not shrink a place's political mass: soak1k-612, -618, -888 carry a second
    // card), 826 -> 853 at 9bcda8ff6 (the chair's rulings (1) and (2): an occupation seats its occupier and a
    // fractured realm shows two powers, at every size: 27 one-card births, soak1k-37, -48, -108 and 24 more, now
    // carry two cards or more). No birth went the other way. 853 at the lane's tip.
    // RE-MEASURED 2026-11-15, the close of the tail round (TAIL-CLOSE-DOORS-4, the owner's word, 2026-11-15 06:00 UTC, in the
    // chair's chat; record docs/shift-records/2026-11-15-the-close-of-the-tail-round.json): 853 -> 889, measured by this file's
    // own 1,000 births at the golden's tree 8c11f73ea: the round gives a face to every seat of power that had none, so 36 more
    // births carry two cards or more.
    // RE-MEASURED 2026-11-23 (THE FLIP, both birth laws lit): 889 -> 890, measured by this file's own 1,000 births on the
    // lit tree.
    // RE-MEASURED 2026-12-22 (the grid of governments, d55ba39def): 890 -> 950, by this file's own 1,000 births: a crisis's people
    // stand in the cast at every size (R81), so sixty more births carry two cards or more.
    // RE-MEASURED 2026-12-23: 950 -> 960 (a crisis raises a power of its own, 59e25f41d9) -> 998 (every major power for every settlement, a person
    // for each, 81215189b0), by this file's own 1,000 births.
    expect(rosters).toBe(998);
  });

  it('no roster repeats a secret', () => {
    expect(offenders.secret.slice(0, 5), `${offenders.secret.length} of ${BIRTHS} rosters repeat a secret`).toEqual([]);
  });

  it('no roster repeats a short goal', () => {
    expect(offenders.goal.slice(0, 5), `${offenders.goal.length} of ${BIRTHS} rosters repeat a goal`).toEqual([]);
  });
});
