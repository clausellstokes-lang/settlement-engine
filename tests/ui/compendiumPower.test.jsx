/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumPower.test.jsx — Compendium-completion Wave I pin (power family).
 *
 * The Power tab hung "Faction power = institutional base x public legitimacy" on a
 * legitimacy vocabulary it never defined, named no faction archetypes despite the tab
 * name, and defined no governance-stability vocabulary. This pins the additions:
 *   1. The Public Legitimacy ladder is bound to the band ladder's one home.
 *   2. CD.powers holds the nine powers that can hold the seat, each with its line (sheet 11, row 1380).
 *   3. The Power tab renders the legitimacy ladder, the faction archetypes, and the
 *      governance-stability labels.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { PowerTab_ } from '../../src/components/compendium/CatalogTabs.jsx';
import { GOVERNMENT_BOXES } from '../../src/data/governmentGrid.js';
import { LEGITIMACY_BANDS } from '../../src/data/bandLadders.js';
import { statusCase } from '../../src/domain/display/labelCase.js';

afterEach(cleanup);

describe('compendium power — legitimacy, factions, governance', () => {
  test('the Public Legitimacy ladder rung names are the real factionDynamics labels', () => {
    const ladder = CD.bandLadders.find((l) => l.id === 'legitimacy');
    expect(ladder, 'legitimacy ladder present').toBeTruthy();
    expect(ladder.levels.map((x) => x.name)).toEqual([
      'Endorsed', 'Approved', 'Tolerated', 'Contested', 'Legitimacy crisis',
    ]);
    // An ARRAY EQUALITY, in order, against the producer's own table — a strict upgrade on
    // the `src.includes` this replaced, which could not see a reordering or a duplicate.
    expect(ladder.levels.map((x) => x.name), 'the Compendium ladder IS the producer ladder, in order')
      .toEqual(LEGITIMACY_BANDS.map((band) => statusCase(band.label))); // RE-AIMED (row 706): in the case the page prints
  });

  test('CD.powers holds the nine powers of the grid, each with its line; CD.governments their governments, none under Organized Crime', () => {
    expect(CD.powers.rows.map((p) => p.label)).toEqual(['Arcane', 'Artisans', 'Elders, or Officials from a town up', 'Merchants', 'Military', 'Nobility', 'Occupiers', 'Organized Crime', 'Religion']);
    for (const p of CD.powers.rows) expect(p.reading.trim().length, p.label).toBeGreaterThan(0);
    expect(new Set(GOVERNMENT_BOXES.map((b) => b.power)).size).toBe(CD.powers.rows.length);
    expect(CD.governments.rows).toHaveLength(8);
    expect(CD.governance.labels.length).toBe(16);
    expect(CD.governance.note.trim().length).toBeGreaterThan(0);
  });

  test('the Power tab renders the ladder, the faction archetypes, and the governance labels', () => {
    const { container } = render(<PowerTab_ />);
    const text = container.textContent || '';
    expect(text.includes('Public legitimacy')).toBe(true);
    expect(text.includes('Endorsed')).toBe(true);
    for (const f of CD.powers.rows) expect(text.includes(f.label), `Power tab missing power "${f.label}"`).toBe(true);
    for (const g of CD.governance.labels) expect(text.includes(g.label), `Power tab missing governance "${g.label}"`).toBe(true);
  });
});
