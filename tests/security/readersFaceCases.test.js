/**
 * tests/security/readersFaceCases.test.js: THE READER'S FACE, CASE BY CASE, on small records written by hand (the forged places are
 * `readersFaceWhole1` to `3`; the server's twin is `readersFace.pglite`). WHAT IS GUARANTEED: a reader's record is the reader's
 * face of the settlement; what the maker closed stays closed.
 */
import { describe, expect, it } from 'vitest';
import { toPublicSafe, publicVeiledRecordOf, maskChronicleHiddenNames, READER_SEAT_KEYS } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil } from '../../src/domain/display/galleryVeil.js';
import { closedSeat, OTHERS_HOUSES, readerFaceOf, readerFaceOverridesOf, readerGovernmentOf } from '../../src/domain/seat/readerFace.js';
import { seatOfficeOf } from '../../src/domain/seat/seatOffice.js';
import { bornToTheTitle } from '../../src/domain/seat/rulerTitleShown.js';
import { seatMintTitleFor } from '../../src/generators/people/mintTitles.js';
import { GOVERNMENT_HOUSES } from '../../src/data/governmentGrid.js';
import { familyOfInstitution } from '../../src/data/institutionalCatalog.js';
import { NPC_DEALING_BY_TRAIT, NPC_PLOT_HOOKS, NPC_WANTS } from '../../src/data/npcData.js';
import { TITLE_PRESENTATIONS } from '../../src/data/people/titleSecretsPresentations.js';
import { rulerPlaceOf } from '../../src/domain/factions/rulerPlace.js';
import { governsLine } from '../../src/domain/summary/settlementQuickGuide.js';
import { withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';

const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: { ruler: 'civic', body: false, office: null, form: {} } };
const seatOf = (kind, more = {}) => ({ v: 1, from: 'born', kind, sex: 'female', way: 'crown', box: `${kind}.town.crown`, name: 'Wizard Lady', title: 'Lady', desc: 'HOLDER WORDS', modifier: 'HOLDER MODIFIER', modifiers: [],
  verdicts: { ruler: 'HOLDER', body: false, office: null, form: {} }, officePart: 0, crisis: null, standing: null, folk: FOLK, why: { seat: 'bad_name', way: [{ key: 'walls' }, { key: 'academy' }] }, vacant: false, captureState: { stage: 'HOLDER' }, ...more });
/** A town whose seat is held by the row named. */
const town = (holder, rows, seat, more = {}) => ({ name: 'Face Ford', tier: 'town',
  powerStructure: { governingName: holder, government: seat.crisis?.government.name ?? seat.name, stability: 'Stable', seat,
    factions: rows.map(([faction, power, category, extra]) => ({ faction, power, rawPower: power, powerLabel: 'Significant', desc: `${faction} words`, category, ...(faction === holder ? { isGoverning: true } : {}), ...extra })),
    publicLegitimacy: { score: 55, label: 'Tolerated', breakdown: { safety: 5 } } },
  npcs: [
    { id: 'npc_tower_1', name: 'Ada', role: 'Archmage', title: 'the archmage', category: 'magic', institution: { kind: 'house', key: 'Tower', title: 'the archmage', veiled: false }, memberships: [{ power: holder, rank: 1, share: 1, veiled: true }] },
    { id: 'npc_tower_2', name: 'Bo', role: 'Adept', title: 'the adept', category: 'magic', institution: { kind: 'house', key: 'Tower', title: 'the adept', veiled: false }, memberships: [{ power: holder, rank: 2, share: 1, veiled: true }, { power: 'Merchants', rank: 1, share: 1, veiled: false }] }],
  relationships: [{ id: 't1', from: 'npc_tower_1', to: 'npc_tower_2', type: 'rivals', npc1Role: 'Archmage', npc2Role: 'Adept' }],
  institutions: [{ name: 'Tower', category: 'magic', factionSource: holder }], ...more });
/** A town born under the grid's law, its seat held by a power the maker hides, and the ruler's card as such a birth writes it. */
const ruled = (card, seat = {}, holder = 'Merchants') => town(holder, [[holder, 60, 'economy', { hidden: true }], ['Artisans', 40, 'economy']], seatOf('merchant', seat), { config: { _seatLawVersion: 3 },
  npcs: [{ name: 'Ada', memberships: [{ power: holder, rank: 1, share: 1, veiled: true }], ...card },
    { id: 'npc_inn', name: 'Bo', role: 'the innkeeper', title: 'the innkeeper', category: 'other', institution: { kind: 'house', key: 'Inn', title: 'the innkeeper', veiled: false }, memberships: [] }],
  relationships: [{ id: 't1', from: card.id, to: 'npc_inn', type: 'rivals', npc1Role: card.role, npc2Role: 'the innkeeper' }] });
