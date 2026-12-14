/**
 * tests/domain/seat/seatTransfer.test.js — U5 (CS7, dark): THE TRANSFER UNDER THE SEAT LAW (SEAT-1 train 1; brief
 * docs/chair/2026-11-20/content/seat/briefs/U5-TRANSFER.md, the chair's two conditions and SEAT-5's addition).
 *
 * Under the seat law (`seat/seatLaw.js :: seatsByHolder`), `rulingPower.js :: transferRulingPower`:
 *   - makes the winner the HOLDER (`seat/holderOfSeat.js :: holderOf` reads it by R1, and reads exactly ONE taker);
 *   - KEEPS the form where the table lets the winner's kind hold it (`seatTable.js :: pairLicense`: `own`, `civic`, or
 *     `licensed` with the licence's circumstance HANDED IN through `opts.seatCircumstances`), else writes the winner's
 *     own form (today's path);
 *   - RETIRES every "power behind" edge of another power on the seat to a competitive edge naming both powers.
 *
 * The arms, in the brief's order (every fixture hand-built, each run with `_seatLawVersion: 2` and without it):
 *   (1) a City Council (civic) taken by Merchant Guilds by coup: KEPT; R1 names Merchant Guilds; without the law,
 *       today's rename (and a town-size Town Council the same);
 *   (2) `none` and `fallback`: a Ducal Governorship taken by a military power, a Town Council taken by a temple: the
 *       winner's own form, byte for byte today's output under both laws;
 *   (3) a Royal Authority city taken by Merchant Guilds: WITH trade wealth held (handed in, as a value or a thunk of
 *       `seatCircumstances.js :: seatCircumstancesOf`) KEPT; WITHOUT it, or with nothing handed (fail closed), the
 *       merchants' own form; and the chair's condition 1 measured: the person `holderOf` names on the kept crown;
 *   (4) three transfers returning the seat to a form it held before (the case U3's report names), and three on a kept
 *       form: after each, exactly ONE edge answers R1 and it names the last taker; the earlier takers' edges read
 *       competitive, naming both powers; under the old law the two-taker shape stands as today;
 *   (5) a demotion (election, Register VII) with a kept form: no two rows share a name; the former holder stands as its
 *       own row; the renamed path's demotion keeps working as today;
 *   (6) a town-size case through the real transfer: the person `holderOf` names, and every card, unmoved by this unit;
 *   (7) the old law byte-identical for every cause: against expectations RECORDED from the pre-change module (base
 *       `6e697f5db`) before the code was written; the law rows differ where the law acts (the negative control);
 *   (8) the chair's condition 2: with the form kept, `recentConflict`, the "power behind" edge and the `ascendant`
 *       marker each name the taker, no line reads "reshaped", and both new lines are in `TRANSFER_WORDINGS`;
 *       the retired edge is never read as a transfer (R1's matcher and `unattributedTransferOn`'s read both refuse it);
 *   (9) CS22 (d), the GUARD (the chair's condition 1): on arm (3)'s transferred town no card carries a crown word
 *       (`cultureOfficeTitles.js :: officeWordInfo(word).crown`) together with a house it keeps (rank 1) other than the
 *       seat's own, and the person `holderOf` names keeps none; the predicate reds on a planted keeper-king;
 *  (10) the chair's cure (1), its class word disambiguated by U5-CURE (the chair 17:32Z): `'retiredEdge'`;
 *  (11) U5-CURE (b): a Royal Authority city, trade wealth held, taken by Merchant Guilds through each WIRED caller's real
 *       path (the roster's `government_change`; and, from U5-CURE2, the world pulse's power-transfer outcome in
 *       `applyWorldPulse.js`, room made without a rise) keeps the form; the path NOT wired falls closed, pinned with its
 *       stop: the DM's `CHANGE_RULING_POWER` (`mutateWorld.js :: changeRulingPower`: first paint);
 *  (12) U5-CURE (b): the law dark, the three paths byte-identical at play time (digests RECORDED at 9a05215bc before any
 *       caller was edited), with the negative control that the law-on digest differs.
 */
import { createHash } from 'node:crypto';
import { describe, test, expect } from 'vitest';
import { transferRulingPower, RULING_POWER_CAUSES, DEPOSED_MODIFIER } from '../../../src/domain/rulingPower.js';
import { holderOf, isCrownedForm, TRANSFER_WORDINGS, transferSentenceSays, transferTakerOf } from '../../../src/domain/seat/holderOfSeat.js';
import { seatCircumstancesOf } from '../../../src/domain/seat/seatCircumstances.js';
import { officeWordInfo } from '../../../src/data/cultureOfficeTitles.js';
import { applyWorldPulseOutcomes } from '../../../src/domain/worldPulse/applyWorldPulse.js';
import { mutateSettlement } from '../../../src/domain/events/mutate.js';

// ── fixtures ───────────────────────────────────────────────────────────────────────────────────────────────

const LAW = Object.freeze({ _seatLawVersion: 2 });
const REGISTER_VII = Object.freeze({ _densityLawVersion: 2 });
const OWNER = { audience: 'owner' };

/** A card the served document keeps whole. */
const card = (id, name, role, memberships) => ({
  id, name, role, title: role,
  institution: { kind: 'power', key: memberships[0]?.power || '', family: null, title: role, veiled: false },
  memberships: memberships.map((m) => ({ share: 0, veiled: false, ...m })),
});

/** A trade-wealth economy (`seatCircumstances.js`'s read: Prosperous or Wealthy, a trade source the largest income). */
const WEALTHY = Object.freeze({ prosperity: 'Wealthy', incomeSources: [{ source: 'Market Taxes', percentage: 45 }, { source: 'Guild Fees', percentage: 20 }] });
const MODEST = Object.freeze({ prosperity: 'Modest', incomeSources: [{ source: 'Farming Tithes', percentage: 45 }, { source: 'Market Taxes', percentage: 20 }] });

