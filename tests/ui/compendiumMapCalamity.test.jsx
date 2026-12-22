/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumMapCalamity.test.jsx — Compendium-completion Wave K pin (its calamity half).
 *
 * The calamity severity rows read 'scale x0.7 . k-factor 0.5' with neither term explained.
 * This pins the explanation.
 *
 * Wave K's map half (the lens readings, the Illustrated lens note and the district
 * wealth/safety bands, all rendered on the Map Lenses hub) left with that hub: the owner
 * ordered the map lenses and interior pages removed from the Compendium on 2026-09-16
 * (docs/FIRST_CONTACT_BACKLOG.md), so its arms and data blocks are gone and only the
 * calamity arm remains here. The file keeps its name so every register that names it
 * stays valid.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { CalamityHub } from '../../src/components/compendium/CatalogHubs.jsx';
import { CALAMITY_SEVERITY, CALAMITY_STRIKES } from '../../src/domain/compendium/sectionLists.js';
import { CALAMITY_SEVERITY_BANDS, DISASTER_TYPE_BY_TERRAIN } from '../../src/domain/spatial/calamity.js';

afterEach(cleanup);

describe('compendium calamity (Wave K)', () => {
  test('the Calamity hub says what a calamity does and what each severity changes, with no multiplier (second pass, row 1265)', () => {
    const { container } = render(<CalamityHub />);
    const text = container.textContent || '';
    expect(text).toContain('A calamity is a rare disaster.');
    expect(Object.keys(CALAMITY_SEVERITY)).toEqual(Object.keys(CALAMITY_SEVERITY_BANDS));
    for (const line of Object.values(CALAMITY_SEVERITY)) expect(text).toContain(line);
    expect(text).not.toMatch(/scale|rebuild cap|×/i); // anchored: every line of the part is read above
    // the figures the three lines speak of: how many die or leave, and how many institutions are ruined
    const { minor, moderate, severe } = CALAMITY_SEVERITY_BANDS;
    expect(minor.scale < moderate.scale && moderate.scale < severe.scale && moderate.scale === 1).toBe(true);
    expect([minor.kFactor, moderate.kFactor, severe.kFactor]).toEqual([0.5, 1, 1]);
  });

  test('each kind names every land that draws it, and no other', () => {
    const LAND = { forest: 'forest', plains: 'farmland', riverside: 'river valleys', mountain: 'mountains', hills: 'rolling hills', coastal: 'the coast', desert: 'the desert' };
    expect(Object.keys(LAND).sort()).toEqual(Object.keys(DISASTER_TYPE_BY_TERRAIN).sort());
    for (const [land, kind] of Object.entries(DISASTER_TYPE_BY_TERRAIN)) {
      for (const [k, line] of Object.entries(CALAMITY_STRIKES)) expect(line.includes(LAND[land]), `${k}: ${land}`).toBe(k === kind);
    }
  });
});
