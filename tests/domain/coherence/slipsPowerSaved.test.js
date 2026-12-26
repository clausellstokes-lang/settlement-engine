/**
 * slipsPowerSaved.test.js: A SETTLEMENT SAVED BEFORE READS AS A NEW ONE DOES, on the lines of who rules and the powers (SLIPS POWER, the second round).
 * The record keeps its old words; the conflict it holds is known by them, the search finds what the page prints, and every page tells one story.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { BASE_ISSUES, STRESS_ISSUES } from '../../../src/generators/power/conflictIssues.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { quarrelChoices } from '../../../src/domain/townEdit/setQuarrel.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { readyTexts } from '../../../src/domain/editKit/ready/index.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { CARD_KINDS } from '../../../src/domain/display/galleryVeil.js';
import { LINES_SAID_ANEW } from '../../../src/domain/display/linesSaidAnew.js';
import { powerWeightHere } from '../../../src/domain/display/cardStandingRead.js';
import { ISSUE_TEXTS_BEFORE, issueAsNow, quarrelKindOf } from '../../../src/data/readyLines/quarrels.js';
import { deriveFactionSupport, houseBacksOnPageOf, institutionBackers } from '../../../src/domain/dossier/powerSupport.js';
import { enumerateDossierObjects } from '../../../src/domain/dossier/dossierSearch.js';

vi.unmock('../../../src/domain/display/townPrinted.js');
const copy = (x) => JSON.parse(JSON.stringify(x));
/** @type {any} */ let city;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  city = copy(generateSettlementPipeline({ ...birthConfig({ settType: 'city', selectedStressesRandom: false, selectedStresses: [] }), _seatLawVersion: 3 }, null, { seed: 'pool-2', customContent: {} }));
}, 120000);

describe('one issue under two texts', () => {
  const rows = [...BASE_ISSUES, ...Object.values(STRESS_ISSUES).flat()];
  test('every issue is known by the text it was first written with, and that text is of a kind', () => {
    for (const row of rows) {
      expect(issueAsNow(row.id)).toBe(row.issue);
      expect(issueAsNow(row.issue)).toBe(row.issue);
      expect(quarrelKindOf(issueAsNow(row.id)), row.id).not.toBeNull();
    }
    expect(ISSUE_TEXTS_BEFORE).toEqual(rows.filter((row) => row.id !== row.issue).map((row) => [row.id, row.issue]));
    expect(issueAsNow('Who speaks for the place to outsiders')).toBe('What outsiders are told about the place');
  });
  test('a conflict saved under the old text has its kind, and neither list offers the same issue again', async () => {
    const saved = copy(city);
    const was = 'Who speaks for the place to outsiders';
    for (const home of [saved.conflicts, saved.powerStructure.conflicts]) Object.assign(home[0], { issue: was, stakes: 'Outside influence' });
    const chosen = quarrelChoices(saved, CARD_KINDS.conflict.idOf(saved.conflicts[0]));
    expect(chosen.about).toBe(quarrelKindOf('What outsiders are told about the place'));
    expect(chosen.take).toBe(was);
    const address = cardPartAddress('conflict', saved.conflicts[0]);
    const offered = [];
    for (let turn = 0; turn < 8; turn += 1) offered.push(...(await readyTexts({ settlement: saved, address, field: ['issue'], turn })).texts.map((t) => t.lead ?? t.words));
    expect(offered.length).toBeGreaterThan(0);
    expect(offered.filter((t) => /outsiders are told/.test(t))).toEqual([]);
  });
});

test('a power near the ruler is close to it, and one well above it is the stronger', () => {
  const at = (own, mine) => powerWeightHere({ powerStructure: { factions: [['Officials', own, true], ['Religion', 30], ['Merchants', 28], ['Nobility', 26], ['Artisans', mine], ['Arcane', 1]].map(([faction, power, isGoverning]) => ({ faction, power, isGoverning: isGoverning === true })) } }, 'Artisans');
  expect(at(9, 16)).toMatch(/^stronger than the ruling power$/); // the card's own word, no line of the corpus
  expect(at(15, 16)).toBe('close to the ruling power in strength');
  expect(at(16, 15)).toBe('close to the ruling power in strength');
  expect(at(20, 15)).toBe('one of the lesser powers here');
});

