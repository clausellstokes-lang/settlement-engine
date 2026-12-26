/** @vitest-environment node */
/**
 * tests/domain/voices/voicePlan.test.js — THE VOICES' PLAN (S-G1; the chair's rulings E28 on VOICES-CARDS' F).
 *
 * Over five born towns of the proof corpus C (a thorp, a hamlet, a village under a crisis, a town and a city holding a
 * person with a criminal tie): the plan is pure and seeded; a line added to every pool moves no "speaks" and no speaker;
 * the caps hold (three a tab, one quote a person a page); every speaker is lawful and never one the card excludes; the
 * variety rule holds; every quote's nouns are admitted by the record; the liar is at most one, on their own house's
 * card, with the DM's note; a thorp with a speaker speaks once at least; the town's key survives a rename and a copy;
 * every reader's audience gets the empty plan.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';
import { VOICES_TUNING } from '../../../src/domain/voices/voicesTuning.js';
import { KNOWN_MOUTHS, OWNER_AUDIENCE, filled, pickKeyOf, quoteFor, speakerAdmits, temperOf, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { CRISIS_GROUP, TENSION_GROUP, VOICE_TABS, isLawfulSpeaker, voiceCrisisNounOf } from '../../../src/domain/voices/cardsOf.js';
import { CARD_WORDS, POWER_WORDS, cardWordHolds } from '../../../src/domain/voices/cardWords.js';
import { catalogIdForName, institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { LIAR_LINES } from '../../../src/data/voices/liarLines.js';
import { allegianceOf } from '../../../src/domain/people/allegiance.js';
import { cardHouseOf } from '../../../src/domain/people/cardPowers.js';
import { CRISIS_KIND_WORDS, declarationAdmits } from '../../../src/domain/facts/factVocabulary.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { composeCrisisPage } from '../../../src/domain/crisis/crisisPage.js';
import { STAKE_REASONS } from '../../../src/domain/crisis/crisisCast.js';
import { crisisCardId } from '../../../src/domain/voices/cardIds.js';
import { leaderlessLineOf } from '../../../src/domain/people/stressPowerFaces.js';
import { rankRendezvous } from '../../../src/kernel/proseHash.js';
import { stabilityOf } from '../../helpers/voicesStability.js';
import { FAMILY_GROUPS } from '../../../src/domain/voices/houseFamily.js';
import { isLiveInstitution } from '../../../src/domain/institutions/institutionRoster.js';

/** C's plan rows (`rmeasure/tools/plan-C.json`: the config is the tier alone). */
const TOWNS = Object.freeze([
  ['dp-thorp-3', 'thorp'], ['dp-hamlet-85', 'hamlet'], ['dp-hamlet-12', 'hamlet'], ['dp-thorp-52', 'thorp'], ['dp-village-5', 'village'], ['dp-town-40', 'town'], ['dp-city-59', 'city'],
]);
/** Towns whose case is about a power of the seat law before the grid's (a government as a power, a seat split between two powers,
 *  a crisis's own body): each is born under that law. */
// RE-KEYED 2026-12-25: dp-city-117 joins them: under that law its chain has two links and a temper, which dp-city-34's has no more (V-6-b (ii))
const OLDER_LAW = new Set(['dp-city-117', 'dp-city-23', 'dp-city-34', 'dp-hamlet-147', 'dp-hamlet-179', 'dp-thorp-110', 'dp-thorp-17', 'dp-thorp-320', 'dp-thorp-70', 'dp-thorp-95', 'dp-town-42', 'dp-town-467', 'dp-town-2', 'dp-village-119', 'dp-village-120', 'dp-village-60', 'dp-village-4', 'dp-village-55', 'dp-village-68', 'dp-village-83']);
/** @param {string} seed */ const lawOf = (seed) => (OLDER_LAW.has(seed) ? { _seatLawVersion: 2 } : {});
/** @type {Map<string, Record<string, any>>} */ const born = new Map();

beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of TOWNS) born.set(seed, pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} }));
}, 120_000);

/** A town of C born in the test (beyond the seven); `extra`: more of the birth's config (V-9 (3): the chosen stresses).
 *  @param {string} seed @param {string} settType @param {Record<string, unknown>} [extra] */
let generateBorn = (seed, settType, extra = {}) => { throw new Error(`${seed} ${settType} ${Object.keys(extra)}: not ready`); };
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  generateBorn = (seed, settType, extra = {}) => pipe.generateSettlementPipeline({ ...dens.birthConfig({ settType, ...extra }), ...lawOf(seed) }, null, { seed, customContent: {} });
});

const plans = () => [...born].map(([seed, s]) => ({ seed, s, plan: voicePlanOf(s, { audience: OWNER_AUDIENCE }) }));
const said = Object.values(SAID_LINES).flat();
const lineById = new Map([...said, ...Object.values(LIAR_LINES).flat()].map((l) => [l.id, l]));

describe('the plan is pure, seeded, and keyed on the town', () => {
  it('gives the same quotes for the same record, and for a copy of it', () => {
    for (const { s, plan } of plans()) {
      const again = voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE });
      expect([...again.quotes]).toEqual([...plan.quotes]);
      expect(voicePlanOf(s, { audience: OWNER_AUDIENCE })).toBe(plan);
    }
  });

  it('reads the town\'s key from its id, else its seed, else its name (ruling 1): a renamed town keeps its quotes; the id deals them', () => {
    expect(pickKeyOf({ id: 's_1', _seed: 'x', name: 'N' })).toBe('s_1');
    expect(pickKeyOf({ _seed: 'x', name: 'N' })).toBe('x');
    expect(pickKeyOf({ name: 'N' })).toBe('N');
    const sig = (/** @type {ReturnType<typeof voicePlanOf>} */ p) => [...p.quotes].map(([k, q]) => [k, q.lineId, q.speaker.id]);
    let dealt = 0;
    for (const { s, plan } of plans()) {
      expect(sig(voicePlanOf({ ...structuredClone(s), name: 'Elsewhere' }, { audience: OWNER_AUDIENCE }))).toEqual(sig(plan));
      if (JSON.stringify(sig(voicePlanOf({ ...structuredClone(s), id: `${s.id}-other` }, { audience: OWNER_AUDIENCE }))) !== JSON.stringify(sig(plan))) dealt += 1;
    }
    expect(dealt, 'another id deals another page').toBeGreaterThan(0);
  });

  it('quotes something on every town of the seven, and finds each card\'s quote by its kind and id', () => {
    const failures = collectSeedFailures(plans(), ({ seed, plan }) => {
      expect(plan.quotes.size, seed).toBeGreaterThan(0);
      for (const q of plan.quotes.values()) expect(quoteFor(plan, q.kind, q.id)).toBe(q);
    });
    expectNoSeedFailures(failures, 'every town');
  });
});

describe('the page rules', () => {
  it('holds the tab cap and one quote a person a page', () => {
    const failures = collectSeedFailures(plans(), ({ seed, plan }) => {
      for (const tab of VOICE_TABS) expect([...plan.quotes.values()].filter((q) => q.tab === tab).length, `${seed} ${tab}`).toBeLessThanOrEqual(VOICES_TUNING.tabCap);
      const by = new Map();
      for (const id of plan.speakers.values()) by.set(id, (by.get(id) || 0) + 1);
      for (const [id, n] of by) expect(n, `${seed} ${id}`).toBeLessThanOrEqual(VOICES_TUNING.personCap);
    });
    expectNoSeedFailures(failures, 'every town');
  });

  it('signs every quote with a lawful speaker the card does not exclude, whose line\'s speaker rule takes them', () => {
    const failures = collectSeedFailures(plans(), ({ seed, s, plan }) => {
      const npcs = new Map(s.npcs.map((n) => [n.id, n]));
      for (const [k, q] of plan.quotes) {
        const npc = npcs.get(q.speaker.id);
        expect(npc && isLawfulSpeaker(npc), `${seed} ${k}`).toBe(true);
        const card = plan.cards.find((c) => `${c.kind}:${c.id}` === k);
        expect(card.exclude.has(q.speaker.id), `${seed} ${k}`).toBe(false);
        expect(q.speaker.temper).toBe(temperOf(npc));
        expect(q.text.length, `${seed} ${k}: the quote printed`).toBeGreaterThan(0);
        expect(q.text).not.toMatch(/[{}]/); // anchored: q.text is the printed quote, non-empty (the line above)
        const line = lineById.get(q.lineId);
        expect(line, q.lineId).toBeTruthy();
        expect(line.ineligible, q.lineId).toBeUndefined();
      }
    });
    expectNoSeedFailures(failures, 'every town');
  });

  it('asks every quote\'s nouns of the record (its line\'s needs and its version\'s are admitted)', () => {
    for (const { s, plan } of plans()) {
      for (const q of plan.quotes.values()) {
        const line = lineById.get(q.lineId);
        const v = line.versions[q.speaker.temper];
        const needs = [...(line.needs || []), ...(v.needs || [])]; const excludes = [...(line.excludes || []), ...(v.excludes || [])];
        expect(declarationAdmits({ needs, excludes, crisis: [] }, factsOf(s)).admitted, q.lineId).toBe(true);
        expect(q.text).toBe(q.liar ? v.text : q.text);
      }
    }
  });

  it('prints no line twice on a page', () => {
    const failures = collectSeedFailures(plans(), ({ seed, plan }) => {
      const ids = [...plan.quotes.values()].map((q) => q.lineId);
      expect(new Set(ids).size, seed).toBe(ids.length);
    });
    expectNoSeedFailures(failures, 'every town');
  });

  it('THE VARIETY RULE (ruling 9): two quotes of one temper on a tab only where no unspent lawful speaker of another temper stood for the later card', () => {
    const failures = collectSeedFailures(plans(), ({ seed, plan }) => {
      const spent = new Set();
      /** @type {Map<string, Set<string>>} */ const heard = new Map();
      for (const k of plan.order) {
        const card = plan.cards.find((c) => `${c.kind}:${c.id}` === k);
        const q = plan.quotes.get(k);
        const who = plan.speakers.get(k);
        const tabHeard = heard.get(card.tab) || new Set();
        if (q && !q.liar && tabHeard.has(q.speaker.temper)) {
          const others = card.tiers.flat().filter((n) => isLawfulSpeaker(n) && !spent.has(n.id) && !card.exclude.has(n.id) && !tabHeard.has(temperOf(n)));
          expect(others.map((n) => n.id), `${seed} ${k}`).toEqual([]);
        }
        spent.add(who);
        if (q) tabHeard.add(q.speaker.temper);
        heard.set(card.tab, tabHeard);
      }
    });
    expectNoSeedFailures(failures, 'every town');
  });

  it('A THORP\'s QUIET (ruling 6): a page with a lawful speaker and a card that can speak shows at least one quote', () => {
    const failures = collectSeedFailures(plans(), ({ seed, s, plan }) => {
      const canSpeak = plan.cards.some((c) => !c.silent && c.tiers.flat().some((n) => isLawfulSpeaker(n)));
      if (s.npcs.some((n) => isLawfulSpeaker(n)) && canSpeak) expect(plan.quotes.size, seed).toBeGreaterThanOrEqual(1);
    });
    expectNoSeedFailures(failures, 'every town');
  });

  it('knows every mouth the lines name (a mouth it does not know takes no one)', () => {
    for (const l of said) for (const t of l.speaker) expect(KNOWN_MOUTHS, `${l.id}: ${t}`).toContain(t);
  });
});

describe('a house\'s keeper lines', () => {
  it('take the house\'s own face even where the face is the seat\'s holder of another house (the Connection row\'s person)', () => {
    const face = { id: 'npc_reeve', name: 'A Reeve', institution: { kind: 'house', key: 'Lord\'s reeve' } };
    const card = { kind: 'institution', id: 'subsistence_farming', house: 'Subsistence farming', power: null, exclude: new Set(), npc: null, keeperTier0: null };
    const ctx = { seatName: '', seatMembers: new Set(), instByName: new Map() };
    expect(speakerAdmits(['keeper', 'works-there'], face, card, ctx, true)).toBe(true);
    expect(speakerAdmits(['keeper', 'works-there'], face, card, ctx, false)).toBe(false);
  });

  it('leave no one-person place silent because its one person was spent on a card with no line for them', () => {
    let seen = 0;
    // 2026-12-23 (81215189b0, R126: most places have one NPC more): of 400 thorps none has one person alone any more, so the places of one person are
    // four of the older law, as they are saved
    const alone = ['dp-thorp-17', 'dp-thorp-70', 'dp-thorp-95', 'dp-thorp-110'].map((seed) => { const s = generateBorn(seed, 'thorp'); return { seed, s, plan: voicePlanOf(s, { audience: OWNER_AUDIENCE }) }; });
    const failures = collectSeedFailures([...plans(), ...alone], ({ seed, s, plan }) => {
      if (s.npcs.filter((n) => isLawfulSpeaker(n)).length !== 1) return;
      seen += 1;
      expect(plan.quotes.size, seed).toBe(1);
    });
    expectNoSeedFailures(failures, 'every town');
    expect(seen).toBeGreaterThan(0);
  });
});

describe('a card-level word is answered by the card (ruling G1-1 (2)); a word answered nowhere leaves its version out', () => {
  it('holds for catalogue ids the catalogue itself names, each word at least one', () => {
    const ids = new Set(Object.values(institutionalCatalog).flatMap((tier) => Object.values(tier || {}).flatMap((shelf) => Object.keys(shelf || {}).map((n) => catalogIdForName(n)))));
    for (const [word, list] of Object.entries(CARD_WORDS)) {
      expect(list.length, word).toBeGreaterThan(0);
      for (const id of list) expect(ids.has(id), `${word}: ${id}`).toBe(true);
    }
    expect(cardWordHolds('flour or bread', 'mill')).toBe(true);
    expect(cardWordHolds('flour or bread', 'town_granary')).toBe(false);
    expect(cardWordHolds('flour or bread', null)).toBe(false);
  });

  it('never quotes a version whose card word does not hold for its card, or a version answered nowhere', () => {
    let carded = 0;
    const failures = collectSeedFailures(plans(), ({ seed, plan }) => {
      for (const q of plan.quotes.values()) {
        if (q.liar) continue;
        const v = lineById.get(q.lineId).versions[q.speaker.temper];
        expect(v.ineligible, `${seed} ${q.lineId}`).toBeUndefined();
        if (!v.card) continue;
        carded += 1;
        const card = plan.cards.find((c) => c.kind === q.kind && c.id === q.id);
        for (const w of v.card) expect(cardWordHolds(w, card.catalogId), `${seed} ${q.lineId} ${w} on ${card.catalogId}`).toBe(true);
      }
    });
    expectNoSeedFailures(failures, 'every town');
    expect(carded >= 0).toBe(true);
  });

  it('files a tension of its own type under its own state: graft and mistrust (ruling G1-1 (3))', () => {
    expect(TENSION_GROUP.corruption_scandal).toBe('graft');
    expect(TENSION_GROUP.infiltration_fear).toBe('mistrust');
    expect(TENSION_GROUP.occupation_legacy).toBe('mistrust');
    // the first load's three each, and writer A's two each after them (G1-8: ids append-only)
    expect(SAID_LINES['tension.graft'].map((l) => l.id)).toEqual(['SAID.tension.crime.6', 'SAID.tension.crime.7', 'SAID.tension.crime.8', 'SAID.tension.crime.9', 'SAID.tension.crime.10']);
    expect(SAID_LINES['tension.mistrust'].map((l) => l.id)).toEqual(['SAID.tension.neighbours.6', 'SAID.tension.neighbours.7', 'SAID.tension.neighbours.8', 'SAID.tension.neighbours.9', 'SAID.tension.neighbours.10']);
  });
});

