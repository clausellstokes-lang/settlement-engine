/**
 * Join harness — the conflicts address seam (Wave 6 #1).
 *
 * generatePopulation provides `conflicts`, and assembleSettlement wrote them
 * ONLY top-level — but four readers expect powerStructure.conflicts (aiLayer,
 * dailyLifeLogic, and the generate-narrative edge function the owner deploys
 * separately). Every prompt was conflict-blind.
 *
 * The repair is two-sided: assembleSettlement dual-writes conflicts onto
 * powerStructure, AND the in-repo readers prefer the top-level write (so
 * pre-fix saves ground correctly too). This harness pins both sides against
 * a real pipeline run.
 */

import { describe, test, expect } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { extractFullContext } from '../../src/generators/aiLayer.js';
import { extractSettlementContext } from '../../src/components/new/dailyLifeLogic.js';
import { generateConflicts } from '../../src/generators/powerGenerator.js';
import { GUARD_TALLY_HOOK, GUARD_TALLY_HOOK_ROTA_TWIN, UNPAID_GUARD_HOOK, UNPAID_GUARD_HOOK_PAID_TWIN, UNPAID_GUARD_HOOK_ROTA_TWIN, buildConflictPlotHooks, gravityOf } from '../../src/generators/power/conflicts.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { quarrelKindOf } from '../../src/data/readyLines/quarrels.js';
import { guardPayOf } from '../../src/domain/facts/guardPay.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { clearActiveRng, setActiveRng } from '../../src/kernel/rngContext.js';

const gen = (config, seed) =>
  generateSettlementPipeline(config, null, { seed, customContent: {} });

const BASE_CFG = {
  settType: 'town',
  culture: 'germanic',
  tradeRouteAccess: 'road',
  monsterThreat: 'frontier',
};

// Scan a fixed seed list for a settlement whose roster actually surfaced
// conflicts — otherwise "dual-written" would be indistinguishable from
// "both empty". Deterministic: fixed list, first hit wins.
const findConflictFixture = () => {
  for (const seed of ['conflicts-1', 'conflicts-2', 'conflicts-3', 'conflicts-4', 'conflicts-5']) {
    const s = gen(BASE_CFG, seed);
    if ((s.conflicts || []).length > 0) return s;
  }
  return null;
};

describe('join: conflicts live at BOTH addresses after assembly', () => {
  test('powerStructure.conflicts mirrors the top-level write', () => {
    const s = findConflictFixture();
    expect(s, 'no settlement with conflicts found in seed list').toBeTruthy();
    expect(Array.isArray(s.powerStructure?.conflicts)).toBe(true);
    expect(s.powerStructure.conflicts).toEqual(s.conflicts);
  });

  test('a conflict-free settlement still carries the (empty) dual-write', () => {
    const s = gen(BASE_CFG, 'conflicts-1');
    expect(Array.isArray(s.powerStructure?.conflicts)).toBe(true);
  });
});

describe('behavior: the prompt extractors actually see the conflicts', () => {
  test('aiLayer and dailyLifeLogic ground the same non-empty conflict list', () => {
    const s = findConflictFixture();
    expect(s).toBeTruthy();

    // The REAL conflict shape is { parties, issue, stakes, desc, … } —
    // mapping only description/type was a second layer of the same blindness.
    const expected = s.conflicts
      .slice(0, 3)
      .map(c => c.desc || c.description || c.issue || c.type)
      .filter(Boolean);
    expect(expected.length).toBeGreaterThan(0);

    expect(extractFullContext(s).conflicts).toEqual(expected);
    expect(extractSettlementContext(s).conflicts).toEqual(expected);
  });

  test('legacy saves (top-level only, no dual-write) still ground', () => {
    const s = findConflictFixture();
    expect(s).toBeTruthy();
    // Strip the dual-write to simulate a pre-fix save.
    const { conflicts: _dropped, ...psWithout } = s.powerStructure;
    const legacy = { ...s, powerStructure: psWithout };
    expect(extractFullContext(legacy).conflicts.length).toBeGreaterThan(0);
  });
});

/**
 * GS-2 ONE FACTION SET (chair ruling on G-SEAMS S2, ODQ §934.101). The power factions are the
 * factions: `factions[]` groups the roster by each NPC's POWER affiliation and mints no second
 * name, and a conflict is two POWER factions grounded in a rival or enemy tie that crosses them.
 * A town with no such tie has no conflict row.
 */
const GS2_SEEDS = ['gs2-a', 'gs2-b', 'gs2-c', 'gs2-d', 'gs2-e', 'gs2-f'];
const GS2_CFGS = [
  { settType: 'city', culture: 'germanic', tradeRouteAccess: 'road', monsterThreat: 'frontier' },
  BASE_CFG,
];

