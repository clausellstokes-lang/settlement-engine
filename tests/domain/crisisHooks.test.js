/**
 * tests/domain/crisisHooks.test.js — the hooks a crisis adds, bound to its cast
 * (src/domain/crisis/crisisHooks.js; the HOOKS-UNDER-STRESS lane, SOAK-1000 §3): one hook naming a
 * line role's holder with the role's reason, one naming the lever and the faction that loses, both
 * spoken only where the record does not contradict them; and the catalog crisis hook's `{holder}`
 * slot, filled by name only where the sentence names a role the cast holds.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import {
  CRISIS_HOOK_SLOTS, CRISIS_NOUN, crisisHookFor, crisisHooksOf, lineRoleHolderOf, slotCrisisHook,
} from '../../src/domain/crisis/crisisHooks.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { CAST_REASONS, CRISIS_NATURE, STAKE_REASONS } from '../../src/domain/crisis/crisisCast.js';
import { OCCUPIED_COLLABORATOR_SENTENCE, STRESS_TYPE_MAP, STRESS_TYPE_SIBLINGS } from '../../src/data/stressTypes.js';
import { hookTruthViolations, settlementHookFacts } from '../../src/domain/coherence/hookTruth.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const npcRow = (role, id, name, reason) => ({ role, kind: 'npc', id, name, reason, temporary: false });
const cast = (roles, levers = [], stakes = []) => ({
  nature: 'natural', rank: 1, roles, absent: [], stakes, levers,
  ifNothingIsDone: { residualEffects: [] }, playersSeeFirst: [], links: [],
});
const town = (extra = {}) => ({
  tier: 'town',
  npcs: [
    { id: 'n1', name: 'Mara Vell', role: 'Miller', memberships: [{ power: 'Millers’ Guild', rank: 1 }] },
    { id: 'n2', name: 'Oswin Hale', role: 'Mayor', memberships: [{ power: 'Town Council', rank: 1 }] },
  ],
  ...extra,
});

describe('crisisHooksOf: one hook bound to the cast, one bound to the lever', () => {
  it('the cast hook names the line role\'s holder, with their house and the role\'s reason as its fact', () => {
    const entry = { type: 'famine', cast: cast([npcRow('brunt', 'n1', 'Mara Vell', CAST_REASONS.bruntBase.food_security)]) };
    const [hook] = crisisHooksOf(town(), entry);
    expect(hook).toEqual({
      text: 'In the famine, Mara Vell of the Millers’ Guild takes the worst of it: the hunger falls first on its people.',
      bound: 'cast',
      link: { kind: 'npc', id: 'n1', label: 'Mara Vell' },
    });
  });

  it('a person in two powers is named of their FIRST-RANK power (PEOPLE-2 CAST-DERIVED: the card\'s best standing)', () => {
    const entry = { type: 'famine', cast: cast([npcRow('brunt', 'n1', 'Mara Vell', CAST_REASONS.bruntBase.food_security)]) };
    const s = town();
    s.npcs[0] = { ...s.npcs[0], memberships: [{ power: 'Town Council', rank: 3 }, { power: 'Millers’ Guild', rank: 1 }] };
    expect(crisisHooksOf(s, entry)[0].text).toBe('In the famine, Mara Vell of the Millers’ Guild takes the worst of it: the hunger falls first on its people.');
    s.npcs[0] = { ...s.npcs[0], memberships: [] };
    expect(crisisHooksOf(s, entry)[0].text).toBe('In the famine, Mara Vell takes the worst of it: the hunger falls first on its people.');
  });

  it('the lever hook names the house the players can push, its holder, and the faction that loses with the reason', () => {
    const entry = {
      type: 'famine',
      cast: cast([], [{ institution: 'Town granary', holderId: 'n1', holderName: 'Mara Vell' }],
        [{ factionId: 'Merchants', stake: 'gains', reason: STAKE_REASONS.gainsHolds }, { factionId: 'Town Council', stake: 'loses', reason: STAKE_REASONS.loses }]),
    };
    expect(crisisHooksOf(town(), entry)).toEqual([{
      text: 'The famine turns on the town granary, run by Mara Vell: if it gives way, the Town Council loses most, because its own people feel the crisis first.',
      bound: 'lever',
      link: { kind: 'faction', id: 'Town Council', label: 'Town Council' },
    }]);
  });

  it('a person holding a line role is preferred over a house holding an earlier one; the required roles\' order decides among people', () => {
    const c = cast([
      { role: 'brunt', kind: 'faction', id: 'Farmers', name: 'Farmers', reason: 'r', temporary: false },
      npcRow('lever', 'n1', 'Mara Vell', CAST_REASONS.leverRuns),
      npcRow('exploiter', 'n2', 'Oswin Hale', CAST_REASONS.exploiterPower),
    ]);
    expect(lineRoleHolderOf('famine', c)).toMatchObject({ role: 'lever', name: 'Mara Vell' });
    // an occasional role is never the line role
    expect(lineRoleHolderOf('famine', cast([npcRow('exploiter', 'n2', 'Oswin Hale', 'r')]))).toBeNull();
  });

  it('a crisis with no cast, no holder and no lever adds nothing', () => {
    expect(crisisHooksOf(town(), { type: 'famine' })).toEqual([]);
    expect(crisisHooksOf(town(), { type: 'famine', cast: cast([]) })).toEqual([]);
  });

  it('on a place the record calls fed, a famine hook says "the crisis", never the word the classifier refuses', () => {
    const fed = town({ economicState: { foodSecurity: { label: 'Secure' } } });
    const entry = { type: 'famine', cast: cast([npcRow('lever', 'n1', 'Mara Vell', CAST_REASONS.leverRuns)]) };
    const [hook] = crisisHooksOf(fed, entry);
    // TAIL-CRISIS batch 3 (re-keyed by identity): a predicate reason is said of the holder, never after a colon
    expect(hook.text).toBe('In the crisis, Mara Vell of the Millers’ Guild, who runs the office that decides how the crisis goes, holds the key to it.');
    expect(hookTruthViolations(hook.text, settlementHookFacts(fed))).toEqual([]);
  });

  it('the tier noun is spoken through the estate\'s one rewrite ("the town" in a hamlet becomes "the hamlet")', () => {
    const hamlet = town({ tier: 'hamlet' });
    const entry = { type: 'under_siege', cast: cast([{ role: 'defender', kind: 'institution', id: 'Watch house', name: 'Watch house', reason: CAST_REASONS.defenderInstitution, temporary: false }]) };
    const [hook] = crisisHooksOf(hamlet, entry);
    // re-keyed by identity (R2-CODE-B-4, ROUND THREE item 4, the chair's ruling): the hook names the house through houseInProse,
    // so the catalogue's sentence-case "Watch house" reads lower-led mid-sentence; the same hook, the same holder and reason.
    expect(hook.text).toBe("In the siege, the watch house leads the defence: the hamlet's defence, with no one on the roster leading it.");
    expect(hookTruthViolations(hook.text, settlementHookFacts(hamlet))).toEqual([]);
  });

  it('every kind of the catalog has a noun and a nature', () => {
    expect(Object.keys(CRISIS_NOUN).sort()).toEqual(Object.keys(STRESS_TYPE_MAP).sort());
    expect(Object.keys(CRISIS_NATURE).sort()).toEqual(Object.keys(STRESS_TYPE_MAP).sort());
  });
});

describe('slotCrisisHook: the catalog sentence gains a {holder} slot only where it names a role the cast holds', () => {
  it('every slot\'s phrase occurs exactly once in its catalog sentence (a slot in the sentence, never a second sentence)', () => {
    for (const [kind, slots] of Object.entries(CRISIS_HOOK_SLOTS)) {
      // re-keyed at the landing (the chair, 13:38): a phrase stands once in the catalog sentence OR in one of its
      // declared twins (STRESS_TYPE_SIBLINGS: the plague's slot-less twin where no healer stands), never twice in one.
      const texts = [STRESS_TYPE_MAP[kind].crisisHook, ...(STRESS_TYPE_SIBLINGS[STRESS_TYPE_MAP[kind].crisisHook] || []).map((t) => t.text)];
      for (const slot of slots) {
        const counts = [...new Set(texts)].map((t) => t.split(slot.phrase).length - 1);
        expect(counts.filter((c) => c === 1).length, `${kind}: ${slot.phrase}`).toBe(1);
        expect(Math.max(...counts), `${kind}: ${slot.phrase}`).toBe(1);
      }
    }
  });

  it('the plague\'s healer is named when the cast holds the lever in a person', () => {
    const c = cast([npcRow('lever', 'h1', 'Hesk Marrow', CAST_REASONS.leverRuns)]);
    expect(slotCrisisHook('plague_onset', STRESS_TYPE_MAP.plague_onset.crisisHook, c, [{ id: 'h1', name: 'Hesk Marrow', role: 'Healer' }])).toBe(
      'Hesk Marrow, the healer who identified the outbreak first, has gone quiet. Their last message suggested the disease is not natural. Accessing them means navigating a quarantine that is not being enforced consistently.',
    );
  });

  // R2-CODE-B-9 (CENSUS-2 at the lane's tip, r2r-town-37): "Maisa ibn Battuta, the healer who identified the outbreak
  // first, has gone quiet." of the dean of the parish churches. A line that names a role reads the roster: the slot
  // fills only a holder whose own role is a healer's; any other holder leaves the sentence's own words.
  it('the plague\'s slot reads its holder\'s role: a dean or a priest holding the lever leaves the sentence as written', () => {
    const plague = STRESS_TYPE_MAP.plague_onset.crisisHook;
    const c = cast([npcRow('lever', 'p1', 'Maisa ibn Battuta', CAST_REASONS.leverRuns)]);
    for (const role of ['the dean', 'the priest', "the hospital's master"]) {
      expect(slotCrisisHook('plague_onset', plague, c, [{ id: 'p1', name: 'Maisa ibn Battuta', role }]), role).toBe(plague);
    }
    expect(slotCrisisHook('plague_onset', plague, c), 'no roster card read: no healer is known').toBe(plague);
    for (const role of ['the apothecary', 'the midwife', 'the hospitaller', 'the healer']) {
      expect(slotCrisisHook('plague_onset', plague, c, [{ id: 'p1', name: 'Maisa ibn Battuta', role }]), role)
        .toBe(plague.replace('The healer who identified the outbreak first', 'Maisa ibn Battuta, the healer who identified the outbreak first,'));
    }
  });

  it('a slot that names a role passes over a holder of another role to the one whose role it names', () => {
    const plague = STRESS_TYPE_MAP.plague_onset.crisisHook;
    const c = cast([npcRow('lever', 'p1', 'Maisa ibn Battuta', CAST_REASONS.leverRuns), npcRow('lever', 'h1', 'Hesk Marrow', CAST_REASONS.leverRuns)]);
    const roster = [{ id: 'p1', name: 'Maisa ibn Battuta', role: 'the dean' }, { id: 'h1', name: 'Hesk Marrow', role: 'the apothecary' }];
    expect(slotCrisisHook('plague_onset', plague, c, roster)).toMatch(/^Hesk Marrow, the healer who identified the outbreak first, has gone quiet\./);
  });

  it('the siege names both the one who would treat and the defender, and one person never fills both slots', () => {
    const base = STRESS_TYPE_MAP.under_siege.crisisHook;
    const two = cast([npcRow('defender', 'd', 'Karl Hoffmann', 'r'), npcRow('treater', 't', 'Andreas Hoffmann', 'r')]);
    expect(slotCrisisHook('under_siege', base, two)).toBe(
      'The settlement is surrounded. Andreas Hoffmann is considering terms. Karl Hoffmann is considering a desperate sortie.',
    );
    const one = cast([npcRow('defender', 'd', 'Karl Hoffmann', 'r'), npcRow('treater', 'd', 'Karl Hoffmann', 'r')]);
    expect(slotCrisisHook('under_siege', base, one)).toBe(
      'The settlement is surrounded. Karl Hoffmann is considering terms. Someone else is considering a desperate sortie.',
    );
  });

  it('a crisis with no holder for the slot keeps its sentence as written: a house, an institution, the wrong reason, no cast', () => {
    const famine = STRESS_TYPE_MAP.famine.crisisHook;
    const house = cast([{ role: 'lever', kind: 'institution', id: 'Fish market', name: 'Fish market', reason: CAST_REASONS.leverInstitution, temporary: false }]);
    expect(slotCrisisHook('famine', famine, house)).toBe(famine);
    expect(slotCrisisHook('famine', famine, null)).toBe(famine);
    // the governing-faction sentences take no slot (a faction name stored in prose is the rename
    // cascade's question, held for the chair): the seat and the governing house leave them as written
    const insurgency = STRESS_TYPE_MAP.insurgency.crisisHook;
    const seat = cast([npcRow('target', 'n2', 'Oswin Hale', CAST_REASONS.targetSeat)]);
    expect(slotCrisisHook('insurgency', insurgency, seat)).toBe(insurgency);
    const governing = cast([{ role: 'target', kind: 'faction', id: 'Town Council', name: 'Town Council', reason: CAST_REASONS.targetGoverning, temporary: false }]);
    expect(slotCrisisHook('insurgency', insurgency, governing)).toBe(insurgency);
    expect(Object.keys(CRISIS_HOOK_SLOTS).sort()).toEqual(['famine', 'occupied', 'plague_onset', 'under_siege']);
  });

  it('a kind with no slot, and a sentence that does not carry the phrase, are returned unchanged', () => {
    const c = cast([npcRow('lever', 'n1', 'Mara Vell', 'r')]);
    expect(slotCrisisHook('mass_migration', STRESS_TYPE_MAP.mass_migration.crisisHook, c)).toBe(STRESS_TYPE_MAP.mass_migration.crisisHook);
    expect(slotCrisisHook('famine', 'The DM’s own words.', c)).toBe('The DM’s own words.');
  });
});

// SW-6 CRISIS-SURFACES (W4 row 262; STYLE-RULINGS-2 B3): the garbled casting lines — "Occupation Authority
// speaks for the occupier here: leads the occupying power" (soak1k-2), "leads the defence: leads the military"
// (soak1k-5). The clause says the role; a reason that only echoes it is not printed after it.
describe('crisisHooksOf: a cast hook never echoes its own clause', () => {
  const occupier = { role: 'face', kind: 'faction', id: 'Occupation Authority', name: 'Occupation Authority', reason: CAST_REASONS.face, temporary: false };
  it('the occupier\'s house as its own face reads as one plain sentence', () => {
    const [hook] = crisisHooksOf(town(), { type: 'occupied', cast: { ...cast([occupier]), nature: 'external' } });
    expect(hook.text).toBe('In the occupation, the occupier\'s orders come through the Occupation Authority.');
  });
  it('a defender who leads the military is not told twice that they lead it', () => {
    const [hook] = crisisHooksOf(town(), { type: 'wartime', cast: { ...cast([npcRow('defender', 'n2', 'Oswin Hale', CAST_REASONS.defenderMilitary)]), nature: 'external' } });
    expect(hook.text).toBe('In the war, Oswin Hale of the Town Council leads the defence.');
  });
});

// SW-6 CRISIS-SURFACES (W4 rows 266, 267; STYLE-RULINGS-2 B3): "The raids turns on the Professional city watch …
// decides how the raids goes" (soak1k-4); "The war turns on the Blacksmiths (3-10)" (soak1k-5); "the Inns and
// taverns (district)" (soak1k-0). The verb agrees with the noun, and the house reads as prose.
describe('crisisHooksOf: the lever hook in plain grammar', () => {
  const lever = (institution, holderName = null) => ({ institution, holderId: holderName ? 'n2' : null, holderName });
  it('a plural crisis noun takes a plural verb, and the catalogue\'s capital does not print mid-sentence', () => {
    const hooks = crisisHooksOf(town(), { type: 'monster_pressure', cast: cast([], [lever('Professional city watch', 'Oswin Hale')]) });
    expect(hooks.map((h) => h.text)).toEqual(['The raids turn on the professional city watch, run by Oswin Hale: whoever wins it over decides how the raids go.']);
  });
  it('the roster\'s count and district tags never print in the sentence', () => {
    const loser = { factionId: 'Town Council', stake: 'loses', reason: STAKE_REASONS.loses };
    const war = crisisHooksOf(town(), { type: 'wartime', cast: { ...cast([], [lever('Blacksmiths (3-10)', 'Oswin Hale')], [loser]), nature: 'external' } });
    // anchored: the subject is the exact text or constant asserted positively beside it (SW-6), so it cannot have drifted away
    expect(war.map((h) => h.text).join(' ')).not.toMatch(/\(|\)/);
    expect(war[0].text).toMatch(/^The war turns on the blacksmiths, run by Oswin Hale: /);
    const inns = crisisHooksOf(town(), { type: 'mass_migration', cast: cast([], [lever('Inns and taverns (district)')]) });
    expect(inns[0].text).toBe('The migration turns on the inns and taverns: whoever wins it over decides how the migration goes.');
  });
});

// SW-6 CRISIS-SURFACES (STYLE-RULINGS-2 B3): "Nawal al-Aziz of Guild Council takes the worst of it: it takes the
// blame, and its good name pays for the crisis" (soak1k-3) — "it" for a person. The reason speaks of the house.
describe('crisisHooksOf: a person is never "it"', () => {
  it('the legitimacy brunt\'s reason names the house that takes the blame, for a person or the house alike', () => {
    const [hook] = crisisHooksOf(town(), { type: 'famine', cast: cast([npcRow('brunt', 'n2', 'Oswin Hale', CAST_REASONS.bruntBase.public_legitimacy)]) });
    expect(hook.text).toBe('In the famine, Oswin Hale of the Town Council takes the worst of it: the blame falls on the house, and its good name pays for the crisis.');
    // anchored: the subject is the exact text or constant asserted positively beside it (SW-6), so it cannot have drifted away
    expect(hook.text).not.toMatch(/: it takes/);
  });
});

// SW-6 CRISIS-SURFACES (STYLE-RULINGS-2 B3; C·P1, soak1k-7): "In the factional split, …" carried the retired word.
describe('CRISIS_NOUN: no retired word', () => {
  it('no crisis is spoken of with "faction"', () => {
    // anchored: the subject is the exact text or constant asserted positively beside it (SW-6), so it cannot have drifted away
    expect(Object.values(CRISIS_NOUN).join(' ')).not.toMatch(/faction/i);
    // Re-keyed by identity at STYLE-2-MERGE point 24 (the chair's ruling of 2026-11-10 00:3x): SW-8 RENAME-POWERS' words
    // stand on this line, the noun naming who is split.
    expect(CRISIS_NOUN.politically_fractured).toBe('split between the powers');
  });
});

// SW-6 (SW-10's referral, the chair 12:59): "if it gives way, Religious Authorities loses most, because … its …".
describe('crisisHooksOf: a plural power agrees', () => {
  it('a plural losing power takes "lose" and "their"; a singular one keeps "loses" and "its"', () => {
    const lever = { institution: 'Temple', holderId: null, holderName: null };
    const hookFor = (factionId) => crisisHooksOf(town(), { type: 'plague_onset', cast: cast([], [lever], [{ factionId, stake: 'loses', reason: STAKE_REASONS.loses }]) })[0].text;
    expect(hookFor('Religious Authorities')).toMatch(/Religious Authorities lose most, because their own people feel the crisis first\.$/);
    expect(hookFor('Town Council')).toMatch(/Town Council loses most, because its own people feel the crisis first\.$/);
  });
});

// R2-CODE-B-9: the plague slot on the census's own births (CENSUS-2 seeds and dials): r2r-town-180's lever is the dean
// of the parish churches (the red); r2s-plague_onset-thorp-0's is the temporary Healer and r2r-city-19's the
// apothecary (the guards, whose levers ARE healers and keep their names).
describe('the plague slot on born towns: the dean is not named the healer, the healers still are', () => {
  const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
  const born = (seed) => {
    const m = seed.match(/^r2r-(\w+)-(\d+)$/); const f = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/);
    const config = m ? birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] })
      : birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [f[1]], selectedStressesRandom: false, settType: f[2] });
    return generateSettlementPipeline(config, null, { seed, customContent: {} });
  };
  const plagueHookOf = (s) => {
    const entries = Array.isArray(s.stress) ? s.stress : [s.stress];
    return crisisHookFor(s, entries.find((e) => e?.type === 'plague_onset'));
  };
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 60_000);

  it('r2r-town-180: the dean holds the lever and the sentence keeps its own words', () => {
    // RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): was r2r-town-37, whose lever is an apothecary now, rightly named the healer; r2r-town-180 is the lowest r2r town in a
    // plague whose lever is the dean
    const s = born('r2r-town-180');
    const lever = [].concat(s.stress).find((e) => e?.type === 'plague_onset')?.cast?.roles.find((r) => r.role === 'lever');
    expect(s.npcs.find((n) => n.id === lever?.id)?.role, 'premise: the dean holds the lever').toMatch(/dean/i);
    const hook = plagueHookOf(s);
    // re-keyed at the landing: town-37 keeps no healer, so it stores the data lane's twin (745c05a1f), its own words kept
    expect(hook).toBe('The first person to name the outbreak has gone quiet. Their last message suggested the disease is not natural. Reaching them means crossing a quarantine that is not being enforced consistently.');
  });

  it('r2s-plague_onset-thorp-0 and r2r-city-19: a lever who is a healer is still named', () => {
    // R2-CODE-B-12, ruling (c): thorp-0's lever is the minted stand-in ("Tends the sick"; no healer is kept there), named
    // without the word (tests/domain/crisisStandInWords.test.js); the apothecary is a healer and keeps it.
    expect(plagueHookOf(born('r2s-plague_onset-thorp-0'))).toMatch(/^Lang Bingwen, the first to name the outbreak, has gone quiet\./); // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the owner's order, one people a town): the same card (npc_temp_healer), was Jiahao Wu; the twin, the stand-in named (the landing)
    expect(plagueHookOf(born('r2r-city-19'))).toMatch(/^Agata ingen Muiredach, the healer who first named the outbreak, has gone quiet\./); // RE-AIMED 2026-12-22 by NAMES WIRE 4 (one people a town): the same card (npc_apothecary_district); was Una Murray
  });
});

// R1 (RULING-R, the eleventh chair, 2026-11-27): the cast's "; next in line, …" is the builder's note, stored with the reason
// when the first choice was passed over. The hook prints the reason without it; the stored reason is not re-worded.
describe('R1: the next-in-line note of a stored cast reason is never printed in a hook', () => {
  const passedOver = (reason) => `${reason}; ${CAST_REASONS.nextInLine}`;
  it('a reason after a colon prints without the note, and the record keeps it', () => {
    const entry = { type: 'famine', cast: cast([npcRow('brunt', 'n1', 'Mara Vell', passedOver(CAST_REASONS.bruntBase.food_security))]) };
    const [hook] = crisisHooksOf(town(), entry);
    expect(hook.text).toBe('In the famine, Mara Vell of the Millers’ Guild takes the worst of it: the hunger falls first on its people.');
    expect(entry.cast.roles[0].reason).toBe(passedOver(CAST_REASONS.bruntBase.food_security));
  });
  it('a predicate reason is still said of the holder once the note is dropped', () => {
    const fed = town({ economicState: { foodSecurity: { label: 'Secure' } } });
    const entry = { type: 'famine', cast: cast([npcRow('lever', 'n1', 'Mara Vell', passedOver(CAST_REASONS.leverRuns))]) };
    const [hook] = crisisHooksOf(fed, entry);
    expect(hook.text).toBe('In the crisis, Mara Vell of the Millers’ Guild, who runs the office that decides how the crisis goes, holds the key to it.');
  });
});

/**
 * POINT 128 U1, THE RULE "NO NEW FACT" (READER 128's finding 5; the chair's ruling 128-S7 F5, 2026-12-01). U1 turned the
 * occupation's "someone the players will recognise" into "someone everyone here knows": a fact the town never gave (C
 * dp-city-23 printed "…include Pilgrim Noll, someone everyone here knows." of a luxury merchant of minor importance). Now the
 * line names the person and stops; with no collaborator cast, no filler: the hook ends at "known faces." (128-S8, 128-S9). And U1 turned the succession's "have each
 * approached the players for support" into "are each gathering support", the clause the town's own tension already prints
 * (tensionCauses, historyData), so a page said it three times (C dp-city-34): the party clause is now deleted whole.
 * Red at edcb04ae2 on all three; THE MUTANT: either old wording put back reds its arm.
 */
