/** @vitest-environment node */
/**
 * tests/domain/voices/voicesRulesHeld.test.js — THE RULES THE BUILD OBEYS THAT NO TEST HELD (S-G1; the chair's ruling V-5 of
 * 2026-11-28, from READER VOICES's mutants on 732fd8451: each case reds on the reader's own mutant of its rule, checked by the
 * builder, each alone). The veil rules (criminal and hideable houses silent) are `tests/security/voicesVeil.test.js`.
 *
 *   ruling 3     a tension card never takes a member of a power it names            mutant `tension-officers-off`
 *   ruling 8     the crisis card speaks first                                       mutant `crisis-not-first`
 *   ruling 9     AS AMENDED BY V-8 (7): the card's own tier first, then an unheard   mutants `variety-off`,
 *                temper on the tab (C dp-city-26: a member signs its power)         `tier-order-off`
 *   the temper   the version is the speaker's stored disposition                    mutant `temper-fixed`
 *   the slots    a version with a slot the card cannot fill is refused              mutant `slot-fill-off`
 *   the liar     the liar's mouth is spent: they say nothing else on the page        mutant `liar-mouth-not-spent`
 *   ruling 6     STRUCK (the chair's ruling V-8 (3)): the floor's give-back was never called on C's and V's 1,800 towns
 *                (counted by execution, both call sites), so it was removed as dead code with its mutant
 *                `floor-no-giveback`; the floor's outcome (a page with a lawful speaker speaks) stays held by
 *                tests/domain/voices/voicePlan.test.js "A THORP's QUIET (ruling 6)"
 *   D-2          an occupier's member is excluded from every card not their own     mutant `D-occupier-anywhere`
 *   (J)          "a body with members and meetings" refuses a card that is no body   mutant `J-body-off`
 *   case 14      an ousted person signs no quote (20:20 UTC)                        mutant `lawful-ousted-4`
 * (Case 13, a veiled face signs no quote, mutant `lawful-no-veil-4`, is `tests/security/voicesVeil.test.js`.)
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { OWNER_AUDIENCE, filled, speakerAdmits, temperOf, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { VOICE_TABS, isLawfulSpeaker } from '../../../src/domain/voices/cardsOf.js';
import { cardAdmits, powerWordHolds } from '../../../src/domain/voices/cardWords.js';
import { VOICES_TUNING } from '../../../src/domain/voices/voicesTuning.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { cardHouseOf } from '../../../src/domain/people/cardPowers.js';
import { declarationAdmits, declarationOf } from '../../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { composeCrisisPage } from '../../../src/domain/crisis/crisisPage.js';
import { STAKE_REASONS } from '../../../src/domain/crisis/crisisCast.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** C's towns, chosen by the builder's probe of C's first 150: liar towns, floor towns, tension towns, occupied towns. */
const TOWNS = /** @type {const} */ ([
  ['dp-metropolis-6', 'metropolis'], ['dp-city-11', 'city'], ['dp-metropolis-12', 'metropolis'], ['dp-metropolis-18', 'metropolis'],
  ['dp-thorp-31', 'thorp'], ['dp-hamlet-32', 'hamlet'], ['dp-hamlet-62', 'hamlet'], ['dp-hamlet-68', 'hamlet'], ['dp-hamlet-80', 'hamlet'],
  ['dp-thorp-103', 'thorp'], ['dp-thorp-109', 'thorp'], ['dp-hamlet-134', 'hamlet'],
  ['dp-city-5', 'city'], ['dp-city-17', 'city'], ['dp-thorp-19', 'thorp'], ['dp-village-3', 'village'], ['dp-town-40', 'town'],
  ['dp-village-5', 'village'], ['dp-city-59', 'city'], ['dp-thorp-81', 'thorp'], ['dp-village-67', 'village'],
  // 2026-12-23 (d2c40b09df, safe or dangerous): dp-village-67 is no longer occupied; dp-village-116, the first village that is, stands beside it
  ['dp-village-116', 'village'],
  // where the liar would be drawn again if their mouth were not spent (the builder's probe of 300 C towns under the mutant)
  ['dp-town-79', 'town'], ['dp-city-70', 'city'], ['dp-town-97', 'town'],
]);
/** @type {Array<{ seed: string, s: Record<string, any>, plan: ReturnType<typeof voicePlanOf> }>} */ const towns = [];
/** @type {Record<string, any> | null} */ let born32 = null; // the witness's record (C dp-city-26 since 2026-12-23; the name kept)
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of TOWNS) {
    const s = pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} });
    towns.push({ seed, s, plan: voicePlanOf(s, { audience: OWNER_AUDIENCE }) });
  }
  // 124e U3 (ruling 124e-5): dp-city-32's Noble Families' card is silent under the born-position card key. RE-AIMED 2026-12-23 (81215189b0, R126 to
  // R132 re-dealt the page): was dp-city-39, whose Nobility's card is silent now; dp-city-26 is the first of the family where the Nobility does not
  // hold the seat (a seat's card is signed by the governed) and its card speaks, six members in the first tier, others behind them
  born32 = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-26', customContent: {} });
}, 300_000);