const RED = 'The Red Hand';
const second = () => town(RED, [['Merchants', 45, 'economy'], [RED, 30, 'criminal'], ['Religion', 25, 'religious']], seatOf('criminal'));
const both = (s) => [['the players\' record', toPublicSafe(s)], ['the readings\' record', publicVeiledRecordOf(s)]];
const seatRow = (r) => r.powerStructure.factions.find((f) => f.isGoverning);

describe('the reader\'s face: the seat\'s place', () => {
  it('a seat that stands second keeps its place and its figure', () => {
    for (const [road, r] of both(second())) {
      expect(r.powerStructure.factions.map((f) => [f.faction, f.power, f.category, f.isGoverning === true]), road)
        .toEqual([['Merchants', 45, 'economy', false], ['Officials', 30, 'government', true], ['Religion', 25, 'religious', false]]);
      expect(r.powerStructure.governingName, road).toBe('Officials');
      expect(r.powerStructure.government, road).toBe('Town Mayor');
      expect(JSON.stringify(r), road).not.toMatch(/Red Hand|HOLDER|Wizard|criminal/); // anchored: the rows above are the record's own
    }
  });

  it('the seat, by the listed keys alone; the ruler; every other member stays as it was', () => {
    const r = toPublicSafe(second());
    const { seat } = r.powerStructure;
    expect(Object.keys(seat)).toEqual(READER_SEAT_KEYS.filter((k) => k in seat));
    expect(seat).toMatchObject({ kind: 'government', name: 'Town Mayor', title: 'Mayor', way: 'office', desc: FOLK.desc, officePart: 0, sex: null, why: { seat: 'old_order_over', way: [{ key: 'walls' }] } });
    expect(r.npcs[0]).toMatchObject({ id: 'npc_power_officials', name: 'Ada', role: 'Mayor', title: 'Mayor', category: 'government', memberships: [{ power: 'Officials', rank: 1, veiled: false }] });
    expect(r.npcs[1].memberships).toEqual([{ power: 'Merchants', rank: 1, share: 1, veiled: false }]);
    expect(r.relationships[0]).toMatchObject({ from: 'npc_power_officials', npc1Role: 'Mayor' });
    expect(r.institutions[0].factionSource).toBe('Officials');
  });

  it('the ruler of a place born under the grid\'s law stands in the house they live by, by their own work or by the folk\'s title', () => {
    const miller = { id: 'npc_mill', category: 'other', title: 'the miller', institution: { kind: 'house', key: 'Mill', family: 'Mills (2-5)', title: 'the miller', veiled: false } };
    const council = { way: 'council', name: 'Holder Council', title: null, folk: { ...FOLK, way: 'council', name: 'Town Council', title: null, first: 'First Councillor' } };
    for (const [seat, role, told] of [[{ way: 'office', title: 'Governor' }, 'Governor', 'Mayor'], [council, 'the miller', 'the miller']]) {
      const r = toPublicSafe(ruled({ ...miller, role }, seat));
      expect(r.npcs[0], role).toMatchObject({ ...miller, role: told, memberships: [{ power: 'Officials', rank: 1, veiled: false }] });
      expect(r.relationships[0], role).toMatchObject({ from: 'npc_mill', npc1Role: told, npc2Role: 'the innkeeper' });
    }
  });

  it('the ruler who comes from no house of the town is told as the folk\'s own is minted, and one born to a crown as the folk\'s ruler', () => {
    const own = (title, key = 'Merchants', more = {}) => ({ id: 'npc_seat', category: 'government', role: title, title, institution: { kind: 'power', key, family: null, title, veiled: false }, ...more });
    const royal = own('the monarch', '', { id: 'npc_royal_seat', institution: { kind: 'house', key: 'Palace city', family: 'Royal seat', title: 'the monarch', veiled: false } });
    const [crown, council] = [{ way: 'crown', title: 'Merchant King' }, { ...FOLK, way: 'council', name: 'Town Council', title: null, first: 'First Councillor' }];
    for (const [card, seat] of [[own('the guild master'), crown], [royal, crown], [own('the warden'), { way: 'office', title: 'Warden' }], [own('the first merchant'), { way: 'council', title: null, folk: council }]]) {
      const r = toPublicSafe(ruled(card, seat));
      const { title: word } = seatMintTitleFor('Officials', seatOfficeOf({ seat: seat.folk ?? FOLK })); // the birth's own word for the folk's
      expect(['the mayor', 'the first councillor']).toContain(word);
      expect(r.npcs[0], card.title).toMatchObject(own(word, 'Officials'));
      expect(r.relationships[0], card.title).toMatchObject({ from: 'npc_seat', npc1Role: word });
      expect(bornToTheTitle(r, r.npcs[0]), card.title).toBe(false);
    }
    // where the folk's own government is a crown, theirs is born to it too, and is met as one of their eldest
    const met = { impression: 'Holder words.', disposition: 'cautious', behaviour: 'Holder words.' };
    const small = { ...ruled(own('the guild master', 'Merchants', { presentation: met }), { ...crown, folk: { ...FOLK, way: 'crown', name: 'Chieftain', title: 'Chieftain' } }), tier: 'village' };
    const r = toPublicSafe(small);
    expect(r.npcs[0]).toMatchObject(own('the eldest', 'Elders'));
    expect(TITLE_PRESENTATIONS['the eldest']).toContainEqual(r.npcs[0].presentation);
    expect([bornToTheTitle(small, small.npcs[0]), bornToTheTitle(r, r.npcs[0])]).toEqual([true, true]);
  });

  it('the ruler\'s card holds only the work, the houses, the dress and the manner a ruler of the folk\'s may have', () => {
    const lives = (id, category, title, key, family) => ({ id, category, role: title, title, institution: { kind: 'house', key, family, title, veiled: false },
      physical: { age: 'forty', clothes: 'Holder words' }, presentation: { impression: 'Holder words.', disposition: 'welcoming', behaviour: 'Holder words.' } });
    for (const card of [lives('npc_parish_church', 'religious', 'the priest', 'Parish church', 'Access to parish church'), lives('npc_town_watch', 'military', 'the watch captain', 'Town watch', 'Citizen militia'),
      lives('npc_lord_s_appointee', 'government', 'the lord\'s appointee', 'Lord\'s appointee', 'Lord\'s steward')]) {
      const r = toPublicSafe(ruled(card, { way: 'office', title: 'Governor' }));
      const { physical, presentation, ...told } = r.npcs[0];
      expect(told, card.title).toMatchObject({ id: 'npc_seat', category: 'government', role: 'the mayor', title: 'the mayor', institution: { kind: 'power', key: 'Officials', family: null, title: 'the mayor', veiled: false } });
      expect(r.relationships[0], card.title).toMatchObject({ from: 'npc_seat', npc1Role: 'the mayor' });
      if (card.category === 'government') expect(physical).toEqual(card.physical);
      else expect([physical.age, NPC_WANTS.government.map((w) => w.text)], card.title).toEqual(['forty', expect.arrayContaining([physical.clothes])]);
      expect(NPC_PLOT_HOOKS.government, card.title).toContainEqual({ impression: presentation.impression, disposition: presentation.disposition });
      expect(Object.values(NPC_DEALING_BY_TRAIT[presentation.disposition]), card.title).toContain(presentation.behaviour);
    }
    // the government houses of every other power than the folk
    const others = Object.entries(GOVERNMENT_HOUSES).filter(([, h]) => h.power !== 'folk').map(([name]) => familyOfInstitution({ name }).key);
    expect([...OTHERS_HOUSES].sort()).toEqual([...new Set(others)].sort());
  });

  it('the reasons rest on the rows of the reader\'s own page', () => {
    const above = (extra) => town('Religion', [[extra.name, 50, extra.category, extra.row], ['Religion', 30, 'religious'], ['Merchants', 20, 'economy']],
      seatOf('religious', { name: 'Temple Council', why: { seat: 'good_name', way: [{ key: 'near_equal' }, { key: 'walls' }] } }));
    for (const [road, r] of both(above({ name: 'Mages', category: 'magic', row: { hidden: true } }))) {
      expect(r.powerStructure.factions.map((f) => f.faction), road).toEqual(['Religion', 'Merchants']);
      expect(r.powerStructure.seat.why, road).toEqual({ seat: 'strongest', way: [{ key: 'walls' }] });
      expect(rulerPlaceOf(r), road).toBe(1);
    }
    // an open power above the ruler is told
    expect(toPublicSafe(above({ name: 'Mages', category: 'magic', row: {} })).powerStructure.seat.why.seat).toBe('good_name');
  });

  it('the reason the seat is held is the one an honest place with the same rows would give', () => {
    const own = seatOf('criminal').why;
    const told = (key, rows, more = {}) => toPublicSafe(town(RED, rows, seatOf('criminal', { why: { ...own, seat: key }, ...more }))).powerStructure.seat.why?.seat ?? null;
    const mine = [RED, 40, 'criminal'];
    const theirs = ['alone', 'strongest', 'old_order'];
    for (const key of [...theirs, 'none_stronger', 'bad_name', 'good_name', 'old_order_over']) {
      expect(told(key, [mine]), key).toBe('alone');
      expect(told(key, [mine, ['Merchants', 30, 'economy']]), key).toBe(key === 'alone' ? 'alone' : 'strongest');
      expect(told(key, [mine, ['Merchants', 40, 'economy']]), key).toBe(theirs.includes(key) ? key : 'old_order');
      expect(told(key, [mine, ['Merchants', 60, 'economy']]), key).toBe(key === 'none_stronger' || key === 'bad_name' ? 'old_order_over' : key);
      expect(told(key, [mine, ['Mages', 60, 'magic', { hidden: true }], ['Merchants', 30, 'economy']]), key).toBe(key === 'alone' ? 'alone' : 'strongest');
    }
    expect(told('occupied', [mine, ['Merchants', 30, 'economy']])).toBe('occupied');
    expect(toPublicSafe(town(RED, [mine], seatOf('criminal', { from: 'folded', why: null }))).powerStructure.seat).toMatchObject({ officePart: 1, why: null });
  });

  it('the figure of legitimacy on the reader\'s face', () => {
    const base = town('Religion', [['Religion', 60, 'religious'], ['Merchants', 40, 'economy']], seatOf('religious'));
    const withOne = (row) => ({ ...base, powerStructure: { ...base.powerStructure, factions: [...base.powerStructure.factions, { faction: 'Another', power: 90, ...row }] } });
    const served = (s) => toPublicSafe(withRulerPlaceCut(s)).powerStructure.publicLegitimacy;
    expect(served(withOne({ category: 'magic', hidden: true }))).toEqual(served(base));
    expect(served(withOne({ category: 'criminal' }))).toEqual(served(base));
    expect(served(withOne({ category: 'magic' })).score, 'an open one costs').toBeLessThan(served(base).score);
  });
});

