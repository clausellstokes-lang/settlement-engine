/**
 * priceListNames.test.js — PRICE-NAMES (the fifteenth chair's RULING N, 2026-12-05: "a printed price-list row is never
 * named by a guess"; DISPLAY ONLY).
 *
 * The Economics tab's price list (`marketPrices.js :: deriveMarketPrices`) named each row through the catalogue's loose
 * match (`goodsCatalog.js :: normalizeGood` → `fuzzyMatch`): Paper materials printed "Dressed stone", Smoked seafood
 * "Salt", Precious metals "Iron", and services printed as goods. A good the catalogue only GUESSED is now named by one
 * reviewed table (`priceListNames.js :: PRICE_LIST_NAMES`): KEEP (the guess is the same good), REPOINT (another catalogue
 * good), NO-ROW (a service, or not cried at an open market), OWN (the label's own words, the custom id, no band).
 *
 * THE CORPUS is the Create 600: six sizes x 100 seeds (`${size}-${i}`), DEFAULT_CONFIG with the toggles empty and the
 * priorities randomized, read on the owner's page; arm e reads the players' record at rest of the same 600.
 *
 * Arms: (a) each wrong pair prints no catalogue name it is not (two towns each); (b) the census: every guessed-only
 * label met in the 600 is in the table; (c) no service prints a row; (d) every row that is not a guess (and every KEEP
 * row) is byte-equal to the read before the table; (e) on a players' page the price list prints no label the same page's
 * trade list does not print; (f) a campaign: a KEEP row moves with its band, an OWN row reads usual, a REPOINT row reads
 * the re-pointed good's band.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { deriveMarketPrices, deriveMarketQuote, resolveGood } from '../../../src/domain/display/marketPrices.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { tradePillWord } from '../../../src/domain/display/tradePillWord.js';
import { normalizeGood, exactGoodId, GOOD_CATALOG } from '../../../src/domain/region/goodsCatalog.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { defaultVeilFor, projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { expectPresentThenAbsent } from '../../helpers/anchoredNegatives.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const SEEDS = SIZES.flatMap((size) => Array.from({ length: 100 }, (_, i) => ({ size, seed: `${size}-${i}` })));
const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });

/** The table's key: the label's comparable form less its parenthetical (the catalogue's own `comparable`). @param {string} raw */
const keyOf = (raw) => String(raw).replace(/\([^)]*\)/g, ' ').replace(/[&/+]/g, ' ').replace(/['"]/g, '').replace(/\s+/g, ' ').trim()
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
/** The printed text less its parenthetical; nothing else eaten. @param {string} raw */
const lessParen = (raw) => String(raw).replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
/** The catalogue's name for an id. @param {string} id */
const catalogueName = (id) => String(/** @type {any} */ (GOOD_CATALOG)[id]?.label ?? '');

/** THE REVIEWED TABLE, as the chair ruled it (and the pairs this unit's own measure met, classed by its rules). */
const KEEP = {
  'ritual components': 'arcane_reagents', 'raw wool': 'textiles', 'luxury manufactured goods': 'luxury_goods', 'salted fish': 'fish',
  'advanced weapons and armour': 'arms', 'potions and elixirs': 'alchemical_goods', 'quality weapons and armour': 'arms',
  'fine textiles': 'textiles', 'oasis provisions': 'provisions', 'live sheep': 'livestock', 'gemstones': 'luxury_goods',
  'camel wool': 'textiles', 'dyed cloth and quality textiles': 'textiles', 'arcane reagents and energy': 'arcane_reagents',
  'camel leather': 'leather', 'wool dairy and livestock': 'livestock', 'quality wool cloth': 'textiles', 'cotton cloth': 'textiles',
  'dried and salted provisions': 'provisions', 'cotton cloth in bulk': 'textiles', 'refined iron ingots': 'iron',
  'imported silk': 'textiles', 'steel and iron': 'iron', 'salted provisions and hardtack': 'provisions',
  'advanced weapons and armor': 'arms', 'flour and meal': 'flour', 'silk from eastern routes': 'textiles', 'pig iron': 'iron', 'dyed cloth': 'textiles', 'grain and produce': 'grain',
};
const REPOINT = { 'smoked seafood': 'fish', 'mineral salts': 'salt', 'raw gemstones': 'luxury_goods', 'processed textiles': 'textiles', 'quality horses': 'livestock' };
const NO_ROW = ['magical identification', 'weapon enchantment', 'ship passage', 'contraband goods', 'ship construction', 'planar trade access'];
const OWN = ['sacred wood', 'paper materials', 'precious metals', 'herbs and forage', 'game meat', 'game and hides', 'luxury materials',
  'alchemical reagents and scribal supplies', 'extraplanar goods', 'caravan trade goods', 'exotic imports', 'river craft', 'river barges',
  'rare texts', 'felt and leather goods', 'herbs', 'raw sand', 'baked goods', 'grain and salted fish', 'cordage and leather',
  'salted fish and hardtack', 'fish oil', 'finished clothing'];
/** @param {string} key @returns {'keep'|'repoint'|'no-row'|'own'|null} */
const classOf = (key) => (key in KEEP ? 'keep' : key in REPOINT ? 'repoint' : NO_ROW.includes(key) ? 'no-row' : OWN.includes(key) ? 'own' : null);

/** Is this entry a catalogue GOOD the catalogue only guessed (no exact hit, not custom)? @param {string} raw */
function guessedGood(raw) {
  const g = normalizeGood(raw);
  return !!g && !g.custom && g.kind === 'good' && exactGoodId(raw) !== g.id;
}

/** The row the reviewed table says a printed entry makes: { id, label } or null. @param {string} raw */
function expectedRow(raw) {
  const g = normalizeGood(raw);
  if (!g || g.kind !== 'good') return null;
  if (!guessedGood(raw)) return { id: String(g.id), label: String(g.label) };
  const key = keyOf(raw);
  const cls = classOf(key);
  if (cls === 'no-row') return null;
  if (cls === 'keep' && /** @type {any} */ (KEEP)[key] === g.id) return { id: String(g.id), label: String(g.label) };
  if (cls === 'repoint') { const id = /** @type {any} */ (REPOINT)[key]; return { id, label: catalogueName(id) }; }
  return { id: null, label: lessParen(raw) }; // OWN (and a guess no row holds): the label's own words
}

/** @typedef {{ seed: string, size: string, town: any, lists: ReturnType<typeof tradeListsAsPrinted> }} Born */
/** @type {Born[]} */ const CORPUS = [];
/** The price list a page prints for a record and its lists. @param {any} town @param {any} lists @param {any} [worldState] */
const pricesOf = (town, lists, worldState = null) => deriveMarketPrices({ economicState: town.economicState, worldState, settlementId: String(town.id ?? town.name),
  flowDrift: null, exportsShown: lists.exports, importsShown: lists.imports });
/** Every printed entry of a page's two lists. @param {any} lists @returns {string[]} */
const printed = (lists) => [...lists.exports, ...lists.imports].map(String);

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const { seed, size } of SEEDS) {
    const town = birth(seed, size);
    CORPUS.push({ seed, size, town, lists: tradeListsAsPrinted(town, { audience: 'owner' }) });
  }
}, 600_000);

