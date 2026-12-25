/**
 * serviceStopMarks.test.js: THE MARK "STOPPED" AND THE MISSING PRICE ARE ONE ANSWER (the owner's orders 103, 109 to 118 of 2026-12-24).
 *
 * In a settlement whose services have prices, a service row asks the settled table (`data/crisisServices.js`) whether a crisis stops it;
 * under a siege the rooms and the stables are curtailed and keep their price; a settlement saved before keeps every mark it had.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { CRISIS_SERVICES, MIGRATION_SERVICES, crisisActOn } from '../../src/data/crisisServices.js';
import { serviceKindOf } from '../../src/data/serviceKinds.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { STOPPED_WORD, STOPPING_CRISES, crisisNounOf, ordinaryTimesLine, rowStoppedBy, serviceStopped, stoppedRowMark, stoppingCrisesOf } from '../../src/domain/display/crisisStoppedRow.js';
import { marksOf } from '../../src/components/new/tabs/institutionsView.js';
import { billOf, servicesOf } from '../../src/components/new/tabs/servicesView.js';
import { houseStoppedBySiege } from '../../src/domain/facts/tradeAtWork.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';
import { FORTUNE_LAW_CONFIG_KEY } from '../../src/domain/fortune/fortuneLaw.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { pricedTown } from '../helpers/pricedTown.js';

const PRICED = 3;
/** A record of the crises alone, its services with prices or (law 2) without. */
const under = (types, law = PRICED) => ({ config: { [FORTUNE_LAW_CONFIG_KEY]: law, stressTypes: types }, stress: types.map((type) => ({ type })), institutions: [], economicState: {}, availableServices: {} });
/** Every entry of every house's menu, as a row. */
const ROWS = Object.entries(INSTITUTION_SERVICES).flatMap(([institution, menu]) => Object.entries(menu).map(([name, def]) => ({ name, institution, desc: def.desc })));
const told = (row) => `${row.institution}: ${row.name}`;
const markOf = (town, row) => stoppedRowMark(town, 'service', row);
const markedAs = (types, mark, law) => { const town = under(types, law); return ROWS.filter((row) => markOf(town, row) === mark).map(told).sort(); };

describe('what the table stops is marked as stopped, by the crisis that stops it', () => {
  test('every crisis that stops a service is one the page marks', () => {
    const stops = (table) => Object.values(table).some((act) => act.stops || Object.values(act.except || {}).some((e) => e.stops || Object.values(e.at || {}).some((a) => a.stops)));
    expect(Object.keys(CRISIS_SERVICES).filter((c) => stops(CRISIS_SERVICES[c]) && !(STOPPING_CRISES.includes(c) && STOPPED_WORD[c] === 'stopped'))).toEqual([]);
    expect(Object.values(MIGRATION_SERVICES).some(stops)).toBe(false);
  });

  test.each([['under_siege', 'Stopped by the siege.'], ['slave_revolt', 'Stopped by the revolt.'], ['occupied', 'Stopped by the occupiers.']])('%s: every entry the table stops says "%s"', (crisis, mark) => {
    const town = under([crisis]);
    const stopped = ROWS.filter((row) => crisisActOn(crisis, row.name, row.institution)?.stops);
    expect(stopped.length).toBeGreaterThan(5);
    expect(stopped.filter((row) => markOf(town, row) !== mark).map(told)).toEqual([]);
  });

  test('the siege: the ten that said nothing', () => {
    const now = new Set(markedAs(['under_siege'], 'Stopped by the siege.'));
    const was = new Set(markedAs(['under_siege'], 'Stopped by the siege.', 2));
    expect([...now].filter((x) => !was.has(x))).toEqual([
      "Adventurers' Charter Hall: Dungeon clearance", "Adventurers' Charter Hall: Monster bounties", "Adventurers' Charter Hall: Rescue operations",
      'Burial grounds and charnel house: Lifting and ossuary', 'Burial grounds and charnel house: Memorial inscription',
      "Carriers' hiring hall: Driver hire", 'Druid Circle: Wilderness guidance', "Multiple adventurers' guilds: Quest coordination",
      "Warden's Lodge: Hunting guide hire", "Warden's Lodge: Wilderness scouting",
    ]);
  });

  test('the revolt: the slave trade, but for what is only news', () => {
    expect(markedAs(['slave_revolt'], 'Stopped by the revolt.')).toEqual([
      'Slave market district: Brokerage', 'Slave market district: Import processing', 'Slave market district: Skilled labor matching', 'Slave market district: Slave auction',
      'Slave market: Appraisal', 'Slave market: Labor placement', 'Slave market: Slave auction',
    ]);
  });

  test('the occupiers: hired arms, their training and the licence to raid', () => {
    expect(markedAs(['occupied'], 'Stopped by the occupiers.')).toEqual([
      'Barracks: Guard hire', 'Citizen militia: Muster training', 'Free company hall: Mercenary hire', 'Free company hall: Military training',
      'Garrison: Mercenary hire', 'Garrison: Weapons training', 'Gladiatorial school: Combat instruction', 'Mercenary quarter: Mercenary hire',
      'Mercenary quarter: Veteran expertise', 'Multiple garrisons: Military training grounds', 'Navy: Convoy escort', 'Navy: Privateer licensing',
      "Veteran's Lodge: Combat instruction", "Veteran's Lodge: Night watch hire",
    ]);
  });
});

