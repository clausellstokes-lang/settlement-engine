/**
 * domain/display/priceListNames.js — THE PRICE LIST NAMES NO ROW BY A GUESS (PRICE-NAMES; the fifteenth chair's
 * RULING N, 2026-12-05: "a printed price-list row is never named by a guess". DISPLAY ONLY.)
 *
 * The Economics tab's price list (`marketPrices.js :: deriveMarketPrices`) named each row through
 * `goodsCatalog.js :: normalizeGood`, whose loose match (`:: fuzzyMatch`) names a label it does not know by token
 * overlap: Paper materials printed "Dressed stone", Smoked seafood "Salt", Precious metals "Iron", and services
 * printed as goods. In a birth every quote reads "its usual price", so the name is the whole content of a row.
 *
 * The catalogue is NOT edited (the engine reads it; campaigns would move). This leaf takes over only where the
 * catalogue GUESSED a good: an exact catalogue hit, a custom good and a service read exactly as before. ONE table,
 * keyed on the label's comparable form less its parenthetical (so "(transit)", "(taxed by occupation)", "(bulk
 * contract)", "(… exhausted)" variants share a row), reviewed row by row by the chair:
 *   KEEP <id>     the guess is the same trade good: the row prints as before (catalogue name, id, band). The guessed id
 *                 is pinned: a guess that moves away from it is no longer the reviewed one, and reads as OWN.
 *   REPOINT <id>  another catalogue GOOD is plainly right: the row prints that good's name and reads its band.
 *   NO-ROW        a service, or a thing not cried at an open market: no row.
 *   OWN           no catalogue good is plainly right: the row prints the trade label itself, as the page's trade list
 *                 prints it, less the parenthetical; its id is the custom id; it has no band, so it reads usual.
 * A guessed good the table does not hold reads as OWN (in doubt, the label's own words).
 *
 * SINCE N-57 (ENGINE STEP 14, (a4); 2026-12-13) THE TABLE GOVERNS ONLY AN ENTRY THAT NAMES NO GOOD BY THE GOODS' TABLE:
 * an entry that names goods prints one row for each, read keyed (`priceListGoods`); RULING N is superseded for it, by
 * name, save that a NO-ROW entry still prints none.
 *
 * Pure: no rng, no clock, no store, no write. Imported ONLY by `marketPrices.js` (the lazy Economics chunk); nothing
 * in generation reads it.
 *
 * @enforced-by tests/domain/display/priceListNames.test.js
 */
import { normalizeGood, exactGoodId, slugifyGood } from '../region/goodsCatalog.js';
import { catalogueGoodsOfEntry, goodsOfEntryName } from '../supply/listEntryGoods.js';

/** @typedef {{ cls: 'keep', id: string } | { cls: 'repoint', id: string } | { cls: 'no-row' } | { cls: 'own' }} PriceListName */

/** @param {string} id @returns {PriceListName} */ const keep = (id) => Object.freeze({ cls: 'keep', id });
/** @param {string} id @returns {PriceListName} */ const repoint = (id) => Object.freeze({ cls: 'repoint', id });
/** @type {PriceListName} */ const NO_ROW = Object.freeze({ cls: 'no-row' });
/** @type {PriceListName} */ const OWN = Object.freeze({ cls: 'own' });

/**
 * THE TABLE: every label the catalogue only guesses, met in the Create 600, by its key (`priceListKey`). The
 * figures in the comments are the rows each label printed over the 600 (variants added), the measure the chair
 * reviewed.
 * @type {Readonly<Record<string, PriceListName>>}
 */
