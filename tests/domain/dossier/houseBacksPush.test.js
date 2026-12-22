/**
 * WHO A HOUSE BACKS, AS A BASE AND A MAKER'S PUSH (TOWN SECOND 5, unit 1; the owner's words of 2026-12-20, 13:14 and 14:01 UTC:
 * sliders that add up to one hundred, "there will always be a base that changes with the situation. The sliders influence but
 * not necessarily remain final for the base"; the chair's rulings of 14:57 UTC). The base is the town's own reckoning with every
 * push set aside; the push is the maker's, stored on the house's `backs` line as names with points; the split is base points
 * plus push, held at nought, brought to one hundred. A town that holds no push reads exactly as before.
 */
import { describe, expect, test } from 'vitest';
import {
  backsLineHoldsHidden, deriveFactionSupport, houseBackPointsOf, houseBacksOf, houseBaseOf,
  splitPoints, wholePoints,
} from '../../../src/domain/dossier/powerSupport.js';
import { formatBacksPush, parseBacksPush, rekeyBacksLine } from '../../../src/domain/userEditLines.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const TOWN = () => ({
  name: 'Orderby', tier: 'village', population: 300,
  institutions: [
    { name: 'Granary', category: 'Economy', factionSource: 'Merchant Council' },
    { name: 'Salt works', category: 'Economy' },
    { name: 'Pawnbroker', category: 'Economy' },
  ],
  powerStructure: { factions: [
    { faction: 'Merchant Council', category: 'merchant', power: 50 },
    { faction: 'Town Council', category: 'government', power: 35, isGoverning: true },
    { faction: 'Temple of Dawn', category: 'religious', power: 15 },
    { faction: 'The Quiet Hand', category: 'criminal', power: 10, hidden: true },
  ] },
});
/** @param {any} town @param {number} at @param {string} line */
const write = (town, at, line) => { applyUserEdit(town.institutions[at], 'backs', line, { editedAt: '2026-12-20T15:00:00.000Z' }); return town; };
/** @param {any} town @param {string} house */
const read = (town, house) => (houseBacksOf(town).get(house) || []).map((b) => [b.faction, Math.round(b.share * 1000) / 1000, b.basis]);

describe('the stored form of a push', () => {
  test('names with signed whole points, nought parts dropped, read back as written', () => {
    const line = formatBacksPush([['Merchant Council', -40], ['Town Council', 40], ['Temple of Dawn', 0]]);
    expect(line).toBe('Merchant Council -40 · Town Council +40');
    const push = parseBacksPush(line, () => false);
    expect([...(push || new Map())]).toEqual([['Merchant Council', -40], ['Town Council', 40]]);
  });

  test('a line whose every part is a name the roster holds is an old line, whatever its names end in', () => {
    const names = new Set(['band +5', 'crew -5']);
    expect(parseBacksPush('Band +5 · Crew -5', (n) => names.has(n.toLowerCase()))).toBe(null);
    const town = TOWN();
    town.powerStructure.factions.push({ faction: 'Band +5', category: 'other', power: 5 }, { faction: 'Crew -5', category: 'other', power: 5 });
    write(town, 0, 'Band +5 · Crew -5');
    expect(read(town, 'Granary')).toEqual([['Band +5', 0.5, 'authored'], ['Crew -5', 0.5, 'authored']]);
  });

  test('an old line of names alone reads as today: an equal split with no base under it', () => {
    expect(parseBacksPush('Merchant Council · Town Council', () => true)).toBe(null);
    expect(read(write(TOWN(), 0, 'Merchant Council · Town Council'), 'Granary'))
      .toEqual([['Merchant Council', 0.5, 'authored'], ['Town Council', 0.5, 'authored']]);
    expect(read(write(TOWN(), 0, ''), 'Granary')).toEqual([]);
  });
});

