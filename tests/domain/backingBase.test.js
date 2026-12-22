/**
 * backingBase.test.js: THE BASE OF AN INSTITUTION'S SUPPORT (POWER LAW, unit 4; the chair's rulings of 20:24 UTC on
 * 2026-12-20). The walker and the leaf's laws: every governing name the engine writes is placed (the captured seat's by
 * representation); every crisis has its lean row, never toward the government or the criminal kind; every split sums
 * to one over known kinds; an outlaw house owes the seat nothing under every form; rule by representation with no crisis
 * is today's row, the same object; the captured seat's eight names read as a town council, to the byte.
 */
import { beforeAll, describe, expect, it } from 'vitest';

import { GOVERNMENT_FAMILY } from '../../src/data/cultureOfficeTitles.js';
import { STRESS_TYPE_MAP } from '../../src/data/stressTypes.js';
import { BACKING_ARCHETYPES, BACKING_ROWS, backingRowFor } from '../../src/data/institutionBacking.js';
import { CRISIS_LEANS, RAISED_LEANS } from '../../src/data/backingBase.js';
import { baseContextOf, baseRowOf, baseSplitOf, ruleFormOf } from '../../src/domain/institutions/backingBase.js';
import { backingArchetypeOf } from '../../src/domain/dossier/powerSupport.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const KNOWN = new Set([...BACKING_ARCHETYPES, 'other']);
const CRISES = Object.keys(STRESS_TYPE_MAP);
const ALL_OPEN = new Set([...KNOWN].filter((k) => k !== 'government' && k !== 'criminal'));
const FORMS = [
  { family: 'above', kind: null }, { family: 'one-kind', kind: 'merchant' }, { family: 'one-kind', kind: 'craft' },
  { family: 'one-kind', kind: 'arcane' }, { family: 'representation', kind: null }, null,
];
/** every row the catalogue holds, its tiers' own entries laid over */
const ROWS = Object.values(BACKING_ROWS).flatMap((/** @type {any} */ row) => {
  const { at, ...base } = row;
  return [base, ...Object.values(at || {}).map((over) => ({ ...base, ...(/** @type {any} */ (over)) }))];
});
const CAPTURED = Object.entries(GOVERNMENT_FAMILY).filter(([, family]) => family === 'underboss').map(([name]) => name);

describe('the base leaf: the walker', () => {
  it('every governing name the engine writes is placed by one of the three families, a one-kind rule with its kind', () => {
    const names = Object.keys(GOVERNMENT_FAMILY);
    expect(names.length).toBeGreaterThanOrEqual(58);
    for (const name of names) {
      const form = ruleFormOf(name);
      expect(form, name).not.toBeNull();
      expect(['above', 'one-kind', 'representation'], name).toContain(form?.family);
      if (form?.family === 'one-kind') expect(KNOWN, name).toContain(form.kind);
    }
    expect(ruleFormOf('Town Mayor')?.family).toBe('representation');
    expect(ruleFormOf("Headman's Authority")?.family).toBe('above');
  });

  it('every crisis has a lean row, and no lean names the government, the criminal or an unknown kind', () => {
    expect(Object.keys(CRISIS_LEANS).sort()).toEqual([...CRISES].sort());
    expect(Object.keys(RAISED_LEANS).filter((crisis) => !CRISES.includes(crisis))).toEqual([]);
    for (const [crisis, lean] of [...Object.entries(CRISIS_LEANS), ...Object.entries(RAISED_LEANS)]) {
      for (const [kind, w] of Object.entries(lean)) {
        expect(KNOWN, `${crisis}: ${kind}`).toContain(kind);
        expect(['government', 'criminal'], `${crisis}: ${kind}`).not.toContain(kind); // anchored: a literal two-word list written here; the kind is found among the known kinds on the line above
        expect(w, `${crisis}: ${kind}`).toBeGreaterThan(0);
      }
    }
  });

  it('every split, under every form and every crisis, sums to one over known kinds', () => {
    let read = 0;
    for (const row of ROWS) for (const form of FORMS) for (const crises of [[], ...CRISES.map((c) => [c]), CRISES]) {
      const split = baseSplitOf(row.shares, { form, crises, openKinds: ALL_OPEN }, { outlaw: false });
      const sum = Object.values(split).reduce((a, v) => a + v, 0);
      expect(Math.abs(sum - 1), JSON.stringify(row.shares)).toBeLessThan(1e-9);
      for (const [kind, v] of Object.entries(split)) {
        expect(KNOWN).toContain(kind);
        expect(v).toBeGreaterThanOrEqual(0);
      }
      read += 1;
    }
    expect(read).toBeGreaterThan(1000);
  });
});

