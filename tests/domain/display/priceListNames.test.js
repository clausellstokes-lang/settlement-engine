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
 *
 * RE-AIMED 2026-12-13 (ENGINE STEP 14, (a4); the chair's signing, N-57, of N-7 point 4 (1) (a4)): THE PRICE LIST READS
 * ITS ENTRIES KEYED. A row is a good its entry names by the goods' table (`supply/listEntryGoods.js :: goodsOfEntryName`):
 * by the good's catalogue id where the table's column gives one (the catalogue's name), else by its own key
 * (`supply.<key>`, the good's printed name); a service by the goods' table prints no price row; the reviewed table
 * (RULING N) governs only an entry that names no good by the goods' table; NO-ROW entries print none, as before. RULING N
 * is superseded, by name, for an entry that names a good. Every arm is kept and reads that reading: the rows an entry
 * prints are `expectedRows`, read from the goods' table here (its keys, its column, the good's name and bucket), not from
 * the door the product reads; (a) reads every row an entry prints; (c) a service by the goods' table as by the
 * catalogue; (d) a keyed row byte-equal to its good's quote; (e) the respelling check reads every row printed in its
 * entry's own words; (f) the keyed rows read their goods' bands, an entry naming no good still reads OWN.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { deriveMarketPrices, deriveMarketQuote, resolveGoods } from '../../../src/domain/display/marketPrices.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { tradePillWord } from '../../../src/domain/display/tradePillWord.js';
import { normalizeGood, exactGoodId, GOOD_CATALOG } from '../../../src/domain/region/goodsCatalog.js';
import { goodsOfEntryName } from '../../../src/domain/supply/listEntryGoods.js';
import { GOOD_BUCKETS } from '../../../src/data/goodBuckets.js';
import { SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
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
const SEEDS = SIZES.flatMap((size) => Array.from({ length: size === 'village' ? 120 : 100 }, (_, i) => ({ size, seed: `${size}-${i}` }))); // RE-KEYED 2026-12-25: twenty villages more, so that thirty wrong pairs are met as before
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
  'fine arms': 'arms', 'finished cloth': 'textiles', 'sawn timber': 'timber', 'bars of rock salt': 'salt', // RE-AIMED 2026-12-25: nine new labels classed (these and the five of OWN), by e9df6d86eb
};
const REPOINT = { 'smoked seafood': 'fish', 'mineral salts': 'salt', 'salt slabs': 'salt', 'raw gemstones': 'luxury_goods', 'processed textiles': 'textiles', 'quality horses': 'livestock' };
const NO_ROW = ['magical identification', 'weapon enchantment', 'ship passage', 'contraband goods', 'ship construction', 'planar trade access'];
const OWN = ['sacred wood', 'paper materials', 'precious metals', 'herbs and forage', 'game meat', 'game and hides', 'luxury materials',
  'alchemical reagents and scribal supplies', 'extraplanar goods', 'caravan trade goods', 'exotic imports', 'river craft', 'river barges',
  'rare texts', 'felt and leather goods', 'herbs', 'raw sand', 'baked goods', 'grain and salted fish', 'cordage and leather',
  'salted fish and hardtack', 'fish oil', 'finished clothing',
  'boots', 'clothing', 'precious ore', 'raw hides', 'magic items'];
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

/** Does the entry name a good by the goods' table (N-57)? @param {string} raw */
const namesGood = (raw) => !!goodsOfEntryName(String(raw));

/**
 * THE ROWS AN ENTRY PRINTS (N-57), read from the goods' table: for an entry that names goods, one row a good it names,
 * by the column's catalogue id (the catalogue's name and category) or its own key (`supply.<key>`, its printed name, its
 * bucket), a service by the column or the bucket none, no id twice; a NO-ROW entry none; an entry that names no good, the
 * reviewed table's row (`expectedRow`).
 * @param {string} raw @returns {Array<{ id: string | null, label: string, category?: string }>}
 */
function expectedRows(raw) {
  if (!namesGood(raw)) { const r = expectedRow(raw); return r ? [r] : []; }
  if (classOf(keyOf(raw)) === 'no-row') return [];
  /** @type {Array<{ id: string, label: string, category: string }>} */ const out = [];
  for (const k of /** @type {readonly string[]} */ (goodsOfEntryName(String(raw)))) {
    const b = /** @type {any} */ (GOOD_BUCKETS)[k];
    const cat = b?.catalogueId ? /** @type {any} */ (GOOD_CATALOG)[b.catalogueId] : null;
    const row = cat ? (cat.kind === 'good' ? { id: String(b.catalogueId), label: String(cat.label), category: String(cat.category || 'other') } : null)
      : (b?.bucket === 'service' ? null : { id: `supply.${k}`, label: String(/** @type {any} */ (SUPPLY_GOODS)[k].name), category: String(b?.bucket ?? 'other') });
    if (row && !out.some((r) => r.id === row.id)) out.push(row);
  }
  return out;
}
/** The ids of the goods an entry names that are services by the goods' table (N-57). @param {string} raw @returns {string[]} */
function serviceIdsNamed(raw) {
  if (!namesGood(raw)) return [];
  return /** @type {readonly string[]} */ (goodsOfEntryName(String(raw))).flatMap((k) => {
    const b = /** @type {any} */ (GOOD_BUCKETS)[k];
    if (b?.catalogueId) return /** @type {any} */ (GOOD_CATALOG)[b.catalogueId]?.kind === 'good' ? [] : [String(b.catalogueId)];
    return b?.bucket === 'service' ? [`supply.${k}`] : [];
  });
}
/** The labels an entry's rows print, by the product. @param {string} raw */
const gotLabels = (raw) => resolveGoods(raw).map((g) => String(g.label));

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
          const want = expectedRows(raw).map((r) => r.label);
          const got = gotLabels(raw);
          expect(got, `${b.seed}: "${raw}" (guessed "${guess}")`).toEqual(want);
          // N-57: where the goods' table names the good, its row is that good, pinned above, even where it is the old guess
          // ("Finished clothing", "Exotic imports", "Alchemical reagents and scribal supplies"); the guess is refused where
          // the reviewed table governs
          if (namesGood(raw)) continue;
          expect(got, `${b.seed}: "${raw}" prints the guess`).not.toContain(guess); // anchored: `got` is pinned whole to `want` two lines above
          // the page: the guess's name is printed only where another printed entry names that good exactly. Anchored by
          // the read before the table (the catalogue's own name for each printed entry, as arm d reads it): the guess was
          // there, so its absence from the page's rows is the table's doing, not a list that drifted away.
          const named = printed(b.lists).some((r) => keyOf(r) !== key && gotLabels(r).includes(guess));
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
        if (namesGood(raw)) {
          // N-57: a service by the goods' table prints no price row; a NO-ROW entry none
          const ids = serviceIdsNamed(raw);
          const noRow = NO_ROW.includes(keyOf(raw));
          if (!ids.length && !noRow) continue;
          services += 1;
          const rows = resolveGoods(raw);
          if (noRow) expect(rows, `${b.seed}: the NO-ROW entry "${raw}" prints a row`).toEqual([]);
          for (const id of ids) expect(rows.map((r) => r.id), `${b.seed}: the service ${id} of "${raw}" prints a row`).not.toContain(id); // anchored: the same reader prints the goods' rows pinned in (a) and (b) above (gotLabels)
          continue;
        }
        const g = normalizeGood(raw);
        const service = g?.kind === 'service' || NO_ROW.includes(keyOf(raw));
        if (!service) continue;
        services += 1;
        expect(resolveGoods(raw), `${b.seed}: the service "${raw}" prints a row`).toEqual([]);
      }
    });
    expectNoSeedFailures(failures, 'no service prints a row');
    expect(services, 'services are met (non-vacuity)').toBeGreaterThan(50);
  }, 120_000);

  test('(d) KEEP rows, exact hits and custom goods are byte-equal to the read before the table (name, id, band) over the 600', () => {
    let kept = 0;
    let same = 0;
    let keyed = 0;
    const failures = collectSeedFailures(CORPUS, (b) => {
      const page = pricesOf(b.town, b.lists);
      const byId = new Map([...page.exports, ...page.imports].map((q) => [q.id, q]));
      for (const raw of printed(b.lists)) {
        if (namesGood(raw)) {
          // N-57: a keyed row is byte-equal to its good's quote (the catalogue's name or the good's own, by its id)
          for (const r of expectedRows(raw)) {
            const want = deriveMarketQuote({ good: { id: String(r.id), label: r.label, kind: 'good', category: String(r.category) }, settlementId: 'x', band: 'adequate', driftBand: null });
            expect(byId.get(String(r.id)), `${b.seed}: "${raw}" keyed`).toEqual(want);
            keyed += 1;
          }
          // the floors count their class by either route (N-57): a KEEP entry, or an exact or custom one, the goods' table now reads
          const before = normalizeGood(raw);
          if (classOf(keyOf(raw)) === 'keep' && guessedGood(raw)) kept += 1;
          else if (before?.kind === 'good' && !guessedGood(raw)) same += 1;
          continue;
        }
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
    expect(keyed, 'keyed rows are met (non-vacuity)').toBeGreaterThan(1000);
  }, 120_000);

  // THE ONE ALLOWED DIFFERENCE (the chair's ruling (2), 2026-12-05): the imports pill prints its entry through the resource
  // seam (`tradePillWord.js :: tradePillWord(item, 'imports')` → `resourceDisplayName.js`), which re-spells an imported
  // "Precious metals" as "Precious metal veins"; the row keeps the record's own word. Named, with its count over the 600,
  // so a second re-spelled label reds until someone looks at it. The pill's wording is the owner's question, not this unit's.
  // N-57: the check reads every row printed in its entry's own words, so a keyed good's row is read too; it meets one more
  // re-spelling by the same seam, an imported "Glass sand" as "Fine glass sand", named here (ENGINE STEP 14, for the owner).
  // RE-AIMED, sheet 6 rows 560 and 566: the pill prints "Precious metals" as the row does; the armour is spelt British.
  const RESPELLED = Object.freeze({ 'Advanced weapons and armor': 'Advanced weapons and armour', 'Glass sand': 'Fine glass sand' });
  const RESPELLED_TOWNS = 8; // TAKEN AGAIN 2026-12-23 (RUN 19; 3d53e4737e, what stands where): was 9; RE-AIMED 2026-12-22 (sheet 6 row 560): was 92; the 83 of "Precious metals" print alike now, the 9 of Glass sand stay

  test('(e) on a players\' page the price list prints no label the same page\'s trade list does not print (the 600 at rest, and a share that reveals more)', () => {
    let rows = 0;
    let own = 0;
    let inWords = 0;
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
          // 1. the row is MADE BY an entry the same page's trade list prints (by the goods' table, else the reviewed table; N-57)
          const from = entries.filter(({ raw }) => expectedRows(raw).some((w) => w.label === q.label && (w.id == null || w.id === q.id)));
          expect(from.length, `${b.seed}: the price list prints "${q.label}", which no entry of the page's trade list makes`).toBeGreaterThan(0);
          // 2. its text is that entry's handed string less its parenthetical (OWN), or a catalogue name by an exact hit,
          //    KEEP or REPOINT; an OWN row's text is what the pill prints, less the parenthetical, but for the one named re-spelling
          const ownFrom = from.filter(({ raw }) => !namesGood(raw) && guessedGood(raw) && expectedRow(raw)?.id == null);
          // the floor counts the OWN class by either route (N-57): a row made by an entry the reviewed table classes OWN
          if (from.some(({ raw }) => guessedGood(raw) && classOf(keyOf(raw)) === 'own')) own += 1;
          for (const { raw } of ownFrom) expect(lessParen(raw), `${b.seed}: the OWN row "${q.label}"`).toBe(q.label);
          // N-57: every row printed in its entry's own words (an OWN row, or a keyed good whose printed name is its entry's)
          // is what the pill prints, less the parenthetical, but for the one named re-spelling
          const wordsFrom = from.filter(({ raw }) => lessParen(raw) === q.label && (namesGood(raw) || ownFrom.some((o) => o.raw === raw)));
          if (!wordsFrom.length) continue;
          inWords += 1;
          for (const { raw, word } of wordsFrom) {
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
    expect(inWords, 'rows in their entry\'s own words are read (non-vacuity)').toBeGreaterThan(300);
    expect(respelledTowns.size, 'the towns where the imports pill re-spells a row\'s label').toBe(RESPELLED_TOWNS);
  }, 900_000);

  test('(f) a campaign: a KEEP row moves with its band, an OWN row reads usual, a REPOINT row reads the re-pointed good\'s band', () => {
    // N-57: Raw wool, Paper materials and Smoked seafood name goods by the goods' table (textiles by the column, paper
    // materials by its own key, fish by the column): each reads its good's band. "Game and hides" names no good: OWN, usual.
    const eco = { primaryExports: ['Raw wool', 'Paper materials', 'Smoked seafood (transit)', 'Game and hides'], primaryImports: [] };
    // Raw wool keeps textiles; Paper materials was guessed Dressed stone; Smoked seafood was guessed Salt
    const world = { spatialLedgers: { commodityStocks: { t1: { textiles: 0, stone: 40, 'supply.paper_materials': 0, salt: 40, fish: 0, 'custom.game_and_hides': 0 } } } };
    const m = deriveMarketPrices({ economicState: eco, worldState: world, settlementId: 't1' });
    const row = (/** @type {string} */ label) => m.exports.find((q) => q.label === label);
    expect(row('Textiles')?.movement, 'KEEP moves with its band').toBe('near_double');
    expect(row('Paper materials')?.movement, 'a good\'s own key reads its own band, not stone').toBe('near_double');
    expect(row('Paper materials')?.id).toBe('supply.paper_materials');
    expect(row('Fish')?.movement, 'REPOINT reads fish, not salt').toBe('near_double');
    expect(row('Game and hides')?.movement, 'OWN reads usual').toBe('usual');
    expect(row('Game and hides')?.id).toBe('custom.game_and_hides');
    expect(m.exports.map((q) => q.label)).toEqual(['Textiles', 'Paper materials', 'Fish', 'Game and hides']);
    const flat = deriveMarketPrices({ economicState: eco, worldState: { spatialLedgers: { commodityStocks: { t1: { textiles: 40, stone: 0, 'supply.paper_materials': 40, salt: 0, fish: 40, 'custom.game_and_hides': 40 } } } }, settlementId: 't1' });
    expect(flat.exports.map((q) => q.movement), 'the surplus side').toEqual(['third_under', 'third_under', 'third_under', 'usual']);
  });
});
