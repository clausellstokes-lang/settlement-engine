/**
 * ONE FACT FOR "SHORT": what an institution lacks is said by one home. A settlement that keeps an account of goods stored its answer
 * (`economicState.supplyMarks`); the scene and the daily life (through `housesShortOf`), the trade lists, the needs and the page of the
 * institution all read it. One saved before the account, or still in the making, is read by its gap rows, as it always was.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { FORTUNE_LAW_CONFIG_KEY, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../../src/domain/fortune/fortuneLaw.js';
import { isDugOut, lackOfHouse } from '../../../src/domain/display/supplyLack.js';
import { importsAsPrinted, needMetBy } from '../../../src/domain/display/tradeListDisplay.js';
import { wareNameOf } from '../../../src/domain/display/wareNames.js';
import { accountMarksOf, goodsMarked } from '../../../src/domain/facts/accountMarks.js';
import { housesShortOf, tradeGoodByAccount, ventureHouseOf } from '../../../src/domain/facts/houseInputAtHand.js';
import { ironAtHandOf } from '../../../src/domain/facts/ironAtHand.js';
import { needListOf } from '../../../src/domain/facts/needNotBroughtIn.js';
import { timberInputOf } from '../../../src/domain/facts/timberAtHand.js';
import { liveInstitutions } from '../../../src/domain/institutions/institutionRoster.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { censusPlan, configOf } from '../../components/pageCensusWalk.shared.mjs';

beforeAll(loadGenerationLawPayloads);

/** @param {any} row @param {object} [law] */
const born = (row, law = {}) => generateSettlementPipeline({ ...configOf(row, DEFAULT_CONFIG, birthConfig), ...law }, null, { seed: row.seed, customContent: {} });
/** The same record with other marks: a new object, so nothing remembered of the old one answers. @param {any} s @param {any[] | undefined} supplyMarks */
const marked = (s, supplyMarks) => ({ ...s, economicState: { ...s.economicState, supplyMarks } });

const PLAN = censusPlan('r2');

describe('the settlements of today', () => {
  const ROWS = PLAN.filter((/** @type {any} */ _r, /** @type {number} */ i) => i % 40 === 7);
  /** @type {any[]} */ let towns = [];
  beforeAll(() => { towns = ROWS.map((/** @type {any} */ row) => ({ seed: row.seed, s: born(row) })); }, 180000);

  test('the scene and the page name the same institutions, the failed venture apart', () => {
    let short = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ({ s }) => {
      const venture = ventureHouseOf(s)?.name;
      const scene = [...housesShortOf(s).keys()].filter((name) => name !== venture).sort();
      // the page adds a mine or a quarry whose ground is worked out: it has nothing to sell, whatever the account finds elsewhere (the slips list, 282)
      const page = [...new Set(liveInstitutions(s).map((i) => String(i.name)))].filter((name) => name !== venture && !(isDugOut(s, name) && !scene.includes(name)) && ['short', 'stopped'].includes(String(lackOfHouse(s, name)?.oneWord))).sort();
      expect(scene).toEqual(page);
      short += scene.length;
    }), 'the scene and the page call the same houses short');
    expect(short).toBeGreaterThan(0);
  });

  test('a place that feeds itself neither buys grain on the road nor says that grain is needed and not brought in', () => {
    let fed = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ({ s }) => {
      if (!(s.economicState.foodSecurity.foodRecord.grownPct >= 90) || ['isolated'].includes(s.config.tradeRouteAccess) || JSON.stringify(s.stress ?? '').includes('under_siege')) return;
      fed += 1;
      expect([...importsAsPrinted(s).needed, ...s.economicState.primaryImports].filter((/** @type {string} */ good) => /^(?:bulk )?grain\b/i.test(good))).toEqual([]);
    }), 'the grain of a place that feeds itself');
    expect(fed).toBeGreaterThan(3);
  });

  test('a good the account buys is not printed as needed and not brought in, and the copy of the list on the first page says the same', () => {
    let bought = 0;
    expectNoSeedFailures(collectSeedFailures(towns, ({ s }) => {
      const { needed } = importsAsPrinted(s);
      expect(needListOf(s)).toEqual(needed);
      const goods = goodsMarked(s, ['bought']) ?? [];
      bought += goods.length;
      expect(needed.filter((/** @type {string} */ need) => goods.some((good) => needMetBy(need, good)))).toEqual([]);
    }), 'no need for what is bought');
    expect(bought).toBeGreaterThan(0);
  });
});