describe('POINT 128 U1 (128-S7 F5): a reworded hook adds no fact and repeats no clause the town already says', () => {
  const bornCity = (seed) => generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed, customContent: {} });
  it('the occupation\'s collaborator slot names the person and stops; with no collaborator the sentence is omitted', () => {
    const base = STRESS_TYPE_MAP.occupied.crisisHook;
    const named = slotCrisisHook('occupied', base, cast([npcRow('collaborator', 'c1', 'Pilgrim Noll', 'r')]));
    expect(named).toBe(`${base} The occupation's local collaborators include Pilgrim Noll.`);
    // 128-S8: the line's no-cast sentence ("…include someone the players will recognise.") was the party clause whole, so
    // with no collaborator it is OMITTED: the hook ends on the sentence before it, and no new words stand in for the name
    expect(slotCrisisHook('occupied', base, cast([]))).toBe(base);
    expect(base.endsWith('people who aren\'t known faces.')).toBe(true);
  });
  // 128-S9: a no-cast hook carries no "include" clause, no dangling space and no double full stop, whatever the cast holds
  // that is not a collaborator person (no cast; an empty cast; a collaborator house; a collaborator with no name).
  // THE MUTANT: the slot printing with an empty holder ("…include ." / "…include  .") reds it.
  it('an occupation with no collaborator person prints no "include" clause, no dangling space, no double full stop', () => {
    const base = STRESS_TYPE_MAP.occupied.crisisHook;
    const casts = [null, cast([]), cast([{ role: 'collaborator', kind: 'institution', id: 'h', name: 'Toll house', reason: 'r', temporary: false }]), cast([npcRow('collaborator', 'c0', '', 'r')])];
    for (const c of casts) {
      const hook = slotCrisisHook('occupied', base, c);
      expectAbsentWithAnchor(hook, 'include', 'known faces', 'no collaborator sentence without a name');
      expect(hook).toBe(base);
      expect([/\s{2}/, /\.\./, /\s\./, /\s$/].filter((re) => re.test(hook)), 'no dangling space or double full stop').toEqual([]);
    }
  });
  it('C thorp dp-thorp-81 (no collaborator cast, on the line and at the tip): the hook ends on the sentence before', () => {
    const t = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-81', customContent: {} });
    const entry = [t.stress].flat().find((e) => e?.type === 'occupied');
    expect(entry).toBeTruthy();
    expect((entry.cast?.roles || []).filter((r) => r.role === 'collaborator')).toEqual([]);
    const hook = crisisHookFor(t, entry);
    expect(hook).toBe(STRESS_TYPE_MAP.occupied.crisisHook);
    expect(hook.endsWith('people who aren\'t known faces.')).toBe(true);
  });
  it('C city dp-city-23: the occupation hook names its collaborator and says nothing more of them', () => {
    const t = bornCity('dp-city-23');
    const entry = [t.stress].flat().find((e) => e?.type === 'occupied');
    expect(entry).toBeTruthy();
    const hook = crisisHookFor(t, entry);
    // exactly the stored hook and the collaborator sentence with the cast's own name: nothing said of the person beyond it
    const name = (entry.cast?.roles || []).find((r) => r.role === 'collaborator' && r.kind === 'npc')?.name;
    expect(name).toBeTruthy();
    expect(hook).toBe(`${STRESS_TYPE_MAP.occupied.crisisHook} ${OCCUPIED_COLLABORATOR_SENTENCE.split('{holder}').join(name)}`);
  });
  it('C city dp-city-34: the succession hook does not repeat the clause the town\'s tension already prints', () => {
    const t = bornCity('dp-city-34');
    const entry = [t.stress].flat().find((e) => e?.type === 'succession_void');
    expect(entry).toBeTruthy();
    expect(JSON.stringify(t.history?.currentTensions || [])).toMatch(/would-be successors are each gathering support/);
    expectAbsentWithAnchor(crisisHookFor(t, entry), 'gathering support', 'would-be successors', 'the hook repeats no clause the tension prints');
  });
});

