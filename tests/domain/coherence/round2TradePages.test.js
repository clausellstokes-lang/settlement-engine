/**
 * tests/domain/coherence/round2TradePages.test.js: WHAT THE LAST READING OF THE THREE LANES FOUND, over births in a crisis and settlements in which one was laid afterwards: a
 * card of Economics offers no service that the Services page says has stopped, and is not stopped itself where a service it names goes on; smiths are heard only
 * where they work; ore from here feeds no smithy that lives on bought iron; and a quarry whose stone is sold away does not say that it digs for the place alone.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { STRESS_DESCS } from '../../../src/data/narrativeData.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { folded } from '../../../src/domain/display/chainUnderCrisis.js';
import { chainOutputsOnCard, incomeDescShown, serviceCardShown, serviceOutputsOnCard } from '../../../src/domain/display/economicsCrisisMarks.js';
import { LOCAL_ORE_LINE, QUARRY_OWN_LINE, ordinaryIncomeLineOf } from '../../../src/domain/display/incomeOrdinaryLines.js';
import { chainLineShown, rowWordOf, yieldLabelOf } from '../../../src/domain/display/supplyShown.js';
import { keepAsTyped, letPageGo, townPrinted } from '../../../src/domain/display/townPrinted.js';
import { exportsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { serviceRowsOf } from '../../../src/domain/dossier/entityLinks.js';
import { accountMarksOf } from '../../../src/domain/facts/accountMarks.js';
import { textOf } from '../../../src/domain/facts/textOf.js';
import { waresBroughtBy } from '../../../src/domain/supply/goodsTownInputs.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button } from '../../helpers/round2Trade.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

/** @type {Array<{ seed: string, s: any }>} */ const asked = [];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [crisis, kind] of /** @type {const} */ ([['under_siege', 'born'], ['wartime', 'born'], ['occupied', 'born'], ['under_siege', 'laid'], ['occupied', 'laid']])) {
    for (let i = 0; i < 12; i += 1) {
      const seed = `pages-${crisis}-${kind}-${i}`, size = ['town', 'city', 'metropolis'][i % 3];
      const s = generateSettlementPipeline(birthConfig(/** @type {never} */ (button(size, kind === 'born' ? crisis : null))), null, { seed, customContent: {} });
      if (kind === 'born') { asked.push({ seed, s }); continue; }
      const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, { kind: 'add-crisis', type: crisis }));
      if (r.ok) asked.push({ seed, s: r.town.settlement });
    }
  }
}, 180000);

/** @param {(s: any) => string[]} faults */
const where = (faults) => asked.flatMap(({ seed, s }) => faults(s).map((f) => `${seed}: ${f}`));
const rowsOf = (/** @type {any} */ s) => serviceRowsOf(s.availableServices).map(({ svc }) => /** @type {any} */ (svc));
/** The services an output names. @param {any[]} rows @param {string} output */
const named = (rows, output) => rows.filter((row) => folded(row.name).length >= 6 && ` ${folded(output)} `.includes(` ${folded(row.name)} `));

