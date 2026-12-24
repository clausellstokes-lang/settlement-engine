/**
 * domain/display/supplyShown.js: WHAT AN INSTITUTION OR A SUPPLY CHAIN LACKS, IN ONE SET OF WORDS (the owner's orders 124 and 130). Every
 * surface asks this file and prints its answer: Services, Institutions, Economics, Resources, the Outlook, a person's card, the dossier's
 * search, the PDF, the journal, the shared page. No other file holds a word for it.
 *
 *   A crisis stops it        the crisis's mark alone: "Stopped by the siege."; one word: stopped, curtailed, scarce
 *   stopped  nothing here    mark "Stopped for lack of iron."   state word "Stopped for lack of iron"   one word "stopped"
 *   short    too little      mark "Short of iron."              state word "Short of iron"              one word "short"
 *   bought   from outside    no mark                            pill and state word "Trade dependent"   no one word
 *   all of it here           nothing (a chain: "Running", or "Transit", or "Magically sustained")
 *
 *   supplyOfHouse(settlement, name)      an institution, by its roster name
 *   supplyOfChain(settlement, chain)     a row of `economicState.activeChains`
 *   supplyOfRow(settlement, kind, row)   a service, an institution or an income share: a service takes its institution's word only where
 *                                        it depends on the input
 *   rowMarkText, rowWordOf, rowStateOf   the one mark, the one word and the one state a row prints, a crisis's first and alone
 *   chainLineShown                       a chain as its card prints it: the chain, its state, its word, its mark
 *   supplyInkOf                          the ink of a state's word: the second brown, or the red of what fails
 *   supplyCounts, supplyCountWords       a head's count: "5 trade dependent, 2 short", and each part's ink
 *
 * WHERE IT COMES FROM. A settlement that keeps an account of goods (`fortuneLaw.js :: hasGoodsAccount`) stores the answer in
 * `economicState.supplyMarks` and in a chain's `supply`, and nothing else is read. One saved before is read by the facts it was saved with:
 * the input that does not reach the institution, the needs filed for it, the grounds it has used up, a chain's own causes.
 *
 * The ground of it stands lower, for the marks to stand on: the words and the facts in `supplyLack.js`, the row's own reading (a crisis's mark
 * first and alone) in `crisisStoppedRow.js`. No page asks those two for a lack.
 *
 * A failed venture keeps its own mark ("Abandoned: a failed venture."), which is no supply state.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/display/supplyShown.test.js, tests/ui/supplySaidOnce.test.jsx
 */
import { SPENT_GROUND_YIELD } from '../../data/crisisDependence.js';
import { CHAIN_DEPS, UPSTREAM_IMPORT_LABELS } from '../../data/supplyLineTables.js';
import { hasGoodsAccount } from '../fortune/fortuneLaw.js';
import { chainAsShown } from './chainStateShown.js';
import { chainCardUnderCrisis, chainCrisisKind } from './chainUnderCrisis.js';
import { STOPPED_WORD, crisisMarkText, crisisOfRow, rowMarkText, rowVentureMark, supplyOfHouse, supplyOfRow } from './crisisStoppedRow.js';
import { ONE_WORDS, SUPPLY_WORDS, cutOff, importsOf, lackOfNeeds, nounsOfNeed, said, storedLack } from './supplyLack.js';
import { wareNameOf } from './wareNames.js';

export { ONE_WORDS, SUPPLY_WORDS, rowMarkText, rowVentureMark, supplyOfHouse, supplyOfRow };

/** @typedef {import('./supplyLack.js').Supply} Supply */
/** @typedef {import('./supplyLack.js').Lack} Lack */
/** @typedef {'service' | 'house' | 'income'} RowKind */
/** @typedef {Record<string, any>} Rec */

/** @param {unknown} v @returns {any[]} */
const arr = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v @returns {Rec} */
const rec = (v) => (v && typeof v === 'object' ? /** @type {Rec} */ (v) : {});

/** A chain at work, in a head's count. */
const ACTIVE = 'active';
/** The words that say all is well, or only where a thing comes from. */
const QUIET_WORDS = new Set(/** @type {string[]} */ ([...Object.values(SUPPLY_WORDS), ONE_WORDS.bought, ACTIVE]));