describe('GS-2: one faction set, the power factions', () => {
  test('every factions[] name and every conflict party is a power-faction name', () => {
    let conflicts = 0;
    const strays = [];
    for (const cfg of GS2_CFGS) for (const seed of GS2_SEEDS) {
      const s = gen(cfg, seed);
      const power = new Set((s.powerStructure?.factions || []).map((f) => f.faction));
      for (const f of s.factions || []) if (!power.has(f.name)) strays.push(`${seed} group ${f.name}`);
      for (const c of s.conflicts || []) {
        conflicts += 1;
        for (const p of c.parties || []) if (!power.has(p)) strays.push(`${seed} party ${p}`);
      }
    }
    expect(conflicts, 'the sweep surfaced no conflict at all').toBeGreaterThan(0);
    expect(strays).toEqual([]);
  });

  test('factions[] groups the roster by each NPC\'s own power affiliation', () => {
    // Collected, not asserted inline (seedLoopTotality, cure lane T13): every seed runs and
    // the two rosters carry the true count.
    const misfiled = [];
    const miscounted = [];
    for (const seed of GS2_SEEDS) {
      const s = gen(GS2_CFGS[0], seed);
      for (const f of s.factions || []) {
        for (const m of f.members || []) if (m.factionAffiliation !== f.name) misfiled.push(`${seed} ${m.name}`);
      }
      const grouped = (s.factions || []).reduce((n, f) => n + (f.members || []).length, 0);
      const affiliated = (s.npcs || []).filter((n) => n.factionAffiliation).length;
      if (grouped !== affiliated) miscounted.push(`${seed}: ${grouped} grouped vs ${affiliated} affiliated`);
    }
    expect(misfiled).toEqual([]);
    expect(miscounted, 'every affiliated NPC sits in exactly one group').toEqual([]);
  });

  // SET TO THE NEW TRUTH (the owner's word of 2026-12-25: a conflict stems from people at odds in its two powers, the higher ranked
  // first, a tense tie among them): it held a tie of type rival or enemy under each conflict, a person's home read by rank.
  test('each conflict stands between two powers with people at odds across them, one a side', () => {
    let seen = 0;
    const ungrounded = [];
    // read here without the code under test: the side is the power a person leads, else the power their institution gives most to
    // set to the chair's ruling of 2026-12-25: an old debt and money on account are no strain
    const TENSE = ['gov_mil_friction', 'mutual_leverage', 'secret_between', 'econ_crim_exploitation', 'gov_econ_dependence', 'family_complication'];
    const atOdds = (r) => r.covert !== true && (['rival', 'enemy'].includes(r.type) || TENSE.includes(r.archetypeKey));
    const sideOf = (n, a, b) => {
      const ms = (n?.memberships || []).filter((m) => m && typeof m.power === 'string');
      const leads = (p) => ms.some((m) => m.power === p && m.rank === 1);
      if (leads(a) !== leads(b)) return leads(a) ? a : b;
      const home = ms.reduce((best, m) => (best === null || (Number(m.share) || 0) > (Number(best.share) || 0) ? m : best), null)?.power;
      return home === a || home === b ? home : null;
    };
    for (const seed of GS2_SEEDS) {
      const s = gen(GS2_CFGS[0], seed);
      const people = new Map((s.npcs || []).map((n) => [n.id, n]));
      for (const c of s.conflicts || []) {
        seen += 1;
        const [a, b] = c.parties;
        const tie = (s.relationships || []).some((r) => {
          const [x, y] = [sideOf(people.get(r.from), a, b), sideOf(people.get(r.to), a, b)];
          return atOdds(r) && x && y && x !== y;
        });
        if (a === b || !tie) ungrounded.push(`${seed} ${a} / ${b}`);
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(ungrounded).toEqual([]);
  });
});

describe('GS-2: generateConflicts pairs power factions across people at odds', () => {
  // RE-KEYED (PEOPLE-3 HOOKS, 2026-11-07): the conflicts pair over the POWERS
  // (`powerStructure.factions` rows), each person's side read from its memberships, never over
  // the NPC grouping. Three powers; Ida and Jon share one (Jon is second in it, and his house gives
  // it more than it gives the council, so it is his home).
  // SET TO THE NEW TRUTH (the standing law of 2026-12-24 reads a home by the share, and the owner's word of 2026-12-25 a side by the
  // power a person leads, else their home): the cast holds its shares, and Jon is second where two had stood first in one power.
  const powers = () => [{ faction: 'Town Council' }, { faction: 'Merchant Guilds' }, { faction: 'Military/Guard' }];
  const cast = [
    { id: 'a', name: 'Ada', memberships: [{ power: 'Town Council', rank: 1, share: 1 }] },
    { id: 'i', name: 'Ida', memberships: [{ power: 'Merchant Guilds', rank: 1, share: 1 }] },
    { id: 'j', name: 'Jon', memberships: [{ power: 'Town Council', rank: null, share: 0.3 }, { power: 'Merchant Guilds', rank: 2, share: 0.7 }] },
    { id: 'm', name: 'Mara', memberships: [{ power: 'Military/Guard', rank: 1, share: 1 }] },
    { id: 'n', name: 'Ned', memberships: [{ power: 'Military/Guard', rank: null, share: 1 }] },
  ];
  const groups = powers;
  const seeded = (seed, body) => {
    const previous = setActiveRng(createPRNG(seed));
    try { return body(); } finally { clearActiveRng(previous); }
  };

  test('a town whose rivalries never cross two factions has no conflict row', () => {
    const rels = [
      { from: 'i', to: 'j', type: 'rival' },
      { from: 'a', to: 'm', type: 'ally' },
    ];
    expect(seeded('gs2-none', () => generateConflicts(groups(), rels, {}, [], cast))).toEqual([]);
  });

  // SET TO THE NEW TRUTH (the owner's word of 2026-12-25): it held the pair with the most ties first and the gravity from the count
  // of ties; the pair whose people at odds stand highest comes first now, and the gravity is read from their places.
  test('the pairs with people at odds become the conflicts, the best places first, the gravity from the places', () => {
    const rels = [
      { from: 'j', to: 'm', type: 'rival' },
      { from: 'm', to: 'j', type: 'rival' },
      { from: 'a', to: 'i', type: 'rival' },
    ];
    // NOT VACUOUS: some seed deals both conflicts; the merchants and the guard have the more ties, and stood first before
    const both = ['gs2-pairs', 'gs2-pairs-1', 'gs2-pairs-2', 'gs2-pairs-3', 'gs2-pairs-4', 'gs2-pairs-5', 'gs2-pairs-6', 'gs2-pairs-7']
      .map((seed) => seeded(seed, () => generateConflicts(groups(), rels, {}, [], cast))).find((list) => list.length === 2);
    expect(both).toBeTruthy();
    // the two who lead their powers: first, and high
    expect(both[0].parties).toEqual(['Town Council', 'Merchant Guilds']);
    expect(both[0].intensity).toBe('high');
    // a second against a first, rivals, one pair: moderate
    expect(both[1].parties).toEqual(['Merchant Guilds', 'Military/Guard']);
    expect(both[1].intensity).toBe('moderate');
    expect(both[1].desc).toContain('are in moderate conflict over');
  });

  // SET TO THE CHAIR'S RULING of 2026-12-25: the tie speaks both ways (enemies a step up, a tense tie a step down) and nothing is counted
  test('the gravity: by the places of the two at odds, enemies one step up, a tense tie one step down, held between low and high', () => {
    const pair = (ranks, standing) => gravityOf({ ties: 1, best: { ranks, standing } });
    // two who lead their powers
    expect(pair([1, 1], 'enemies')).toBe('high');
    expect(pair([1, 1], 'rivals')).toBe('high');
    expect(pair([1, 1], 'tense')).toBe('moderate');
    // both among the first three
    expect(pair([2, 3], 'enemies')).toBe('high');
    expect(pair([1, 3], 'rivals')).toBe('moderate');
    expect(pair([2, 3], 'tense')).toBe('low');
    // a minor figure on a side
    expect(pair([4, 2], 'enemies')).toBe('moderate');
    expect(pair([1, 4], 'rivals')).toBe('low');
    expect(pair([4, 4], 'tense')).toBe('low');
    // nothing is counted: a second pair at odds, or many ties, move no step
    expect(gravityOf({ ties: 9, count: 5, best: { ranks: [2, 3], standing: 'tense' } })).toBe('low');
    expect(gravityOf({ ties: 9, count: 5, best: { ranks: [4, 4], standing: 'rivals' } })).toBe('low');
    // a pair of powers that a rival or enemy tie crosses by its people's homes while nobody stands at odds by their places: as before
    expect(gravityOf({ ties: 1, best: null })).toBe('moderate');
    expect(gravityOf({ ties: 2, best: null })).toBe('high');
    // a minor figure in a made conflict: the sentence says low
    const low = ['gs2-low', 'gs2-low-1', 'gs2-low-2'].map((seed) => seeded(seed, () => generateConflicts(groups(), [{ from: 'n', to: 'a', type: 'rival' }], {}, [], cast)))[0];
    expect(low.map((c) => [c.parties.join(' / '), c.intensity])).toEqual([['Town Council / Military/Guard', 'low']]);
    expect(low[0].desc).toContain('are in low conflict over');
  });

  test('a grouping row is never a party: only a power on the roster pairs (PEOPLE-3 HOOKS)', () => {
    // RE-KEYED (MERGE-234: the union of lanes 3 and 4): the ties are directed `from`/`to` (PEOPLE-4 TIES, R-P7)
    const rels = [{ from: 'i', to: 'x', type: 'rival' }, { from: 'i', to: 'm', type: 'rival' }];
    // 'x' belongs to a name no power row carries (a stale grouping's name): its tie grounds nothing
    const withStranger = [...cast, { id: 'x', name: 'Xan', factionAffiliation: 'The Old Grouping' }];
    const conflicts = seeded('gs2-powers', () => generateConflicts(groups(), rels, {}, [], withStranger));
    // liveness: the real crossing still pairs
    expect(conflicts.map((c) => c.parties.join(' / '))).toEqual(['Merchant Guilds / Military/Guard']);
  });
});

// THE CHAIR'S POINT 11 of 2026-12-25: where nobody is paid for the watch (the village's own rota), the quarrel over the guard's cost speaks of
// no month's wages and no tally of costs; each of its two hooks has a twin there, in place
describe('the quarrel over the guard\'s cost, where the watch is an unpaid rota', () => {
  const hookOf = (line, pay) => buildConflictPlotHooks({ name: 'Military' }, { name: 'Merchants' }, { issue: 'The cost of keeping the guard', hooks: [line] }, { criminalEffective: 0 }, {}, null, pay)[0];
  test('each hook of the row has its twin there; a guard short of pay keeps both lines, a guard paid in full its own twin', () => {
    expect([UNPAID_GUARD_HOOK, GUARD_TALLY_HOOK].every((line) => /\S/.test(line))).toBe(true);
    expect(hookOf(UNPAID_GUARD_HOOK, 'unpaid')).toBe(UNPAID_GUARD_HOOK_ROTA_TWIN);
    expect(hookOf(GUARD_TALLY_HOOK, 'unpaid')).toBe(GUARD_TALLY_HOOK_ROTA_TWIN);
    expect(new Set([UNPAID_GUARD_HOOK, GUARD_TALLY_HOOK, UNPAID_GUARD_HOOK_PAID_TWIN, UNPAID_GUARD_HOOK_ROTA_TWIN, GUARD_TALLY_HOOK_ROTA_TWIN]).size).toBe(5);
    for (const pay of ['short', null]) expect([hookOf(UNPAID_GUARD_HOOK, pay), hookOf(GUARD_TALLY_HOOK, pay)]).toEqual([UNPAID_GUARD_HOOK, GUARD_TALLY_HOOK]);
    expect([hookOf(UNPAID_GUARD_HOOK, 'full'), hookOf(GUARD_TALLY_HOOK, 'full')]).toEqual([UNPAID_GUARD_HOOK_PAID_TWIN, GUARD_TALLY_HOOK]);
  });
  test('a village whose only watch is the rota prints one of the two, never the wages line (r2r-village-11)', async () => {
    await loadGenerationLawPayloads();
    const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
    const born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'village' }), null, { seed: 'r2r-village-11', customContent: {} });
    // RE-KEYED 2026-12-25 (R1 CRISIS: a matter is one that both sides could claim, so the village's quarrel was dealt another): the maker gives its two powers this one, by the one door
    const issue = 'The cost of keeping the guard';
    const answer = applyTownChange({ id: 'save-1', settlement: born }, { kind: 'set-quarrel', id: CARD_KINDS.conflict.idOf(born.conflicts[0]), from: 'Artisans', to: 'Military', about: quarrelKindOf(issue), take: issue });
    expect(answer.ok, 'the premise: the two may quarrel over it').toBe(true);
    const village = answer.town.settlement;
    expect(guardPayOf(village), 'the premise: nobody is paid for the watch').toBe('unpaid');
    const quarrels = [village.conflicts, village.powerStructure.conflicts].map((home) => home.filter((c) => c.issue === 'The cost of keeping the guard'));
    expect(quarrels.map((home) => home.length), 'the premise: the quarrel stands in both homes').toEqual([1, 1]);
    for (const [quarrel] of quarrels) {
      expect(quarrel.plotHooks).toHaveLength(1);
      expect([UNPAID_GUARD_HOOK_ROTA_TWIN, GUARD_TALLY_HOOK_ROTA_TWIN]).toContain(quarrel.plotHooks[0]);
    }
    const page = JSON.stringify(village);
    for (const line of [UNPAID_GUARD_HOOK, GUARD_TALLY_HOOK]) expect(page.includes(line), line).toBe(false);
  }, 120_000);
});