/**
 * A TOWN SAVED BEFORE THE TIP (the chair's ruling 128-S10; READER 128's delta stopper, CONFIRMED by render at ab01c1481).
 * Every town saved under the line stores the line's occupation hook, its collaborator sentence included ("…include someone
 * the players will recognise."). At ab01c1481 the tip's slot keyed on "known faces." and printed its own collaborator
 * sentence BESIDE the stored one: "…include Pilgrim Noll. The occupation's local collaborators include someone the
 * players will recognise." RULED: a stored hook that already carries its collaborator sentence prints as the line printed
 * it, one sentence; the slot adds nothing; nothing stored is rewritten; a newborn town keeps 128-S9's forms.
 * The two records are BORN BY THE LINE 08bbea4e7 and stored as JSON (tests/fixtures/legacy-saves/
 * page-truth-128-occupied-line-born.json.gz). THE MUTANT: the stored-sentence guard in slotCrisisHook removed reds both.
 */
describe('POINT 128 (128-S10): a town saved under the line prints its occupation hook as the line printed it', () => {
  const stored = JSON.parse(gunzipSync(readFileSync(join(__dirname, '../fixtures/legacy-saves/page-truth-128-occupied-line-born.json.gz'))).toString('utf8'));
  const occupiedOf = (rec) => [rec.stress].flat().find((e) => e?.type === 'occupied');
  const LEAD = OCCUPIED_COLLABORATOR_SENTENCE.split('{holder}')[0];
  it('C city dp-city-23 (line-born, a collaborator cast): one collaborator sentence, the name before the stored words', () => {
    const rec = stored['C-dp-city-23'];
    const entry = occupiedOf(rec);
    const name = (entry.cast?.roles || []).find((r) => r.role === 'collaborator' && r.kind === 'npc')?.name;
    expect(name).toBeTruthy();
    const at = entry.crisisHook.indexOf(LEAD) + LEAD.length;
    expect(at).toBeGreaterThan(LEAD.length);
    const hook = crisisHookFor(rec, entry);
    // exactly as the line's slot printed it: the stored text, the holder's name and a comma before the stored words
    expect(hook).toBe(`${entry.crisisHook.slice(0, at)}${name}, ${entry.crisisHook.slice(at)}`);
    expect(hook.split(LEAD).length - 1).toBe(1);
  });
  it('C thorp dp-thorp-81 (line-born, no collaborator cast): the stored hook exactly, one collaborator sentence', () => {
    const rec = stored['C-dp-thorp-81'];
    const entry = occupiedOf(rec);
    expect((entry.cast?.roles || []).filter((r) => r.role === 'collaborator')).toEqual([]);
    const hook = crisisHookFor(rec, entry);
    expect(hook).toBe(entry.crisisHook);
    expect(hook.split(LEAD).length - 1).toBe(1);
  });
});