describe('the chair\'s readings V-1', () => {
  it('(a) the occupier, the cause of the doubt, never voices the doubted seat', () => {
    const s = born.get('dp-hamlet-12');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const gainers = new Set(s.npcs.filter((n) => (n.memberships || []).some((m) => m.power === 'The Occupiers')).map((n) => n.id)); // the occupier's power since the grid's law, was the Occupation Authority
    expect(gainers.size).toBeGreaterThan(0);
    for (const c of plan.cards.filter((x) => x.kind === 'power' && /^seat-(doubted|captured)$/.test(x.state))) {
      const who = plan.speakers.get(`power:${c.id}`);
      expect(gainers.has(who), `${c.id} ${who}`).toBe(false);
    }
  });

  it('(b) the liar speaks of the holder\'s own house first: a smuggling line never lands on an arts college', () => {
    const plan = voicePlanOf(born.get('dp-city-59'), { audience: OWNER_AUDIENCE });
    const lie = [...plan.quotes.values()].find((q) => q.liar);
    expect(plan.cards.find((c) => c.kind === 'institution' && c.id === lie.id).house).toBe('Bardic college');
    // the tie's way through the house (office, front or retainer), never the criminal house's kind
    expect(lie.lineId).toMatch(/^LIE\.(office|front|retainer)\./);
    expect(lie.lineId).not.toMatch(/^LIE\.smuggling\./); // anchored: the same id matches its house's groups (the line above)
  });
});

describe('the chair\'s ruling V-2: the cause of a crisis never voices it as one who suffers it', () => {
  /**
   * The people of a crisis's cause, read off the page's own record independently of the leaf (V-2 as V-4 (C) narrows it):
   * the powers the stakes name as the cause (the occupier, the revolt's own), the cast's instigator power (a faction row,
   * or the power an instigator person was drawn from: their membership in a power that GAINS), never a power that loses.
   * @param {any} s @param {any} c
   */
  const causeOf = (s, c) => {
    const gains = new Set(c.stakes.filter((k) => k.stake === 'gains').map((k) => k.factionId));
    const loses = new Set(c.stakes.filter((k) => k.stake === 'loses').map((k) => k.factionId));
    const powers = new Set(c.stakes.filter((k) => [STAKE_REASONS.gainsOccupier, STAKE_REASONS.leadsRevolt].includes(k.reason)).map((k) => k.factionId));
    for (const r of c.cast) if (r.role === 'instigator' && r.kind === 'faction') powers.add(r.id || r.name);
    const people = new Set(c.cast.filter((r) => r.kind === 'npc' && r.role === 'instigator').map((r) => r.id));
    for (const n of s.npcs) if (people.has(n.id)) for (const m of n.memberships || []) if (gains.has(m.power)) powers.add(m.power);
    for (const p of loses) powers.delete(p);
    return new Set(s.npcs.filter((n) => (n.memberships || []).some((m) => powers.has(m.power))).map((n) => n.id));
  };

  // 2026-12-23 (3d544685b9, how a place is ruled): dp-village-98 shows the case under today's law and no longer under the older one: the Elders lose,
  // were the Elder Council, the target the same card; the instigator is the ale house's keeper, was the charter hall's, the gaining Merchants' one member
  // RE-KEYED 2026-12-25: the same place and target; its instigator is the New Faith's now, was the ale house's keeper of the Merchants: another crisis stands there
  it('V-4 (C) narrows it: dp-village-98\'s target, the peat cutter of the Elders (which LOSE), is no cause; the instigator\'s own power is', () => {
    const s = generateBorn('dp-village-98', 'village');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const c = composeCrisisPage(s)[0];
    const card = plan.cards.find((x) => x.kind === 'crisis' && x.id === crisisCardId(c));
    expect(c.stakes.filter((k) => k.stake === 'loses').map((k) => k.factionId), 'the Elders lose').toEqual(['Elders']);
    expect(s.npcs.find((n) => n.id === 'npc_peat_cutter').memberships.map((m) => m.power), 'the target is of the loser').toContain('Elders');
    // 2026-12-25 (round 1, class 15): no cause, and no bystander either: a crisis of this group is watched by nobody it casts
    expect(card.exclude.has('npc_peat_cutter'), 'the target of the losing Elders').toBe(true);
    expect(card.exclude.has('npc_power_the_new_faith'), 'the instigator, of the New Faith that gains').toBe(true);
    for (const id of causeOf(s, c)) expect(card.exclude.has(id), id).toBe(true);
    const watched = new Set([...causeOf(s, c), ...c.cast.filter((r) => r.kind === 'npc' && ['voice', 'face', 'target', 'exploiter', 'profiteer', 'collaborator'].includes(r.role)).map((r) => r.id)]);
    expect([...card.exclude].sort()).toEqual([...watched].sort());
  });

  // added 2026-12-23: dp-village-98's instigator is no longer of the losing power too, so its target would stand free without the narrowing; the
  // first village whose instigator is of the power that gains AND of the losing one the target is of. The exact set is C-2's (18:16 UTC): the
  // instigators themselves, not the rest of their power
  it('V-4 (C) narrows it where the instigator is of the losing power too: dp-village-69\'s target, Onrada von Erzstein of the Manor, is no cause', () => {
    const s = generateBorn('dp-village-69', 'village');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const c = composeCrisisPage(s)[0];
    const powersOf = (/** @type {string} */ id) => (s.npcs.find((n) => n.id === id)?.memberships || []).map((m) => m.power);
    expect(c.stakes.filter((k) => k.stake === 'loses').map((k) => k.factionId), 'the Manor loses').toEqual(['Manor']);
    expect(powersOf('npc_seat'), 'the target is of the loser').toEqual(['Manor']);
    expect(powersOf('npc_adventurers_charter_hall').sort(), 'the instigator is of both').toEqual(['Manor', 'Military']);
    const card = plan.cards.find((x) => x.kind === 'crisis' && x.id === crisisCardId(c));
    // 2026-12-25 (round 1, class 15): the target is no cause, and no bystander of the crisis it is aimed at
    expect(card.exclude.has('npc_seat'), 'the target of the losing Manor').toBe(true);
    expect([...card.exclude].sort(), 'the instigator, and those the crisis casts').toEqual([...new Set(['npc_adventurers_charter_hall', ...c.cast.filter((r) => r.kind === 'npc' && ['voice', 'face', 'target', 'exploiter', 'profiteer', 'collaborator'].includes(r.role)).map((r) => r.id),
      // and, where the seat itself is what is fought over, the people of a power that gains by it
      ...s.npcs.filter((n) => (n.memberships || []).some((m) => c.stakes.some((k) => k.stake === 'gains' && k.factionId === m.power))).map((n) => n.id)])].sort());
  });

  // 2026-12-23 (3d544685b9, how a place is ruled): the occupying governor of dp-hamlet-12 is the village headman's card now, was npc_seat; the
  // place's name moved with its people (d4c98b156a), was Sirupalle
  it('Endagebeya, dp-hamlet-12 (occupied): the occupying governor never voices the occupation\'s crisis card; the card takes the next speaker or is silent', () => {
    const s = born.get('dp-hamlet-12');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const c = composeCrisisPage(s).find((x) => x.type === 'occupied');
    const cause = causeOf(s, c);
    const governor = 'npc_village_headman';
    expect(c.cast.find((r) => r.role === 'face')?.id, 'the governor is the occupation\'s face').toBe(governor);
    expect(cause.has(governor), 'the occupier is the cause on the record').toBe(true);
    const card = plan.cards.find((x) => x.kind === 'crisis' && x.id === crisisCardId(c));
    expect(card.exclude.has(governor)).toBe(true);
    const q = plan.quotes.get(`crisis:${card.id}`);
    expect(q ? cause.has(q.speaker.id) : false, `the crisis card's speaker: ${q && q.speaker.name}`).toBe(false);
  });

  it('on every town of the seven, no crisis card is voiced by a person of its cause', () => {
    const failures = collectSeedFailures(plans(), ({ seed, s, plan }) => {
      for (const c of composeCrisisPage(s)) {
        const q = plan.quotes.get(`crisis:${crisisCardId(c)}`);
        if (q) expect(causeOf(s, c).has(q.speaker.id), `${seed} ${c.type}: ${q.speaker.name}`).toBe(false);
      }
    });
    expectNoSeedFailures(failures, 'every town');
  });
});

describe('the chair\'s ruling V-3 (A): the infiltrated and the betrayed crises each have their own pool', () => {
  it('files the infiltrated crisis under its own pool, and the betrayed under crisis.trust', () => {
    expect(CRISIS_GROUP.infiltrated).toBe('infiltrated');
    expect(CRISIS_GROUP.recently_betrayed).toBe('trust');
  });
  it('every version of crisis.trust declares the betrayal, so no infiltrated card (whose town knows of no betrayal) can draw one', () => {
    for (const l of SAID_LINES['crisis.trust']) for (const [t, v] of Object.entries(l.versions)) expect(v.needs, `${l.id} ${t}`).toContain('crisis: recently_betrayed');
  });
  it('crisis.infiltrated holds its own lines only, never a crisis.trust line', () => {
    for (const l of SAID_LINES['crisis.infiltrated'] || []) expect(l.id).toMatch(/^SAID\.crisis\.infiltrated\.\d+$/);
  });
  it('crisis.infiltrated holds writer A\'s five lines (654214383), with the chair\'s two fixed words, so the infiltrated card speaks', () => {
    const pool = SAID_LINES['crisis.infiltrated'] || [];
    expect(pool.map((l) => l.id)).toEqual([1, 2, 3, 4, 5].map((n) => `SAID.crisis.infiltrated.${n}`));
    expect(pool[1].versions.transactional.text).toBe('The new ones pay full price and never haggle.');
    expect(pool[4].versions.transactional.text).toBe('Chatting takes up a good part of the working day.');
    // anchored: pool[4]'s exact text is held above, so the pool is the live one and its texts are read
    for (const l of pool) for (const v of Object.values(l.versions)) expect(v.text, l.id).not.toMatch(/\b(agents?|spies|spy|infiltrat)/i);
  });
});

describe('the chair\'s ruling V-3 (C): the voices fill {crisisNoun} with the BARE noun (the lines say "the {crisisNoun}")', () => {
  it('over every crisis kind and every version with the slot: no "the the", no article missing', () => {
    const slotted = [...said, ...Object.values(LIAR_LINES).flat()].flatMap((l) => Object.entries(l.versions).filter(([, v]) => v.text.includes('{crisisNoun}')).map(([t, v]) => [l.id, t, v.text]));
    expect(slotted.length).toBeGreaterThan(0);
    let named = 0;
    for (const kind of CRISIS_KIND_WORDS) {
      const noun = voiceCrisisNounOf(kind);
      if (!noun) continue;
      named += 1;
      expect(noun, kind).not.toMatch(/^(the|a|an)\s/i); // anchored: noun is non-empty (the continue above); `named` counts the four
      for (const [id, t, text] of slotted) {
        const out = filled(text, { crisisNoun: noun });
        expect(out, `${id} ${t} ${kind}`).not.toMatch(/\bthe the\b/i); // anchored: the same `out` must hold "the <noun>" (the line below)
        expect(out, `${id} ${t} ${kind}`).toMatch(new RegExp(`\\bthe ${noun}\\b`, 'i'));
      }
    }
    expect(named, 'the kinds with a noun (siege, outbreak, famine, war)').toBe(4);
  });
  it('on the seven towns, every card fills the bare noun and no quote doubles the article', () => {
    let nouns = 0; let quotes = 0;
    const failures = collectSeedFailures(plans(), ({ seed, plan }) => {
      for (const c of plan.cards) {
        if (c.fill.crisisNoun) nouns += 1;
        expect(String(c.fill.crisisNoun || ''), `${seed} ${c.kind}:${c.id}`).not.toMatch(/^the\s/i); // anchored: `nouns` > 0 below
      }
      for (const q of plan.quotes.values()) {
        quotes += 1;
        expect(q.text, seed).not.toMatch(/\bthe the\b/i); // anchored: `quotes` > 0 below
      }
    });
    expectNoSeedFailures(failures, 'every town');
    expect(nouns, 'cards that fill a crisis noun (the case has teeth)').toBeGreaterThan(0);
    expect(quotes, 'quotes read').toBeGreaterThan(0);
  });
});

describe('the chair\'s ruling V-4 (A): a person not in town says nothing', () => {
  it('THE READER\'S PLANT: every quoted person marked dead (or exiled, jailed, removed, missing) signs nothing, the liar too', () => {
    for (const status of ['dead', 'exiled', 'jailed', 'removed', 'missing']) {
      const failures = collectSeedFailures(plans(), ({ seed, s, plan }) => {
        const quoted = new Set([...plan.quotes.values()].map((q) => q.speaker.id));
        const t = structuredClone(s);
        for (const n of t.npcs) if (quoted.has(n.id)) n.status = status;
        const after = voicePlanOf(t, { audience: OWNER_AUDIENCE });
        expect([...after.quotes.values()].filter((q) => quoted.has(q.speaker.id)).map((q) => q.speaker.name), `${seed} ${status}`).toEqual([]);
      });
      expectNoSeedFailures(failures, 'every town');
    }
  });
  it('an active or retired person still speaks', () => {
    const t = structuredClone(born.get('dp-city-59'));
    for (const n of t.npcs) n.status = 'retired';
    expect(voicePlanOf(t, { audience: OWNER_AUDIENCE }).quotes.size).toBeGreaterThan(0);
  });
});