/**
 * The ink a state's word stands in beside a name, on every page: "quiet" is the second brown, for "Trade dependent" and a chain that runs;
 * "danger" is the red, for what fails ("Short of iron", "Stopped for lack of iron"). No page chooses it.
 * @param {string | null | undefined} word @returns {'quiet' | 'danger' | null} null where there is no word
 */
export const supplyInkOf = (word) => (word ? (QUIET_WORDS.has(word) ? 'quiet' : 'danger') : null);

/** The one word after a name that prints no line: stopped, curtailed, scarce or short; null where there is none.
 * @param {unknown} settlement @param {RowKind} kind @param {unknown} row @param {string[]} [crises] @returns {string | null} */
export function rowWordOf(settlement, kind, row, crises) {
  if (!settlement || typeof settlement !== 'object' || !row) return null;
  const crisis = crisisOfRow(rec(settlement), kind, rec(row), crises);
  return crisis ? STOPPED_WORD[crisis] ?? null : supplyOfRow(settlement, kind, row, crises)?.oneWord ?? null;
}

/** The one state a head counts a row under: its one word, or "trade dependent"; null where it works in full.
 * @param {unknown} settlement @param {RowKind} kind @param {unknown} row @param {string[]} [crises] @returns {string | null} */
export function rowStateOf(settlement, kind, row, crises) {
  return rowWordOf(settlement, kind, row, crises) ?? (supplyOfRow(settlement, kind, row, crises)?.state === 'bought' ? ONE_WORDS.bought : null);
}

/** The states in the order a head counts them. */
const COUNT_ORDER = Object.freeze([ACTIVE, ONE_WORDS.bought, ONE_WORDS.short, 'curtailed', 'scarce', ONE_WORDS.stopped]);

/** A head's count of the states it is handed, nothing at nought, each with its word's ink. @param {ReadonlyArray<string | null>} states */
export const supplyCounts = (states) => COUNT_ORDER.map((word) => ({ word, n: states.filter((s) => s === word).length }))
  .filter(({ n }) => n > 0).map(({ word, n }) => ({ words: `${n} ${word}`, ink: supplyInkOf(word) }));

/** The same count as one text: "8 active, 5 trade dependent, 2 short". @param {ReadonlyArray<string | null>} states @returns {string} */
export const supplyCountWords = (states) => supplyCounts(states).map(({ words }) => words).join(', ');

// ── THE CHAIN ──

/** The good a feeder hands on, by the feeder's id. @type {Readonly<Record<string, string>>} */
const FEEDER_GOOD = Object.freeze({
  iron: 'iron_ore', fuel: 'charcoal', grain: 'grain', livestock: 'raw_hides', textiles: 'cloth', clay: 'clay', food_processing: 'flour', smelting: 'bar_iron',
  hunting: 'furs', precious_metals_mining: 'precious_metals', stone: 'cut_stone', timber: 'timber', forage: 'herbs', reed_marsh: 'reeds', leather: 'leather',
  animal_husbandry: 'pack_animals', cartography: 'maps',
});