const ck = (/** @type {any} */ c) => `${c.kind}:${c.id}`;
const ofPower = (/** @type {any} */ n, /** @type {string} */ p) => (n?.memberships || []).some((/** @type {any} */ m) => m.power === p);
const floorPage = (/** @type {any} */ plan) => [...plan.outcome.values()].includes('quote:floor');

describe('ruling 3: a tension card never takes a member of a power it names', () => {
  it('every member of a named power is out of the card, and no tension quote is theirs', () => {
    let named = 0;
    const failures = collectSeedFailures(towns, ({ seed, s, plan }) => {
      const powers = new Set(plan.cards.filter((c) => c.kind === 'power').map((c) => String(c.power)));
      const tensions = Array.isArray(s.history?.currentTensions) ? s.history.currentTensions : [];
      for (const c of plan.cards.filter((x) => x.kind === 'tension')) {
        const t = tensions.find((x) => String(x?.type) === c.label);
        const names = (Array.isArray(t?.factions) ? t.factions : []).map(String).filter((f) => powers.has(f));
        for (const n of s.npcs) {
          if (!names.some((p) => ofPower(n, p))) continue;
          named += 1;
          expect(c.exclude.has(String(n.id)), `${seed}: ${n.name} of ${names.join(', ')} on ${c.id}`).toBe(true);
        }
        const q = plan.quotes.get(ck(c));
        if (q) expect(names.some((p) => ofPower(s.npcs.find((n) => String(n.id) === q.speaker.id), p)), `${seed}: ${c.id}`).toBe(false);
      }
    });
    expectNoSeedFailures(failures, 'ruling 3, every town');
    expect(named, 'the towns hold tensions that name a power with members (the case has teeth)').toBeGreaterThan(0);
  });
});

describe('ruling 8: the crisis card speaks first', () => {
  it('the crisis tab leads, and every crisis card that won a mouth won it before any other card', () => {
    expect(VOICE_TABS[0]).toBe('crisis');
    let led = 0;
    const failures = collectSeedFailures(towns, ({ seed, plan }) => {
      if (floorPage(plan)) return;
      const idx = plan.order.map((k) => k.startsWith('crisis:'));
      const lastCrisis = idx.lastIndexOf(true); const firstOther = idx.indexOf(false);
      if (lastCrisis < 0 || firstOther < 0) return;
      led += 1;
      expect(lastCrisis < firstOther, `${seed}: ${plan.order.join(' > ')}`).toBe(true);
    });
    expectNoSeedFailures(failures, 'ruling 8, every town');
    expect(led, 'pages with a crisis voice and another (the case has teeth)').toBeGreaterThan(2);
  });
});

/**
 * The draw rebuilt from the plan's own pieces, card by card in the page's order: who could have been drawn, and who was.
 * @param {Record<string, any>} s @param {ReturnType<typeof voicePlanOf>} plan
 */
function draws(s, plan) {
  const ctx = /** @type {any} */ (plan.cards).context;
  const facts = factsOf(s);
  const couldSay = (/** @type {any} */ c, /** @type {any} */ n, /** @type {boolean} */ tier0) => c.pools.flatMap((/** @type {string} */ p) => /** @type {any} */ (SAID_LINES)[p] || [])
    .some((/** @type {any} */ l) => {
      if (!speakerAdmits(l.speaker, n, c, ctx, tier0)) return false;
      const v = l.versions[temperOf(n)];
      if (l.ineligible || v.ineligible || !cardAdmits(v, c) || filled(v.text, c.fill) === null) return false;
      return declarationAdmits(declarationOf({ needs: v.needs || [], excludes: v.excludes || [], crisis: v.crisis || [] }), /** @type {any} */ (facts)).admitted;
    });
  /** @type {Map<string, number>} */ const spoken = new Map();
  const liarKey = [...plan.quotes].find(([, q]) => q.liar)?.[0];
  if (liarKey) spoken.set(String(plan.speakers.get(liarKey)), VOICES_TUNING.personCap);
  /** @type {Map<string, Set<string>>} */ const tempersOn = new Map();
  const out = [];
  for (const k of plan.order) {
    const c = plan.cards.find((x) => ck(x) === k);
    const id = String(plan.speakers.get(k));
    const tempers = tempersOn.get(c.tab) || new Set(); tempersOn.set(c.tab, tempers);
    if (k !== liarKey) {
      /** @type {Array<{ id: string, tier: number, temper: string }>} */ const pool = [];
      const seen = new Set();
      c.tiers.forEach((/** @type {any[]} */ people, /** @type {number} */ t) => {
        for (const n of people) {
          const nid = String(n.id);
          if (!isLawfulSpeaker(n) || seen.has(nid) || c.exclude.has(nid) || (spoken.get(nid) || 0) >= VOICES_TUNING.personCap) continue;
          seen.add(nid);
          if (couldSay(c, n, t === 0)) pool.push({ id: nid, tier: t, temper: temperOf(n) });
        }
      });
      const chosen = pool.find((x) => x.id === id);
      out.push({ key: k, pool, chosen, used: new Set(tempers) });
    }
    const npc = s.npcs.find((/** @type {any} */ n) => String(n.id) === id);
    spoken.set(id, (spoken.get(id) || 0) + 1);
    tempers.add(temperOf(npc));
  }
  return out;
}