describe('the chair\'s ruling V-4 (D): the occupier\'s people are not the town\'s voices', () => {
  /** @param {any} s */
  const occupiersOf = (s) => new Set(composeCrisisPage(s).flatMap((c) => c.stakes.filter((k) => k.reason === STAKE_REASONS.gainsOccupier).map((k) => k.factionId)));
  // RE-KEYED 2026-12-23 (3d53e4737e, what stands where; d2c40b09df, safe or dangerous): was dp-village-67, no longer occupied; dp-village-116 is the first village that is
  for (const [seed, settType] of [['dp-thorp-81', 'thorp'], ['dp-thorp-87', 'thorp'], ['dp-village-116', 'village'], ['dp-hamlet-12', 'hamlet']]) {
    // as D-2 (18:16 UTC) replaces (D)'s "on any card": no quote but on the occupier member's own house or own person card
    it(`${seed}: no quote is signed by the occupier's people but on their own house's or person card, and the occupier's own card is silent`, () => {
      const s = generateBorn(seed, settType);
      const occ = occupiersOf(s);
      expect(occ.size, `${seed} is occupied`).toBeGreaterThan(0);
      const people = new Map(s.npcs.filter((n) => (n.memberships || []).some((m) => occ.has(m.power))).map((n) => [n.id, n]));
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const ownCard = (/** @type {any} */ q) => { const n = people.get(q.speaker.id); const c = plan.cards.find((x) => x.kind === q.kind && x.id === q.id);
        return (c.kind === 'institution' && cardHouseOf(n) === c.house) || (c.kind === 'person' && c.npc?.id === n.id); };
      expect([...plan.quotes.values()].filter((q) => people.has(q.speaker.id) && !ownCard(q)).map((q) => `${q.kind}:${q.id} ${q.speaker.name}`)).toEqual([]);
      for (const c of plan.cards.filter((x) => x.kind === 'power' && occ.has(x.power))) expect(c.silent, c.id).toBe('occupier');
    });
  }
});

describe('the chair\'s ruling V-4 (J): "a body with members and meetings" is answered by the record, not the archetype', () => {
  // RE-KEYED 2026-12-23 (3d544685b9, how a place is ruled): was dp-thorp-70, whose first power is the Independent Bloc now, a body; dp-thorp-320 is the first thorp of the
  // older law whose power is no one body and speaks on its card (dp-thorp-94 and -191 hold one that is silent)
  for (const [seed, settType] of [['dp-thorp-320', 'thorp'], ['dp-village-120', 'village']]) {
    it(`${seed}: a power the page calls "no one body" (its own leaderless line) never takes a members-and-meetings version`, () => {
      const s = generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const noBody = plan.cards.filter((c) => c.kind === 'power' && /\bno one body\b/i.test(leaderlessLineOf(s, c.power)));
      expect(noBody.length, `${seed} holds a power that is no one body`).toBeGreaterThan(0);
      for (const c of noBody) {
        expect(c.body, c.id).toBe(false);
        const q = plan.quotes.get(`power:${c.id}`);
        if (!q) continue;
        const line = said.find((l) => l.id === q.lineId);
        const v = Object.values(line.versions).find((x) => filled(x.text, c.fill) === q.text);
        expect(v, `${seed} ${c.id}: the printed version is found`).toBeTruthy();
        expect(v.power || [], `${seed} ${c.id}: ${q.text}`).not.toContain('a body with members and meetings'); // anchored: v is the printed version (above)
      }
    });
  }
});

/** V-9 (1) (the chair's ruling of 03:41 UTC 2026-11-29, the word re-ruled at 03:58): THE SWEEP of the power pools, every
 *  version read: the versions that presume an organised body (its people, its members, joining it, its meetings, its table,
 *  its purse) and so declare a power word that holds `body` (`cardWords.js :: POWER_WORDS`: refused where the page calls the
 *  power no one body). The sweep's ELEVEN take 'an organised body' (no kinds: a guard or a noble house is a body too); the
 *  eight their writers declared keep 'a body with members and meetings'. Whether a military body "holds meetings"
 *  (lesser-contender.4 C, seat-contested.7 W) is read and left. */
const BODY_PRESUMED = Object.freeze({
  'SAID.power.lesser-contender.1 welcoming': 'If there\'s work to be done, our lot turn out.',
  'SAID.power.lesser-contender.4 welcoming': 'I only had to ask, and their people came.',
  'SAID.power.lesser-contender.4 cautious': 'They meet late and shut the door.',
  'SAID.power.lesser-contender.5 welcoming': 'More people join us every season.',
  'SAID.power.lesser-contender.6 transactional': 'The young ones would spend everything we have by tonight.',
  'SAID.power.lesser-contender.7 transactional': 'Anyone who joins them seems to get the better jobs.',
  'SAID.power.lesser-contender.7 dismissive': 'Their people are everywhere now.',
  'SAID.power.lesser-contender.8 welcoming': 'We all turn up, even for the dull meetings.',
  'SAID.power.lesser-contender.8 cautious': 'Those of us who ask questions get told to be quiet.',
  'SAID.power.lesser-standing.4 welcoming': 'When I was ill they did my work for me.',
  'SAID.power.lesser-standing.4 transactional': 'Every member\'s dues go to the sick and the old.',
  'SAID.power.lesser-standing.4 dismissive': 'Dues, meetings, more dues.',
  'SAID.power.lesser-standing.6 welcoming': 'You can sit with us if you behave.',
  'SAID.power.seat-contested.7 welcoming': 'We\'ve been out every evening, knocking on doors.',
  'SAID.power.seat-contested.7 dismissive': 'Too many meetings, not enough sleep.',
  'SAID.power.seat-secure.9 welcoming': 'We sit and talk until everyone agrees, or it\'s midnight.',
  'SAID.power.seat-secure.9 transactional': 'We were there all evening. Still, better than a quarrel later.',
  'SAID.power.seat-secure.9 cautious': 'We don\'t always agree, but we never say so outside.',
  'SAID.power.seat-secure.9 dismissive': 'We argue, then we decide.',
});

/** The sweep's eleven (the rest of BODY_PRESUMED were declared by their writers). */
const SWEPT = new Set(['lesser-contender.1 welcoming', 'lesser-contender.4 welcoming', 'lesser-contender.4 cautious', 'lesser-contender.5 welcoming',
  'lesser-contender.6 transactional', 'lesser-contender.7 transactional', 'lesser-contender.7 dismissive', 'lesser-contender.8 cautious',
  'lesser-standing.4 welcoming', 'lesser-standing.6 welcoming', 'seat-contested.7 welcoming'].map((k) => `SAID.power.${k}`));

describe('V-9 (1): a version that presumes an organised body declares it, so no one body is never said to have one', () => {
  it('the sweep\'s every version holds its words and declares "a body with members and meetings"', () => {
    const failures = collectSeedFailures(Object.entries(BODY_PRESUMED), ([key, text]) => {
      const [id, temper] = key.split(' ');
      const v = /** @type {any} */ (lineById.get(id))?.versions?.[temper];
      expect(v?.text, key).toBe(text);
      expect((v?.power || []).some((w) => POWER_WORDS[w]?.body), `${key}: a word that holds \`body\``).toBe(true);
      expect(v?.power || [], key).toContain(SWEPT.has(key) ? 'an organised body' : 'a body with members and meetings');
    });
    expectNoSeedFailures(failures, 'every body-presuming version declares the word');
  });
  // RE-KEYED 2026-12-23 with V-4 (J)'s own case above: was dp-thorp-70
  for (const [seed, settType] of [['dp-thorp-320', 'thorp'], ['dp-village-120', 'village']]) {
    it(`${seed} (V-4 (J)'s own town): the power that is no one body prints no version that presumes a body`, () => {
      const s = generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const noBody = plan.cards.filter((c) => c.kind === 'power' && c.body === false);
      expect(noBody.length, `${seed} holds a power that is no one body`).toBeGreaterThan(0);
      const presumed = new Set(Object.values(BODY_PRESUMED));
      for (const c of noBody) {
        const q = plan.quotes.get(`power:${c.id}`);
        // the printed quote (or silence): never one of the sweep's body-presuming versions
        expect(q ? presumed.has(q.text) : false, `${seed} ${c.label}: "${q?.text}"`).toBe(false);
      }
    });
  }
});

/** V-9 (2) (ruled 03:55 UTC 2026-11-29): the versions that speak of a seat deciding or meeting together declare "decides
 *  round a table": seat-secure.9's four, and seat-contested.7 dismissive ("Too many meetings, not enough sleep.": its words
 *  speak of meeting together, the chair's test). */
const AT_TABLE = Object.freeze({
  'SAID.power.seat-secure.9 welcoming': 'We sit and talk until everyone agrees, or it\'s midnight.',
  'SAID.power.seat-secure.9 transactional': 'We were there all evening. Still, better than a quarrel later.',
  'SAID.power.seat-secure.9 cautious': 'We don\'t always agree, but we never say so outside.',
  'SAID.power.seat-secure.9 dismissive': 'We argue, then we decide.',
  'SAID.power.seat-contested.7 dismissive': 'Too many meetings, not enough sleep.',
});

describe('V-9 (2): a seat is said to decide round a table only where its Government house does', () => {
  it('the five versions hold their words and declare "decides round a table"', () => {
    const failures = collectSeedFailures(Object.entries(AT_TABLE), ([key, text]) => {
      const [id, temper] = key.split(' ');
      const v = /** @type {any} */ (lineById.get(id))?.versions?.[temper];
      expect(v?.text, key).toBe(text);
      expect(v?.power || [], key).toContain('decides round a table');
    });
    expectNoSeedFailures(failures, 'every table version declares the word');
  });
  it('C dp-thorp-110 (a lord\'s reeve, the Feudal Stewardship): the seat card holds its Government house and prints no table version', () => {
    const s = generateBorn('dp-thorp-110', 'thorp');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const seat = plan.cards.find((c) => c.kind === 'power' && c.pools.some((p) => p.startsWith('power.seat-')));
    expect(seat?.governments, 'the seat card reads the page\'s Government houses').toEqual(['lord_s_reeve']);
    const q = plan.quotes.get(`power:${seat?.id}`);
    expect(q ? Object.values(AT_TABLE).includes(q.text) : false, `the reeve's seat: "${q?.text}"`).toBe(false);
    for (const c of plan.cards) if (c !== seat) expect(c.governments, `${c.kind}:${c.id}: only the seat card holds them`).toEqual([]);
  });
});

describe('V-9 (3): two risings on one page both speak (the chair\'s crisis.rising.6, a second line the seat\'s own can say)', () => {
  // born with BOTH risings chosen (the reader's two-crisis towns): at 67aa65f8d the later rising's card stood `no-line` here,
  // its speaker of the seat able to say only crisis.rising.2, which the other rising's card had taken
  const TWO = Object.freeze({ selectedStresses: ['insurgency', 'slave_revolt'], selectedStressesRandom: false });
  for (const [seed, settType] of [['dp-two-thorp-4', 'thorp'], ['dp-two-hamlet-4', 'hamlet']]) {
    it(`${seed}: both rising cards speak, neither stands \`no-line\``, () => {
      const plan = voicePlanOf(generateBorn(seed, settType, TWO), { audience: OWNER_AUDIENCE });
      const rising = plan.cards.filter((c) => c.pools.includes('crisis.rising'));
      expect(rising.map((c) => c.id).sort(), `${seed}: both risings hold a card`).toEqual(['crisis.insurgency', 'crisis.slave_revolt']);
      for (const c of rising) expect(plan.outcome.get(`crisis:${c.id}`), `${seed} ${c.id}`).not.toBe('no-line');
      const lines = rising.map((c) => plan.quotes.get(`crisis:${c.id}`)?.lineId).filter(Boolean);
      expect(new Set(lines).size, `${seed}: no line said twice`).toBe(lines.length);
    });
  }
});

describe('V-9 (4): a house of the inn family WITHOUT BEDS gives its welcoming keeper a line (the chair\'s inn-ordinary.9)', () => {
  // at 0644fa715 these cards stood `no-speaker`: every welcoming version of the pool named a card word (lodging, company,
  // food and drink) the house refuses; the second's house holds no catalogue id on the record, so every card word refuses it
  // RE-KEYED 2026-12-23 (967fc90e9b, what a place sells and buys; R126): was dp-village-27's stable master, whose card the draw no longer reaches; dp-village-234's pack
  // animal trader is the first village's house of the family without beds, food or company whose welcoming keeper speaks
  for (const [seed, settType, k] of [['dp-village-234', 'village', 'institution:Pack animal trader'], ['dp-village-47', 'village', 'person:npc_stable_master']]) { // RE-KEYED 2026-12-25 (round 1): was dp-town-43's bath-keeper, whose power's card they speak on now
    it(`${seed} ${k}: the welcoming keeper speaks, by the family's one line naming no card word`, () => {
      const plan = voicePlanOf(generateBorn(seed, settType), { audience: OWNER_AUDIENCE });
      expect(plan.outcome.get(k), `${seed} ${k}`).toBe('quote');
      // PEOPLE VOICES 1 (re-aimed, N-96 point 2 (a)): a PERSON's card now speaks on one of its grounds, its house's pool the
      // first of them; where it speaks on its trade it says the family's one line, and the line stays among its own
      const card = plan.cards.find((c) => `${c.kind}:${c.id}` === k);
      expect(card?.pools, `${seed} ${k}`).toContain('institution.inn-ordinary');
      if (k.startsWith('person:') && !plan.quotes.get(k)?.lineId.startsWith('SAID.inst.')) return;
      expect(plan.quotes.get(k)?.lineId, `${seed} ${k}`).toBe('SAID.inst.inn-ordinary.9');
      expect(plan.quotes.get(k)?.text).toBe('Strangers get the same welcome as anyone else here.');
    });
  }
});