describe('the rooms and the stables under a siege', () => {
  test('the eleven the page marked are curtailed now, and no other mark left "stopped"', () => {
    const was = markedAs(['under_siege'], 'Stopped by the siege.', 2);
    const now = new Set(markedAs(['under_siege'], 'Stopped by the siege.'));
    const left = was.filter((x) => !now.has(x));
    expect(left).toEqual([
      'Coaching inn: Lodging', 'Common grazing land: Pasturage', 'Inn (multiple): Accommodation', 'Inn (multiple): Stabling', 'Inn/Tavern District: Lodging (all grades)',
      'Inn/Tavern: Lodging', 'Inn/Tavern: Stabling', 'Inns and taverns (district): Full accommodation', 'Stable yard: Basic horse care', "Travelers' inn: Accommodation", 'Waystation: Overnight stabling',
    ]);
    const curtailed = new Set(markedAs(['under_siege'], 'Curtailed by the siege.'));
    expect(left.filter((x) => !curtailed.has(x))).toEqual([]);
    const siege = under(['under_siege']);
    expect(ROWS.filter((row) => ['rooms', 'stabling'].includes(serviceKindOf(row.name, row.institution)?.kind) && serviceStopped(siege, row)).map(told)).toEqual([]);
  });

  test('the house that lets them is curtailed with them, not stopped', () => {
    const inn = { name: "Travelers' inn", catalogId: 'travelers_inn' };
    const rows = ROWS.filter((row) => row.institution === inn.name && row.name !== 'Meals');
    const town = (law) => ({ ...under(['under_siege'], law), institutions: [inn], availableServices: { lodging: rows } });
    expect(stoppedRowMark(town(PRICED), 'house', inn)).toBe('Curtailed by the siege.');
    expect(stoppedRowMark(town(2), 'house', inn)).toBe('Stopped by the siege.');
  });
});