/** A place whose seat is `government`, with four open powers, a criminal one and two edges on the seat. */
const place = ({ tier = 'city', government = 'City Council', category = 'government', config = {}, extra = [], relationships = [],
  npcs = [], economicState = null, previousGovernments = null } = {}) => ({
  name: 'Harrowgate',
  tier,
  config: { ...config },
  ...(economicState ? { economicState: structuredClone(economicState) } : {}),
  powerStructure: {
    government,
    governingName: government,
    factions: [
      { faction: government, category, power: 30, isGoverning: true, modifiers: [] },
      { faction: 'Merchant Guilds', category: 'economy', power: 28, modifiers: [] },
      { faction: 'Noble Houses', category: 'noble', power: 22, modifiers: [] },
      { faction: 'The Garrison', category: 'military', power: 24, modifiers: [] },
      { faction: 'Temple of the Dawn', category: 'religious', power: 16, modifiers: [] },
      { faction: 'The Shadow Hand', category: 'criminal', power: 18, modifiers: [] },
      ...extra,
    ],
    factionRelationships: [
      { pair: [government, 'The Garrison'], type: 'symbiotic', direction: 'stable', narrative: `The ${government} gives the orders and The Garrison carries them out.` },
      { pair: [government, 'Merchant Guilds'], type: 'competitive', direction: 'stable', narrative: 'They haggle over the market dues.' },
      ...relationships,
    ],
    publicLegitimacy: { score: 40, label: 'Contested', govMultiplier: 0.8 },
    stability: 'Holding',
    recentConflict: 'None of note.',
    ...(previousGovernments ? { previousGovernments } : {}),
  },
  npcs,
});

/** The same place under the seat law. */
const lawful = (s) => ({ ...s, config: { ...(s.config || {}), ...LAW } });

/** Transfer through the real door, asserting it applied (a refused transfer would make every arm vacuous). */
const transfer = (s, winner, opts = { cause: 'coup' }) => {
  const r = transferRulingPower(s, winner, opts);
  expect(r.error, `transfer to ${winner}`).toBeNull();
  return r.settlement;
};

/** The edges that answer R1 for the current form (R1's own matcher), each as the taker it names. */
const r1Takers = (s) => {
  const form = s.powerStructure.government;
  return s.powerStructure.factionRelationships
    .filter((r) => Array.isArray(r.pair) && r.pair.includes(form))
    .map((r) => ({ taker: r.pair.find((n) => n !== form), narrative: r.narrative }))
    .filter(({ taker, narrative }) => transferSentenceSays(narrative, 'edge', taker, form))
    .map(({ taker }) => taker);
};

/** The edge between the seat and a power. */
const seatEdge = (s, power) => s.powerStructure.factionRelationships.find((r) => r.pair.includes(s.powerStructure.government) && r.pair.includes(power));

const names = (s) => s.powerStructure.factions.map((f) => f.faction);

// ── (1) civic: kept ────────────────────────────────────────────────────────────────────────────────────────

describe('(1) a civic seat taken by its merchants: KEPT under the law, renamed without it', () => {
  for (const [tier, government, ownForm] of [['city', 'City Council', 'Grand Merchant Senate'], ['town', 'Town Council', 'Merchant City Council']]) {
    test(`${tier}: ${government} taken by Merchant Guilds by coup`, () => {
      const law = transfer(lawful(place({ tier, government })), 'Merchant Guilds');
      expect(law.powerStructure.government).toBe(government);
      expect(law.powerStructure.governingName).toBe(government);
      const seat = law.powerStructure.factions.find((f) => f.isGoverning);
      expect(seat).toMatchObject({ faction: government, category: 'government' });
      expect(seat.desc).toBeUndefined(); // the governing row keeps its desc (here: none): it is not a new body
      expect(law.powerStructure.previousGovernments).toBeUndefined(); // no row: nothing was renamed
      expect(holderOf(law, OWNER)).toMatchObject({ rule: 'R1', holderName: 'Merchant Guilds' });

      const old = transfer(place({ tier, government }), 'Merchant Guilds');
      expect(old.powerStructure.government).toBe(ownForm);
      expect(old.powerStructure.previousGovernments).toEqual([{ label: government, cause: 'coup', tick: null }]);
    });
  }
});

// ── (2) none and fallback: today's path ────────────────────────────────────────────────────────────────────

describe('(2) none and fallback: the winner\'s own form, today\'s output under both laws', () => {
  const cases = [
    ['none: a Ducal Governorship taken by a military power', { tier: 'town', government: 'Ducal Governorship', category: 'noble' }, 'The Garrison', 'Military Council'],
    ['fallback: a Town Council taken by a temple', { tier: 'town', government: 'Town Council' }, 'Temple of the Dawn', 'Theocratic Council'],
    ['fallback, a city: a City Council taken by a military power', { tier: 'city', government: 'City Council' }, 'The Garrison', 'Grand Military Council'],
  ];
  for (const [label, fixture, winner, form] of cases) {
    test(label, () => {
      for (const cause of RULING_POWER_CAUSES) {
        const old = transferRulingPower(place(fixture), winner, { cause, tick: 3, losers: ['Noble Houses'] });
        const law = transferRulingPower(lawful(place(fixture)), winner, { cause, tick: 3, losers: ['Noble Houses'] });
        expect(law.settlement.powerStructure.government, cause).toBe(form);
        const { config: _c, ...lawRest } = law.settlement;
        const { config: _o, ...oldRest } = old.settlement;
        expect(JSON.stringify({ ...law, settlement: lawRest }), cause).toBe(JSON.stringify({ ...old, settlement: oldRest }));
      }
    });
  }
});

// ── (3) licensed: kept only where the circumstance is held ─────────────────────────────────────────────────