describe('the reader\'s face: what the maker closed, and the words beside the record', () => {
  it('a hide stays a hide at the face\'s addresses; no opening lifts a closing', () => {
    const s = second();
    seatRow(s).formerNames = ['Council of Notables'];
    const ov = { npc_tower_1: { revealDm: false }, $veil: { v: 1, deltas: [
      { address: 'card:faction:faction.council_of_notables', hidden: true }, { address: 'field:faction:faction.the_red_hand:description', hidden: false },
      { address: 'card:faction:faction.the_red_hand', hidden: false }, { address: 'field:npc:npc_tower_1:secret', hidden: true }, { address: 'card:faction:faction.merchants', hidden: false }] } };
    const moved = readerFaceOverridesOf(ov, s);
    expect(moved).toEqual({ npc_power_officials: { revealDm: false }, $veil: { v: 1, deltas: [
      { address: 'card:faction:faction.officials', hidden: true },
      { address: 'field:npc:npc_power_officials:secret', hidden: true }, { address: 'card:faction:faction.merchants', hidden: false }] } });
    // where nothing moves: the same object
    const open = town('Religion', [['Religion', 100, 'religious']], seatOf('religious'));
    expect(readerFaceOverridesOf(ov, open)).toBe(ov);
    expect(projectShareVeil(toPublicSafe(s), moved).powerStructure.factions[1].desc).toBeUndefined();
  });

  it('a closed card leaves the government its name and its title, and nothing that describes it', () => {
    const crisis = { kind: 'under_siege', part: 0, government: { way: 'council', box: 'x', name: 'War Council', title: null, desc: 'CRISIS WORDS', modifier: null, modifiers: [], verdicts: null } };
    expect(closedSeat(seatOf('religious', { crisis }))).toEqual({ v: 1, sex: 'female', way: 'crown', name: 'Wizard Lady', title: 'Lady', verdicts: { ruler: 'HOLDER', body: false, office: null, form: {} },
      crisis: { kind: 'under_siege', government: { way: 'council', name: 'War Council', title: null, verdicts: null } }, vacant: false });
  });

  it('a crisis\'s government on the reader\'s face', () => {
    const war = { kind: 'under_siege', part: 0, government: { way: 'council', box: null, name: 'War Council', title: 'Lady', desc: 'WAR WORDS', modifier: null, modifiers: [], verdicts: null } };
    const r = toPublicSafe(town(RED, [[RED, 60, 'criminal'], ['Merchants', 40, 'economy']], seatOf('criminal', { crisis: war })));
    expect(r.powerStructure.government).toBe('War Council');
    expect(r.powerStructure.seat.crisis.government).toMatchObject({ name: 'War Council', title: 'Mayor' });
    const held = seatOf('occupation', { name: 'Occupation Authority', standing: { power: RED, kind: 'criminal', sex: null, officePart: 0, government: { name: 'HOLDER GOVERNMENT' } } });
    const o = toPublicSafe(town('The Occupiers', [['The Occupiers', 70, 'military'], ['Merchants', 30, 'economy']], held));
    expect(JSON.stringify(o)).not.toMatch(/Red Hand|HOLDER GOVERNMENT/);
    expect(o.powerStructure.governingName, 'an open seat is told as it stands').toBe('The Occupiers');
  });

  it('sentences: the article, the capital, the number and the possessive follow; an ordinary word of the town\'s prose stands', () => {
    const say = (holder, category, hidden, t) => toPublicSafe(town(holder, [[holder, 60, category, { hidden }], ['Religion', 40, 'religious']], seatOf('x'), { pressureSentence: t })).pressureSentence;
    expect(say(RED, 'criminal', false, "The Red Hand's hold is weak. the RED HAND waits; ask the red hand.")).not.toMatch(/red hand/i); // anchored: the next line reads the same names' sentence whole
    expect(say('Black Circle', 'criminal', false, "The Black Circle's hold is weak, and the BLACK CIRCLE knows it.")).toBe("The Officials' hold is weak, and the Officials know it.");
    expect(say('Merchants', 'economy', true, "The Merchants hold the purse. Merchants meet at the market, and the merchants' quarter is the Merchants' own.")).toBe("The Officials hold the purse. Merchants meet at the market, and the merchants' quarter is the Officials' own.");
    expect(say('Military', 'military', true, 'The Military sets the watch by the Military Gate.')).toBe('The Officials set the watch by the Military Gate.');
    expect(say("Thieves' Guild", 'criminal', false, "The Thieves' Guild wants more. A thieves' guild is a house.")).toBe("The Officials want more. A thieves' guild is a house.");
  });

  it('the log wears the same face', () => {
    const s = second();
    const log = [{ id: 'e1', summary: 'The Red Hand took the seat.' }];
    expect(maskChronicleHiddenNames(log, s)).toEqual([{ id: 'e1', summary: 'The Officials took the seat.' }]);
    const old = { name: 'Corrupt Council', tier: 'city', powerStructure: { governingName: 'City Council', government: 'City Council', factions: [{ faction: 'City Council', power: 100, category: 'government', isGoverning: true }],
      previousGovernments: [{ label: 'Shadow Senate' }], recentConflict: 'The Corrupt City Council fell last year.' } };
    const r = toPublicSafe(old);
    expect([r.name, r.powerStructure.previousGovernments[0].label, r.powerStructure.recentConflict]).toEqual(['Corrupt Council', 'City Council', 'The government fell last year.']);
  });

  it('a council of an honest name is read as it stands', () => {
    for (const name of ['Council of Notables', 'Council of Syndics', 'Senate']) {
      const s = { name: 'Fair Hall', tier: 'city', powerStructure: { governingName: name, government: name, factions: [{ faction: name, power: 100, category: 'government', isGoverning: true }] } };
      expect(readerFaceOf(s), name).toBe(s);
      expect(toPublicSafe(s).powerStructure.factions[0].faction).toBe(name);
      expect(readerGovernmentOf(s)).toBe(name);
    }
  });

  it('the government line tells the government', () => {
    const s = town('Mages', [['Mages', 100, 'magic']], seatOf('arcane'));
    expect(governsLine(s)).toBe('Wizard Lady \u00b7 Stable');
    expect(readerGovernmentOf(s)).toBe('Wizard Lady');
    expect(readerGovernmentOf({ ...s, powerStructure: { ...s.powerStructure, government: 'Merchant oligarchy' } })).toBe('Merchant Oligarchy');
  });
});