/** Why a chain of an older settlement holds a lowered state, by its own causes. @param {Rec} s @param {Rec} line @param {Set<Rec>} seen @returns {Lack} */
function olderLackOfChain(s, line, seen) {
  const byId = new Map(arr(s.economicState?.activeChains).filter(Boolean).map((c) => [c.chainId, c]));
  const imports = new Set(importsOf(s).map((x) => x.toLowerCase()));
  const need = rec(line.dependency);
  const ofNeed = need.resource ? lackOfNeeds(s, [need]) : null;
  const missing = arr(line.upstreamMissing);
  const boughtFeeder = missing.some((id) => imports.has(String(/** @type {Record<string, string>} */ (UPSTREAM_IMPORT_LABELS)[id] ?? '\u0000').toLowerCase()));
  if (line.status === 'vulnerable' && (ofNeed?.state === 'bought' || boughtFeeder) && !cutOff(s)) return { state: 'bought', nouns: [] };
  if (ofNeed) return { state: 'short', nouns: ofNeed.nouns.length ? ofNeed.nouns : [...nounsOfNeed(need)] };
  // the ground it works, where that is used up or a stand-in works in its place
  const ground = String(line.resourceKey ?? line.resourceInputKey ?? '');
  const yieldOf = /** @type {Record<string, string>} */ (SPENT_GROUND_YIELD)[ground];
  if (yieldOf && (line.substituteActive === true || line.resourceDepleted === true)) return { state: 'short', nouns: [yieldOf] };
  const weak = arr(line.upstreamWeak);
  const feeders = weak.map((id) => byId.get(id)).filter(Boolean);
  const held = feeders.some((f) => f.status === 'impaired') ? null : feeders.find((f) => f.status === 'vulnerable' && !seen.has(f));
  if (held && line.status === 'vulnerable') return olderLackOfChain(s, held, new Set([...seen, held]));
  const table = /** @type {Record<string, string[]>} */ (/** @type {unknown} */ (CHAIN_DEPS))[line.chainId] ?? [];
  const low = table.filter((id) => { const f = byId.get(id); return f && (f.status === 'impaired' || f.resourceDepleted === true); });
  const from = [missing, weak, low].find((ids) => ids.length > 0) ?? (line.upstreamNote ? table.slice(0, 1) : []);
  return { state: 'short', nouns: from.map((id) => wareNameOf(FEEDER_GOOD[id])).filter((noun) => noun !== null) };
}

/**
 * A chain as its card prints it, on every surface: the chain the card draws, its state, the word beside its name ('' where it prints
 * none) and the crisis's mark where one stands in the word's place.
 * @template {{ status?: unknown }} C
 * @param {unknown} settlement null: the bare chain, read by its own status @param {C} chain a row of `economicState.activeChains`
 * @returns {{ chain: C, state: string | null, word: string, mark: string | null }} `state` is the one a head counts; null where nothing prints
 */
export function chainLineShown(settlement, chain) {
  const s = rec(settlement);
  const shown = settlement ? chainCardUnderCrisis(s, /** @type {any} */ (chain), /** @type {C} */ (/** @type {any} */ (chainAsShown)(chain, s))) : chain;
  const crisis = settlement ? chainCrisisKind(s, /** @type {any} */ (chain), shown) : null;
  const mark = crisis ? crisisMarkText(s, crisis) : null;
  if (crisis && mark) return { chain: shown, state: STOPPED_WORD[crisis] ?? null, word: '', mark };
  const status = String(shown?.status ?? '');
  if (status === '') return { chain: shown, state: null, word: '', mark: null };
  if (status !== 'vulnerable' && status !== 'impaired') return { chain: shown, state: 'active', word: /** @type {Record<string, string>} */ (SUPPLY_WORDS)[status] ?? SUPPLY_WORDS.operational, mark: null };
  const lack = /** @type {Supply} */ (said(lackOfChain(s, rec(chain))));
  return { chain: shown, state: lack.oneWord ?? ONE_WORDS.bought, word: lack.words, mark: null };
}

/** @param {Rec} s @param {Rec} chain one whose status is a lowered one @returns {Lack} */
function lackOfChain(s, chain) {
  const own = storedLack(chain.supply);
  if (own) return own;
  if (hasGoodsAccount(/** @type {any} */ (s)) || !s.economicState) return { state: chain.status === 'vulnerable' ? 'bought' : 'short', nouns: [] }; // a maker's own chain
  return olderLackOfChain(s, chain, new Set([chain]));
}

/**
 * What a chain lacks, or null: it runs, magic keeps it up, or a crisis has stopped or curtailed it.
 * @param {unknown} settlement @param {unknown} chain a row of `economicState.activeChains` @returns {Supply | null}
 */
export function supplyOfChain(settlement, chain) {
  if (!settlement || !chain || typeof chain !== 'object') return null;
  const line = chainLineShown(settlement, /** @type {{ status?: unknown }} */ (chain));
  const status = String(line.chain?.status ?? '');
  return line.mark || (status !== 'vulnerable' && status !== 'impaired') ? null : said(lackOfChain(rec(settlement), rec(chain)));
}