describe('(3) a Royal Authority city taken by Merchant Guilds: KEPT only with trade wealth held (handed in)', () => {
  const king = () => card('npc_king', 'Aldric Vane', 'King', [{ power: 'Royal Authority', rank: 1 }, { power: 'Noble Houses', rank: 3 }]);
  const guildmaster = () => card('npc_gm', 'Corin Marsh', 'Guildmaster', [{ power: 'Merchant Guilds', rank: 1 }]);
  const crownCity = (economicState) => place({ tier: 'city', government: 'Royal Authority', category: 'noble', economicState, npcs: [king(), guildmaster()] });

  test('trade wealth held, handed in as the caller\'s thunk of seatCircumstancesOf: kept', () => {
    const s = lawful(crownCity(WEALTHY));
    expect(seatCircumstancesOf(s)).toContain('trade_wealth');
    const kept = transfer(s, 'Merchant Guilds', { cause: 'coup', seatCircumstances: () => seatCircumstancesOf(s) });
    expect(kept.powerStructure.government).toBe('Royal Authority');
    expect(holderOf(kept, OWNER)).toMatchObject({ rule: 'R1', holderName: 'Merchant Guilds' });
    // handed in as a value: the same
    const byValue = transfer(s, 'Merchant Guilds', { cause: 'coup', seatCircumstances: ['trade_wealth'] });
    expect(byValue).toEqual(kept);
  });

  test('trade wealth NOT held: the merchants\' own form', () => {
    const s = lawful(crownCity(MODEST));
    // anchored: the read is live: the WEALTHY sibling above reads trade_wealth off the same economicState read
    expect(seatCircumstancesOf(s)).not.toContain('trade_wealth');
    const own = transfer(s, 'Merchant Guilds', { cause: 'coup', seatCircumstances: () => seatCircumstancesOf(s) });
    expect(own.powerStructure.government).toBe('Grand Merchant Senate');
  });

  test('nothing handed in (every caller but the coup path): fail closed, the merchants\' own form', () => {
    const own = transfer(lawful(crownCity(WEALTHY)), 'Merchant Guilds');
    expect(own.powerStructure.government).toBe('Grand Merchant Senate');
  });

  test('the old law ignores what is handed in: today\'s rename', () => {
    const s = crownCity(WEALTHY);
    const old = transfer(s, 'Merchant Guilds', { cause: 'coup', seatCircumstances: ['trade_wealth'] });
    expect(old.powerStructure.government).toBe('Grand Merchant Senate');
    expect(old).toEqual(transfer(s, 'Merchant Guilds'));
  });

  test('the chair\'s condition 1, measured: on the kept crown the person is the seat\'s own card, never the taker\'s keeper', () => {
    const s = lawful(crownCity(WEALTHY));
    const kept = transfer(s, 'Merchant Guilds', { cause: 'coup', seatCircumstances: ['trade_wealth'] });
    expect(isCrownedForm(kept.powerStructure.government, kept.tier)).toBe(true);
    const h = holderOf(kept, OWNER);
    expect(h).toMatchObject({ rule: 'R1', holderName: 'Merchant Guilds', personRule: 'crown' });
    expect(h.person?.name).toBe('Aldric Vane');
    // the houses the person keeps (rank 1) other than the seat's own: none (a member of Noble Houses, rank 3, keeps it not)
    expect((h.person?.memberships || []).filter((m) => m.rank === 1 && m.power !== 'Royal Authority')).toEqual([]);
  });
});

// ── (4) one taker after every transfer ─────────────────────────────────────────────────────────────────────

describe('(4) after every transfer exactly ONE edge answers R1, and it names the last taker', () => {
  const coinExchange = { faction: 'Coin Exchange', category: 'merchant', power: 20, modifiers: [] };

  test('three transfers that return the seat to a form it held before (Military Council -> MCC -> Ducal -> MCC)', () => {
    let s = lawful(place({ tier: 'town', government: 'Military Council', category: 'military', extra: [coinExchange] }));
    const takers = [];
    for (const [winner, form] of [['Merchant Guilds', 'Merchant City Council'], ['Noble Houses', 'Ducal Governorship'], ['Coin Exchange', 'Merchant City Council']]) {
      s = transfer(s, winner);
      takers.push(winner);
      expect(s.powerStructure.government, winner).toBe(form);
      expect(r1Takers(s), winner).toEqual([winner]);
      expect(transferTakerOf(s, form), winner).toBe(winner);
      expect(holderOf(s, OWNER), winner).toMatchObject({ rule: 'R1', holderName: winner });
      for (const earlier of takers.slice(0, -1)) {
        const edge = seatEdge(s, earlier);
        expect(edge.type, `${winner}: ${earlier}'s edge`).toBe('competitive');
        expect(edge.narrative).toContain(earlier);
        expect(edge.narrative).toMatch(/(Merchant Guilds|Noble Houses|Coin Exchange).*(Merchant Guilds|Noble Houses|Coin Exchange)/);
      }
    }
  });

  test('control, the old law: the same three transfers leave two takers\' edges on the form (today\'s shape)', () => {
    let s = place({ tier: 'town', government: 'Military Council', category: 'military', extra: [coinExchange] });
    for (const winner of ['Merchant Guilds', 'Noble Houses', 'Coin Exchange']) s = transfer(s, winner);
    expect(r1Takers(s).sort()).toEqual(['Coin Exchange', 'Merchant Guilds']);
  });

  test('three transfers on a KEPT form (City Council: Merchant Guilds, Noble Houses, Merchant Guilds again)', () => {
    let s = lawful(place({ tier: 'city' }));
    for (const [winner, before] of [['Merchant Guilds', null], ['Noble Houses', 'Merchant Guilds'], ['Merchant Guilds', 'Noble Houses']]) {
      s = transfer(s, winner);
      expect(s.powerStructure.government).toBe('City Council');
      expect(r1Takers(s), winner).toEqual([winner]);
      expect(holderOf(s, OWNER)).toMatchObject({ rule: 'R1', holderName: winner });
      if (before) {
        const edge = seatEdge(s, before);
        expect(edge.type).toBe('competitive');
        expect(edge.narrative).toContain(before);
        expect(edge.narrative).toContain(winner);
      }
    }
    // no edge is deleted and none is added beyond today's: the seat's two born edges plus one per new taker
    expect(s.powerStructure.factionRelationships.length).toBe(3);
  });

  test('a town-size case: Town Council taken by two takers in turn (both kept)', () => {
    const s = transfer(transfer(lawful(place({ tier: 'town', government: 'Town Council' })), 'Noble Houses'), 'Merchant Guilds');
    expect(s.powerStructure.government).toBe('Town Council');
    expect(r1Takers(s)).toEqual(['Merchant Guilds']);
    expect(seatEdge(s, 'Noble Houses').type).toBe('competitive');
  });
});