/**
 * THE GENERAL ARM (128-S10 (3), 128-S11): of every function point 128 changed, the ONE that runs at print time AND
 * composes from STORED text is the crisis hook's slot (crisisHooks.js :: slotCrisisHook through crisisHookFor; the
 * enumeration by the import graph in page-truth/UNIT-PROOFS.md). Its stored input is an occupation's stored hook and cast,
 * so the slice that bites is EVERY occupied town of C and V (21: 6 with a collaborator cast, 15 without), born by the line
 * 08bbea4e7 and stored (tests/fixtures/legacy-saves/page-truth-128-occupied-21-line-born.json.gz: the stored entry, the
 * roster's id, name and role, and the hook as the LINE's own render printed it on the owner's page). At the tip each prints
 * exactly as the line printed it. Red at ab01c1481: the 6 with a cast. THE MUTANT: the stored-sentence guard removed reds the 6.
 */
describe('POINT 128 (128-S10 (3)): every occupied town saved under the line prints its hook as the line printed it', () => {
  const fixture = JSON.parse(gunzipSync(readFileSync(join(__dirname, '../fixtures/legacy-saves/page-truth-128-occupied-21-line-born.json.gz'))).toString('utf8'));
  it('the 21 occupied towns of C and V (line-born, stored): the line\'s own printed hook, word for word, one collaborator sentence', () => {
    const towns = Object.entries(fixture.towns);
    expect(towns).toHaveLength(21);
    const LEAD = OCCUPIED_COLLABORATOR_SENTENCE.split('{holder}')[0];
    const got = towns.map(([key, t]) => [key, crisisHookFor({ npcs: t.npcs, stress: [t.entry] }, t.entry)]);
    expect(got).toEqual(towns.map(([key, t]) => [key, t.linePrinted[0]]));
    expect(got.filter(([, h]) => h.split(LEAD).length - 1 !== 1)).toEqual([]);
    // the slice bites both ways: 6 with a collaborator cast, 15 without
    expect(towns.filter(([, t]) => (t.entry.cast?.roles || []).some((r) => r.role === 'collaborator' && r.kind === 'npc')).length).toBe(6);
  });
});

