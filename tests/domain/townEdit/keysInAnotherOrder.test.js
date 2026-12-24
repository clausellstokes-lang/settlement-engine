/**
 * A SETTLEMENT FROM THE DATABASE CHANGES AS ONE STRAIGHT FROM THE FORGE. The database keeps the keys of every object in an order of its own
 * (by length, then by letter). The same step on both forms gives the same settlement and lists the same changes: a page that stands as it was
 * is not named under "What changes" (src/kernel/sameJson.js).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { onlyPricesMoved } from '../../../src/domain/display/priceMoves.js';
import { inOneOrder, sameJson } from '../../../src/kernel/sameJson.js';
import { NPC_PRESENTATION_MODES } from '../../../src/data/npcData.js';
import { differences } from '../../helpers/townEditProof.js';

const copy = (v) => JSON.parse(JSON.stringify(v));
const asStored = (v) => (Array.isArray(v) ? v.map(asStored) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort((a, b) => Buffer.byteLength(a) - Buffer.byteLength(b) || (a < b ? -1 : a > b ? 1 : 0)).map((k) => [k, asStored(v[k])])) : v);
const step = (s, change) => applyTownChange({ id: 'stored', name: s.name, settlement: copy(s) }, change);
const listed = (delta) => delta.map((l) => inOneOrder([l.op, l.thing, l.field ?? null])).sort();
/** The way back to the first place is a walk through the record: its steps stand in the order they were met. */
const placeWas = (d) => d.thing.name === '_config' && d.field === 'placeWas';

const SETTLEMENTS = [['town', ['famine']], ['city', ['under_siege']], ['village', []], ['hamlet', ['occupied']]];
const KINDS = {
  'an institution taken out': (s) => ({ kind: 'remove-institution', name: s.institutions.filter((i) => i.name)[2].name }),
  'a crisis put on': () => ({ kind: 'add-crisis', type: 'plague_onset' }),
  'a person taken out': (s) => ({ kind: 'remove-person', id: s.npcs[1].id }),
  'a person renamed': (s) => ({ kind: 'set-person-attribute', id: s.npcs[0].id, attribute: 'name', value: 'Zorin Vantolo' }),
  'a power renamed': (s) => ({ kind: 'rename-powers', renames: [[s.powerStructure.factions[0].faction, 'The Zorin Compact']] }),
  // an occupied settlement offers no other ruler
  'another ruler': (s) => { const other = rulerChoicesOf(s).find((o) => !o.on); return other ? { kind: 'choose-ruler', power: other.id } : null; },
  'more people': (s) => ({ kind: 'change-place', size: s.tier, population: Math.round(s.population * 1.05) }),
};

describe('a settlement from the database changes as one straight from the forge', () => {
  const born = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    SETTLEMENTS.forEach(([size, crises], i) => born.push(copy(generateSettlementPipeline({ ...birthConfig({ settType: size, selectedStresses: crises, selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: `another-order-${i}`, customContent: {} }))));
  }, 120000);

  for (const [what, changeOf] of Object.entries(KINDS)) {
    it(`${what}: the same settlement, the same list`, () => {
      let ran = 0;
      for (const forged of born) {
        const stored = asStored(forged);
        expect(JSON.stringify(stored), 'the order of the keys is another').not.toBe(JSON.stringify(forged));
        const change = changeOf(forged);
        if (!change) continue;
        const [a, b] = [step(forged, change), step(stored, change)];
        expect(b.ok).toBe(a.ok);
        if (!a.ok) continue;
        ran += 1;
        expect(differences(copy(a.town.settlement), copy(b.town.settlement)).filter((d) => !placeWas(d))).toEqual([]);
        expect(listed(b.delta)).toEqual(listed(a.delta));
      }
      expect(ran, 'the change was taken in most of them').toBeGreaterThanOrEqual(3);
    }, 120000);
  }

  it('services that differ in their prices alone are known as such in any order of the keys', () => {
    const forged = born[0];
    const stored = asStored(forged);
    for (const rows of Object.values(stored.availableServices)) if (Array.isArray(rows)) for (const row of rows) if (row && 'price' in row) row.price = 'double';
    expect(onlyPricesMoved(forged, stored)).toBe(true);
    const fewer = asStored(forged);
    const kind = Object.keys(fewer.availableServices).find((k) => Array.isArray(fewer.availableServices[k]) && fewer.availableServices[k].length);
    fewer.availableServices[kind] = fewer.availableServices[kind].slice(1);
    expect(onlyPricesMoved(forged, fewer)).toBe(false);
  });

  it('the comparison itself: order says nothing, values and lists do, an undefined key is no key', () => {
    expect(sameJson({ a: 1, b: { c: [1, { d: 2, e: 3 }] } }, { b: { c: [1, { e: 3, d: 2 }] }, a: 1 })).toBe(true);
    expect(sameJson({ a: 1, b: undefined }, { a: 1 })).toBe(true);
    expect(sameJson({ a: 1, b: null }, { a: 1 })).toBe(false);
    expect(sameJson([1, 2], [2, 1])).toBe(false);
    expect(sameJson({ a: '1' }, { a: 1 })).toBe(false);
    const mode = NPC_PRESENTATION_MODES.dangerous_presents_safe[0];
    expect(inOneOrder(asStored(mode))).toBe(inOneOrder(mode));
  });
});