// ── (5) the demotion ───────────────────────────────────────────────────────────────────────────────────────

describe('(5) a demotion (election, Register VII) with a kept form: no two rows share a name', () => {
  const reg7 = (fixture) => place({ ...fixture, config: { ...REGISTER_VII } });

  test('a City Council held by Noble Houses (an earlier coup) passes by election to Merchant Guilds, kept', () => {
    const before = transfer(lawful(reg7({ tier: 'city' })), 'Noble Houses');
    const after = transfer(before, 'Merchant Guilds', { cause: 'election' });
    expect(after.powerStructure.government).toBe('City Council');
    const all = names(after);
    expect(new Set(all).size).toBe(all.length);
    // the former holder stands as its own row under its own name; nothing is appended under the form's name
    expect(all.filter((n) => n === 'Noble Houses')).toHaveLength(1);
    expect(all.filter((n) => n === 'City Council')).toHaveLength(1);
    expect(after.powerStructure.factions.length).toBe(before.powerStructure.factions.length);
    expect(r1Takers(after)).toEqual(['Merchant Guilds']);
    expect(seatEdge(after, 'Noble Houses').type).toBe('competitive');
  });

  test('a town-size kept form under a forced demotion: still one row of the form\'s name', () => {
    const after = transfer(lawful(reg7({ tier: 'town', government: 'Town Council' })), 'Merchant Guilds', { cause: 'succession', demoteIncumbent: true });
    const all = names(after);
    expect(after.powerStructure.government).toBe('Town Council');
    expect(new Set(all).size).toBe(all.length);
  });

  test('control, the renamed path keeps today\'s demotion under the law: the house lives as its own row', () => {
    for (const config of [{}, LAW]) {
      const after = transfer(place({ tier: 'town', government: 'Ducal Governorship', category: 'noble', config: { ...REGISTER_VII, ...config } }), 'The Garrison', { cause: 'election' });
      expect(after.powerStructure.government).toBe('Military Council');
      const house = after.powerStructure.factions.find((f) => f.faction === 'Ducal Governorship');
      expect(house).toMatchObject({ isGoverning: false, modifiers: [DEPOSED_MODIFIER] });
      const all = names(after);
      expect(new Set(all).size).toBe(all.length);
    }
  });

  test('control, the old law: a civic winner on a Register VII world appends the fallen house (today)', () => {
    const after = transfer(reg7({ tier: 'city' }), 'Merchant Guilds', { cause: 'election' });
    expect(after.powerStructure.government).toBe('Grand Merchant Senate');
    expect(after.powerStructure.factions.find((f) => f.faction === 'City Council')).toMatchObject({ isGoverning: false, modifiers: [DEPOSED_MODIFIER] });
  });
});

// ── (6) a town through the real transfer: the person and the cards unmoved ─────────────────────────────────

describe('(6) a town-size case: the person holderOf names, and every card, are not moved by this unit', () => {
  test('Town Council (town) taken by Merchant Guilds: the Mayor stays the person; no card changes', () => {
    const mayor = card('npc_mayor', 'Hilde Brandt', 'Mayor', [{ power: 'Town Council', rank: 1 }]);
    const keeper = card('npc_gm', 'Corin Marsh', 'Guildmaster', [{ power: 'Merchant Guilds', rank: 1 }]);
    const s = lawful(place({ tier: 'town', government: 'Town Council', npcs: [mayor, keeper] }));
    const before = holderOf(s, OWNER);
    const after = transfer(s, 'Merchant Guilds');
    expect(after.npcs).toEqual(s.npcs);
    const h = holderOf(after, OWNER);
    expect(h).toMatchObject({ rule: 'R1', holderName: 'Merchant Guilds', personRule: 'seat' });
    expect(h.person).toEqual(before.person);
    expect(h.person?.name).toBe('Hilde Brandt');
  });
});

// ── (7) the old law, byte for byte ─────────────────────────────────────────────────────────────────────────

