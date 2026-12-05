/**
 * printedTradeListsRoute.test.js — PDF-CURE MS-1 ROUTES (the fifteenth chair's ruling (A), 2026-12-05).
 *
 * THE STANDING SOURCE TEST: no printing surface (src/components, src/pdf) reads the raw exports
 * (`economicState.primaryExports`) or a chain's raw outputs (`chain.outputs`) to print them, except through the trade lists'
 * one home (`src/domain/display/tradeListDisplay.js`: `exportsAsPrinted`, `tradeListsAsPrinted`, `chainOutputsShown`). The
 * reads that remain are each named below with the reason they may stand; a NEW raw read reds here by its file and line, and
 * an allowed read that is gone reds too (the list only shrinks by an edit that says so).
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const TREES = ['src/components', 'src/pdf'];
const RAW = /primaryExports|\.outputs\b/;

/** [file, a substring of the line, the reason it may stand] */
const ALLOWED = /** @type {ReadonlyArray<[string, string, string]>} */ ([
  ['src/components/compendium/SupplyChainsManager.jsx', 'primaryExports={[]}', 'the compendium\'s chain manager (no town page; ruled allowed)'],
  ['src/components/compendium/SupplyChainsManager.jsx', 'primaryExports={exportsOf(chain)}', 'the compendium\'s chain manager (no town page; ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', 'export function ChainRow({ chain, instNames, primaryExports, mobile })', 'the compendium manager\'s ChainRow (ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', 'const exportIds = new Set((primaryExports || [])', 'the compendium manager\'s ChainRow (ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', 'const outputs = (chain.outputs || def.outputs || [])', 'the compendium manager\'s ChainRow (ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', '(primaryExports || []).some(ex => {', 'the compendium manager\'s ChainRow (ruled allowed)'],
  ['src/components/new/tabs/EconomicsTab.jsx', '...((c.outputs||[]).slice(0,3))', 'custom chains print as their author defined them'],
  ['src/pdf/sections/EconomicsTrade.jsx', 'primaryExports={settlement?.economicState?.primaryExports || []}', 'SupplyChainFlow\'s export mark on an output already shown (reported to the chair, not in the ruled routes)'],
  ['src/pdf/sections/EconomicsTrade.jsx', '...(c.outputs || [])]', 'custom chains print as their author defined them'],
  ['src/pdf/sections/SupplyChainFlow.jsx', 'function ChainRow({ chain, instNames, primaryExports, town })', 'the export mark\'s prop'],
  ['src/pdf/sections/SupplyChainFlow.jsx', 'const exportIds = new Set((primaryExports || [])', 'the export mark on an output already shown (reported to the chair)'],
  ['src/pdf/sections/SupplyChainFlow.jsx', '(town ? chainOutputsOnCard(chain, town) : (chain.outputs', 'the card\'s outputs; the raw list only with no town handed in'],
  ['src/pdf/sections/SupplyChainFlow.jsx', '(primaryExports || []).some((ex) => {', 'the export mark on an output already shown (reported to the chair)'],
  ['src/pdf/sections/SupplyChainFlow.jsx', 'function CategoryGroup({ needLabel, needKey, chains, instNames, primaryExports, town })', 'the export mark\'s prop'],
  ['src/pdf/sections/SupplyChainFlow.jsx', '<ChainRow key={c.chainId || i} chain={c} instNames={instNames} primaryExports={primaryExports} town={town} />', 'the export mark\'s prop'],
  ['src/pdf/sections/SupplyChainFlow.jsx', 'export function SupplyChainFlow({ chains, instNames = [], primaryExports = [], tier = \'village\', town = null })', 'the export mark\'s prop'],
  ['src/pdf/sections/SupplyChainFlow.jsx', 'instNames={instNames} primaryExports={primaryExports} town={town} />', 'the export mark\'s prop'],
  ['src/pdf/sections/Cover.jsx', '(overview.primaryExports?.[0] ? toLabel(overview.primaryExports[0]) : null)', 'the cover\'s fallback where the printed list is not handed in (the slice always hands it)'],
  ['src/pdf/lib/viewModelBodySlices.js', 'outputs: c?.outputs || [],', 'the view model carries the record; the killswitch rows print the card\'s outputs (EconomicsTrade.jsx :: outsShown)'],
  ['src/pdf/lib/viewModelBodySlices.js', 'primaryExports:     ec.primaryExports || []', 'the view model carries the record (the printed list rides beside it as exportsShown)'],
  ['src/pdf/lib/viewModelBodySlices.js', 'inst?.products || inst?.outputs', 'a house\'s own products, not a chain'],
  ['src/pdf/lib/viewModelBodySlices.js', 'item?.finalProducts || item?.outputs', 'an exploitation row\'s products, not a chain'],
  ['src/pdf/lib/viewModel.js', 'topExport: labelOfThing(ec?.primaryExports?.[0])', 'the summary\'s top export (ruled to stay; the cover and headlines print the printed list)'],
  ['src/pdf/lib/viewModel.js', 'primaryExports:     ec?.primaryExports || []', 'the view model carries the record'],
  ['src/pdf/lib/headlines.js', 'Array.isArray(eco.exportsShown) ? eco.exportsShown : (eco.primaryExports', 'the headline\'s fallback where the printed list is not handed in (the slice always hands it)'],
  ['src/pdf/lib/customSupplyChains.js', 'outputs: chain?.outputs || []', 'custom chains print as their author defined them'],
]);

/** @param {string} dir @returns {string[]} */
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : /\.(jsx?|mjs)$/.test(name) ? [p] : [];
});
/** Every code line (comments out) that reads a raw list: [file, line number, text]. */
const rawReads = () => TREES.flatMap((tree) => walk(join(ROOT, tree)).flatMap((file) => readFileSync(file, 'utf8').split('\n')
  .map((text, i) => /** @type {[string, number, string]} */ ([relative(ROOT, file), i + 1, text.trim()]))
  .filter(([, , text]) => RAW.test(text) && !/^(\/\/|\*|\/\*)/.test(text))));

describe('MS-1 ROUTES: no printing surface reads the raw trade lists past their one home', () => {
  test('every raw read on a printing surface is a named allowance', () => {
    const stray = rawReads().filter(([file, , text]) => !ALLOWED.some(([f, needle]) => f === file && text.includes(needle)));
    expect(stray.map(([f, n, t]) => `${f}:${n} ${t.slice(0, 120)}`)).toEqual([]);
  });
  test('every allowance still names a live read (the list only shrinks by an edit that says so)', () => {
    const reads = rawReads();
    const dead = ALLOWED.filter(([f, needle]) => !reads.some(([file, , text]) => file === f && text.includes(needle)));
    expect(dead.map(([f, needle]) => `${f} :: ${needle}`)).toEqual([]);
  });
  test('the three routes read the printed lists', () => {
    expect(readFileSync(join(ROOT, 'src/components/new/SummaryTab.jsx'), 'utf8')).toMatch(/Exports: \$\{exportsAsPrinted\(r\)/);
    expect(readFileSync(join(ROOT, 'src/components/new/tabs/EconomicsTab.jsx'), 'utf8')).toMatch(/exportsShown: tradeListsAsPrinted\(\{ \.\.\.s, economicState: eco \}\)\.exports/);
    expect(readFileSync(join(ROOT, 'src/pdf/sections/EconomicsTrade.jsx'), 'utf8')).toMatch(/chainOutputsShown\(printedChains\[i\], settlement\)/);
  });
});