describe('ruling 9 AS AMENDED BY V-8 (7) (22:14 UTC): the card\'s own tier first, then a temper not yet heard on the tab', () => {
  it('the drawn speaker is of the lowest tier that could speak; within it, a used temper only where no unused one could', () => {
    let checked = 0; let choices = 0; let tierChoices = 0;
    const failures = collectSeedFailures(towns, ({ seed, s, plan }) => {
      if (floorPage(plan)) return;
      for (const d of draws(s, plan)) {
        expect(d.chosen, `${seed} ${d.key}: the drawn speaker could speak`).toBeTruthy();
        checked += 1;
        if (d.pool.length > 1) choices += 1;
        const low = Math.min(...d.pool.map((x) => x.tier));
        if (d.pool.some((x) => x.tier !== low)) tierChoices += 1;
        expect(d.chosen.tier, `${seed} ${d.key}: tier ${d.chosen.tier} drawn while tier ${low} could speak`).toBe(low);
        const fresh = (/** @type {{ temper: string }} */ x) => !d.used.has(x.temper);
        const ofTier = d.pool.filter((x) => x.tier === low);
        if (!fresh(d.chosen)) expect(ofTier.some(fresh), `${seed} ${d.key}: a used temper (${d.chosen.temper}) while an unused of its tier could speak`).toBe(false);
      }
    });
    expectNoSeedFailures(failures, 'the tier, then the variety key, every town');
    expect(checked, 'the draws were rebuilt').toBeGreaterThan(40);
    expect(choices, 'many draws had a choice (the case has teeth)').toBeGreaterThan(20);
    expect(tierChoices, 'draws where a later tier stood beside the first (the tier order has teeth)').toBeGreaterThan(5);
  });

  it('C dp-city-26 (the reader\'s dp-city-32 re-pointed, point 124e U3): the Noble Families\' card is signed by one of its own members, not another power\'s', () => {
    const s = /** @type {Record<string, any>} */ (born32);
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const card = plan.cards.find((c) => c.kind === 'power' && /nobility/i.test(String(c.power)));
    expect(card, 'the Noble Families hold a card').toBeTruthy();
    expect(card?.power, 'the seat is another power\'s').not.toBe(s.powerStructure.governingName); // anchored: the card is found on the line above
    const q = plan.quotes.get(`power:${card?.id}`);
    expect(q, 'the Noble Families\' card speaks').toBeTruthy();
    const signer = s.npcs.find((/** @type {any} */ n) => String(n.id) === q?.speaker.id);
    expect(ofPower(signer, String(card?.power)), `${q?.speaker.name} (${q?.speaker.role}) signs: a member of ${card?.power}`).toBe(true);
  });
});

describe('the temper: the version is the speaker\'s stored disposition', () => {
  it('temperOf reads the disposition, and every quote is in its speaker\'s own temper', () => {
    for (const d of ['welcoming', 'transactional', 'cautious', 'dismissive']) expect(temperOf({ presentation: { disposition: d } })).toBe(d);
    const seen = new Set();
    const failures = collectSeedFailures(towns, ({ seed, s, plan }) => {
      for (const q of plan.quotes.values()) {
        const n = s.npcs.find((/** @type {any} */ x) => String(x.id) === q.speaker.id);
        const stored = n?.presentation?.disposition;
        if (['welcoming', 'transactional', 'cautious', 'dismissive'].includes(stored)) { seen.add(stored); expect(q.speaker.temper, `${seed}: ${q.speaker.name}`).toBe(stored); }
      }
    });
    expectNoSeedFailures(failures, 'the temper, every town');
    expect(seen.size, 'the towns\' speakers hold every temper').toBe(4);
  });
});