describe('(7) the old law is byte-identical for every cause (recorded from the pre-change module)', () => {
  /** A prior transfer on record: Noble Houses' power-behind edge on the seat, and a previous government. */
  const history = {
    relationships: [{ pair: ['City Council', 'Noble Houses'], type: 'symbiotic', direction: 'stable', narrative: 'Noble Houses is the power behind the city council. The seat answers to them now.' }],
    previousGovernments: [{ label: 'Royal Authority', cause: 'coup', tick: 1 }],
  };
  const FIXTURES = {
    cityKept: () => place({ tier: 'city', ...history }),
    register7: () => place({ tier: 'city', config: { ...REGISTER_VII }, ...history }),
    townNone: () => place({ tier: 'town', government: 'Ducal Governorship', category: 'noble' }),
  };
  const WINNER = { cityKept: 'Merchant Guilds', register7: 'Merchant Guilds', townNone: 'The Garrison' };
  /** sha256 of a result with the settlement's config left out (the law key rides config, and nothing else). */
  const digest = (r) => {
    const { config: _drop, ...rest } = r.settlement;
    return createHash('sha256').update(JSON.stringify({ ...r, settlement: rest })).digest('hex');
  };
  const run = (key, cause, config) => {
    const base = FIXTURES[key]();
    return transferRulingPower({ ...base, config: { ...base.config, ...config } }, WINNER[key], { cause, tick: 7, losers: ['Noble Houses', 'The Garrison', 'Temple of the Dawn'] });
  };

  // ENGINE-CURE 21 (N-110 point 7; the start file's grant, SIGNED BY THE SEAT): every row re-recorded by this arm's own `digest` on
  // the cure. The transfer now takes its roster's shares to a hundred, and the only leaves that moved, measured base beside cure
  // over every result this file digests, are the rows' `power` (and the pulse's causal shift that reads the seat's figure).
  // RECORDED at base 6e697f5db (the module before U5), by this arm's own `digest`, before rulingPower.js was edited.
  const RECORDED = {
    'cityKept:coup': 'f87650f5010065eda28e1d696a227765dfbe2f41bea9365de5a9407d17163d4b',
    'cityKept:election': 'c287a3477c635b08fdadee4c8d276b4aecb9e07d3bb82964498eac3802823f4f',
    'cityKept:succession': '3cd11c4bce953784c2680eeb77178d1b1b854416235207236e919b3f3e10e7a2',
    'cityKept:conquest': 'b2e839dd0f08699d780a69d82de0bd9f80a8a0422d72a37d4a90cb57f3c363e8',
    'cityKept:appointment': 'db556dbeb62ef6a3d8780156d4ac72b6231aec3be8f2c244fe27c4d50385031a',
    'register7:coup': 'f87650f5010065eda28e1d696a227765dfbe2f41bea9365de5a9407d17163d4b',
    'register7:election': '6969064e6004d8f3d05c3f37e26300b6103d9fdc9e41e15aec29471977b5e2b0',
    'register7:succession': 'e57a61133da859d2c7cce04cd856da77bc4f6d393d2faabda730466e5b041c80',
    'register7:conquest': 'b2e839dd0f08699d780a69d82de0bd9f80a8a0422d72a37d4a90cb57f3c363e8',
    'register7:appointment': '02f6cd5e13eafe8ae481c4f1325a98982107970640a63114f90f94394fa0fe74',
    'townNone:coup': 'fbfabf306f13dbf496ae6006cff73dfe18dd41e431fa6eac901b07c6e5868fdd',
    'townNone:election': 'f3ba7edecd517833ec4f465d64d79504b5009f48662988763b9bb7accc41e3bd',
    'townNone:succession': '4c6112070c6c33a8473b23f36aaaea991bcb05af63f64d6439a372ae4dbe77a2',
    'townNone:conquest': 'ef1ae4baf437563c7971336214ddf8d01b5697ab546e9fb0241ee4baef08ba55',
    'townNone:appointment': '08c483a8421c8bd21e27d4fc30d2d82f52bc440c806c543746adebe57e0bfaef',
  };

  test('no law key, `_seatLawVersion: 1`, and the string \'2\' (a foreign value) all read the recorded output', () => {
    const got = {};
    for (const key of Object.keys(FIXTURES)) for (const cause of RULING_POWER_CAUSES) {
      got[`${key}:${cause}`] = digest(run(key, cause, {}));
      for (const config of [{ _seatLawVersion: 1 }, { _seatLawVersion: '2' }]) {
        expect(digest(run(key, cause, config)), `${key}:${cause}:${JSON.stringify(config)}`).toBe(got[`${key}:${cause}`]);
      }
    }
    expect(got).toEqual(RECORDED);
  });

  test('negative control: under the law every row differs, where it keeps the form and where it retires an edge', () => {
    let differs = 0;
    for (const key of ['cityKept', 'register7']) for (const cause of RULING_POWER_CAUSES) {
      if (digest(run(key, cause, LAW)) !== RECORDED[`${key}:${cause}`]) differs += 1;
    }
    expect(differs).toBe(2 * RULING_POWER_CAUSES.length);
  });
});

// ── (8) the chair's condition 2: the change of hands stays readable ────────────────────────────────────────

describe('(8) with the form kept, the change of hands names the taker on every surface the transfer writes', () => {
  for (const cause of RULING_POWER_CAUSES) {
    test(`${cause}: recentConflict, the power-behind edge and the ascendant marker name Merchant Guilds; nothing reads "reshaped"`, () => {
      const prior = transfer(lawful(place({ tier: 'city' })), 'Noble Houses');
      const s = transfer(prior, 'Merchant Guilds', { cause, tick: 9 });
      const ps = s.powerStructure;
      expect(ps.government).toBe('City Council');
      // (a) the transfer's own line names the taker and the form, says no reshaping, and is a wording R1's list holds
      expect(ps.recentConflict).toContain('Merchant Guilds');
      expect(ps.recentConflict).toContain('city council');
      // anchored: recentConflict is live text: the two lines above assert it names Merchant Guilds and the city council
      expect(ps.recentConflict).not.toMatch(/reshap/i);
      expect(transferSentenceSays(ps.recentConflict, 'conflict', 'Merchant Guilds', 'City Council')).toBe(true);
      expect(transferSentenceSays(ps.recentConflict, 'conflict', 'Noble Houses', 'City Council')).toBe(false);
      // (b) the power-behind edge
      const edge = seatEdge(s, 'Merchant Guilds');
      expect(edge).toMatchObject({ type: 'symbiotic', narrative: 'Merchant Guilds is the power behind the city council. The seat answers to them now.' });
      // (c) the ascendant marker
      expect(ps.factions.find((f) => f.faction === 'Merchant Guilds').modifiers).toContain('ascendant');
      // the retired edge names both powers, states the loss, and is never read as a transfer by R1's matcher
      const retired = seatEdge(s, 'Noble Houses');
      expect(retired.type).toBe('competitive');
      expect(retired.narrative).toContain('Noble Houses');
      expect(retired.narrative).toContain('Merchant Guilds');
      for (const who of ['Noble Houses', 'Merchant Guilds']) expect(transferSentenceSays(retired.narrative, 'edge', who, null)).toBe(false);
      // no line the transfer writes reads "reshaped"
      // anchored: ps is the live record: recentConflict and the taker's edge were asserted present above
      expect(JSON.stringify(ps)).not.toMatch(/reshap/i);
    });
  }

  test('the old law still writes today\'s coup line', () => {
    const s = transfer(place({ tier: 'city' }), 'Merchant Guilds');
    expect(s.powerStructure.recentConflict).toBe('Merchant Guilds overthrew the city council and reshaped the government as a grand merchant senate.');
  });
});