export const PRICE_LIST_NAMES = Object.freeze({
  // KEEP — the guess is the same trade good.
  'ritual components': keep('arcane_reagents'), // 217
  'raw wool': keep('textiles'), // 96
  'luxury manufactured goods': keep('luxury_goods'), // 63
  'salted fish': keep('fish'), // 49 +26 +14 +1
  'advanced weapons and armour': keep('arms'), // 40
  'potions and elixirs': keep('alchemical_goods'), // 25
  'quality weapons and armour': keep('arms'), // 22
  'fine textiles': keep('textiles'), // 19
  'oasis provisions': keep('provisions'), // 17
  'live sheep': keep('livestock'), // 12
  'gemstones': keep('luxury_goods'), // 12
  'camel wool': keep('textiles'), // 8
  'dyed cloth and quality textiles': keep('textiles'), // 7
  'arcane reagents and energy': keep('arcane_reagents'), // 7
  'camel leather': keep('leather'), // 5
  'wool dairy and livestock': keep('livestock'), // 5
  'quality wool cloth': keep('textiles'), // 4
  'cotton cloth': keep('textiles'), // 4
  'dried and salted provisions': keep('provisions'), // 3
  'cotton cloth in bulk': keep('textiles'), // 3
  'refined iron ingots': keep('iron'), // 2
  'imported silk': keep('textiles'), // 1
  'steel and iron': keep('iron'), // 1
  'salted provisions and hardtack': keep('provisions'), // 1
  // PRICE-NAMES' own measure met these beyond the reviewed table (classed by the chair's rules; named in the report).
  'advanced weapons and armor': keep('arms'), // the US spelling of the reviewed row
  'flour and meal': keep('flour'),
  'silk from eastern routes': keep('textiles'), // as Imported silk
  'pig iron': keep('iron'),
  'dyed cloth': keep('textiles'), // as Dyed cloth and quality textiles
  'grain and produce': keep('grain'), // the earlier seat's Create 600 (1 row)
  'fine arms': keep('arms'), 'finished cloth': keep('textiles'), 'sawn timber': keep('timber'), 'bars of rock salt': keep('salt'), // the labels Economics takes from what is made here (e9df6d86eb)
  // REPOINT — another catalogue good is plainly right.
  'smoked seafood': repoint('fish'), // 69 +1 (guessed: Salt)
  'mineral salts': repoint('salt'), // 26 (guessed: Fish)
  'salt slabs': repoint('salt'), // the west African merchants' salt, by the cultures (d4c98b156a) (guessed: Fish)
  'raw gemstones': repoint('luxury_goods'), // 14 +1 (guessed: Textiles)
  'processed textiles': repoint('textiles'), // 8 (guessed: Milled flour)
  'quality horses': repoint('livestock'), // PRICE-NAMES' own measure (guessed: Textiles); the chair: a horse is livestock
  // NO-ROW — a service, or a thing not cried at an open market.
  'magical identification': NO_ROW, // 77
  'weapon enchantment': NO_ROW, // 41
  'ship passage': NO_ROW, // 33
  'contraband goods': NO_ROW, // 8: not cried at an open market
  // PRICE-NAMES' own measure: an output of the maritime chain beside its revenue and its upkeep (`supplyChainData.js`),
  // building to order; a service, not a good cried at a market.
  'ship construction': NO_ROW,
  // The earlier seat's Create 600 (in the record 27 times; the printed lists carry it 0 times): access to a trade, a service.
  'planar trade access': NO_ROW,
  // OWN — no catalogue good is plainly right: the label's own words.
  'sacred wood': OWN, // 202 +1
  'paper materials': OWN, // 79
  'precious metals': OWN, // 65 +7
  'herbs and forage': OWN, // 45
  'game meat': OWN, // 42
  'game and hides': OWN, // 35
  'luxury materials': OWN, // 19
  'alchemical reagents and scribal supplies': OWN, // 18
  'extraplanar goods': OWN, // 11
  'caravan trade goods': OWN, // 10
  'exotic imports': OWN, // 10
  // River craft and River barges: outputs (made vessels) of the boatbuilding chains in `supplyChainData.js`, not a
  // service the data names; by the chair's rule, OWN.
  'river craft': OWN, // 9
  'river barges': OWN, // 1
  'rare texts': OWN, // 6
  'felt and leather goods': OWN, // 5
  'herbs': OWN, // 5
  'raw sand': OWN, // 4
  'baked goods': OWN, // 3
  boots: OWN, clothing: OWN, 'precious ore': OWN, 'raw hides': OWN, 'magic items': OWN, // likewise (guessed: Leather goods, Textiles, Iron, Textiles, Arcane reagents)
  'grain and salted fish': OWN, // 1
  'cordage and leather': OWN, // 1
  'salted fish and hardtack': OWN, // 1
  // PRICE-NAMES' own measure (in doubt: OWN).
  'fish oil': OWN, // guessed Fish
  'finished clothing': OWN, // guessed Textiles
});

/** The label's parenthetical(s) out, spaces closed: the printed text less its marks. Nothing else is eaten ("&",
 *  "/" and "+" stay, as the page prints them). @param {string} raw @returns {string} */
