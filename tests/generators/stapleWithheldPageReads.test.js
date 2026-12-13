/**
 * WHAT THE PAGE READS OF A WITHHELD HOUSE, CURED KIND BY KIND (STAPLE BUILD 8, unit 5; N-33 point 2, N-26 point 2 (g)).
 * The births are named by `docs/chair/2026-12-11/eighteenth/staple-build/U7-PAGE-READS-MEASURE.md`.
 *
 * K1 (N-33 point 2 (b)): THE TOWN'S MILL WARNING AND ITS FIX DO NOT COME WHERE THE STAPLE WITHHOLDS THE MILL. Over the
 * 1,245 nine towns printed "No Milling Facility" with "Add Mill (water-powered or windmill) or Mills (2-5)", each a town
 * whose staple withheld its mill row; a town that drew no mill at all still hears it. Red on `36259b3661`.
 *
 * K2 (N-33 point 2 (c)): THE RIVER'S SUGGESTION DOES NOT COME WHERE THE WITHHELD ROW ANSWERED IT. Over the 1,245, 32
 * river places were told "A river settlement should exploit its water access: mills, docks, or fishmongers." with a
 * "Mill" suggested, each where the row the staple withheld had answered it; the suggestion reads the roster as drawn. A
 * river place that drew no mill, no docks and no fishmongers is still told. Red on `d13c07760`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { deriveFoodBalanceAnalysis } from '../../src/generators/economy/foodBalance.js';
import { checkStructuralValidity } from '../../src/generators/structuralValidator.js';

const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });
const withheldIds = (s) => (s.simulationTrace || [])
  .filter((t) => t.result === 'withheld' && String(t.causes?.[0]?.source || '').startsWith('staple.'))
  .map((t) => t.targetId);
const MILL_WARNING = 'No Milling Facility';
const MILL_FIX = 'Add Mill (water-powered or windmill) or Mills (2-5)';

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('K1: the town\'s mill warning does not come where the staple withholds the mill', () => {
  it.each(['r2r-town-36', 'r2r-town-41', 'r2s-succession_void-town-1'])('%s', (seed) => {
    const s = birth(seed);
    expect(withheldIds(s)).toContain('institution.mills_2_5');
    const warnings = s.economicViability?.warnings || [];
    expect(warnings.map((w) => w.title)).not.toContain(MILL_WARNING);
    expect(warnings.flatMap((w) => w.suggestedFixes || [])).not.toContain(MILL_FIX);
  }, 60_000);
  it('a town that drew no mill still hears it; a town whose staple withheld its mill does not (a made roster)', () => {
    const titles = (withheld) => deriveFoodBalanceAnalysis(440, null, [{ name: 'Tavern' }], { tier: 'town' }, null, withheld)
      .warnings.map((w) => w.title);
    expect(titles([])).toContain(MILL_WARNING);
    expect(titles([{ name: 'Mills (2-5)', source: 'required' }])).not.toContain(MILL_WARNING);
  });
});

const RIVER_REASON = 'A river settlement should exploit its water access: mills, docks, or fishmongers.';

describe('K2: the river\'s suggestion does not come where the withheld row answered it', () => {
  it.each(['r2r-thorp-0', 'r2r-thorp-3', 'r2r-thorp-22'])('%s', (seed) => {
    const s = birth(seed);
    expect(withheldIds(s).some((id) => id.includes('mill'))).toBe(true);
    expect((s.structuralSuggestions || []).map((x) => x.reason)).not.toContain(RIVER_REASON);
  }, 60_000);
  it('a river place that drew no mill is still told; one whose staple withheld its mill is not (a made roster)', () => {
    const reasons = (withheld) => checkStructuralValidity([{ name: 'Tavern' }], { tier: 'thorp', tradeRouteAccess: 'river' }, withheld)
      .suggestions.map((x) => x.reason);
    expect(reasons([])).toContain(RIVER_REASON);
    expect(reasons([{ name: 'Access to external mill', source: 'required' }])).not.toContain(RIVER_REASON);
  });
});