// ── (9) CS22 (d): the guard ────────────────────────────────────────────────────────────────────────────────

describe('(9) CS22 (d), the guard: no card carries a crown word with a house it keeps other than the seat\'s own', () => {
  /** A crown word, read through the title table, its leading article dropped: a born monarch's title is "the monarch",
   *  which `officeWordInfo` alone reads as no word at all (it matches the bare word only). */
  const isCrownWord = (w) => officeWordInfo(String(w ?? '').replace(/^the\s+/i, ''))?.crown === true;
  /** The cards that carry a crown word (by title, else role) and keep (rank 1) a house other than the seat's own. */
  const crownedKeepers = (s) => {
    const seat = s.powerStructure.government;
    return (s.npcs || []).filter((npc) => [npc.title, npc.role].some(isCrownWord)
      && (npc.memberships || []).some((m) => m.rank === 1 && m.power !== seat));
  };
  const king = (memberships) => card('npc_king', 'Aldric Vane', 'King', memberships);
  const guildmaster = () => card('npc_gm', 'Corin Marsh', 'Guildmaster', [{ power: 'Merchant Guilds', rank: 1 }]);
  const kept = (npcs) => transfer(lawful(place({ tier: 'city', government: 'Royal Authority', category: 'noble', economicState: WEALTHY, npcs })),
    'Merchant Guilds', { cause: 'coup', seatCircumstances: ['trade_wealth'] });

  test('arm (3)\'s transferred town: green, and the person holderOf names keeps no other house', () => {
    const s = kept([king([{ power: 'Royal Authority', rank: 1 }, { power: 'Noble Houses', rank: 3 }]), guildmaster()]);
    expect(s.powerStructure.government).toBe('Royal Authority');
    expect(crownedKeepers(s)).toEqual([]);
    const person = holderOf(s, OWNER).person;
    expect(person?.name).toBe('Aldric Vane');
    expect((person?.memberships || []).filter((m) => m.rank === 1 && m.power !== 'Royal Authority')).toEqual([]);
  });

  test('the born monarch\'s word ("the monarch", as birth titles it) reads as a crown word; a mayor\'s does not', () => {
    expect(officeWordInfo('the monarch')).toBeNull(); // the bare table read misses it: why the guard drops the article
    expect(isCrownWord('the monarch')).toBe(true);
    expect(isCrownWord('King')).toBe(true);
    expect(isCrownWord('Mayor')).toBe(false);
    const s = kept([card('npc_king', 'Aldric Vane', 'the monarch', [{ power: 'Royal Authority', rank: 1 }, { power: 'Noble Houses', rank: 1 }]), guildmaster()]);
    expect(crownedKeepers(s).map((n) => n.name)).toEqual(['Aldric Vane']);
  });

  test('negative control: a king planted as the keeper of Noble Houses is caught', () => {
    const s = kept([king([{ power: 'Royal Authority', rank: 1 }, { power: 'Noble Houses', rank: 1 }]), guildmaster()]);
    expect(crownedKeepers(s).map((n) => n.name)).toEqual(['Aldric Vane']);
  });
});

// ── (10) cure (1), the chair 16:43Z: the retired edge is a class of its own ────────────────────────────────

describe('(10) the retired edge\'s narrative is ONE fixed wording of its own class (\'retiredEdge\'), never an \'edge\' wording', () => {
  /** A kept City Council (Noble Houses, then Merchant Guilds) and a renamed one (Military Council, two coups). */
  const keptTown = () => transfer(transfer(lawful(place({ tier: 'city' })), 'Noble Houses'), 'Merchant Guilds');
  const renamedTown = () => transfer(transfer(lawful(place({ tier: 'town', government: 'Military Council', category: 'military' })), 'Merchant Guilds'), 'Noble Houses');

  test('the list holds the retired wording once, as \'retiredEdge\', and the real transfer writes it (kept and renamed)', () => {
    expect(TRANSFER_WORDINGS.filter((w) => w.sentence === 'retiredEdge').length).toBe(1);
    for (const [label, s, loser, taker, heldForm] of [
      ['kept', keptTown(), 'Noble Houses', 'Merchant Guilds', 'City Council'],
      ['renamed', renamedTown(), 'Merchant Guilds', 'Noble Houses', 'Merchant City Council'],
    ]) {
      const retired = seatEdge(s, loser);
      expect(retired.type, label).toBe('competitive');
      expect(transferSentenceSays(retired.narrative, 'retiredEdge', taker, heldForm), label).toBe(true);
      // the matcher reads the class: the retired wording is no 'edge' and no 'conflict' wording, for any form
      for (const who of [loser, taker]) {
        expect(transferSentenceSays(retired.narrative, 'edge', who, null), `${label}: ${who}`).toBe(false);
        expect(transferSentenceSays(retired.narrative, 'conflict', who, null), `${label}: ${who}`).toBe(false);
      }
    }
  });

  test('R1 neither reads the loser as a taker nor falls to the fail-closed "nobody" on a retired edge alone', () => {
    for (const s of [keptTown(), renamedTown()]) {
      const form = s.powerStructure.government;
      const winner = holderOf(s, OWNER).holderName;
      // the winner's own edge taken away: the retired edge is the only edge on the seat that names a former holder
      const bare = structuredClone(s);
      bare.powerStructure.factionRelationships = bare.powerStructure.factionRelationships
        .filter((r) => !(r.pair.includes(form) && r.pair.includes(winner)));
      expect(transferTakerOf(bare, form)).toBeNull();
      const h = holderOf(bare, OWNER);
      expect(h.rule).not.toBe('R1'); // no taker read, and Addendum 3's "nobody" did not fire
    }
  });
});