describe('PRICE-NAMES: a printed price-list row is never named by a guess', () => {
  test('(a) each wrong pair prints no catalogue name it is not (two towns each from the 600)', () => {
    /** @type {Map<string, Born[]>} */ const towns = new Map();
    for (const b of CORPUS) {
      for (const raw of printed(b.lists)) {
        const key = keyOf(raw);
        const cls = classOf(key);
        if (!guessedGood(raw) || cls === 'keep' || cls === null) continue;
        const list = towns.get(key) || [];
        if (!list.includes(b) && list.length < 2) list.push(b);
        towns.set(key, list);
      }
    }
    expect(towns.size, 'the wrong pairs are met in the 600 (non-vacuity)').toBeGreaterThanOrEqual(30);
    const failures = collectSeedFailures([...towns.entries()], ([key, born]) => {
      for (const b of born) {
        const page = pricesOf(b.town, b.lists);
        const rows = [...page.exports, ...page.imports];
        for (const raw of printed(b.lists).filter((r) => keyOf(r) === key)) {
          const guess = String(normalizeGood(raw)?.label);
          const want = expectedRow(raw);
          const got = resolveGood(raw);
          expect(got?.label ?? null, `${b.seed}: "${raw}" (guessed "${guess}")`).toBe(want?.label ?? null);
          expect(got?.label, `${b.seed}: "${raw}" prints the guess`).not.toBe(guess);
          // the page: the guess's name is printed only where another printed entry names that good exactly. Anchored by
          // the read before the table (the catalogue's own name for each printed entry, as arm d reads it): the guess was
          // there, so its absence from the page's rows is the table's doing, not a list that drifted away.
          const named = printed(b.lists).some((r) => keyOf(r) !== key && (resolveGood(r)?.label === guess));
          const before = printed(b.lists).map((r) => normalizeGood(r)).filter((g) => g?.kind === 'good').map((g) => String(g?.label));
          if (!named) expectPresentThenAbsent(before, rows.map((q) => q.label), guess, `${b.seed}: the page prints "${guess}" for "${raw}"`);
        }
      }
    });
    expectNoSeedFailures(failures, 'no wrong pair prints its guess');
  }, 120_000);

  test('(b) the census: every guessed-only label met in the 600 is in the table (a new label reds until classed)', async () => {
    const { PRICE_LIST_NAMES, priceListKey } = await import('../../../src/domain/display/priceListNames.js');
    /** @type {Set<string>} */ const met = new Set();
    for (const b of CORPUS) for (const raw of printed(b.lists)) if (guessedGood(raw)) met.add(priceListKey(raw));
    expect(met.size, 'guessed labels are met (non-vacuity)').toBeGreaterThanOrEqual(40);
    const unclassed = [...met].filter((k) => !(k in PRICE_LIST_NAMES)).sort();
    expect(unclassed, 'a guessed label the table does not class').toEqual([]);
    // the table is the reviewed one, row for row
    for (const [key, name] of Object.entries(PRICE_LIST_NAMES)) {
      const cls = classOf(key);
      expect(name.cls, key).toBe(cls);
      if (cls === 'keep') expect(/** @type {any} */ (name).id, key).toBe(/** @type {any} */ (KEEP)[key]);
      if (cls === 'repoint') expect(/** @type {any} */ (name).id, key).toBe(/** @type {any} */ (REPOINT)[key]);
    }
    expect(Object.keys(PRICE_LIST_NAMES).length).toBe(Object.keys(KEEP).length + Object.keys(REPOINT).length + NO_ROW.length + OWN.length);
    for (const id of [...Object.values(KEEP), ...Object.values(REPOINT)]) expect(/** @type {any} */ (GOOD_CATALOG)[id]?.kind, id).toBe('good');
  }, 120_000);

  test('(c) no service prints a row', () => {
    const serviceNames = new Set(Object.values(/** @type {Record<string, any>} */ (GOOD_CATALOG)).filter((e) => e.kind === 'service').map((e) => e.label));
    let services = 0;
    const failures = collectSeedFailures(CORPUS, (b) => {
      const page = pricesOf(b.town, b.lists);
      for (const q of [...page.exports, ...page.imports]) expect(serviceNames.has(q.label), `${b.seed}: "${q.label}" is a service`).toBe(false);
      for (const raw of printed(b.lists)) {
        const g = normalizeGood(raw);
        const service = g?.kind === 'service' || NO_ROW.includes(keyOf(raw));
        if (!service) continue;
        services += 1;
        expect(resolveGood(raw), `${b.seed}: the service "${raw}" prints a row`).toBeNull();
      }
    });
    expectNoSeedFailures(failures, 'no service prints a row');
    expect(services, 'services are met (non-vacuity)').toBeGreaterThan(50);
  }, 120_000);

  test('(d) KEEP rows, exact hits and custom goods are byte-equal to the read before the table (name, id, band) over the 600', () => {
    let kept = 0;
    let same = 0;
    const failures = collectSeedFailures(CORPUS, (b) => {
      const page = pricesOf(b.town, b.lists);
      const byId = new Map([...page.exports, ...page.imports].map((q) => [q.id, q]));
      for (const raw of printed(b.lists)) {
        const g = normalizeGood(raw);
        if (!g || g.kind !== 'good') continue;
        const guessed = guessedGood(raw);
        if (guessed && classOf(keyOf(raw)) !== 'keep') continue;
        const before = deriveMarketQuote({ good: { id: String(g.id), label: String(g.label), kind: String(g.kind), category: String(g.category || 'other') }, settlementId: 'x', band: 'adequate', driftBand: null });
        expect(byId.get(String(g.id)), `${b.seed}: "${raw}"`).toEqual(before);
        if (guessed) kept += 1; else same += 1;
      }
    });
    expectNoSeedFailures(failures, 'every row that is not a re-named guess is as it was');
    expect(kept, 'KEEP rows are met (non-vacuity)').toBeGreaterThan(300);
    expect(same, 'exact and custom rows are met (non-vacuity)').toBeGreaterThan(1000);
  }, 120_000);

  // THE ONE ALLOWED DIFFERENCE (the chair's ruling (2), 2026-12-05): the imports pill prints its entry through the resource
  // seam (`tradePillWord.js :: tradePillWord(item, 'imports')` → `resourceDisplayName.js`), which re-spells an imported
  // "Precious metals" as "Precious metal veins"; the row keeps the record's own word. Named, with its count over the 600,
  // so a second re-spelled label reds until someone looks at it. The pill's wording is the owner's question, not this unit's.
  const RESPELLED = Object.freeze({ 'Precious metals': 'Precious metal veins' });
  const RESPELLED_TOWNS = 83;

  test('(e) on a players\' page the price list prints no label the same page\'s trade list does not print (the 600 at rest, and a share that reveals more)', () => {
    let rows = 0;
    let own = 0;
    /** @type {Set<string>} */ const respelledTowns = new Set();
    const failures = collectSeedFailures(CORPUS, (b) => {
      const atRest = toPublicSafe(withPublicProse(b.town, composePublicProse(b.town)));
      // the record at rest, and the share that reveals every default the owner may lift
      const shares = [writeShareVeil({}, []), writeShareVeil({}, defaultVeilFor(atRest).map((d) => ({ address: d.address, hidden: false })))];
      for (const share of shares) {
        const rec = projectShareVeil(atRest, share);
        const lists = tradeListsAsPrinted(rec, { audience: 'player' });
        const page = pricesOf(rec, lists);
        /** @type {Array<{ raw: string, word: string }>} */
        const entries = [...lists.exports.map((e) => ({ raw: String(e), word: String(tradePillWord(e, 'exports')) })),
          ...lists.imports.map((i) => ({ raw: String(i), word: String(tradePillWord(i, 'imports')) }))];
        for (const q of [...page.exports, ...page.imports]) {
          rows += 1;
          // 1. the row is MADE BY an entry the same page's trade list prints (by the reviewed table)
          const from = entries.filter(({ raw }) => { const w = expectedRow(raw); return !!w && w.label === q.label && (w.id == null || w.id === q.id); });
          expect(from.length, `${b.seed}: the price list prints "${q.label}", which no entry of the page's trade list makes`).toBeGreaterThan(0);
          // 2. its text is that entry's handed string less its parenthetical (OWN), or a catalogue name by an exact hit,
          //    KEEP or REPOINT; an OWN row's text is what the pill prints, less the parenthetical, but for the one named re-spelling
          const ownFrom = from.filter(({ raw }) => guessedGood(raw) && expectedRow(raw)?.id == null);
          if (!ownFrom.length) continue;
          own += 1;
          for (const { raw, word } of ownFrom) {
            expect(lessParen(raw), `${b.seed}: the OWN row "${q.label}"`).toBe(q.label);
            if (lessParen(word) === q.label) continue;
            expect(/** @type {Record<string, string>} */ (RESPELLED)[q.label], `${b.seed}: the pill prints "${word}" for the row "${q.label}" (a re-spelling not named)`).toBe(lessParen(word));
            respelledTowns.add(b.seed);
          }
        }
      }
    });
    expectNoSeedFailures(failures, 'the players\' price list prints only what its trade list prints');
    expect(rows, 'rows are read (non-vacuity)').toBeGreaterThan(5000);
    expect(own, 'OWN rows are read (non-vacuity)').toBeGreaterThan(300);
    expect(respelledTowns.size, 'the towns where the imports pill re-spells "Precious metals"').toBe(RESPELLED_TOWNS);
  }, 900_000);

  test('(f) a campaign: a KEEP row moves with its band, an OWN row reads usual, a REPOINT row reads the re-pointed good\'s band', () => {
    const eco = { primaryExports: ['Raw wool', 'Paper materials', 'Smoked seafood (transit)'], primaryImports: [] };
    // Raw wool keeps textiles; Paper materials was guessed Dressed stone; Smoked seafood was guessed Salt
    const world = { spatialLedgers: { commodityStocks: { t1: { textiles: 0, stone: 0, salt: 40, fish: 0 } } } };
    const m = deriveMarketPrices({ economicState: eco, worldState: world, settlementId: 't1' });
    const row = (/** @type {string} */ label) => m.exports.find((q) => q.label === label);
    expect(row('Textiles')?.movement, 'KEEP moves with its band').toBe('near_double');
    expect(row('Paper materials')?.movement, 'OWN reads usual').toBe('usual');
    expect(row('Paper materials')?.id).toBe('custom.paper_materials');
    expect(row('Fish')?.movement, 'REPOINT reads fish, not salt').toBe('near_double');
    expect(m.exports.map((q) => q.label)).toEqual(['Textiles', 'Paper materials', 'Fish']);
    const flat = deriveMarketPrices({ economicState: eco, worldState: { spatialLedgers: { commodityStocks: { t1: { textiles: 40, stone: 40, salt: 0, fish: 40 } } } }, settlementId: 't1' });
    expect(flat.exports.map((q) => q.movement), 'the surplus side').toEqual(['third_under', 'usual', 'third_under']);
  });
});