describe('the reading: base points plus push', () => {
  test('a push is laid on the base: the Granary (base: the merchants whole) pushed forty points to the council', () => {
    const town = write(TOWN(), 0, 'Merchant Council -40 · Town Council +40');
    expect(read(town, 'Granary')).toEqual([['Merchant Council', 0.6, 'authored'], ['Town Council', 0.4, 'authored']]);
    expect(houseBackPointsOf(town, 'Granary')).toEqual({
      listed: ['Merchant Council', 'Temple of Dawn', 'Town Council'], base: [100, 0, 0], push: [-40, 0, 40], split: [60, 0, 40],
    });
    // the base is the reading with the pushes set aside
    expect(houseBaseOf(town).get('Granary')?.map((b) => [b.faction, b.share, b.basis])).toEqual([['Merchant Council', 1, 'founded']]);
    // the Power page's "Backed by" follows by itself
    expect(deriveFactionSupport(town).get('Town Council')?.map((e) => e.name)).toContain('Granary');
  });

  test('a push that cannot be met is met as far as it goes, and in full again when the base returns', () => {
    const town = write(TOWN(), 0, 'Merchant Council -40 · Town Council +40');
    town.institutions[0].factionSource = 'Town Council';
    expect(read(town, 'Granary')).toEqual([['Town Council', 1, 'authored']]);
    town.institutions[0].factionSource = 'Merchant Council';
    expect(read(town, 'Granary')).toEqual([['Merchant Council', 0.6, 'authored'], ['Town Council', 0.4, 'authored']]);
  });

  test('a base of several powers: the salt works, half the seat\'s and half the merchants\'', () => {
    const town = write(TOWN(), 1, 'Merchant Council +20 · Town Council -20');
    expect(houseBackPointsOf(town, 'Salt works')?.base).toEqual([50, 0, 50]);
    expect(read(town, 'Salt works')).toEqual([['Merchant Council', 0.7, 'authored'], ['Town Council', 0.3, 'authored']]);
  });

  test('a power the town keeps hidden is never inside the hundred: its tie stands beside it, and the parts never pass the whole', () => {
    const town = write(TOWN(), 2, 'Merchant Council -30 · Town Council +30');
    const points = houseBackPointsOf(town, 'Pawnbroker');
    expectAbsentWithAnchor(points?.listed, 'The Quiet Hand', 'Merchant Council');
    expect(points?.base).toEqual([100, 0, 0]);
    expect(read(town, 'Pawnbroker')).toEqual([['Merchant Council', 0.49, 'authored'], ['The Quiet Hand', 0.3, 'aligned'], ['Town Council', 0.21, 'authored']]);
    const sum = (houseBacksOf(town).get('Pawnbroker') || []).reduce((acc, b) => acc + b.share, 0);
    expect(sum).toBeCloseTo(1, 9);
  });

  test('the refusal reads the new form as surely as the old, in any letter case', () => {
    const town = TOWN();
    expect(backsLineHoldsHidden(town, 'The Quiet Hand +20 · Town Council -20')).toBe(true);
    expect(backsLineHoldsHidden(town, 'the quiet hand +20 · Town Council -20')).toBe(true);
    expect(backsLineHoldsHidden(town, 'the_quiet_hand +20 · Town Council -20')).toBe(true);
    expect(backsLineHoldsHidden(town, 'Merchant Council +20 · Town Council -20')).toBe(false);
  });

  test('a renamed power keeps its push, and every other part is kept as it was', () => {
    expect(rekeyBacksLine('Merchant Council -40 · Town Council +40', 'Town Council', 'Burgher Council'))
      .toBe('Merchant Council -40 · Burgher Council +40');
    expect(rekeyBacksLine('Merchant Council -40 · Town Council +40', 'town council', 'Burgher Council'))
      .toBe('Merchant Council -40 · Burgher Council +40');
    const untouched = 'Merchant Council -40 · Town Council +40';
    expect(rekeyBacksLine(untouched, 'Temple of Dawn', 'Temple of Dusk')).toBe(untouched);
    expect(rekeyBacksLine('Merchant Council · Town Council', 'Town Council', 'Burgher Council')).toBe('Merchant Council · Burgher Council');
    const town = write(TOWN(), 0, rekeyBacksLine('Merchant Council -40 · Town Council +40', 'Town Council', 'Burgher Council'));
    town.powerStructure.factions[1].faction = 'Burgher Council';
    expect(read(town, 'Granary')).toEqual([['Merchant Council', 0.6, 'authored'], ['Burgher Council', 0.4, 'authored']]);
  });
});

describe('the arithmetic of whole points', () => {
  /** a small seeded draw, so the walk is the same on every run */
  const draw = (seed) => { let x = seed >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2 ** 32; }; };

  test('largest remainder, ties by order: whole points that sum to one hundred', () => {
    expect(wholePoints([1, 1, 1])).toEqual([34, 33, 33]);
    expect(wholePoints([0.7, 0.3])).toEqual([70, 30]);
    expect(wholePoints([0, 0])).toEqual([0, 0]);
  });

  test('over a walk of bases and pushes: every split is whole, at nought or above, and sums to one hundred', () => {
    const rnd = draw(20261220);
    for (let walk = 0; walk < 400; walk += 1) {
      const n = 2 + Math.floor(rnd() * 5);
      const base = wholePoints(Array.from({ length: n }, () => (rnd() < 0.3 ? 0 : rnd())));
      const raw = Array.from({ length: n }, () => Math.round((rnd() - 0.5) * 120));
      const mean = Math.round(raw.reduce((a, b) => a + b, 0) / n);
      const push = raw.map((v) => v - mean);
      push[0] -= push.reduce((a, b) => a + b, 0);
      const split = splitPoints(base, push);
      if (base.every((v) => v === 0) && push.every((v) => v <= 0)) { expect(split.every((v) => v === 0)).toBe(true); continue; }
      expect(split.every((v) => Number.isInteger(v) && v >= 0)).toBe(true);
      expect(split.reduce((a, b) => a + b, 0)).toBe(100);
      // a push that the base can meet in full is met in full
      if (base.every((v, i) => v + push[i] >= 0)) expect(split).toEqual(base.map((v, i) => v + push[i]));
    }
  });
});

describe('a town that holds no push reads exactly as before', () => {
  const TOWNS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].map((settType, i) =>
    generateSettlementPipeline({ settType, culture: 'germanic', monsterThreat: 'moderate' }, null, { seed: `ts5-push-${i}`, customContent: {} }));

  test('on made towns of every size, with no edit and with an old line, the reading is the base, entry for entry', () => {
    for (const town of TOWNS) {
      expect([...houseBacksOf(town)]).toEqual([...houseBaseOf(town)]);
      const edited = structuredClone(town);
      const name = (edited.powerStructure.factions.find((f) => f && !f.hidden)?.faction) || '';
      write(edited, 0, name);
      expect([...houseBacksOf(edited)]).toEqual([...houseBaseOf(edited)]);
    }
  });
});