// ── U5-CURE (b): the callers hand in the seat's circumstances (the chair 17:32Z) ───────────────────────────

/** A Royal Authority city, trade wealth held, its king the seat's card: the licensed pair a merchant king keeps. */
const crownTown = (config = {}) => place({
  tier: 'city', government: 'Royal Authority', category: 'noble', economicState: WEALTHY, config,
  npcs: [card('npc_king', 'Aldric Vane', 'King', [{ power: 'Royal Authority', rank: 1 }, { power: 'Noble Houses', rank: 3 }])],
});
const NOW = '2026-11-20T00:00:00.000Z';

/** The world pulse's apply pass over ONE outcome on ONE settlement (the real `applyWorldPulseOutcomes`). */
const pulse = (settlement, outcome) => applyWorldPulseOutcomes({
  snapshot: { regionalGraph: { edges: [], channels: [] }, settlements: [{ id: 's1', name: settlement.name, settlement }], campaign: {} },
  worldState: { stressors: [], npcStates: {}, proposals: [] },
  regionalGraph: { edges: [], channels: [] },
  settlementMap: new Map([['s1', { saveId: 's1', save: { name: settlement.name }, settlement }]]),
  outcomes: [outcome], tick: 4, now: NOW, advanceNewsTick: false, advanceRegionalImpacts: false,
});
const settledOf = (r) => r.settlementUpdates.find((e) => e.saveId === 's1').settlement;

/** THE THREE PATHS, each by its real door, each with every cause it takes. */
const PATHS = {
  // (i) the world pulse's power-transfer outcome (`applyWorldPulse.js`, the shape `worldPulse/coup.js` writes)
  pulseTransfer: {
    causes: RULING_POWER_CAUSES,
    run: (s, cause) => pulse(s, {
      id: `coup.${cause}`, type: 'power_transfer', candidateType: 'coup_succeeded', applyMode: 'auto', targetSaveId: 's1', severity: 0.6,
      headline: 'Merchant Guilds seizes power in Harrowgate', summary: 'The seat fell.', reasons: [],
      powerTransfer: { toPowerName: 'Merchant Guilds', cause, tick: 4, losers: ['Noble Houses'] },
    }),
    settled: settledOf,
  },
  // (ii) the roster's `government_change` (`applyWorldPulseFactionRoster.js :: applyFactionPayloadEffect`), cause 'appointment'
  rosterChange: {
    causes: ['appointment'],
    run: (s) => pulse(s, {
      id: 'faction.gov', type: 'faction', candidateType: 'faction_government_change', applyMode: 'auto', targetSaveId: 's1', severity: 0.6,
      headline: 'Merchant Guilds take the seat', summary: 'U5-CURE fixture: government_change.', reasons: [],
      proposalPayload: { kind: 'government_change', settlementId: 's1', factionId: 's1:merchant_guilds' },
      metadata: { factionName: 'Merchant Guilds' },
    }),
    settled: settledOf,
  },
  // (iii) the DM's CHANGE_RULING_POWER event (`mutateWorld.js :: changeRulingPower`, through `mutate.js`)
  eventChange: {
    causes: RULING_POWER_CAUSES,
    run: (s, cause) => mutateSettlement({
      settlement: s, now: NOW,
      event: { id: `ev.${cause}`, type: 'CHANGE_RULING_POWER', targetId: 'Merchant Guilds', payload: { cause }, cause: 'player_action' },
    }),
    settled: (r) => r,
  },
};

describe('(11) U5-CURE (b): under the law a merchant king keeps the Royal Authority through each WIRED caller\'s real path', () => {
  test('the fixture holds trade wealth (the licence\'s circumstance), read live', () => {
    expect(seatCircumstancesOf(crownTown(LAW))).toContain('trade_wealth');
  });
  // pulseTransfer joined the wired paths at U5-CURE2 (the chair 19:19Z/19:34Z): the room was made without a rise
  // (`applyWorldPulse.js`'s multi-line import of `rulingPower.js` collapsed to one line, 907 -> 902), then the one argument.
  for (const key of ['rosterChange', 'pulseTransfer']) {
    test(`${key}: every cause it takes keeps the Royal Authority, and R1 names Merchant Guilds`, () => {
      for (const cause of PATHS[key].causes) {
        const s = PATHS[key].settled(PATHS[key].run(crownTown(LAW), cause));
        expect(s.powerStructure.government, `${key}:${cause}`).toBe('Royal Authority');
        expect(holderOf(s, OWNER), `${key}:${cause}`).toMatchObject({ rule: 'R1', holderName: 'Merchant Guilds' });
      }
    });
  }
  // THE ONE STOP, pinned (U5-CURE's report; the NAMED SURVIVOR at U5-CURE2): the path is NOT wired and falls closed to
  // the merchants' own form.
  //   eventChange: `mutateWorld.js` is FIRST PAINT (main.jsx -> store/index.js -> store/settlementSlice.js ->
  //     events/mutate.js -> events/mutateWorld.js); the brief forbids its import of the lazy `seatCircumstances.js`.
  // (pulseTransfer's stop, the size ceiling, was cured at U5-CURE2 and moved up to the wired paths above.)
  for (const key of ['eventChange']) {
    test(`the STOP, pinned: ${key} is NOT wired: under the law it falls closed to the merchants' own form`, () => {
      for (const cause of PATHS[key].causes) {
        const s = PATHS[key].settled(PATHS[key].run(crownTown(LAW), cause));
        expect(s.powerStructure.government, `${key}:${cause}`).toBe('Grand Merchant Senate');
      }
    });
  }
  test('control, the old law: every path renames the seat to the merchants\' own form', () => {
    for (const [key, path] of Object.entries(PATHS)) for (const cause of path.causes) {
      expect(path.settled(path.run(crownTown(), cause)).powerStructure.government, `${key}:${cause}`).toBe('Grand Merchant Senate');
    }
  });
});

