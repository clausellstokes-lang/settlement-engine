/**
 * tests/pdf/legitimacyPlaceLabel.test.js: THE PRINTED ROW OF THE RULER'S RANK (POWER LAW; the chair's ruling of 15:34 UTC
 * on 2026-12-20, point 6, FOR THE OWNER TO STRIKE). The printed dossier lists every row of the legitimacy breakdown; the
 * cut of the ruler's place is carried under the key `place`, which must not print by its raw key: its label is "Ruler's
 * rank", in the case the table uses. The standing sentence of the page is not changed by one word.
 */
import { describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';

describe('the printed breakdown names the cut of the ruler\'s place', () => {
  it('a town whose ruler stands fourth prints the row as "Ruler\'s rank", never by its key', () => {
    const settlement = generateSettlementPipeline({ settType: 'town' }, null, { seed: 'c24-town-168', customContent: {} });
    expect(settlement.powerStructure.publicLegitimacy.breakdown.place).toBeLessThan(0);
    const rows = buildViewModel({ settlement }).power.legitimacyBreakdown;
    const place = rows.find((r) => r.key === 'place');
    expect(place.label).toBe("Ruler's rank");
    expect(place.delta).toBe(settlement.powerStructure.publicLegitimacy.breakdown.place);
    expect(rows.map((r) => r.label)).not.toContain('Place'); // anchored: the same rows are found to hold the "Ruler's rank" row above
  });
});
