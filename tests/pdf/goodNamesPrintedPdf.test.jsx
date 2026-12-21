/**
 * goodNamesPrintedPdf.test.jsx: THE PDF PRINTS A GOOD'S NAME IN BRITISH SPELLING (SPELLING 5, group (E), the PDF's
 * commit; the chair's ruling of 09:59 UTC on 2026-12-20, AA-13 point 10 (a), B 3 of the seating of SPELLING 5).
 *
 * A PRINT READS THE TABLE (`src/domain/display/goodNamesPrinted.js`), A KEY OR A MATCH KEEPS THE STORED NAME. The PDF's
 * print sites of a good's, a resource's or a chain's stored name read the table: the Economics chapter's local
 * production, its chain cards' OUT and its supply chains' labels (the EXPORT mark still matches the stored word), the
 * Services chapter's chain cards, the Resources chapter's tags and chain rows, the Overview's geography, the Cover's top
 * export. The towns are births of the census's r2r- arm, measured at this commit over 600 (r2r-<size>-0 to 99): each
 * names a town that holds one of the table's strings where the PDF prints it.
 *
 * OWED TO THE TAB'S COMMIT: the Economics chapter's EXPORTS and IMPORTS columns print through `tradePillWord`, which
 * reads the table in the commit that turns the pill and the price list together; until then their words are set aside
 * here by name (the pill's own word for each listed item), and the towns that hold a string only there ("Sulfur",
 * "Sulfur and alum") stand in the arm of keys alone.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { Cover } from '../../src/pdf/sections/Cover.jsx';
import { Overview } from '../../src/pdf/sections/Overview.jsx';
import { Services } from '../../src/pdf/sections/Services.jsx';
import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { ResourcesProduction } from '../../src/pdf/sections/ResourcesProduction.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { label } from '../../src/pdf/lib/format.js';
import { tradePillWord } from '../../src/domain/display/tradePillWord.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { GOOD_NAMES_PRINTED } from '../../src/domain/display/goodNamesPrinted.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @type {Map<string, any>} */
const born = new Map();
/** A birth of the census's r2r- arm, once for the file. @param {string} seed */
const birth = (seed) => {
  if (!born.has(seed)) {
    const m = /** @type {RegExpMatchArray} */ (seed.match(/^r2r-(\w+)-\d+$/));
    born.set(seed, generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} }));
  }
  return born.get(seed);
};
/** Every string a react(-pdf) tree prints, function components executed, string props included. @param {any} node @param {string[]} acc */
const textOf = (node, acc) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) textOf(n, acc); return acc; }
  if (typeof node.type === 'function') return textOf(node.type(node.props), acc);
  for (const [k, v] of Object.entries(node.props || {})) if (k !== 'children' && typeof v === 'string') acc.push(v);
  return textOf(node.props?.children, acc);
};
/** The PDF's chapters that print a good's name, as strings. @param {any} town */
const printed = (town) => {
  const vm = buildViewModel({ settlement: town });
  const p = { settlement: town, narrativeMode: false, vm, stateProse: null, now: new Date(0) };
  return [Cover, Overview, Services, EconomicsTrade, ResourcesProduction].flatMap((S) => textOf(S(p), []));
};
/** The pill's own words of the export and import columns (OWED TO THE TAB'S COMMIT). @param {any} town */
const pillWords = (town) => {
  const t = tradeListsAsPrinted(town);
  return new Set([...(t.exports || []).map((/** @type {any} */ x) => label(tradePillWord(x, 'exports'))), ...(t.imports || []).map((/** @type {any} */ x) => label(tradePillWord(x, 'imports')))]);
};
const KEYS = Object.keys(GOOD_NAMES_PRINTED);
const esc = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const KEY_RE = new RegExp(`\\b(${KEYS.map(esc).join('|')})\\b`);

/** [seed, the stored name it holds where the PDF prints it]. */
const BRITISH_HERE = [
  ['r2r-town-5', 'Advanced weapons and armor'],
  ['r2r-hamlet-22', 'Draft horses'],
  ['r2r-city-3', 'Fine metalwork and jewelry'],
  ['r2r-village-79', 'Draft camels'],
  ['r2r-thorp-38', 'woolen cloth'],
];
/** Towns whose string prints only in the pill's columns today (OWED TO THE TAB'S COMMIT), and one whose armour prints there. */
const KEYS_ONLY = ['r2r-thorp-7', 'r2r-city-54', 'r2r-town-58'];

describe('the PDF prints a good\'s name in British spelling; a key or a match keeps the stored name', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test.each(BRITISH_HERE)('%s holds "%s" and the PDF prints the British word', (seed, key) => {
    const town = birth(seed);
    expect(JSON.stringify(town).includes(key), 'anchored: the record stores the name').toBe(true);
    expect(printed(town).some((s) => s.includes(GOOD_NAMES_PRINTED[key])), 'the British word prints').toBe(true);
  }, 180000);

  test.each([...BRITISH_HERE.map(([s]) => s), ...KEYS_ONLY])('%s: no string the PDF prints holds a stored name of the table (the pill\'s columns set aside)', (seed) => {
    const town = birth(seed);
    const pills = pillWords(town);
    const left = printed(town).filter((s) => KEY_RE.test(s) && ![...pills].some((w) => KEY_RE.test(w) && s.startsWith(w)));
    expect(left).toEqual([]);
  }, 180000);
});