describe('(12) U5-CURE (b): THE LAW DARK, the three paths are byte-identical at play time (the chair\'s condition)', () => {
  const digest = (r) => createHash('sha256').update(JSON.stringify(r)).digest('hex');
  /** Both fixtures dark: the crown city (licensed) and a civic town (kept under the law). */
  const FIXTURES = { crown: () => crownTown(), civic: () => place({ tier: 'town', government: 'Town Council' }) };

  // ENGINE-CURE 21 (N-110 point 7; the start file's grant, SIGNED BY THE SEAT): every row re-recorded by this arm's own `digest` on
  // the cure. The transfer now takes its roster's shares to a hundred, and the only leaves that moved, measured base beside cure
  // over every result this file digests, are the rows' `power` (and the pulse's causal shift that reads the seat's figure).
  // RECORDED at 9a05215bc (the callers before U5-CURE), by this arm's own `digest`, before any caller was edited. The
  // two rosterChange rows were re-recorded the same way (this file run in a `git archive` tree of 9a05215bc) when the
  // fixture's summary left a state-prose wording (proseDrawnAnchors.walker); the other 20 rows read equal there.
  const RECORDED = {
    'civic:eventChange:appointment': '03e7e3ef197b7f16824bf526aa3d793df1e666a46beee2c6eaf4a030bc7c44b9',
    'civic:eventChange:conquest': '9922fc23eabcc16153ee6505db32e3fe4f7efef3c33f2ec21d5e5e962aab6fd3',
    'civic:eventChange:coup': '418623e131efb6175e0f406673be0327b4e244d47a1b9d834805dc1d545d3f87',
    'civic:eventChange:election': '9a68d83de3035c7b9f818afba5ecdf9c187def0c55debad21b359602c66d8146',
    'civic:eventChange:succession': '39199ce4bafb9def1cabbe40b5d336d97d339616af06ac49f1bbbe51ea0bc914',
    'civic:pulseTransfer:appointment': '22a3553f3eed8b2ad93d375cef9b8bd6fcf255d4d0a4e0de03f5ab9aa7678a7c',
    'civic:pulseTransfer:conquest': '2a875a47f2f2b6eea10eb69f4f300d781b6f61d2b4c1d744652340dffb3699db',
    'civic:pulseTransfer:coup': '26ebfc1456b36e5080b8509f450ce2bcf0dcb2fd39be29cde97bb2cc4338162a',
    'civic:pulseTransfer:election': '6108484d8b5c6c934a1332c7fc4560cc51183032d1575a3fc63fee134d718721',
    'civic:pulseTransfer:succession': 'dce42ae18200bfbea5b967a6c0813629cee96db8e3ffce068b1c58cc775329b7',
    'civic:rosterChange:appointment': 'ff71347ece70bc85c781bae4ba1de00dbe35ed3b1907d21c6bfb206093a22bbe',
    'crown:eventChange:appointment': 'a0cf6bdedb923f5820eb14b15eb03549658bf3e7bf12e6bd83e4826ca1ce2a54',
    'crown:eventChange:conquest': 'f51194824f1b9fa8b246cd985b5251aec520fa8732ac9f0df0efb03586e89127',
    'crown:eventChange:coup': '17351c2b13e948ff9c46ab79761c19828bc04a322e7e4cf7fcba79a8100624ad',
    'crown:eventChange:election': 'e923325a0b0612e31042ecc1384fe4e30da2e49847b0225cb69c8bb2b64622cf',
    'crown:eventChange:succession': 'd3530e3e6393d570533478302bb217a6c3e16d6a62a07f33aaef94f6177c2a10',
    'crown:pulseTransfer:appointment': '0c7e8e754ef49c86d13c597d0d35900c40764e4b584224fc2d10312601489059',
    'crown:pulseTransfer:conquest': 'e477cc14d4608266ff650557e624308dd84cccd24483a0392cb6d0abfe2a0c8d',
    'crown:pulseTransfer:coup': '7a47d61c1b5e74019c07c6e1beefa45767e372541a3974c345d377d7f0a154e5',
    'crown:pulseTransfer:election': '2214baadd305a937033605684d9bc9a8365e2c7a493aaaa2994323853da46bad',
    'crown:pulseTransfer:succession': 'ec4d7540c6e92c93772ba78b0c70a2587808304a5f35c26d2943f3dd74c18611',
    'crown:rosterChange:appointment': '8e72ac3b6c24e7980f2c9a636c1479bdb6ea1f2b076bf6123ffff4d3c2404ad4',
  };

  const runAll = (config) => {
    const got = {};
    for (const [fx, make] of Object.entries(FIXTURES)) for (const [key, path] of Object.entries(PATHS)) for (const cause of path.causes) {
      const base = make();
      got[`${fx}:${key}:${cause}`] = digest(path.run({ ...base, config: { ...base.config, ...config } }, cause));
    }
    return got;
  };

  test('no law key: every path, every cause, reads the recorded result (and is stable run to run)', () => {
    const got = runAll({});
    expect(runAll({})).toEqual(got);
    expect(Object.keys(got).length).toBe(2 * (2 * RULING_POWER_CAUSES.length + 1));
    expect(got).toEqual(RECORDED);
  });

  test('negative control: under the law every row\'s digest differs from the dark one', () => {
    const dark = runAll({});
    const lit = runAll(LAW);
    expect(Object.keys(lit).filter((k) => lit[k] === dark[k])).toEqual([]);
  });
});