describe('the slots: a version with a slot the card cannot fill is refused', () => {
  it('filled refuses an empty slot and fills a known one; no quote prints a slot', () => {
    expect(filled('Nobody would swap {seat} for anyone else.', {})).toBeNull();
    expect(filled('Nobody would swap {seat} for anyone else.', { seat: '' })).toBeNull();
    expect(filled('Nobody would swap {seat} for anyone else.', { seat: 'the Elder Council' })).toBe('Nobody would swap the Elder Council for anyone else.');
    expectNoSeedFailures(collectSeedFailures(towns, ({ seed, plan }) => {
      for (const q of plan.quotes.values()) expect(/[{}]/.test(q.text), `${seed}: ${q.text}`).toBe(false);
    }), 'the slots, every town');
  });
});

describe('the liar: the liar\'s mouth is spent, so they say nothing else on the page', () => {
  it('in every liar town, the liar signs the liar card alone', () => {
    let liars = 0;
    const failures = collectSeedFailures(towns, ({ seed, plan }) => {
      const lk = [...plan.quotes].find(([, q]) => q.liar)?.[0];
      if (!lk) return;
      liars += 1;
      const id = plan.speakers.get(lk);
      expect([...plan.speakers].filter(([, sp]) => sp === id).map(([k]) => k), `${seed}`).toEqual([lk]);
    });
    expectNoSeedFailures(failures, 'the liar, every town');
    expect(liars, 'liar towns (the case has teeth)').toBeGreaterThan(2);
  });
});

describe('D-2: an occupier\'s member is out of every card not their own', () => {
  it('on the occupied towns, every other card excludes every occupier member', () => {
    let occupied = 0;
    const failures = collectSeedFailures(towns, ({ seed, s, plan }) => {
      const occ = new Set(composeCrisisPage(s).flatMap((c) => c.stakes.filter((k) => k.reason === STAKE_REASONS.gainsOccupier).map((k) => String(k.factionId))));
      if (!occ.size) return;
      occupied += 1;
      const people = s.npcs.filter((/** @type {any} */ n) => [...occ].some((p) => ofPower(n, p)));
      for (const c of plan.cards) for (const n of people) {
        const own = (c.kind === 'institution' && cardHouseOf(n) === c.house) || (c.kind === 'person' && String(c.npc?.id) === String(n.id));
        if (!own) expect(c.exclude.has(String(n.id)), `${seed}: ${n.name} on ${ck(c)}`).toBe(true);
      }
    });
    expectNoSeedFailures(failures, 'D-2, every town');
    expect(occupied, 'occupied towns (the case has teeth)').toBeGreaterThan(1);
  });
});

describe('(J): "a body with members and meetings" refuses a card the record calls no one body', () => {
  it('the word holds for a body of its kind, and not for the same kind that is no body', () => {
    expect(powerWordHolds('a body with members and meetings', 'civic', true)).toBe(true);
    expect(powerWordHolds('a body with members and meetings', 'civic', false)).toBe(false);
    expect(cardAdmits({ power: ['a body with members and meetings'] }, { catalogId: null, archetype: 'merchant', body: false })).toBe(false);
    expect(cardAdmits({ power: ['a body with members and meetings'] }, { catalogId: null, archetype: 'merchant', body: true })).toBe(true);
  });
});

describe('V-5 case 14, `lawful-ousted-4` (the chair\'s ruling of 20:20 UTC): an ousted person signs no quote', () => {
  it('every person who signs a quote, marked ousted, signs nothing on the page', () => {
    let ousted = 0;
    const failures = collectSeedFailures(towns, ({ seed, s, plan }) => {
      const signers = new Set([...plan.quotes.values()].map((q) => q.speaker.id));
      if (!signers.size) return;
      const t = structuredClone(s);
      for (const n of t.npcs) if (signers.has(String(n.id))) { n.ousted = true; ousted += 1; }
      const after = voicePlanOf(t, { audience: OWNER_AUDIENCE });
      const signed = [...after.quotes.values()].filter((q) => signers.has(q.speaker.id)).map((q) => `${q.kind}:${q.id} by ${q.speaker.name}`);
      expect(signed, `${seed}: an ousted person signed`).toEqual([]);
    });
    expectNoSeedFailures(failures, 'no ousted person signs, on every town');
    expect(ousted, 'people were ousted (the case has teeth)').toBeGreaterThan(20);
  });
});
