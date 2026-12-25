// SPELLING 4, group (G) of the count of print steps (rule (c) of the chair's ruling on the measure): the Compendium's
// own words print British, the generated data rebuilt by its own script (`npm run gen:compendium-data`). The ladder's
// id, the search entries' tab and anchor, and every key stay as stored.
import { describe, it, expect } from 'vitest';
import { buildBandLadders } from '../../src/domain/compendium/bandLadders.js';
import { COMPENDIUM_DATA } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { COMPENDIUM_INDEX } from '../../src/domain/compendium/searchIndex.js';

const readings = (ladders, id) => ladders.find((l) => l.id === id).levels.map((v) => v.reading);

describe('SPELLING 4 (G): the Compendium prints British', () => {
  for (const [name, ladders] of [['the source', buildBandLadders()], ['the generated data', COMPENDIUM_DATA.bandLadders]]) {
    it(`${name}: the readiness ladder prints "Defence" and keeps its id`, () => {
      const l = ladders.find((x) => x.id === 'defense-readiness');
      expect(l.concept).toBe('Defence');
    });
    // RE-AIMED (the wording pass of 2026-12-25): the two sentences in their plain words.
    it(`${name}: magic's legality reads "practising" and "honour"`, () => {
      const r = readings(ladders, 'magic-legality');
      expect(r).toContain('Practising magic is a crime.');
      expect(r).toContain('People honour magic openly.');
      expect(r.join(' ')).not.toMatch(/practicing|honor(?!ary)/i); // anchored: the same readings are found to hold both British sentences above
    });
  }
  it('the neighbours entries are grouped under "Neighbours", their tab unchanged, each at an address of its own', () => {
    const rows = COMPENDIUM_INDEX.filter((e) => String(e.id).startsWith('xset-'));
    expect(rows.length).toBeGreaterThan(0);
    for (const e of rows) {
      expect(e.category).toBe('Neighbours');
      expect(e.tab).toBe('neighbour');
      expect(e.anchor).toBe(e.id);
    }
    expect(COMPENDIUM_INDEX.some((e) => e.category === 'Neighbors')).toBe(false);
  });
});