test('the Power page and the Institutions page hold the same pairs, both ways, in a place born before the law of the governments too', () => {
  const pairs = (s) => [[...deriveFactionSupport(s)].flatMap(([power, edges]) => edges.map((e) => `${e.name}|${power}`)), [...institutionBackers(s)].flatMap(([name, powers]) => powers.map((power) => `${name}|${power}`))].map((l) => [...new Set(l)].sort());
  const old = { name: 'Ashford', tier: 'town', config: {}, stress: [{ type: 'under_siege' }],
    powerStructure: { factions: [{ faction: 'Town Council', category: 'government', power: 30, isGoverning: true }, { faction: 'Military/Guard', category: 'military', power: 30 }] },
    institutions: ['Almshouse', 'Town hall', 'Garrison', 'Blacksmith', 'Inn (multiple)', 'Parish church', "Mages' guild"].map((name) => ({ name })) };
  const three = { ...old, stress: [{ type: 'famine' }], powerStructure: { factions: [['Town Council', 'government', 18], ['Merchants', 'economy', 30], ['Religion', 'religious', 25]].map(([faction, category, power], i) => ({ faction, category, power, isGoverning: i === 0 })) },
    institutions: ['Garrison', 'Almshouse', 'Parish church', 'Market square', 'Blacksmith', "Mages' guild"].map((name) => ({ name })) };
  for (const s of [old, three, city]) { const [powers, houses] = pairs(s); expect(powers.length).toBeGreaterThan(0); expect(houses).toEqual(powers); }
  expect(houseBacksOnPageOf(/** @type {any} */ (null)).size).toBe(0);
});

describe('the search finds what the page prints', () => {
  /** The kinds of thing whose searched text holds these words. */
  const find = (s, words) => enumerateDossierObjects(s).objects.filter((o) => o.text.some((line) => line.includes(words))).map((o) => o.type);
  test('a tie and a limit, by today\'s words and not by the stored ones', () => {
    const saved = copy(city);
    saved.relationships[0].description = 'In every quarrel this place has, Ada and Bede are on the same side, and they seldom need to ask.';
    const person = saved.npcs.find((n) => n.structuralPosition);
    Object.assign(person, { activeConstraint: 'Discipline slips when nothing happens, however much they drill.' });
    expect(find(saved, 'In most quarrels here')).toContain('tie');
    expect(find(saved, 'In every quarrel this place has')).not.toContain('tie');
    expect(find(saved, 'Discipline slips whenever the drill does')).toContain('npc');
    expect(find(saved, 'Discipline slips when nothing happens')).not.toContain('npc');
  });
  test('a power and a trouble, by today\'s words', () => {
    const saved = copy(city);
    const power = saved.powerStructure.factions.find((f) => !f.isGoverning && f.faction === 'Merchants') ?? saved.powerStructure.factions.find((f) => !f.isGoverning);
    power.desc = 'Noble families with hereditary land rights and traditional privileges; active in local politics.';
    expect(find(saved, 'land and old privileges')).toContain('faction');
    expect(find(saved, 'hereditary land rights and traditional')).not.toContain('faction');
  });
});

test('a limit saved in the old words is not offered again in the new ones', () => {
  const older = new Map(LINES_SAID_ANEW.map(([was, is]) => [is, was]));
  const optionsOf = (s, card) => /** @type {any} */ (personAttributeOptions(s, card.id, 'constraint')).options ?? [];
  let asked = 0;
  for (const card of city.npcs.filter((n) => n.structuralPosition)) {
    for (const now of optionsOf(city, card).filter((line) => older.has(line))) {
      const saved = copy(city);
      saved.npcs.find((n) => n.id === card.id).activeConstraint = older.get(now);
      expect(optionsOf(saved, card)).not.toContain(now);
      asked += 1;
    }
  }
  expect(asked).toBeGreaterThan(0);
});