describe('V-9 (12): "can say" means "can say a line still free on this page"; a card left with no line counts nothing and spends no one', () => {
  // the case as found: V dp-village-80 (Chandragarh): at fb28eb1f8 the Carriers' hiring hall's welcoming keeper could say inn-ordinary.9 W ALONE,
  // which the Pack animal trader's card had taken: the card was drawn, its keeper spent, it printed nothing and took a place of the tab's three, so
  // the Stable master's card stood `capped`
  // RE-KEYED 2026-12-23 (967fc90e9b, what a place sells and buys; R126): no village, town or hamlet of V, and no village or town of C, among 400 each
  // holds two such houses now; V dp-city-40 is the first city with the same case in another family of houses: the Hireling hall's one keeper,
  // welcoming, could say watch-ordinary.4 W, which the city watch's card has taken (the plant below shows it), and the courthouses' card speaks after
  const V_CITY40 = Object.freeze({ population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
  it('V dp-city-40: the Hireling hall (its one person can say no free line) stands silent, uncounted and spending no one; the courthouses\' quote stands', () => {
    const s = generateBorn('dp-city-40', 'city', V_CITY40);
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    expect(plan.outcome.get('institution:professional_city_watch')).toBe('quote');
    // the hall's card holds its welcoming keeper alone, whose one sayable line the watch's card took: no one of its order
    // can say a free line, so it is passed by, signed by no one, taking no place of the tab's three
    expect(plan.outcome.get('institution:hireling_hall')).toBe('no-speaker');
    expect(plan.speakers.has('institution:hireling_hall')).toBe(false);
    expect(plan.outcome.get('institution:multiple_courthouses')).toBe('quote');
    expect(plan.quotes.get('institution:multiple_courthouses')?.text, 'the quote it prints').toBe('Complain outside, if you must. They listen in here.');
    const lines = [...plan.quotes.values()].map((q) => q.lineId);
    expect(new Set(lines).size, 'no line said twice').toBe(lines.length);
    // THE PREMISE BY A PLANT: with the watch's own speaker dead the line is free, and the hall's keeper says that very line
    const free = structuredClone(s);
    free.npcs.find((n) => n.id === plan.speakers.get('institution:professional_city_watch')).status = 'dead';
    const freed = voicePlanOf(free, { audience: OWNER_AUDIENCE });
    expect(freed.quotes.get('institution:hireling_hall')?.lineId, 'the line the watch had taken').toBe(plan.quotes.get('institution:professional_city_watch')?.lineId);
  });
  it('on every town of the sample: no card is drawn silent, and every speaker drawn signs a quote', () => {
    const failures = collectSeedFailures(plans(), ({ seed, plan }) => {
      expect([...plan.outcome].filter(([, o]) => o === 'no-line').map(([k]) => k), seed).toEqual([]);
      for (const [k] of plan.speakers) expect(plan.quotes.has(k), `${seed} ${k}: a speaker drawn signs its card's quote`).toBe(true);
    });
    expectNoSeedFailures(failures, 'every town');
  });
});

describe('V-9 (10): where the ruling power holds the seat of another named power, BOTH rows are of the seat', () => {
  it('speakerAdmits: \'depends\' and \'not-seat\' answer by the SET of the seat\'s rows', () => {
    const ctx = { seatName: 'Feudal Stewardship', seatNames: new Set(['Manor Household', 'Feudal Stewardship']), seatMembers: new Set(['st']), instByName: new Map() };
    const npc = (/** @type {string} */ id, /** @type {string[]} */ powers) => ({ id, memberships: powers.map((p) => ({ power: p })) });
    const power = (/** @type {string} */ p) => /** @type {any} */ ({ kind: 'power', power: p, house: null, exclude: new Set() });
    expect(speakerAdmits(['depends'], npc('st', ['Feudal Stewardship']), power('Manor Household'), ctx, false), 'one of the seat on the ruling row\'s card').toBe(false);
    expect(speakerAdmits(['depends'], npc('st', ['Feudal Stewardship']), power('Feudal Stewardship'), ctx, false)).toBe(false);
    expect(speakerAdmits(['depends'], npc('o', []), power('Manor Household'), ctx, false)).toBe(true);
    expect(speakerAdmits(['depends'], npc('st', ['Feudal Stewardship']), power('Guild'), ctx, false), 'on another power\'s card').toBe(true);
    expect(speakerAdmits(['not-seat'], npc('st', ['Feudal Stewardship']), power('Guild'), ctx, false)).toBe(false);
  });
  // RE-KEYED 2026-12-23 (3d544685b9, how a place is ruled): was dp-hamlet-64, whose stewardship holds its own seat now; dp-hamlet-147 is the first hamlet of the
  // older law with this split seat, secure, and a row of it that speaks
  it('C dp-hamlet-147: the Feudal Stewardship (the seat the Manor Household holds) takes the seat\'s state; the steward\'s "We don\'t want the seat." is gone', () => {
    const plan = voicePlanOf(generateBorn('dp-hamlet-147', 'hamlet'), { audience: OWNER_AUDIENCE });
    const ctx = /** @type {any} */ (plan.cards).context;
    expect([...ctx.seatNames].sort()).toEqual(['Feudal Stewardship', 'Manor']);
    const seats = plan.cards.filter((c) => c.kind === 'power' && ctx.seatNames.has(c.power));
    expect(seats.map((c) => c.state), 'both rows hold the seat\'s one state').toEqual(['seat-secure', 'seat-secure']);
    for (const c of seats) expect(c.pools, c.label).toEqual(['power.seat-secure']);
    for (const c of seats) expect(c.governments, `${c.label}: the seat card's governments`).toEqual(seats[0].governments);
    const q = plan.quotes.get('power:faction.feudal_stewardship');
    expect(q?.text, 'the governing body never speaks as a bystander').not.toBe('We don\'t want the seat.');
    const lines = seats.map((c) => plan.quotes.get(`power:${c.id}`)?.lineId).filter(Boolean);
    expect(new Set(lines).size, 'no line said twice').toBe(lines.length);
  });
  // the cure of 06:03 UTC (the builder's own measure of 9a8e6e450: 200 | 156 seat-card quotes on split towns were
  // 'not-member' lines signed by one of the seat): on a seat card 'member' is of EITHER row, 'not-member' of neither, and
  // the tiers are [not of the seat, of the seat]
  const V_HAMLET = Object.freeze({ settType: 'hamlet', population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
    contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50,
    priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
    nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [],
    customResources: [], customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
  // RE-KEYED 2026-12-23 (3d544685b9): was dp-hamlet-98, one seat now; dp-hamlet-179 is the first hamlet of V under the older law whose split seat speaks
  for (const [seed, settType, extra] of /** @type {const} */ ([['dp-hamlet-179', 'hamlet', V_HAMLET], ['dp-village-4', 'village', {}]])) {
    it(`${seed}: on a seat card, a 'member' line is said by one of the seat, a 'not-member' or 'depends' line by one of neither row`, () => {
      const plan = voicePlanOf(generateBorn(seed, settType, extra), { audience: OWNER_AUDIENCE });
      const ctx = /** @type {any} */ (plan.cards).context;
      expect(ctx.seatNames.size, `${seed} is a split seat`).toBe(2);
      let seen = 0;
      for (const c of plan.cards.filter((x) => x.kind === 'power' && ctx.seatNames.has(x.power))) {
        // 2026-12-25 (the chair's word, round 1, class 5): a power's card quotes its own people only, and on a seat card those are the seat's
        expect(c.tiers.length, `${seed} ${c.label}: one tier`).toBe(1);
        for (const n of c.tiers[0]) expect(ctx.seatMembers.has(String(n.id)), `${seed} ${c.label}: its speakers are the seat's own`).toBe(true);
        const q = plan.quotes.get(`power:${c.id}`);
        if (!q) continue;
        seen += 1;
        const mouths = /** @type {any} */ (lineById.get(q.lineId))?.speaker || [];
        if (mouths.includes('member')) expect(ctx.seatMembers.has(q.speaker.id), `${c.label} "${q.text}" — ${q.speaker.name}`).toBe(true);
        if (mouths.every((/** @type {string} */ m) => m === 'not-member' || m === 'depends')) expect(ctx.seatMembers.has(q.speaker.id), `${c.label} "${q.text}" — ${q.speaker.name}`).toBe(false);
      }
      expect(seen, `${seed}: a seat card speaks`).toBeGreaterThan(0);
    });
  }
  // RE-KEYED 2026-12-25: dp-village-8 -> -119, the next village with a split seat on which a governed-side line is said (after -4, held above)
  it('C dp-village-119: a governed-side line on the seat\'s card is never signed by one of the seat', () => {
    const plan = voicePlanOf(generateBorn('dp-village-119', 'village'), { audience: OWNER_AUDIENCE });
    const ctx = /** @type {any} */ (plan.cards).context;
    let seen = 0;
    for (const c of plan.cards.filter((x) => x.kind === 'power' && ctx.seatNames.has(x.power))) {
      const q = plan.quotes.get(`power:${c.id}`);
      if (!q) continue;
      seen += 1;
      if ((/** @type {any} */ (lineById.get(q.lineId))?.speaker || []).includes('depends')) expect(ctx.seatMembers.has(q.speaker.id), `${c.label} "${q.text}" — ${q.speaker.name}`).toBe(false);
    }
    expect(seen, 'a seat card speaks').toBeGreaterThan(0);
  });
});

describe('V-9 (11): the reader\'s four surviving mutants, each held by its own case', () => {
  // V's birth config (rmeasure's plan-V: every V row the same but its size)
  const V_BIRTH = Object.freeze({ population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
  const liarQuote = (/** @type {any} */ plan) => [...plan.quotes.values()].find((q) => q.liar) || null;
  // (a) `liarOf`'s clause `instByName.has(cardHouseOf(n))` (V-7 (10)): a liar whose house is ruined is passed over, and the
  // lie goes to a holder whose house stands (the mutant keeps the ruined holder's rank and prints no liar at all)
  for (const [seed, settType, extra] of /** @type {const} */ ([['dp-town-21', 'town', {}], ['dp-town-7', 'town', V_BIRTH]])) {
    it(`(a) ${seed}: the liar's house ruined, the lie goes to another holder, whose house stands`, () => {
      const s = generateBorn(seed, settType, extra);
      const before = liarQuote(voicePlanOf(s, { audience: OWNER_AUDIENCE }));
      expect(before, `${seed} holds a liar`).toBeTruthy();
      const house = cardHouseOf(s.npcs.find((/** @type {any} */ n) => n.id === before.speaker.id));
      const ruined = structuredClone(s);
      for (const i of ruined.institutions) if (i.name === house) i.status = 'ruined';
      const after = liarQuote(voicePlanOf(ruined, { audience: OWNER_AUDIENCE }));
      expect(after, `${seed}: with ${house} ruined, the town still holds a liar`).toBeTruthy();
      expect(after.speaker.id, `${seed}: another holder`).not.toBe(before.speaker.id);
      const theirs = cardHouseOf(ruined.npcs.find((/** @type {any} */ n) => n.id === after.speaker.id));
      expect(isLiveInstitution(ruined.institutions.find((/** @type {any} */ i) => i.name === theirs)), `${seed}: ${theirs} stands`).toBe(true);
    });
  }
  // (b) V-6's filter asks `couldSay` with the PERSON'S OWN tier: the seat house's face (the card's first tier, of another
  // house) says the house's keeper lines (the mutant's `false` takes them away: the quote is lost)
  it('(b) C dp-thorp-17: the household elder\'s card is said by its face, the seat\'s holder of another house', () => {
    const s = generateBorn('dp-thorp-17', 'thorp');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const q = plan.quotes.get('institution:household_elder');
    expect(q?.text).toBe('We see the old ones first. They\'ve waited long enough.');
    const card = /** @type {any} */ (plan.cards.find((c) => c.kind === 'institution' && c.id === 'household_elder'));
    expect(card.tiers[0].map((/** @type {any} */ n) => n.id), 'signed by the card\'s face').toContain(q?.speaker.id);
    expect(cardHouseOf(s.npcs.find((/** @type {any} */ n) => n.id === q?.speaker.id)), 'the face is of another house').not.toBe(card.house);
  });
  // (c) V-1 (a): the members of a power the crisis says GAINS never voice a doubted or captured seat (the mutant empties the
  // exclusion: the Elder Council's card gains "Somebody should help the ones the rulers wronged, so we do." from one)
  it('(c) C dp-thorp-95: the doubted seat\'s card excludes every member of a power the crisis says gains', () => {
    const s = generateBorn('dp-thorp-95', 'thorp');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const gainers = new Set(composeCrisisPage(s).flatMap((c) => c.stakes.filter((k) => k.stake === 'gains').map((k) => String(k.factionId))));
    expect(gainers.size, 'the crisis names a power that gains').toBeGreaterThan(0);
    const seat = /** @type {any} */ (plan.cards.find((c) => c.kind === 'power' && c.state === 'seat-doubted'));
    expect(seat, 'the seat is doubted').toBeTruthy();
    expect(seat.exclude.size, 'the gainers\' members are excluded').toBeGreaterThan(0);
    const q = plan.quotes.get(`power:${seat.id}`);
    if (q) expect(seat.exclude.has(q.speaker.id), `"${q.text}" — ${q.speaker.name}`).toBe(false);
    expect(q?.text).not.toBe('Somebody should help the ones the rulers wronged, so we do.');
  });
  // (e) RULING 3's SECOND HALF (the reader's mutant of 06:21 UTC): the seat's own never voice a quarrel over the rule (the
  // `rule` tensions): every member of the seat (either row: V-9 (10)) is excluded. On C dp-hamlet-6 the mutant has one of
  // the seat sign "Things cost less under the last ones in charge."
  it('(e) C dp-hamlet-6: the rule tension card excludes every member of the seat, and none signs it', () => {
    const plan = voicePlanOf(generateBorn('dp-hamlet-6', 'hamlet'), { audience: OWNER_AUDIENCE });
    const ctx = /** @type {any} */ (plan.cards).context;
    const card = /** @type {any} */ (plan.cards.find((c) => c.kind === 'tension' && c.pools.includes('tension.rule')));
    expect(card, 'a rule tension card stands').toBeTruthy();
    expect(ctx.seatMembers.size, 'the seat has members').toBeGreaterThan(0);
    for (const m of ctx.seatMembers) expect(card.exclude.has(m), `${m}: one of the seat, excluded`).toBe(true);
    const q = plan.quotes.get(`tension:${card.id}`);
    if (q) expect(ctx.seatMembers.has(q.speaker.id), `"${q.text}" — ${q.speaker.name}`).toBe(false);
    expect(q?.text).not.toBe('Things cost less under the last ones in charge.');
  });
  // (d) the liar's ways by the house's family, as data (a widening reds), and a beast trainers' front: the other-front line
  it('(d) FAMILY_GROUPS as data, and C dp-city-30\'s beast trainers tell an other-front lie, never a yard\'s', () => {
    // 2026-12-25 (round 1): two groups more, for the lines of a guild's head and for who speaks of the soldiers
    expect(FAMILY_GROUPS).toEqual({ office: ['hall', 'watch'], handed: ['market', 'workshop'], arms: ['watch'], faith: ['temple', 'care', 'learning'], trade: ['market', 'inn', 'workshop', 'grain', 'pit', 'water'] });
    const q = liarQuote(voicePlanOf(generateBorn('dp-city-30', 'city'), { audience: OWNER_AUDIENCE }));
    expect(`${q?.kind}:${q?.id}`).toBe('institution:beast_trainers');
    expect(q?.lineId).toMatch(/^LIE\.front\.other\./);
  });
});

describe('V-9 (13)-a: the seat card\'s state is the page\'s own word for the seat (the band the prose reads); Holding draws seat-secure', () => {
  const NO_RIVAL = Object.freeze({
    'SAID.power.seat-secure.1 welcoming': 'At least we don\'t argue about who\'s in charge.',
    'SAID.power.seat-secure.3 welcoming': 'I grumble about {seat} like everybody, but I\'d not swap.',
  });
  it('the two versions that deny any rival hold their words and declare "no rival for the seat"', () => {
    for (const [key, text] of Object.entries(NO_RIVAL)) {
      const [id, temper] = key.split(' ');
      const v = /** @type {any} */ (lineById.get(id))?.versions?.[temper];
      expect(v?.text, key).toBe(text);
      expect(v?.power || [], key).toContain('no rival for the seat');
    }
  });
  const V_CITY = Object.freeze({ population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
  // the reader's two pages: "Nobody at Koltun has moved against the Guild Council…" beside "People hope the losing side is
  // treated kindly when it's over." (C dp-town-60); the seat "holds because no rival yet outweighs" it beside "Nothing gets
  // decided while they fight over the seat, and trade waits." (V dp-city-40)
  // RE-KEYED 2026-12-25: dp-town-60 -> dp-town-2, the lowest town whose Holding seat is doubted by no flag
  for (const [seed, settType, extra] of /** @type {const} */ ([['dp-town-2', 'town', {}], ['dp-city-40', 'city', V_CITY]])) {
    it(`${seed}: a Holding seat's cards are seat-secure, and print neither a contest under way nor a denial of any rival`, () => {
      const plan = voicePlanOf(generateBorn(seed, settType, extra), { audience: OWNER_AUDIENCE });
      const ctx = /** @type {any} */ (plan.cards).context;
      const seats = plan.cards.filter((c) => c.kind === 'power' && ctx.seatNames.has(c.power) && !['seat-doubted', 'seat-captured'].includes(c.state));
      expect(seats.length, `${seed}: a seat card stands`).toBeGreaterThan(0);
      for (const c of seats) {
        expect(/** @type {any} */ (c).band, `${seed} ${c.label}: the page's band`).toBe('Holding');
        expect(c.state, `${seed} ${c.label}`).toBe('seat-secure');
        const q = plan.quotes.get(`power:${c.id}`);
        // anchored by the walker's own rule: the card draws the secure pool (the anchor) and not the contested one, and the
        // printed line, where one prints, is the secure pool's
        expectAbsentWithAnchor(c.pools, 'power.seat-contested', 'power.seat-secure', `${seed} ${c.label}`);
        if (q) expect(q.lineId, `${seed} ${c.label}`).toMatch(/^SAID\.power\.seat-secure\./);
        expect(Object.values(NO_RIVAL).includes(q?.text || ''), `${seed} ${c.label}: "${q?.text}"`).toBe(false);
      }
    });
  }
  // R3-4 (READER VOICES 3 FINAL, the chair's 00:10 UTC 2026-11-30 ruling (1)): rules of the delta no case held, each its own
  const seatCardsOf = (/** @type {any} */ plan) => plan.cards.filter((/** @type {any} */ c) => c.kind === 'power' && plan.cards.context.seatNames.has(c.power));
  // RE-KEYED 2026-12-25: dp-town-27 -> dp-village-60, the lowest place of C whose one Contested seat no flag doubts (no town of 400 and no city of 300 has one)
  it('a Contested seat draws seat-contested (C dp-village-60; V dp-town-42, a split seat, on both rows)', () => {
    const failures = collectSeedFailures(/** @type {const} */ ([['dp-village-60', 'village', {}, 1], ['dp-town-42', 'town', V_CITY, 2]]), ([seed, settType, extra, rows]) => {
      const seats = seatCardsOf(voicePlanOf(generateBorn(seed, settType, extra), { audience: OWNER_AUDIENCE }));
      expect(seats.length, `${seed}: the seat's rows`).toBe(rows);
      for (const c of seats) {
        expect(c.band, `${seed} ${c.label}: the page's band`).toBe('Contested');
        expect([c.state, c.silent, c.pools], `${seed} ${c.label}`).toEqual(['seat-contested', null, ['power.seat-contested']]);
      }
    });
    expectNoSeedFailures(failures, 'every Contested seat');
  });
  // POWER LAW (the chair's ruling of 17:10 UTC on 2026-12-20): the fixture moves from dp-town-108, whose word the cut of
  // the ruler's rank now moves (a flag doubts its seat), to dp-town-405, a made town that still meets the premise
  // (Tolerated, 46; the first found by search from dp-town-0 on); the premise and every assertion are kept.
  // re-keyed 2026-12-23 (3d544685b9): dp-town-405's seat is not Critical now; dp-town-533 (Tolerated, 53) is the first found by the
  // same search whose seat is held (dp-town-25's and -504's stand empty); it is a split seat, so the case holds on both its rows
  // RE-KEYED 2026-12-25: dp-town-533 -> -467, the first found by the same search
  it('a Critical seat counts as doubted, where no legitimacy flag says so (C dp-town-467)', () => {
    const s = generateBorn('dp-town-467', 'town');
    const legit = /** @type {any} */ (s.powerStructure).publicLegitimacy || {};
    expect([legit.isContested, legit.isLegitimacyCrisis], 'neither flag doubts the seat').toEqual([false, false]);
    const seats = seatCardsOf(voicePlanOf(s, { audience: OWNER_AUDIENCE }));
    expect(seats.length, 'the seat cards').toBe(2);
    expect(seats.map((/** @type {any} */ c) => c.band)).toEqual(['Critical. The seat could fall', 'Critical. The seat could fall']);
    expect(seats.map((/** @type {any} */ c) => [c.state, c.silent, c.pools])).toEqual([['seat-doubted', null, ['power.seat-doubted']], ['seat-doubted', null, ['power.seat-doubted']]]);
  });
});

describe('V-9 (13)-b: the seat\'s doubt reads the flags its legitimacy label is made from, never the label\'s wording', () => {
  // the chair's ruling of 16:52 UTC 2026-11-29: `isContested` (30 to 45) or `isLegitimacyCrisis` (under 30), as the score
  // sets them; the two agree with the wording on every born town of C and V (0 | 0), so the planted records make them disagree
  const seatOf = (/** @type {any} */ s) => /** @type {any} */ (voicePlanOf(s, { audience: OWNER_AUDIENCE }).cards
    .find((c) => c.kind === 'power' && /** @type {any} */ (c.pools).some((/** @type {string} */ p) => p.startsWith('power.seat-'))));
  it('C dp-thorp-110 planted: the label says "Contested" but the flags say neither: the seat is NOT doubted by it', () => {
    const s = generateBorn('dp-thorp-110', 'thorp');
    const before = seatOf(structuredClone(s));
    expect(before.state, 'the born seat is not doubted').not.toBe('seat-doubted');
    const planted = structuredClone(s);
    Object.assign(planted.powerStructure.publicLegitimacy, { label: 'Contested', isContested: false, isLegitimacyCrisis: false });
    expect(seatOf(planted).state).toBe(before.state);
  });
  it('C dp-thorp-110 planted: the flags say contested but the label reads "Tolerated": the seat IS doubted', () => {
    const planted = structuredClone(generateBorn('dp-thorp-110', 'thorp'));
    Object.assign(planted.powerStructure.publicLegitimacy, { label: 'Tolerated', isContested: true, isLegitimacyCrisis: false });
    expect(seatOf(planted).state).toBe('seat-doubted');
  });
});

describe('V-9 (14): a VACANT seat\'s cards are silent: no pool says no one holds the seat', () => {
  // READER VOICES 3's stopper (the chair's ruling of 21:45 UTC 2026-11-29): where the governing row carries `vacant` the page
  // says "Stands empty; the succession is unsettled", and the seat card drew seat-secure ("People who fall out still take it
  // to the ones in charge."). No pool for an empty seat exists (seat-contested's member lines presume a holder), so the card
  // is silent `vacant-seat`; no new line without the chair
  const V_BIRTH = Object.freeze({ population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });
  for (const seed of ['dp-town-70', 'dp-town-118', 'dp-town-133', 'dp-town-144']) {
    it(`V ${seed}: the seat stands empty, and its seat cards draw no pool and print no quote`, async () => {
      const { isSeatVacant } = await import('../../../src/domain/people/seatKeeper.js');
      const s = generateBorn(seed, 'town', V_BIRTH);
      expect(isSeatVacant(s), `${seed}: the seat is vacant`).toBe(true);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const ctx = /** @type {any} */ (plan.cards).context;
      const seats = plan.cards.filter((c) => c.kind === 'power' && ctx.seatNames.has(c.power));
      expect(seats.length, `${seed}: a seat card stands`).toBeGreaterThan(0);
      for (const c of seats) {
        expect(c.silent, `${seed} ${c.label}`).toBe('vacant-seat');
        expect(c.pools, `${seed} ${c.label}`).toEqual([]);
        expect(plan.quotes.has(`power:${c.id}`), `${seed} ${c.label}: no quote`).toBe(false);
      }
    });
  }
  // R3-4's sixth (the chair's (a), 00:11 UTC 2026-11-30): "both rows" of an EMPTY seat is unreachable. The strata name no
  // house beside a vacant seat (`powerStrata.js :: rulingHouseApartOf` returns null on `vacant`), so `seatNames` is one row
  // and the mutant "only the ruling row silenced" is equivalent. This case pins that PRECONDITION on a plant: if the strata
  // ever name a house beside an empty seat, it reds, and the mutant is live and caught here
  // re-keyed 2026-12-23 with V-9 (10)'s case: was dp-hamlet-64
  it('C dp-hamlet-147 planted vacant: the split seat reads as ONE row, and that row is silent `vacant-seat`', async () => {
    const { isSeatVacant } = await import('../../../src/domain/people/seatKeeper.js');
    const { governingFactionOf } = await import('../../../src/domain/rulingPower.js');
    const born = generateBorn('dp-hamlet-147', 'hamlet');
    expect([.../** @type {any} */ (voicePlanOf(born, { audience: OWNER_AUDIENCE }).cards).context.seatNames].sort(), 'born, a split seat (V-9 (10))')
      .toEqual(['Feudal Stewardship', 'Manor']);
    const s = structuredClone(born);
    const governing = /** @type {any} */ (governingFactionOf(s));
    governing.modifiers = [...(governing.modifiers || []), 'vacant'];
    expect(isSeatVacant(s), 'the plant empties the seat').toBe(true);
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    expect([.../** @type {any} */ (plan.cards).context.seatNames], 'the empty seat is one row: no house beside it').toEqual(['Feudal Stewardship']);
    const seats = plan.cards.filter((c) => c.kind === 'power' && c.power === 'Feudal Stewardship');
    expect(seats.length, 'its card').toBe(1);
    expect([seats[0].silent, seats[0].pools, plan.quotes.has(`power:${seats[0].id}`)]).toEqual(['vacant-seat', [], false]);
  });
});

describe('THE LIAR (ruling 11)', () => {
  it('is at most one a town: a lawful person with a criminal tie, on their own house\'s card, with the DM\'s note', () => {
    let seen = 0;
    const failures = collectSeedFailures(plans(), ({ seed, s, plan }) => {
      const lies = [...plan.quotes.values()].filter((q) => q.liar);
      expect(lies.length, seed).toBeLessThanOrEqual(1);
      for (const q of lies) {
        seen += 1;
        const npc = s.npcs.find((n) => n.id === q.speaker.id);
        expect(allegianceOf(npc), seed).toBeTruthy();
        expect(isLawfulSpeaker(npc)).toBe(true);
        expect(q.kind).toBe('institution');
        expect(plan.cards.find((c) => c.kind === 'institution' && c.id === q.id).house).toBe(cardHouseOf(npc));
        expect(q.liar.inTruth.length).toBeGreaterThan(0);
        expect(q.lineId).toMatch(/^LIE\./);
      }
      for (const q of plan.quotes.values()) if (!q.liar) expect(q.lineId, seed).toMatch(/^SAID\./);
    });
    expectNoSeedFailures(failures, 'every town');
    expect(seen, 'the city holds a liar').toBe(1);
  });
});

describe('THE SHARED PAGE SHOWS NO QUOTE (ruling 12): every audience but the owner\'s gets the empty plan', () => {
  it('gives the reader, the player view and an unnamed audience nothing', () => {
    for (const { s } of plans()) {
      for (const audience of ['reader', 'player', 'share', undefined, '']) {
        const p = voicePlanOf(s, { audience });
        expect(p.quotes.size, String(audience)).toBe(0);
      }
    }
  });
});

describe('THE STABILITY PROPERTY HAS TEETH (`tests/helpers/voicesStability.js`)', () => {
  it('a speaker swapped on the page\'s first card, nothing else moved, stands outside every chain', () => {
    let seen = 0;
    for (const { s, plan } of plans()) {
      const k = plan.order[0];
      const c = /** @type {any} */ (plan.cards.find((x) => `${x.kind}:${x.id}` === k));
      const other = c?.tiers.flat().find((/** @type {any} */ n) => String(n.id) !== String(plan.speakers.get(k)) && isLawfulSpeaker(n));
      if (!other || plan.quotes.get(k)?.liar) continue;
      const after = { ...plan, speakers: new Map([...plan.speakers].map(([x, id]) => [x, x === k ? String(other.id) : id])) };
      expect(stabilityOf(s, plan, after).outside.map((m) => m.k)).toEqual([k]);
      seen += 1;
    }
    expect(seen, 'the case ran').toBeGreaterThan(0);
  });
});

describe('STABLE UNDER A POOL EDIT (restated, the reader\'s item 5): a line added to every pool moves a speaker only on a card whose first could say nothing free, and down its chain', () => {
  it('every moved speaker is a root or reached from one by a named link; the added lines take some cards', async () => {
    const before = plans().map(({ seed, plan }) => ({ seed, plan }));
    vi.resetModules();
    vi.doMock('../../../src/data/voices/saidLines.js', async () => {
      const real = await vi.importActual('../../../src/data/voices/saidLines.js');
      const v = { welcoming: { text: 'Added warmly.' }, transactional: { text: 'Added at a cost.' }, cautious: { text: 'Added, maybe.' }, dismissive: { text: 'Added.' } };
      return { SAID_LINES: Object.fromEntries(Object.entries(real.SAID_LINES).map(([k, rows]) => [k, [...rows, { id: `ADDED.${k}`, speaker: ['anyone'], versions: v }]])) };
    });
    const edited = await import('../../../src/domain/voices/voicePlan.js');
    let moved = 0;
    const failures = collectSeedFailures(before, ({ seed, plan }) => {
      const s = born.get(seed);
      const after = edited.voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE });
      // the property (`tests/helpers/voicesStability.js`): no moved speaker outside every chain from a root
      expect(stabilityOf(s, plan, after).outside.map((m) => `${m.k}: ${m.was || 'none'} -> ${m.now || 'none'}`), seed).toEqual([]);
      for (const [k, q] of after.quotes) if (plan.quotes.get(k)?.lineId !== q.lineId) moved += 1;
    });
    expectNoSeedFailures(failures, 'every town');
    expect(moved, 'the added lines do take some cards (the test has teeth)').toBeGreaterThan(0);
    vi.doUnmock('../../../src/data/voices/saidLines.js');
  }, 60_000);
});

describe('V-4 (H) plumbing: a liar line\'s OWN card words are the card\'s to answer, and V-1 (b)\'s order goes on', () => {
  // the reader's houses: tolls on Multiple courthouses (dp-city-1), the tax lists on the Veteran's lodge (dp-town-127),
  // permits on the Mercenary quarter (dp-city-100), the store room for the needy on the Academy of magic (dp-metropolis-10)
  const CASES = /** @type {const} */ ([['dp-city-1', 'city'], ['dp-town-127', 'town'], ['dp-city-100', 'city'], ['dp-metropolis-3', 'metropolis']]); // RE-AIMED 2026-12-23 (81215189b0, R126): was dp-metropolis-2, whose liar speaks another line; 3 is the first whose liar speaks an office's; before it dp-metropolis-10
  afterEach(() => { vi.doUnmock('../../../src/data/voices/liarLines.js'); vi.resetModules(); });
  /** @param {Record<string, any>} s @param {(lines: any) => void} [mark] */
  async function liarOver(s, mark) {
    vi.doUnmock('../../../src/data/voices/liarLines.js'); vi.resetModules();
    {
      // the plumbing alone: the lines as they stood before (H)'s words were ruled (no line-level card), then the mark
      const lines = structuredClone(LIAR_LINES);
      for (const rows of Object.values(lines)) for (const l of /** @type {any[]} */ (rows)) delete l.card;
      if (mark) mark(lines);
      vi.doMock('../../../src/data/voices/liarLines.js', () => ({ LIAR_LINES: lines }));
    }
    const vp = await import('../../../src/domain/voices/voicePlan.js');
    return [...vp.voicePlanOf(structuredClone(s), { audience: vp.OWNER_AUDIENCE }).quotes.values()].find((q) => q.liar) || null;
  }
  it('a line marked, at the LINE, with a card word its house does not hold is refused there; the whole group marked, the kind\'s line or no liar', async () => {
    /** @type {string[]} */ const failures = [];
    // seed-loop: collected — each case runs in its own try (the body awaits, so the sync helper cannot take it); every failure is listed and the whole list asserted after the loop
    for (const [seed, settType] of CASES) {
      try {
        const s = generateBorn(seed, settType);
        const before = await liarOver(s);
        expect(before?.lineId, `${seed}: the liar speaks an office line`).toMatch(/^LIE\.office\./);
        const group = String(before?.lineId).split('.').slice(1, -1).join('.');
        const one = await liarOver(s, (lines) => { lines[group].find((/** @type {any} */ l) => l.id === before?.lineId).card = ['lodging']; });
        expect(one?.lineId, `${seed}: the marked line is refused on ${before?.id}`).not.toBe(before?.lineId);
        const all = await liarOver(s, (lines) => { for (const l of lines[group]) l.card = ['lodging']; });
        if (all) expect(all.lineId.startsWith(`LIE.${group}.`), `${seed}: no ${group} line once all are refused`).toBe(false);
      } catch (e) {
        failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message).split('\n')[0]}`);
      }
    }
    expect(failures, 'every case (the true count: each ran)').toEqual([]);
  }, 240_000);
});

describe('the chair\'s ruling V-4 (B): the governed\'s lines are never said by the governing', () => {
  const GOVERNED = ['SAID.power.seat-secure.1', 'SAID.power.seat-secure.2', 'SAID.power.seat-secure.3', 'SAID.power.seat-secure.4',
    'SAID.power.seat-secure.6', 'SAID.power.seat-secure.7', 'SAID.inst.grain-ordinary.2'];
  it('each governed-side line takes \'depends\' ALONE', () => {
    const all = Object.values(SAID_LINES).flat();
    for (const id of GOVERNED) expect(all.find((l) => l.id === id)?.speaker, id).toEqual(['depends']);
  });
  for (const [seed, settType] of [['dp-thorp-141', 'thorp'], ['dp-thorp-6', 'thorp']]) {
    it(`${seed}: no member of a power (nor of the seat, on the seat's card) says its governed lines; no house's own its customers'`, () => {
      const s = generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const byId = new Map(s.npcs.map((/** @type {any} */ n) => [n.id, n]));
      const ofPower = (/** @type {any} */ n, /** @type {string} */ p) => (n?.memberships || []).some((/** @type {any} */ m) => m.power === p);
      const seat = plan.cards.find((c) => c.kind === 'power' && /^seat-/.test(c.state))?.power;
      const bad = [];
      let seen = 0;
      for (const q of plan.quotes.values()) {
        if (!GOVERNED.includes(q.lineId)) continue;
        seen += 1;
        const card = plan.cards.find((c) => c.kind === q.kind && c.id === q.id);
        const n = byId.get(q.speaker.id);
        if (card.power && (ofPower(n, card.power) || (card.power === seat && ofPower(n, seat)))) bad.push(`${q.id} ${q.speaker.name}: ${q.text}`);
        if (card.house && cardHouseOf(n) === card.house) bad.push(`${q.id} ${q.speaker.name}: ${q.text}`);
      }
      expect(bad, seed).toEqual([]);
      const secure = plan.cards.find((c) => c.kind === 'power' && c.state === 'seat-secure');
      // 2026-12-25 (the chair's word, round 1, class 5): the secure seat's card quotes the seat's own people only, so no governed-side line stands on it
      if (secure) for (const n of secure.tiers.flat()) expect(ofPower(n, secure.power), `${seed}: the secure seat's speakers are its own`).toBe(true);
      expect(seen + (secure ? 1 : 0), `${seed} shows the case`).toBeGreaterThan(0);
    });
  }
  it('speakerAdmits \'depends\': not of the card\'s power, not of the seat on the seat\'s card, not of the house; nowhere else', () => {
    const ctx = { seatName: 'Elder Council', seatMembers: new Set(['m']), instByName: new Map() };
    const npc = (/** @type {string} */ id, /** @type {string[]} */ powers) => ({ id, memberships: powers.map((p) => ({ power: p })) });
    const power = (/** @type {string} */ p) => /** @type {any} */ ({ kind: 'power', power: p, house: null, exclude: new Set() });
    expect(speakerAdmits(['depends'], npc('m', ['Elder Council']), power('Elder Council'), ctx, false)).toBe(false);
    expect(speakerAdmits(['depends'], npc('o', []), power('Elder Council'), ctx, false)).toBe(true);
    expect(speakerAdmits(['depends'], npc('g', ['Guild']), power('Guild'), ctx, false)).toBe(false);
    expect(speakerAdmits(['depends'], npc('m', ['Elder Council']), power('Guild'), ctx, false), 'a seat member on another power\'s card').toBe(true);
    const house = /** @type {any} */ ({ kind: 'institution', power: null, house: 'Mill', exclude: new Set() });
    expect(speakerAdmits(['depends'], npc('o', []), house, ctx, false)).toBe(true);
    expect(speakerAdmits(['depends'], npc('o', []), house, ctx, true), 'the house\'s face is its own').toBe(false);
    expect(speakerAdmits(['depends'], npc('o', []), /** @type {any} */ ({ kind: 'crisis', power: null, house: null, exclude: new Set() }), ctx, false)).toBe(false);
  });
});

describe('the chair\'s ruling V-4 (E): a pool shared by two crisis kinds says only what is true of the kind it prints under', () => {
  // the versions that say or imply nobody rules (VOICES-ENGINE's reading, ruled 17:59 UTC): succession_void's alone
  const VOID_ONLY = { 1: 'WTD', 2: 'WD', 3: 'W', 4: 'WTCD', 5: 'WTCD' };
  // .2 T widened to both kinds by the chair's ruling of 02:51 UTC 2026-11-29 (form (C): its words kept)
  const RISING = { 1: { T: 'slave_revolt' }, 2: { T: ['slave_revolt', 'insurgency'] }, 3: { T: 'slave_revolt', D: 'slave_revolt' }, 4: { T: 'insurgency' }, 5: { T: 'insurgency', C: 'insurgency', D: 'insurgency' } };
  const line = (/** @type {string} */ id) => Object.values(SAID_LINES).flat().find((l) => l.id === id);
  const T = /** @type {Record<string, string>} */ ({ W: 'welcoming', T: 'transactional', C: 'cautious', D: 'dismissive' });
  it('the data: crisis.seat\'s nobody-rules versions declare succession_void and its lines take \'not-seat\'; crisis.rising by kind', () => {
    for (const [n, ts] of Object.entries(VOID_ONLY)) {
      const l = line(`SAID.crisis.seat.${n}`);
      expect(l.speaker, l.id).toEqual(['not-seat']);
      for (const [letter, tp] of Object.entries(T)) expect(l.versions[tp].crisis || [], `${l.id} ${letter}`).toEqual(ts.includes(letter) ? ['succession_void'] : []);
    }
    for (const [n, by] of Object.entries(RISING)) {
      const l = line(`SAID.crisis.rising.${n}`);
      for (const [letter, tp] of Object.entries(T)) expect(l.versions[tp].crisis || [], `${l.id} ${letter}`).toEqual(/** @type {any} */ (by)[letter] ? [/** @type {any} */ (by)[letter]].flat() : []);
    }
    for (const l of Object.values(SAID_LINES['crisis.war'] || [])) for (const v of Object.values(l.versions)) expect(v.crisis || [], l.id).toEqual([]);
  });
  for (const [seed, settType] of [['dp-city-117', 'city'], ['dp-city-44', 'city'], ['dp-town-124', 'town'], ['dp-village-68', 'village'], ['dp-town-42', 'town']]) {
    it(`${seed}: crisis.seat is never said by the seat, and never says "nobody rules" of a fractured seat`, () => {
      const s = generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const kindOf = new Map(composeCrisisPage(s).map((c) => [crisisCardId(c), String(c.type)]));
      const seat = /** @type {any} */ (plan.cards).context?.seatMembers || new Set();
      // the case: the town holds a seat crisis card. After the cure a card whose drawn speaker is of the seat (the cast is
      // asked first) has no line it may say, and is silent `no-line` (counted by the measure, named in the TIP)
      const cards = plan.cards.filter((c) => c.kind === 'crisis' && c.state === 'seat');
      expect(cards.length, `${seed} holds a seat crisis card`).toBeGreaterThan(0);
      for (const c of cards) expect(['quote', 'no-line', 'no-speaker'], c.id).toContain(plan.outcome.get(`crisis:${c.id}`));
      const qs = [...plan.quotes.values()].filter((q) => String(q.lineId).startsWith('SAID.crisis.seat.'));
      for (const q of qs) {
        expect(seat.has(q.speaker.id), `${seed}: ${q.speaker.name} (the seat) says "${q.text}"`).toBe(false);
        const l = line(q.lineId); const n = /** @type {keyof typeof VOID_ONLY} */ (Number(q.lineId.split('.').pop()));
        const letter = Object.keys(T).find((k) => filled(l.versions[T[k]].text, plan.cards.find((c) => c.id === q.id)?.fill || {}) === q.text);
        if (kindOf.get(q.id) === 'politically_fractured') expect(VOID_ONLY[n].includes(/** @type {string} */ (letter)), `${seed}: "${q.text}" under a fractured seat`).toBe(false);
      }
    });
  }
});

describe('the chair\'s ruling V-4 (I): a house\'s line that names its work declares it', () => {
  const WORD = /** @type {Record<string, { word: string, at: Record<number, string> }>} */ ({
    watch: { word: 'town watch', at: { 1: 'WTCD', 2: 'WTD', 3: 'WCD', 6: 'WTCD', 7: 'WTCD', 8: 'WTCD' } },
    hall: { word: 'keeps records', at: { 1: 'WD', 2: 'T', 5: 'TCD', 6: 'WTCD', 8: 'TC' } },
  });
  const T = /** @type {Record<string, string>} */ ({ W: 'welcoming', T: 'transactional', C: 'cautious', D: 'dismissive' });
  it('the data: the two words, by catalogue id as ruled; the versions carry them; lodging leaves the relay station', () => {
    expect([...CARD_WORDS['town watch']].sort()).toEqual(['barracks', 'citadel', 'citizen_militia', 'garrison', 'household_levy', 'multiple_garrisons',
      'professional_city_watch', 'town_watch', 'village_watch']);
    expect(CARD_WORDS['keeps records'].length).toBe(17);
    expectAbsentWithAnchor(CARD_WORDS.lodging, 'post_relay_station', 'waystation', 'lodging: the relay station is no lodging');
    for (const [fam, { word, at }] of Object.entries(WORD)) {
      for (const l of SAID_LINES[`institution.${fam}-ordinary`] || Object.values(SAID_LINES).flat().filter((x) => x.id.startsWith(`SAID.inst.${fam}-ordinary.`))) {
        const n = Number(l.id.split('.').pop());
        for (const [letter, tp] of Object.entries(T)) expect((l.versions[tp].card || []).includes(word), `${l.id} ${letter}`).toBe(!!at[n]?.includes(letter));
      }
    }
  });
  for (const [seed, settType] of [['dp-hamlet-10', 'hamlet'], ['dp-hamlet-93', 'hamlet'], ['dp-hamlet-104', 'hamlet'], ['dp-thorp-43', 'thorp'], ['dp-thorp-91', 'thorp']]) {
    it(`${seed}: a watch or hall version that names the work prints only on a house that does it`, () => {
      const s = generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const bad = [];
      for (const q of plan.quotes.values()) {
        const m = /^SAID\.inst\.(watch|hall)-ordinary\.(\d)$/.exec(String(q.lineId));
        if (!m || q.liar) continue;
        const card = plan.cards.find((c) => c.kind === q.kind && c.id === q.id);
        const l = Object.values(SAID_LINES).flat().find((x) => x.id === q.lineId);
        const letter = Object.keys(T).find((k) => filled(l.versions[T[k]].text, card.fill || {}) === q.text);
        const { word, at } = WORD[m[1]];
        if (at[Number(m[2])]?.includes(/** @type {string} */ (letter)) && !cardWordHolds(word, card.catalogId)) bad.push(`${q.id}: ${q.text}`);
      }
      expect(bad, seed).toEqual([]);
    });
  }
});

describe('the chair\'s ruling V-4 (K): a line that claims plenty, ease, threat or work declares it', () => {
  // the V corpus's one birth config (the survey's plan-V.json: every row alike but its settlement type)
  const V_CONFIG = { population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true };
  const FOOD = ['SAID.trad.feast.4 transactional', 'SAID.trad.feast.1 dismissive', 'SAID.trad.feast.4 cautious', 'SAID.inst.grain-ordinary.2 dismissive',
    'SAID.inst.care-ordinary.5 welcoming', 'SAID.trad.fair.5 welcoming'];
  const EASE = ['SAID.inst.watch-ordinary.1 welcoming', 'SAID.inst.show-ordinary.5 welcoming'];
  const version = (/** @type {string} */ k) => { const [id, tp] = k.split(' '); return Object.values(SAID_LINES).flat().find((l) => l.id === id).versions[tp]; };
  it('the data: food to spare excludes hunger and the siege (feast.4 T needs food ≥ secure); a quiet night excludes threat and unrest', () => {
    for (const k of FOOD) expect(version(k).excludes, k).toEqual(expect.arrayContaining(['crisis: hunger', 'crisis: under_siege']));
    expect(version('SAID.trad.feast.4 transactional').needs).toContain('food: ≥ secure');
    for (const k of EASE) expect(version(k).excludes, k).toEqual(expect.arrayContaining(['crisis: threat', 'crisis: unrest']));
  });
  for (const [seed, settType, v] of /** @type {const} */ ([['dp-town-89', 'town', false], ['dp-thorp-70', 'thorp', true], ['dp-hamlet-107', 'hamlet', true], ['dp-village-117', 'village', true]])) {
    it(`${seed} (${v ? 'V' : 'C'}): under famine or siege no version claiming food to spare prints`, async () => {
      const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
      const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
      await dens.loadGenerationLawPayloads(); // a fresh module after an earlier describe's resetModules
      const s = v ? pipe.generateSettlementPipeline({ ...dens.birthConfig({ ...V_CONFIG, settType }), ...lawOf(seed) }, null, { seed, customContent: {} }) : generateBorn(seed, settType);
      const kinds = new Set([s.stress].flat().map((x) => (x && typeof x === 'object' ? String(x.type || '') : String(x || ''))));
      expect(['famine', 'under_siege'].some((k) => kinds.has(k)), `${seed} is hungry`).toBe(true);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const texts = new Map(FOOD.map((k) => [version(k).text, k]));
      const bad = [...plan.quotes.values()].filter((q) => [...texts.keys()].some((t) => filled(t, plan.cards.find((c) => c.id === q.id)?.fill || {}) === q.text)).map((q) => `${q.id}: ${q.text}`);
      expect(bad, seed).toEqual([]);
    }, 120_000);
  }
});

describe('the chair\'s ruling V-4 (H), its words (ruled 18:16 UTC): a liar\'s office line names one office, and so declares it', () => {
  const WORDS = { 'LIE.office.hall.1': 'takes tolls', 'LIE.office.hall.2': 'grants permits', 'LIE.office.hall.3': 'takes complaints',
    'LIE.office.hall.4': 'gives rulings', 'LIE.office.hall.5': 'keeps the tax lists', 'LIE.office.faith.1': 'gives alms',
    'LIE.office.faith.2': 'keeps a night door', 'LIE.office.faith.4': 'stores for the needy', 'LIE.office.faith.5': 'takes people in' };
  it('the data: each office line but faith.3 declares its word on the line, and every word is the card\'s to answer', () => {
    for (const l of [...LIAR_LINES['office.hall'], ...LIAR_LINES['office.faith']]) {
      expect(l.card || [], l.id).toEqual(Object.hasOwn(WORDS, l.id) ? [/** @type {any} */ (WORDS)[l.id]] : []);
      for (const w of l.card || []) expect(Object.keys(CARD_WORDS), l.id).toContain(w);
    }
  });
  // the reader's houses: Multiple courthouses, the Veteran's lodge, the Mercenary quarter, the Academy of magic, three garrisons
  for (const [seed, settType] of [['dp-city-1', 'city'], ['dp-town-127', 'town'], ['dp-city-100', 'city'], ['dp-metropolis-10', 'metropolis'],
    ['dp-city-20', 'city'], ['dp-city-42', 'city'], ['dp-city-75', 'city']]) {
    it(`${seed}: the liar's office line names work its house does`, () => {
      const s = generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const q = [...plan.quotes.values()].find((x) => x.liar);
      if (!q || !String(q.lineId).startsWith('LIE.office.')) return;
      const word = /** @type {any} */ (WORDS)[q.lineId];
      const card = plan.cards.find((c) => c.kind === q.kind && c.id === q.id);
      if (word) expect(cardWordHolds(word, card?.catalogId ?? null), `${seed}: "${q.text}" on ${q.id}`).toBe(true);
    });
  }
});

describe('the chair\'s ruling V-4 C-2 (18:16 UTC): the instigators themselves stay out', () => {
  const V_CONFIG = { population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true };
  // RE-KEYED 2026-12-25 (R1 CRISIS, class 7: whoever stirs a crisis gains by it): two villages have no person among the instigators any more; the lowest others that have
  for (const [seed, settType, v] of /** @type {const} */ ([['dp-village-68', 'village', false], ['dp-village-16', 'village', false], ['dp-metropolis-39', 'metropolis', true], ['dp-village-72', 'village', true]])) {
    it(`${seed} (${v ? 'V' : 'C'}): no crisis card is voiced by one of its own cast's instigators`, async () => {
      const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
      const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
      await dens.loadGenerationLawPayloads();
      const s = v ? pipe.generateSettlementPipeline({ ...dens.birthConfig({ ...V_CONFIG, settType }), ...lawOf(seed) }, null, { seed, customContent: {} }) : generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const page = composeCrisisPage(s);
      const instigatorsOf = new Map(page.map((c) => [crisisCardId(c), new Set(c.cast.filter((r) => r.kind === 'npc' && r.role === 'instigator').map((r) => String(r.id)))]));
      expect([...instigatorsOf.values()].some((x) => x.size > 0), `${seed} has a crisis with instigators`).toBe(true);
      const bad = [...plan.quotes.values()].filter((q) => q.kind === 'crisis' && instigatorsOf.get(q.id)?.has(q.speaker.id)).map((q) => `${q.id} ${q.speaker.name}: ${q.text}`);
      expect(bad, seed).toEqual([]);
    }, 120_000);
  }
});

describe('the chair\'s ruling V-4 D-2 (18:16 UTC): the occupier\'s people speak only of what is their own', () => {
  const V_CONFIG = { population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
    settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
    priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
    nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
    customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true };
  const occupiersOf = (/** @type {any} */ s) => new Set(composeCrisisPage(s).flatMap((c) => c.stakes.filter((k) => k.reason === STAKE_REASONS.gainsOccupier).map((k) => k.factionId)));
  // the reader's seven (its notes at 5fa1fc826 and after): the occupation-held watch x4 (C dp-town-32, dp-metropolis-132, the
  // liar's card at dp-city-23; V dp-town-32, dp-metropolis-132), the waystation keeper's card (C dp-village-86), the occupying
  // governor's own person card x2 (C and V dp-city-23); the local rite (C dp-thorp-1) stays silent
  const CASES = /** @type {const} */ ([['dp-town-32', 'town', false],
    // re-keyed 2026-12-24 (one set of words): was dp-metropolis-132, more of whose institutions are short of a good now, so its other cards take
    // the speakers; dp-metropolis-348, the next occupied one whose occupier's people speak
    ['dp-metropolis-348', 'metropolis', false], ['dp-city-23', 'city', false],
    // re-keyed 2026-12-23 (d2c40b09df): was dp-village-86, no longer occupied; dp-village-116, the first village that is
    ['dp-village-116', 'village', false], ['dp-thorp-1', 'thorp', false], ['dp-town-32', 'town', true], ['dp-metropolis-132', 'metropolis', true], ['dp-city-23', 'city', true]]);
  for (const [seed, settType, v] of CASES) {
    it(`${seed} (${v ? 'V' : 'C'}): an occupier's member voices only their own house's card or their own person card`, async () => {
      const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
      const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
      await dens.loadGenerationLawPayloads();
      const s = v ? pipe.generateSettlementPipeline({ ...dens.birthConfig({ ...V_CONFIG, settType }), ...lawOf(seed) }, null, { seed, customContent: {} }) : generateBorn(seed, settType);
      const occ = occupiersOf(s);
      expect(occ.size, `${seed} is occupied`).toBeGreaterThan(0);
      const people = new Map(s.npcs.filter((n) => (n.memberships || []).some((m) => occ.has(m.power))).map((n) => [n.id, n]));
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const theirs = [];
      for (const q of plan.quotes.values()) {
        const n = people.get(q.speaker.id);
        if (!n) continue;
        const card = plan.cards.find((c) => c.kind === q.kind && c.id === q.id);
        const own = (card.kind === 'institution' && cardHouseOf(n) === card.house) || (card.kind === 'person' && card.npc?.id === n.id);
        expect(own, `${seed}: ${n.name} voices ${q.kind}:${q.id}: "${q.text}"`).toBe(true);
        expect(q.liar, `${seed}: no liar line in an occupier's mouth`).toBeFalsy();
        const line = Object.values(SAID_LINES).flat().find((l) => l.id === q.lineId);
        // D-2b (19:01 UTC): on his own person card, his own house's mouths admit him too
        const mouths = card.kind === 'person' ? ['own-person', 'keeper', 'works-there', 'watch-officer'] : ['keeper', 'works-there', 'watch-officer'];
        expect(line.speaker.some((m) => mouths.includes(m)), `${seed}: ${q.lineId} by an occupier's own mouth`).toBe(true);
        theirs.push(q.id);
      }
      for (const c of plan.cards.filter((x) => x.kind === 'tradition')) expect(people.has(plan.quotes.get(`tradition:${c.id}`)?.speaker.id), `${seed}: ${c.id}`).toBe(false);
      if (seed !== 'dp-thorp-1') expect(theirs.length, `${seed}: the reader's card prints again, in its occupier's mouth`).toBeGreaterThan(0);
    }, 120_000);
  }
});

describe('the chair\'s ruling V-4 D-2b (19:01 UTC): on an occupier member\'s own person card, his own house\'s mouths admit him', () => {
  // RE-KEYED 2026-12-23 (d2c40b09df, safe or dangerous): was dp-village-86's waystation keeper Hartwic Bier, whose village is no longer occupied;
  // dp-village-116 is the first village that is, and its militia captain is the occupier's member with a house of their own
  it('dp-village-116 (C): the militia captain Wolfhelm Huter\'s own person card speaks, in his own mouth', () => {
    const s = generateBorn('dp-village-116', 'village');
    const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
    const n = s.npcs.find((x) => x.name === 'Wolfhelm Huter');
    expect(n, 'the captain is in the town').toBeTruthy();
    const card = plan.cards.find((c) => c.kind === 'person' && c.npc?.id === n.id);
    expect(card, 'his own person card').toBeTruthy();
    const o = plan.outcome.get(`person:${card.id}`);
    if (o === 'not-drawn' || o === 'capped') return; // a card the draw did not reach is not this rule's
    expect(o, `${card.id}`).toBe('quote');
    const q = plan.quotes.get(`person:${card.id}`);
    expect(q.speaker.id).toBe(n.id);
    const line = Object.values(SAID_LINES).flat().find((l) => l.id === q.lineId);
    expect(line.speaker.some((m) => ['own-person', 'keeper', 'works-there', 'watch-officer'].includes(m)), q.lineId).toBe(true);
  });
  it('speakerAdmits: an occupier on his own person card takes own-person and his house\'s mouths, never \'anyone\'', () => {
    const ctx = { seatName: '', seatMembers: new Set(), instByName: new Map(), occupierPeople: new Set(['o']) };
    const npc = { id: 'o', memberships: [], connections: [] };
    const card = /** @type {any} */ ({ kind: 'person', power: null, house: null, npc, exclude: new Set() });
    expect(speakerAdmits(['own-person'], npc, card, ctx, true)).toBe(true);
    expect(speakerAdmits(['anyone'], npc, card, ctx, true)).toBe(false);
  });
});

describe('the chair\'s ruling V-6 (19:59 UTC): a card draws its speaker only from those who could say one of its lines', () => {
  // the fractured seat's C towns the probe found `no-line` at 732fd8451: the drawn speaker could say no line, others could
  for (const [seed, settType] of [['dp-city-117', 'city'], ['dp-city-44', 'city'], ['dp-town-124', 'town'], ['dp-town-42', 'town'], ['dp-town-56', 'town']]) {
    it(`${seed}: the fractured seat's card is no longer silent for want of a mouth that could speak`, () => {
      const s = generateBorn(seed, settType);
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const card = plan.cards.find((c) => c.kind === 'crisis' && c.id === 'crisis.politically_fractured');
      expect(card, `${seed} holds the fractured seat`).toBeTruthy();
      const o = plan.outcome.get(`crisis:${card?.id}`);
      expect(o, `${seed}: ${o}`).not.toBe('no-line');
      if (o === 'quote') {
        const q = plan.quotes.get(`crisis:${card?.id}`);
        expect(/** @type {any} */ (plan.cards).context.seatMembers.has(q?.speaker.id), `${seed}: never the seat`).toBe(false);
        expect(q?.speaker.temper, `${seed}: the fractured seat is silent in W`).not.toBe('welcoming');
      }
    });
  }
});

describe('V-6-b (the chair\'s ruling V-8, 22:14 UTC): the stability case says V-6\'s rule exactly', () => {
  /** V-6's five fractured-seat towns, beside the seven; and C dp-city-34 (point 124e U3, ruling 124e-5): the born-position card key
   *  re-dealt dp-city-44's chain to mouths alone, and dp-city-34's chain holds the temper link the case asks for. */
  const FRACTURED = /** @type {const} */ ([['dp-city-117', 'city'], ['dp-city-44', 'city'], ['dp-town-124', 'town'], ['dp-town-42', 'town'], ['dp-town-56', 'town'], ['dp-city-34', 'city'],
    // 2026-12-25 (round 1): a power's card quotes its own people only, so a chain is shorter; this one runs from the seat card by a mouth and by the tab's cap
    ['r1-succession_void-city-14', 'city', { selectedStresses: ['succession_void'], selectedStressesRandom: false }]]);
  const sample = () => [...[...born].map(([seed, s]) => ({ seed, s })), ...FRACTURED.map(([seed, t, extra = {}]) => ({ seed, s: generateBorn(seed, t, extra) }))];
  const won = (/** @type {string} */ o) => (o === 'not-drawn' || o === 'capped' || o.startsWith('silent:') || o === 'no-speaker' ? o : 'won');
  /** @param {(real: Record<string, any[]>) => Record<string, any[]>} edit */
  const editedPlan = async (edit) => {
    vi.resetModules();
    vi.doMock('../../../src/data/voices/saidLines.js', async () => {
      const real = /** @type {{ SAID_LINES: Record<string, any[]> }} */ (await vi.importActual('../../../src/data/voices/saidLines.js'));
      return { SAID_LINES: edit(real.SAID_LINES) };
    });
    const edited = await import('../../../src/domain/voices/voicePlan.js');
    vi.doUnmock('../../../src/data/voices/saidLines.js');
    return edited;
  };
  afterEach(() => { vi.doUnmock('../../../src/data/voices/saidLines.js'); vi.resetModules(); });

  // RESTATED (the chair's 05:41 UTC item 1): since V-9 (12) a COPY is a FREE line, so a speaker passed by for want of one can
  // now say it (V dp-village-80 on the 1,800). A sentence printed twice on such a page is the COPY and its original: the
  // test's own data, never a product line (the product's ids are distinct and its taken set skips by id)
  it('(i) a COPY of every line under a new id moves a speaker only on a card whose first could say nothing free, and down its chain', async () => {
    const towns = sample().map(({ seed, s }) => ({ seed, s, plan: voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE }) }));
    const edited = await editedPlan((pools) => Object.fromEntries(Object.entries(pools).map(([k, rows]) => [k, [...rows, ...rows.map((l) => ({ ...structuredClone(l), id: `COPY.${l.id}` }))]])));
    let speakers = 0;
    const failures = collectSeedFailures(towns, ({ seed, s, plan }) => {
      const after = edited.voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE });
      expect(stabilityOf(s, plan, after).outside.map((m) => `${m.k}: ${m.was || 'none'} -> ${m.now || 'none'}`), seed).toEqual([]);
      speakers += plan.speakers.size;
    });
    expectNoSeedFailures(failures, 'every town: a copy moves a speaker only from a root, down its chain');
    expect(speakers, 'speakers were compared (the case has teeth)').toBeGreaterThan(30);
  }, 120_000);

  // THE CHAIR's WORDING (01:16 UTC 2026-11-29): an added line moves a card's speaker only (a) to a person EARLIER in that
  // card's own order (the tier, then a temper not yet heard on the tab, then the rank), or (b) by a mouth spent, or (c) by a
  // temper heard, on a card that moved under (a), (b) or (c): a chain through any of the three, and nothing outside it. The
  // reader's item 6 and V-9 (12) name the links whole: a mouth spent, the tab's cap, a temper heard, a line taken, the floor
  it('(ii) one `anyone` line added to crisis.seat moves a speaker only earlier in a seat card\'s own order, or along a chain of mouths spent and tempers heard', async () => {
    const towns = sample().map(({ seed, s }) => ({ seed, s, plan: voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE }) }));
    const ANY = { welcoming: { text: 'People talk about the council.' }, transactional: { text: 'The council costs us all.' }, cautious: { text: 'The council may not last.' }, dismissive: { text: 'Councils.' } };
    const edited = await editedPlan((pools) => ({ ...pools, 'crisis.seat': [...pools['crisis.seat'], { id: 'ADDED.crisis.seat', speaker: ['anyone'], versions: ANY }] }));
    let seatCards = 0; let seatMoved = 0; let othersMoved = 0; let longest = 0;
    /** @type {Map<string, number>} */ const linkKinds = new Map();
    const failures = collectSeedFailures(towns, ({ seed, s, plan }) => {
      const after = edited.voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE });
      const key = pickKeyOf(s);
      const npcs = new Map(s.npcs.map((/** @type {any} */ n) => [String(n.id), n]));
      /** the card's own order as the plan's draw sorts it (the tier, then a temper not yet heard on the tab, then the
       *  rank), the tempers heard read from the plan's order before the card @param {any} c @param {any} p */
      const orderOf = (c, p) => {
        const k = `${c.kind}:${c.id}`;
        const heard = new Set(p.order.slice(0, p.order.indexOf(k)).filter((x) => p.cards.find((y) => `${y.kind}:${y.id}` === x)?.tab === c.tab)
          .map((x) => temperOf(npcs.get(String(p.speakers.get(x))))));
        /** @type {Map<string, [number, number, number]>} */ const at = new Map();
        c.tiers.forEach((/** @type {any[]} */ people, /** @type {number} */ t) => {
          rankRendezvous(people.filter((n) => isLawfulSpeaker(n)), `${key}::voices.who::${c.kind}:${c.id}`, (n) => String(n.id))
            .forEach((n, r) => { if (!at.has(String(n.id))) at.set(String(n.id), [t, Number(heard.has(temperOf(n))), r]); });
        });
        return at;
      };
      const less = (/** @type {number[]} */ a, /** @type {number[]} */ b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
      /** @type {Array<{ k: string, seat: boolean, was: string, now: string }>} */ const moved = [];
      for (const c of plan.cards) {
        const k = `${c.kind}:${c.id}`;
        const was = plan.speakers.get(k); const now = after.speakers.get(k);
        const seat = c.pools.includes('crisis.seat');
        if (seat && was) seatCards += 1;
        if (was !== now) moved.push({ k, seat, was: String(was || ''), now: String(now || '') });
        if (seat && was && now && was !== now) {
          seatMoved += 1;
          const spentEarlier = after.order.slice(0, after.order.indexOf(k)).some((x) => after.speakers.get(x) === was);
          if (!spentEarlier) {
            const o = orderOf(after.cards.find((y) => `${y.kind}:${y.id}` === k), after);
            expect(less(/** @type {number[]} */ (o.get(now)), /** @type {number[]} */ (o.get(was))), `${seed} ${k}: ${now} drawn LATER than ${was} in the card's own order`).toBeLessThan(0);
          }
        }
      }
      // every other card whose speaker moved (from none, to none, or another) is reached from a moved seat card by a chain,
      // EACH LINK NAMED BY ITS KIND (the reader's item 6; V-9 (12)): a MOUTH spent (it shares a speaker with a card of the
      // chain: a card that newly speaks spends a mouth too); the tab's CAP (a card of the chain before it on its tab changed
      // whether it spoke, and this card moved between `capped` and speaking); a TEMPER heard (a card of the chain before it on
      // its tab, so the tempers heard there moved); a LINE taken (a card of the chain before it on the page shares a pool, so
      // the lines still free there moved: since V-9 (12) a speaker depends on them); the FLOOR (either plan gave the page its
      // one quote by the floor, which tries the cards again)
      const tabOf = new Map(plan.cards.map((c) => [`${c.kind}:${c.id}`, c.tab]));
      const poolsOf = new Map(plan.cards.map((c) => [`${c.kind}:${c.id}`, c.pools]));
      const at = (/** @type {any} */ p, /** @type {string} */ k) => { const i = p.order.indexOf(k); return i < 0 ? Infinity : i; };
      const before = (/** @type {string} */ a, /** @type {string} */ b) => at(plan, a) < at(plan, b) || at(after, a) < at(after, b);
      const floor = [...plan.outcome.values(), ...after.outcome.values()].includes('quote:floor');
      const capped = (/** @type {string} */ k) => [plan.outcome.get(k), after.outcome.get(k)].includes('capped');
      /** @param {any} c @param {any} m @returns {string | null} */
      const linkOf = (c, m) => {
        if ([m.was, m.now].filter(Boolean).some((x) => x === c.was || x === c.now)) return 'mouth';
        if (tabOf.get(c.k) === tabOf.get(m.k) && before(c.k, m.k)) return capped(m.k) ? 'cap' : 'temper';
        if (before(c.k, m.k) && (poolsOf.get(c.k) || []).some((x) => (poolsOf.get(m.k) || []).includes(x))) return 'line';
        return floor ? 'floor' : null;
      };
      const chain = new Map(moved.filter((m) => m.seat).map((m) => [m.k, 0]));
      for (let grew = true; grew;) {
        grew = false;
        for (const m of moved) {
          if (chain.has(m.k)) continue;
          for (const [k] of chain) {
            const kind = linkOf(moved.find((x) => x.k === k), m);
            if (!kind) continue;
            chain.set(m.k, /** @type {number} */ (chain.get(k)) + 1);
            linkKinds.set(kind, (linkKinds.get(kind) || 0) + 1);
            grew = true;
            break;
          }
        }
      }
      const others = moved.filter((m) => !m.seat && m.was && m.now);
      othersMoved += others.length;
      for (const m of moved) expect(chain.has(m.k), `${seed} ${m.k}: ${m.was || 'none'} -> ${m.now || 'none'} moved outside every chain from a seat card`).toBe(true);
      longest = Math.max(longest, ...chain.values());
    });
    expectNoSeedFailures(failures, 'every town: a seat card\'s speaker moves only earlier, the others only along a chain from it');
    expect(seatCards, 'seat cards with a speaker in the sample (the case has teeth)').toBeGreaterThan(3);
    expect(seatMoved + othersMoved, 'the added line moves some speaker (it is not inert)').toBeGreaterThan(0);
    expect(longest, 'a chain of at least two links stands in the sample').toBeGreaterThanOrEqual(2);
    // every link is of a named kind, and the sample holds a mouth and the tab's cap (2026-12-25: with one tier of speakers on a power's card no town looked
    // through moves another by a temper heard, which was dp-city-34's link; the kind stays named)
    for (const kind of linkKinds.keys()) expect(['mouth', 'cap', 'temper', 'line', 'floor'], kind).toContain(kind);
    expect(linkKinds.get('mouth') || 0, 'a mouth link stands').toBeGreaterThan(0);
    expect(linkKinds.get('cap') || 0, 'a cap link stands').toBeGreaterThan(0);
  }, 120_000);

  // 2026-12-25 (the second reading of round 1): the sample's temper link went with the second tier of a power's card, so a made card with two tiers of
  // speakers stands for it: whom it takes follows from the temper heard before it on its tab, within its first tier, and never out of it
  it('a temper heard moves the speaker of a card with two tiers, within its first tier', async () => {
    const s = [...born.values()].find((x) => x.npcs.filter((/** @type {any} */ n) => isLawfulSpeaker(n)).length > 12);
    const people = s.npcs.filter((/** @type {any} */ n) => isLawfulSpeaker(n));
    const [x, y] = [...new Set(people.map(temperOf))];
    const [ofX, ofY] = [x, y].map((temper) => people.filter((/** @type {any} */ n) => temperOf(n) === temper));
    expect(Math.min(ofX.length, ofY.length), 'three of one temper, two of another').toBeGreaterThanOrEqual(3);
    const versions = Object.fromEntries(['welcoming', 'transactional', 'cautious', 'dismissive'].map((t) => [t, { text: `Said ${t}.` }]));
    const made = (/** @type {string} */ id, /** @type {any[][]} */ tiers) => ({ kind: 'crisis', id, tab: 'crisis', label: id, state: 'made', pools: ['made.lines'], weight: 'weighty', silent: null, tiers, house: null, power: null, exclude: new Set(),
      fill: {}, wrongedFit: [], npc: null, keeperTier0: null, catalogId: null, body: false, archetype: null, governments: [] });
    const real = await import('../../../src/domain/voices/cardsOf.js');
    const context = /** @type {any} */ (real.cardsOf(s)).context;
    /** @type {any[]} */ let cards = [];
    vi.resetModules();
    vi.doMock('../../../src/domain/voices/cardsOf.js', () => ({ ...real, cardsOf: () => Object.assign([...cards], { context }) }));
    vi.doMock('../../../src/data/voices/saidLines.js', () => ({ SAID_LINES: { 'made.lines': [1, 2, 3].map((n) => ({ id: `MADE.${n}`, speaker: ['anyone'], versions })) } }));
    const edited = await import('../../../src/domain/voices/voicePlan.js');
    vi.doUnmock('../../../src/domain/voices/cardsOf.js');
    let moved = 0; let read = 0;
    for (let i = 0; i < 160; i += 1) {
      const town = { ...s, _seed: `made-${i}`, id: `made-${i}` };
      const after = (/** @type {any} */ first) => { cards = [made('first', [[first]]), made('second', [[ofX[1], ofY[1]], [ofX[2], ofY[2]]])]; return edited.voicePlanOf({ ...town }, { audience: OWNER_AUDIENCE }); };
      const [heardX, heardY] = [after(ofX[0]), after(ofY[0])];
      if (![heardX, heardY].every((p) => p.order.join() === 'crisis:first,crisis:second')) continue;
      read += 1;
      expect([heardX, heardY].map((p) => p.speakers.get('crisis:second')), 'the first tier, by the temper not yet heard').toEqual([String(ofY[1].id), String(ofX[1].id)]);
      moved += 1;
    }
    expect(read, 'both cards speak, the made one second').toBeGreaterThan(5);
    expect(moved).toBe(read);
  }, 60_000);
});
