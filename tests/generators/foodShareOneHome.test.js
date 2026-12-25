/**
 * THE ONE HOME OF THE FOOD SHARE (STAPLE BUILD 4, the nineteenth chair's N-11 point 7 (b) and (c)).
 *
 * The share of the day's need left uncovered had three makers: the writer rounded its own gap
 * (`foodGenerator.js`), the food view made it again as what its own rounded rows left of the need, with a floor of one
 * (`economy/foodBalance.js`), and the viability summary divided the view's pounds again, with no floor
 * (`domain/viabilitySummary.js`). Over the 720 and the golden corpus they disagreed in 87 places
 * (`docs/chair/2026-12-11/eighteenth/staple-build/N10-SHARES-MEASURE.md`). THE ONE HOME IS THE WRITER'S RECORD:
 * (i) the writer publishes whole pounds that add up (the need, each source and the pounds uncovered, its true gap
 * rounded; what rounding leaves over goes into the largest source); (ii) the share is made once, by the writer, from
 * those pounds, at least one where a whole pound is uncovered, and the record stores it; (iii) the view prints the
 * record's pounds and share, and the summary prints the share it is handed; (v) a share of nothing is no strain.
 *
 * The places: the golden port village (fed by its record, strained by its page) and one place of each of the six
 * kinds of the measure's table.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { wholePoundsOf } from '../../src/generators/foodGenerator.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';
import { goldenCorpus, keyOf } from '../helpers/goldenMasterCorpus.js';

const STRAIN = /(\d+)% of daily food need remains uncovered/;

/** @param {string} key a golden corpus key */
function bornGolden(key) {
  const g = goldenCorpus().find((row) => keyOf(row) === key);
  if (!g) throw new Error(`no golden row ${key}`);
  const { _seed: grain, ...cfg } = g;
  return generateSettlementPipeline(cfg, null, { seed: grain, customContent: {} });
}

/** @param {string} seed a seed of the census's 720 */
function bornCensus(seed) {
  const row = censusPlan('r2').find((r) => r.seed === seed);
  if (!row) throw new Error(`no census row ${seed}`);
  return generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
}

const PLACES = [
  ['the golden port village', () => bornGolden('village|germanic|coastal|port|civilized|golden-master-v3')],
  ['strain, all three above nothing and unequal: r2r-thorp-32', () => bornCensus('r2r-thorp-32')],
  ['dependencies, the record nothing and the view one: r2r-town-1', () => bornCensus('r2r-town-1')],
  ['strain, the record nothing and the view and summary one: the golden port village, Latin-inspired', () => bornGolden('village|latin|coastal|port|civilized|golden-master-v3')],
  ['not viable, record and view unequal: r2r-hamlet-16', () => bornCensus('r2r-hamlet-16')],
  ['strain, the view one and the summary nothing: r2r-village-5', () => bornCensus('r2r-village-5')],
  ['support, the record above nothing and the view nothing: r2s-indebted-thorp-0', () => bornCensus('r2s-indebted-thorp-0')],
];

describe('the food share has one home, the writer\'s record', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  it.each(PLACES)('%s', (_name, birth) => {
    const s = /** @type {any} */ (birth());
    const fs = s.economicState.foodSecurity;
    const rec = fs.foodRecord;
    const view = s.economicViability.metrics.foodBalance;
    const summary = String(s.economicViability.summary);

    // (i) whole pounds that add up, where the place grows less than it needs
    if (fs.dailyProduction < fs.dailyNeed) {
      expect(fs.dailyProduction + fs.importCoverage + fs.magicOffset + fs.deficit).toBe(fs.dailyNeed);
      expect(fs.rawDeficit).toBe(fs.dailyNeed - fs.dailyProduction);
    }
    // (ii) the share made once, from those pounds, at least one where a whole pound is uncovered; stored on the record
    const share = fs.deficit > 0 ? Math.max(1, Math.round((fs.deficit / fs.dailyNeed) * 100)) : 0;
    expect(rec.gapPct).toBe(share);
    expect(fs.deficitPct).toBe(share);
    // (iii) the view prints the record's pounds and share
    expect(view.dailyNeed).toBe(fs.dailyNeed);
    expect(view.dailyProduction).toBe(fs.dailyProduction);
    expect(view.deficit).toBe(fs.deficit);
    expect(view.deficitPercent).toBe(rec.gapPct);
    // (iii) and (v): the summary prints the share it is handed; a share of nothing is no strain
    const strain = STRAIN.exec(summary);
    if (strain) expect(Number(strain[1])).toBe(rec.gapPct);
    expect(typeof s.economicViability.summary, 'the summary is a sentence the town stores').toBe('string');
    if (rec.gapPct === 0) expect(summary).not.toMatch(/PROVISIONING STRAIN/); // anchored: the summary is proven a stored string on the line above
    // and a form that says the need is met (support, self-sufficient) stands only beside a share of nothing
    if (/PROVISIONING SUPPORT|self-sufficient/.test(summary)) expect(rec.gapPct).toBe(0);
  });

  // N-14 (the chair's amendment of N-13 point 3 (f)): A SHARE OF NOTHING IS NO SUPPORT. The summary divides the pounds
  // it is handed for the support form, as before; where that share rounds to nothing it takes the self-sufficient form.
  // It printed "imports, reserves, or extraordinary supply cover 0% of daily food need" in these two.
  it.each([['r2s-indebted-village-24', 'indebted'], ['r2s-wartime-village-2', 'wartime']])('%s: no support form beside a covered share of nothing', (seed, crisis) => {
    // RE-PICKED 2026-12-22 (was r2r-town-21): village-2 is the only town of the 720 with such a share today; village-14 the next of its family
    // RE-KEYED 2026-12-25: r2s-wartime-village-229 -> r2s-indebted-village-24: the harvest follows the grain land (83840ab7b7), and no other wartime village of 900 holds such a share; the lowest indebted one
    // RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement): village-14 -> village-229, the next after -2 (none from -3 to -228 holds a covered share of nothing)
    const s = /** @type {any} */ (generateSettlementPipeline(configOf({ seed, size: 'village', crisis }, DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} }));
    expect(s.economicViability.metrics.foodBalance.rawDeficit).toBeGreaterThan(0); // anchored: the record's pounds still show a covered gap
    expect(s.economicViability.summary).toBe('✓ VIABLE: Settlement is economically self-sufficient and historically plausible.');
  });

  it('the whole pounds: what rounding leaves over goes into the largest source, never into the uncovered row', () => {
    // 17 lb of need: 13.4 grown, 1.4 bought, 1.8 short; rounded 13 + 1 + 2 = 16, and the pound left goes to the field
    expect(wholePoundsOf(16.6, 13.4, 1.4, 0, 1.8)).toEqual({ need: 17, production: 14, imported: 1, magic: 0, uncovered: 2 });
    // where the trade carries most of it, the trade takes the pound
    expect(wholePoundsOf(100.6, 10.4, 80.4, 0, 9.8)).toEqual({ need: 101, production: 10, imported: 81, magic: 0, uncovered: 10 });
    // a place that grows its need is rounded and left alone
    expect(wholePoundsOf(100.4, 120.6, 0, 0, 0)).toEqual({ need: 100, production: 121, imported: 0, magic: 0, uncovered: 0 });
  });
});