describe('the base leaf: its laws', () => {
  beforeAll(loadGenerationLawPayloads);

  it('an outlaw house owes the seat nothing and leans nowhere, under every form and every crisis', () => {
    for (const row of ROWS) for (const form of FORMS) for (const crises of [[], CRISES]) {
      expect(baseSplitOf(row.shares, { form, crises, openKinds: ALL_OPEN }, { outlaw: true })).toBe(row.shares);
    }
    const den = backingRowFor("Thieves' guild chapter");
    const town = { powerStructure: { factions: [{ faction: 'Royal Authority', power: 40, isGoverning: true }, { faction: 'Military/Guard', power: 20, category: 'military' }] }, stress: [{ type: 'under_siege' }] };
    expect(baseRowOf(den, town, { name: "Thieves' guild chapter", category: 'criminal' }, backingArchetypeOf)).toBe(den);
  });

  it('rule by representation with no crisis is today\'s row, the same object', () => {
    for (const row of ROWS) {
      expect(baseSplitOf(row.shares, { form: { family: 'representation', kind: null }, crises: [], openKinds: ALL_OPEN }, { outlaw: false })).toBe(row.shares);
    }
  });

  it('a lean lands only on a kind whose leading power stands openly', () => {
    const shares = { merchant: 1 };
    const none = baseSplitOf(shares, { form: null, crises: ['under_siege'], openKinds: new Set() }, { outlaw: false });
    expect(none).toBe(shares);
    const open = baseSplitOf(shares, { form: null, crises: ['under_siege'], openKinds: new Set(['military']) }, { outlaw: false });
    expect(open.military).toBeGreaterThan(0);
  });

  it('R123: where a crisis raises a power of its own the lean follows that power, and the standing one of its old kind keeps its own part', () => {
    const openKinds = new Set(['merchant', 'religious', 'other']);
    const split = (/** @type {Record<string, number>} */ shares, /** @type {string} */ crisis, /** @type {object} */ more) => /** @type {Record<string, number>} */ (baseSplitOf(shares, { form: null, crises: [crisis], openKinds, ...more }, { outlaw: false }));
    for (const [crisis, kind] of [['famine', 'merchant'], ['religious_conversion', 'religious']]) {
      const older = split({ [kind]: 1 }, crisis, {});
      const raised = split({ [kind]: 1 }, crisis, { raises: true });
      expect([crisis, older.other]).toEqual([crisis, undefined]);
      expect(raised.other, crisis).toBeGreaterThan(0);
      expect(raised[kind] + raised.other, crisis).toBeCloseTo(older[kind], 9);
    }
    // a crisis with no row of its own leans as before, and only a place under the law of the governments raises any
    expect(split({ merchant: 1 }, 'under_siege', { raises: true })).toEqual(split({ merchant: 1 }, 'under_siege', {}));
    const factions = [{ faction: 'Elders', power: 40, isGoverning: true, category: 'government' }, { faction: 'Merchants', power: 20, category: 'economy' }];
    const born = generateSettlementPipeline({ ...birthConfig({ settType: 'village', selectedStressesRandom: false, selectedStresses: ['famine'] }), _seatLawVersion: 3 }, null, { seed: 'r123-lean', customContent: {} });
    expect(baseContextOf(born, backingArchetypeOf).raises).toBe(true);
    expect(Object.hasOwn(baseContextOf({ powerStructure: { factions }, stress: [{ type: 'famine' }] }, backingArchetypeOf), 'raises')).toBe(false);
  }, 60_000);
});

describe('the captured seat (the chair\'s ruling of 20:24 UTC): read as a town council, to the byte', () => {
  /** @type {any} */
  let town;
  beforeAll(() => {
    town = generateSettlementPipeline({ settType: 'town', selectedStressesRandom: false, selectedStresses: ['under_siege'] }, null, { seed: 'pl3-captured-0', customContent: {} });
  }, 60_000);

  /** every house's base split on the town with its governing row renamed @param {string} name */
  const splitsUnder = (name) => {
    const factions = town.powerStructure.factions.map((/** @type {any} */ f) => (f.isGoverning ? { ...f, faction: name } : f));
    const renamed = { ...town, powerStructure: { ...town.powerStructure, factions } };
    return JSON.stringify(town.institutions.map((/** @type {any} */ inst) => baseRowOf(backingRowFor(inst.name), renamed, inst, backingArchetypeOf)?.shares ?? null));
  };

  it('each of the eight names gives the base splits of a Town Council, and a lord would not', () => {
    expect(CAPTURED.length).toBe(8);
    const council = splitsUnder('Town Council');
    for (const name of CAPTURED) expect(splitsUnder(name), name).toBe(council);
    expect(splitsUnder('Royal Authority')).not.toBe(council);
  });
});