describe('what the marks say, and what is read without them', () => {
  /** @type {any} */ let town;
  /** The houses that work iron. @type {string[]} */ let smiths;
  /** @type {string} */ let smith;
  beforeAll(() => {
    town = PLAN.filter((/** @type {any} */ r) => /^r2r-town-/.test(r.seed)).slice(0, 12).map((/** @type {any} */ r) => born(r))
      .find((/** @type {any} */ s) => tradeGoodByAccount(s, 'ironOre') !== null && !ventureHouseOf(s));
    smiths = liveInstitutions(town).filter((i) => tradeGoodByAccount({ ...town, institutions: [i] }, 'ironOre') !== null).map((i) => String(i.name));
    [smith] = smiths;
  }, 120000);

  test('stopped and short are short, bought is not; a row of a house that no longer stands says nothing', () => {
    const row = (/** @type {string} */ state) => [{ house: smith, state, wares: ['bar_iron'] }, { house: 'A house torn down', state: 'stopped', wares: ['salt'] }];
    expect([...housesShortOf(marked(town, row('stopped')))]).toEqual([[smith, wareNameOf('bar_iron')]]);
    expect([...housesShortOf(marked(town, row('short')))]).toEqual([[smith, wareNameOf('bar_iron')]]);
    expect([...housesShortOf(marked(town, row('bought')))]).toEqual([]);
    expect(goodsMarked(marked(town, row('stopped')), ['stopped'])).toEqual([wareNameOf('bar_iron')]);
    expect(goodsMarked(marked(town, row('stopped')), ['stopped'], smith)).toEqual([]);
  });

  test('iron is at hand wherever a smith still works, and at none where every one of them stands still', () => {
    const all = (/** @type {string} */ state) => marked(town, smiths.map((house) => ({ house, state, wares: ['bar_iron'] })));
    expect(smiths.length).toBeGreaterThan(0);
    expect(['stopped', 'short', 'bought'].map((state) => [state, tradeGoodByAccount(all(state), 'ironOre'), ironAtHandOf(all(state))])).toEqual([['stopped', 'stopped', false], ['short', 'short', true], ['bought', 'bought', true]]);
    expect(tradeGoodByAccount(marked(town, []), 'ironOre')).toBe('here');
  });

  test('one still in the making is asked again once its account is laid', () => {
    const making = marked(town, undefined);
    expect(accountMarksOf(making)).toBe(null);
    housesShortOf(making);
    making.economicState.supplyMarks = [{ house: smith, state: 'stopped', wares: ['charcoal'] }];
    expect([...housesShortOf(making)]).toEqual([[smith, wareNameOf('charcoal')]]);
  });
});

test('a settlement of the law before keeps no account and is read by its gap rows', () => {
  const shortByGap = (/** @type {any} */ s) => [...housesShortOf(s).keys()].filter((name) => s.resourceAnalysis.gaps.some((/** @type {any} */ g) => g.institution === name));
  const s = PLAN.filter((/** @type {any} */ r) => /^r2r-town-/.test(r.seed)).slice(0, 12).map((/** @type {any} */ r) => born(r, { [FORTUNE_LAW_CONFIG_KEY]: SIZE_RELATIVE_FORTUNE_LAW_VERSION }))
    .find((/** @type {any} */ x) => shortByGap(x).length > 0);
  expect(shortByGap(s).length).toBeGreaterThan(0);
  expect([accountMarksOf(s), goodsMarked(s, ['bought']), tradeGoodByAccount(s, 'ironOre')]).toEqual([null, null, null]);
  expect(typeof timberInputOf(s)).toBe('string');
}, 120000);