describe('the pages of a settlement in a crisis', () => {
  test('there are enough of them', () => { expect(asked.length).toBeGreaterThan(50); });

  test('a chain card that says Outputs offers no service that has stopped, beside one that goes on', () => {
    let cards = 0;
    expect(where((s) => {
      const rows = rowsOf(s), stopped = (/** @type {any} */ row) => rowWordOf(s, 'service', row) === 'stopped';
      return chainsOnPage(s).filter((c) => yieldLabelOf(chainLineShown(s, c)) === 'Outputs').flatMap((c) => {
        const outs = chainOutputsOnCard(/** @type {any} */ (c), s, { audience: 'owner' }), off = outs.filter((o) => named(rows, o).length > 0 && named(rows, o).every(stopped));
        cards += outs.some((o) => named(rows, o).length > 0) ? 1 : 0;
        return off.length > 0 && off.length < outs.length ? [`${c.chainId}: ${off.join(', ')}`] : [];
      });
    })).toEqual([]);
    expect(cards).toBeGreaterThan(20);
  });

  test('a card that has stopped names no service that goes on', () => {
    expect(where((s) => {
      const rows = rowsOf(s), goesOn = (/** @type {any} */ row) => !['stopped', 'curtailed'].includes(String(rowWordOf(s, 'service', row)));
      const chains = chainsOnPage(s).filter((c) => chainLineShown(s, c).mark && chainLineShown(s, c).state === 'stopped').flatMap((c) => chainOutputsOnCard(/** @type {any} */ (c), s, { audience: 'owner' }).filter((o) => named(rows, o).length > 0 && named(rows, o).every(goesOn)).map((o) => `${c.chainId}: ${o}`));
      const cards = (s.economicState.institutionalServices ?? []).filter((/** @type {any} */ svc) => serviceCardShown(s, svc).state === 'stopped').flatMap((/** @type {any} */ svc) => serviceOutputsOnCard(svc, s, { audience: 'owner' }).filter((o) => named(rows, o).some(goesOn)).map((o) => `${svc.label}: ${o}`));
      return [...chains, ...cards];
    })).toEqual([]);
  });

  test('the forge fires of a war burn only where a smith is at full work, and a siege makes no quiet smithy loud', () => {
    const SMITH = /smith|foundry|armou?rer|metalworker/i, QUIET = /The anvil at .+ is quiet more days|short of iron or charcoal, and quiet more often|Only a little forge smoke/;
    const fires = STRESS_DESCS.wartime.map((l) => /** @type {any} */ (textOf(/** @type {any} */ (l)))).map((t) => (typeof t === 'function' ? t : () => t)).filter((say) => /forge fires/.test(say('X')));
    expect(fires.length).toBe(2);
    let held = 0;
    expect(where((s) => {
      const smiths = s.institutions.filter((/** @type {any} */ i) => SMITH.test(i.name) && !/^access to/i.test(i.name)), lacking = new Set((accountMarksOf(s) ?? []).filter(({ state }) => state !== 'bought').map(({ house }) => house));
      const words = smiths.map((/** @type {any} */ i) => rowWordOf(s, 'house', i));
      keepAsTyped(s);
      const out = [];
      if (words.length > 0 && words.every(Boolean)) { held += 1; out.push(...fires.map((say) => String(townPrinted(say(s.name)))).filter((line) => /burn past dark/.test(line))); }
      if (smiths.length > 0 && smiths.every((/** @type {any} */ i) => lacking.has(i.name))) out.push(...[`The anvil at ${s.name} is quiet more days than it rings, for want of iron or charcoal.`, `The forges of ${s.name} are short of iron or charcoal, and quiet more often than not.`].filter((line) => !QUIET.test(String(townPrinted(line))) && !/cold/.test(String(townPrinted(line)))));
      letPageGo(s);
      return out;
    })).toEqual([]);
    expect(held).toBeGreaterThan(5);
  });

  test('ore from here, and stone for the place alone, are said only where the lists of trade bear them out', () => {
    expect(where((s) => s.economicState.incomeSources.flatMap((/** @type {any} */ row) => {
      const said = incomeDescShown(s, row, ordinaryIncomeLineOf), brought = s.economicState.primaryImports.flatMap((/** @type {any} */ l) => waresBroughtBy(l));
      return [...(said.includes(LOCAL_ORE_LINE) && brought.includes('bar_iron') ? ['ore'] : []),
        ...(said.includes(QUARRY_OWN_LINE) && exportsAsPrinted(s, { audience: 'owner' }).some((x) => /\bstone\b/i.test(x) && !/transit/i.test(x)) && !s.economicState.supplyMarks.some((/** @type {any} */ m) => /quarr/i.test(m.house)) && !(s.config.nearbyResourcesDepleted ?? []).includes('stone_quarry') && s.config.nearbyResources?.includes('stone_quarry') ? ['stone'] : [])];
    }))).toEqual([]);
  });
});