export function lessParenthetical(raw) {
  return String(raw ?? '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
}

/** The catalogue's own annotation strip, mirrored (it is not exported): used ONLY to mint the custom id, never for
 *  printed text. @param {string} raw @returns {string} */
function annotationStripped(raw) {
  return lessParenthetical(raw).replace(/[&/+]/g, ' ').replace(/['"]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * THE TABLE'S KEY: the label's comparable form (the catalogue's `comparable`, mirrored) less its parenthetical.
 * @param {unknown} raw @returns {string}
 */
export function priceListKey(raw) {
  return annotationStripped(String(raw ?? '')).toLowerCase().replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * A price-list row's good: the fields the read-model consults. `banded: false` marks a row that reads no band (OWN).
 * @typedef {{ id: string, label: string, kind: string, category: string, banded?: boolean }} PriceListGood
 */

/** @param {{ id?: unknown, label?: unknown, kind?: unknown, category?: unknown }} g @returns {PriceListGood} */
function rowOf(g) {
  return { id: String(g.id), label: String(g.label), kind: String(g.kind), category: String(g.category || 'other') };
}

/**
 * THE ROWS A TRADE-LIST ENTRY PRINTS, READ KEYED (ENGINE STEP 14, (a4); N-7 point 4 (1) (a4)): an entry that names goods
 * is read through the goods' door (`supply/listEntryGoods.js :: catalogueGoodsOfEntry`), one row for each good it names
 * that is not a service, by the good's catalogue id (the catalogue's name) or, where the goods' table gives it none, by
 * its own key (`supply.<key>`, the good's printed name; N-7 point 2: the table's none is final). The entry's label is
 * never matched. An entry the table marks NO-ROW (not cried at an open market) prints none, as before. An entry that
 * names no good is read as before (`priceListGood`).
 * @param {unknown} value the entry as the list was handed it @returns {PriceListGood[]}
 */
export function priceListGoods(value) {
  if (typeof value === 'string' && goodsOfEntryName(value)) {
    const name = PRICE_LIST_NAMES[priceListKey(value)];
    if (name && name.cls === 'no-row') return [];
    return catalogueGoodsOfEntry(value).filter((g) => g.kind === 'good').map(rowOf);
  }
  const row = priceListGood(value);
  return row ? [row] : [];
}

/**
 * The row a trade-list entry prints on the price list, or null for none.
 *   - an exact catalogue hit, or a custom good: as before;
 *   - a service (exact or guessed): no row, as before;
 *   - a GUESSED good: through the table; one the table does not hold reads as OWN.
 * @param {unknown} value the entry as the list was handed it (`tradeListsAsPrinted`'s exports / imports)
 * @returns {PriceListGood | null}
 */
export function priceListGood(value) {
  const g = normalizeGood(/** @type {import('../region/goodsCatalog.js').GoodInput} */ (value));
  if (!g || g.kind !== 'good') return null;
  if (g.custom || namedByItsId(value)) return rowOf(g);
  // The entry's label, as the catalogue itself read it (`normalizeGood`'s `sourceLabel`): this leaf reads no field of
  // the entry on its own (the observed-shape register's door; the catalogue's reads are its banked ones).
  const raw = String(g.sourceLabel);
  if (exactGoodId(raw) === g.id) return rowOf(g);
  return guessedRow(raw, String(g.id));
}

/**
 * Did a bag's own catalogue id name the good (the catalogue's first door, `normalizeGood`'s id hit)? The id is not a
 * guess, so the row prints as before. The catalogue answers: the same bag with a label that names nothing ('()' is all
 * parenthetical) resolves only where its id is a catalogue id. (No caller hands a bag today: the page hands its strings.)
 * @param {unknown} value @returns {boolean}
 */
function namedByItsId(value) {
  if (!value || typeof value !== 'object') return false;
  return normalizeGood(/** @type {import('../region/goodsCatalog.js').GoodInput} */ ({ ...value, label: '()' })) != null;
}

/**
 * A guessed good's row, by the table.
 * @param {string} raw the entry's label as handed @param {string} guessedId the catalogue's guess
 * @returns {PriceListGood | null}
 */
function guessedRow(raw, guessedId) {
  const name = PRICE_LIST_NAMES[priceListKey(raw)];
  if (name && name.cls === 'no-row') return null;
  if (name && (name.cls === 'repoint' || (name.cls === 'keep' && name.id === guessedId))) {
    const entry = normalizeGood({ id: name.id });
    if (entry && !entry.custom && entry.kind === 'good' && entry.id === name.id) return rowOf(entry);
  }
  const label = lessParenthetical(raw);
  if (!label) return null;
  return { id: `custom.${slugifyGood(annotationStripped(raw))}`, label, kind: 'good', category: 'other', banded: false };
}
