/**
 * printedTradeListsRoute.test.js — PDF-CURE MS-1 ROUTES (the fifteenth chair's ruling (A), 2026-12-05).
 *
 * THE STANDING SOURCE TEST: no printing surface (src/components, src/pdf) reads the raw exports
 * (`economicState.primaryExports`) or a chain's raw outputs (`chain.outputs`) to print them, except through the trade lists'
 * one home (`src/domain/display/tradeListDisplay.js`: `exportsAsPrinted`, `tradeListsAsPrinted`, `chainOutputsShown`). The
 * reads that remain are each named below with the reason they may stand; a NEW raw read reds here by its file and line, and
 * an allowed read that is gone reds too (the list only shrinks by an edit that says so).
 *
 * MS-1 ROUTES 2 (2026-12-05) shrank it: the PDF summary's top export and the Cover's fallback read the printed first export,
 * and the chain flow's EXPORT mark reads the printed list alone (its raw prop is gone). What stands: the custom-chain readers
 * and the compendium's chain manager (ruled), and, each with its sentence, the carriers that print nothing, the non-chain
 * `.outputs` the pattern also catches, the headline's bare-slice fallback, and the chain flow's no-town outputs.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(__dirname, '..', '..');
const TREES = ['src/components', 'src/pdf'];
const RAW = /primaryExports|primaryImports|\.outputs\b/; // ROUTES 3: the import side too

/** [file, a substring of the line, the reason it may stand] */
const ALLOWED = /** @type {ReadonlyArray<[string, string, string]>} */ ([
  ['src/components/compendium/SupplyChainsManager.jsx', 'primaryExports={[]}', 'the compendium\'s chain manager (no town page; ruled allowed)'],
  ['src/components/compendium/SupplyChainsManager.jsx', 'primaryExports={exportsOf(chain)}', 'the compendium\'s chain manager (no town page; ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', 'export function ChainRow({ chain, instNames, primaryExports, mobile })', 'the compendium manager\'s ChainRow (ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', 'const exportIds = new Set((primaryExports || [])', 'the compendium manager\'s ChainRow (ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', 'const outputs = (chain.outputs || def.outputs || [])', 'the compendium manager\'s ChainRow (ruled allowed)'],
  ['src/components/new/SupplyChainsPanel.jsx', '(primaryExports || []).some(ex => {', 'the compendium manager\'s ChainRow (ruled allowed)'],
  // THE SWITCH (2026-12-14, T-19): the ledger took EconomicsTab.jsx's path; the old tab's row left with its code
  ['src/components/new/tabs/EconomicsTab.jsx', '...((c.outputs || []).slice(0, 3))', 'custom chains print as their author defined them'],
  ['src/pdf/sections/EconomicsTrade.jsx', '...(c.outputs || [])]', 'custom chains print as their author defined them'],
  ['src/pdf/sections/SupplyChainFlow.jsx', "(town ? chainOutputsOnCard(chain, town, { audience: 'owner' }) : (chain.outputs", 'NO TOWN, NO PAGE: the card\'s outputs need the town; the one product caller (EconomicsTrade) always hands it, so only a bare chain fixture reaches this (and its mark prints nothing: MS-1 ROUTES 2)'],
  ['src/pdf/lib/viewModelBodySlices.js', 'outputs: c?.outputs || [],', 'a CARRIER, not a print: the killswitch rows print the card\'s outputs (EconomicsTrade.jsx :: outsShown)'],
  ['src/pdf/lib/viewModelBodySlices.js', 'primaryExports:     ec.primaryExports || []', 'a CARRIER, not a print: the view model carries the record (the printed list rides beside it as exportsShown, and every print reads that)'],
  ['src/pdf/lib/viewModelBodySlices.js', 'inst?.products || inst?.outputs', 'a house\'s own products, not a chain'],
  ['src/pdf/lib/viewModelBodySlices.js', 'item?.finalProducts || item?.outputs', 'an exploitation row\'s products, not a chain'],
  ['src/pdf/lib/viewModel.js', 'primaryExports:     ec?.primaryExports || []', 'a CARRIER, not a print: the view model carries the record (the Cover no longer reads it: MS-1 ROUTES 2)'],
  ['src/pdf/lib/headlines.js', 'Array.isArray(eco.exportsShown) ? eco.exportsShown : (eco.primaryExports', 'a bare economics slice with no printed list (the product\'s slice always hands exportsShown; the headline\'s own unit tests hand the bare list)'],
  ['src/pdf/lib/customSupplyChains.js', 'outputs: chain?.outputs || []', 'custom chains print as their author defined them'],
  // ROUTES 3 (the import side, scanned from here on)
  ['src/pdf/lib/viewModel.js', 'primaryImports:     ec?.primaryImports || []', 'a CARRIER, not a print: the view model carries the record (the PDF\'s Imports print tradeListsAsPrinted)'],
  ['src/pdf/sections/ResourcesProduction.jsx', '`primaryImports` key was never consulted, so the depleted-resources', 'a comment inside a JSX block, not a read'],
  ['src/components/new/generalDeskRead.js', 'primaryImports: tradeListsAsPrinted(', 'DS-GEN-18\'s reading BY ITS NAME: its value is the page\'s printed import list (ROUTES 4)'],
  // the pages that take a good out (REMOVING 1, 2026-12-22): the lists say WHICH goods are the settlement's own; the words are the page's own
  ['src/components/townPages/heldNames.js', "side === 'export' ? [eco.primaryExports, 'exports'] : [eco.primaryImports", 'the stored labels a removal is keyed by, kept to those the printed lists show (tradeListsAsPrinted, the line below it; all of them where a stop of trade prints a side empty), each named by the page\'s own word (tradePillWord, goodNamePrinted)'],
  ['src/components/townPages/heldNames.js', "tradePillWord(tradeMarkOf(label).label, side === 'primaryExports'", 'the side\'s key in a test, not a read: the good is named by the page\'s own word'],
  ['src/components/townPages/heldNames.js', "...goods('primaryExports'), ...goods('primaryImports')", 'a COMPARISON, not a print of the list: the goods that stood before a removal and do not after it, each named by the page\'s own word'],
  // the Chronicle (CHRONICLE 2): what an entry says went or came of the pages' own lists is read off the pages themselves
  ['src/components/changeLog/changeFacts.js', "...run(list(s?.economicState?.primaryExports)", 'a COMPARISON, not a print of the list: the goods that came to the settlement or left it with a change, each named by the page\'s own word (goodNamePrinted)'],
  ['src/components/changeLog/changeFacts.js', "...run(list(s?.economicState?.primaryImports)", 'the same of the other side'],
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
    // ROUTES 3: the page's exports and imports are the printed lists, and the killswitch cell reads the CARD's reader (re-aimed: the
    // section of market prices, whose own read of the lists stood here, left the page with the owner's orders of 2026-12-24)
    expect(readFileSync(join(ROOT, 'src/components/new/tabs/economicsView.js'), 'utf8')).toMatch(/const trade = tradeListsAsPrinted\(\{ \.\.\.s, economicState: eco \}, \{ audience: offerAudience \}\);\n.*exports: shownExports, arriving: shownImports.* = trade;/);
    expect(readFileSync(join(ROOT, 'src/pdf/sections/EconomicsTrade.jsx'), 'utf8')).toMatch(/chainOutputsOnCard\(printedChains\[i\], settlement, \{ audience: 'owner' \}\)/); // RE-KEYED (the economics-true order, E2): the printed dossier is its owner's, and says so
  });
  test('ROUTES 2: the leading export\'s homes read the printed first export, and the chain flow\'s mark reads no raw list', () => {
    const src = (/** @type {string} */ f) => readFileSync(join(ROOT, f), 'utf8');
    expect(src('src/domain/summary/settlementQuickGuide.js')).toMatch(/const topExport = cleanText\(firstText\(exportsAsPrinted\(\/\*\* @type \{Parameters<typeof exportsAsPrinted>\[0\]\} \*\/ \(settlement\)\)\)\)/);
    expect(src('src/domain/display/dossierViewModel.js')).toMatch(/const item = tradeListsAsPrinted\(settlement\)\.exports\[0\]/);
    expect(src('src/pdf/lib/viewModel.js')).toMatch(/topExport: labelOfThing\(exportsAsPrinted\(s, \{ audience: 'owner' \}\)\[0\]\)/);
    const flow = src('src/pdf/sections/SupplyChainFlow.jsx'); // row 1522: the page's card marks no output as exported, and neither does the print
    expect(flow).toContain("chainOutputsOnCard(chain, town, { audience: 'owner' })");
    expect(flow).not.toMatch(/isExport|EXPORT|primaryExports/); // anchored: the same source is found to call chainOutputsOnCard on the line above
  });
});