describe('the mark and the missing price never disagree', () => {
  test('in every one of the crises, alone and two at once: a stopped entry says so, and only a stopped one has no price', () => {
    const crises = Object.keys(STRESS_TYPE_MAP);
    const wrong = [];
    for (let i = 0; i < crises.length; i += 1) for (let j = i; j < crises.length; j += 1) {
      const types = [...new Set([crises[i], crises[j]])];
      const town = under(types);
      for (const row of ROWS) {
        const table = types.some((c) => crisisActOn(c, row.name, row.institution)?.stops);
        const mark = String(markOf(town, row) ?? '');
        if (serviceStopped(town, row) !== mark.startsWith('Stopped') || (table && !mark.startsWith('Stopped'))) wrong.push(`${types.join('+')} ${told(row)}: ${mark}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  test("a stopped entry whose own words say so (the crisis's twin) takes no mark and has no price", () => {
    const row = { name: 'Freight haulage', institution: "Carriers' guild", desc: 'Road transport for goods between towns, guild-backed. With the roads cut, the wagons stand idle in the yard.' };
    const siege = under(['under_siege']);
    expect(rowStoppedBy(siege, 'service', row)).toBeNull();
    expect(serviceStopped(siege, row)).toBe(true);
  });

  test('an entry a maker wrote is stopped by nothing, and a row in its people\'s words is read by the name it is stored under', () => {
    const occupied = under(['occupied']);
    expect(serviceStopped(occupied, { name: 'Mercenary hire', institution: 'Garrison', desc: '', custom: true })).toBe(false);
    expect(serviceStopped(occupied, { name: 'Dragon grooming', institution: 'My own stable', desc: '' })).toBe(false);
    expect(serviceStopped(occupied, { name: 'Swords for hire', storedName: 'Mercenary hire', institution: 'Garrison', desc: '' })).toBe(true);
  });
});

describe('a settlement saved before keeps its page', () => {
  test('no new mark, no new crisis in the head line, and nothing without a price', () => {
    for (const law of [null, 1, 2]) {
      expect(stoppingCrisesOf(under(['under_siege', 'slave_revolt', 'occupied'], law))).toEqual(['under_siege']);
      for (const crisis of ['slave_revolt', 'occupied']) expect(ROWS.filter((row) => markOf(under([crisis], law), row) !== null)).toEqual([]);
      expect(ROWS.filter((row) => serviceStopped(under(['under_siege'], law), row))).toEqual([]);
    }
  });
});

describe('on the page', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  const forged = (crisis, seed) => pricedTown(generateSettlementPipeline(birthConfig({ settType: 'metropolis', selectedStressesRandom: false, selectedStresses: [crisis] }), null, { seed, customContent: {} }));

  test('the head line names the revolt and the occupation, and no line on trade does', () => {
    expect(ordinaryTimesLine(['slave_revolt'])).toBe('The descriptions here are of ordinary times. What the revolt touches is marked.');
    expect(ordinaryTimesLine(['under_siege:curtailed', 'occupied'])).toBe('The descriptions here are of ordinary times. What the siege and the occupation touch is marked.');
    expect([crisisNounOf('slave_revolt'), crisisNounOf('occupied')]).toEqual([null, null]);
  });

  test('the trade at work reads the same stop of a house as the page', () => {
    const wrong = [];
    let stopped = 0; let inns = 0;
    for (const [size, also] of [['hamlet', []], ['town', []], ['town', ['occupied']], ['city', ['slave_revolt']]]) {
      const town = pricedTown(generateSettlementPipeline(birthConfig({ settType: size, selectedStressesRandom: false, selectedStresses: ['under_siege', ...also] }), null, { seed: `marks-work-${size}`, customContent: {} }));
      for (const house of liveInstitutions(town)) {
        const page = rowStoppedBy(town, 'house', house);
        if (page === 'under_siege') stopped += 1;
        if (page === 'under_siege:curtailed' && /\binns?\b/i.test(house.name)) inns += 1;
        if (houseStoppedBySiege(town, house) !== (page === 'under_siege')) wrong.push(`${size} ${also} ${house.name}: ${page}`);
      }
    }
    expect(wrong).toEqual([]);
    expect([stopped > 0, inns > 0]).toEqual([true, true]);
  }, 60_000);

  test('Services marks the entry before its description, Institutions after its name', () => {
    const town = forged('occupied', 'marks-1');
    const view = billOf(town, servicesOf(town, town.availableServices, 'owner'));
    const stopped = view.allServices.map((s) => s.svc).filter((svc) => serviceStopped(town, svc));
    expect(stopped.length).toBeGreaterThan(0);
    for (const svc of stopped) expect(view.shown(svc).desc).toMatch(/^Stopped by the occupiers\. /);
    expect(view.ordinaryLine).toContain('What the occupation touches is marked.');
    const entries = town.institutions.map((inst) => ({ inst, services: view.allServices.map((s) => s.svc).filter((svc) => svc.institution === inst.name) }));
    const marks = marksOf(town, entries);
    // RE-AIMED 2026-12-25: old `serviceMarkWords`, new `marks.wordOf`, by cdd74740c5 (one set of words for what an institution lacks); the word is the same
    for (const svc of stopped) expect(marks.wordOf(svc)).toMatch(/^stopped/);
  });
});
