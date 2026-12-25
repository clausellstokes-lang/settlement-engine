/**
 * domain/display/chainsOnPage.js: THE SUPPLY CHAINS A PAGE PRINTS (E5, E7 of the economics-true order).
 *
 * The record keeps every chain the forge ran. A page prints a chain only where it stands on something: the settlement's own
 * ground, a ware its imports bring, or a ware that passes through (`tradeListDisplay.js :: chainStandingOf`, the one rule).
 * Every page that prints a chain, counts chains or filters them reads this list: the Economics page, the printed dossier, the
 * journal, daily life and the magic notes. The record is never written, and a chain that needs no change is handed on as it is.
 *
 * And it prints it under the institutions that do the work here, from a ground that still gives (`chainWorkers.js`).
 *
 * A row whose ware passes through is drawn as what it is: "Transit", through the institutions that carry it, with its wares as
 * its outputs. A chain that is no passing trade never says "Transit": it runs on its own, or on what is brought in.
 *
 * PURE: no randomness, no clock, no write.
 *
 * @enforced-by tests/domain/display/chainsOnPage.test.js
 */
import { chainStandingOf, passingWaresShown } from './tradeListDisplay.js';
import { chainCarrierOf } from '../facts/chainCarrier.js';
import { chainHousesOf } from './chainHouses.js';
import { passingTradeOf } from '../facts/passingHere.js';
import { PASSING_TRADE } from '../../data/passingTrade.js';
import { chainAsWorkedHere } from './chainWorkers.js';
import { importsTakenOff } from './crisisStoppedRow.js';
import { waresBroughtBy } from '../supply/goodsTownInputs.js';

/** @typedef {Record<string, unknown> & { status?: string, label?: string, needKey?: string, chainId?: string }} ChainRow */
/** The states that say a chain is at work, though it may be short of something. */
const AT_WORK = new Set(['running', 'operational', 'entrepot', 'vulnerable']);

/** @param {unknown} town @returns {ChainRow[]} */
const recorded = (town) => {
  const chains = /** @type {{ economicState?: { activeChains?: unknown } | null } | null | undefined} */ (town)?.economicState?.activeChains;
  return /** @type {ChainRow[]} */ ((Array.isArray(chains) ? chains : []).filter((c) => c && typeof c === 'object'));
};

/** What a chain of the passing table buys, or its makers work, that the maker of the settlement took off the imports. @param {ChainRow} chain @param {unknown} town @returns {string[]} */
function takenOffFrom(chain, town) {
  const { bought, from } = PASSING_TRADE[String(chain.chainId)] ?? { bought: [], from: null };
  const wants = [...bought, ...(from?.goods ?? []).flatMap(waresBroughtBy)];
  return importsTakenOff(town).filter((ware) => wants.includes(ware));
}

/** @param {ChainRow} chain @param {unknown} town @returns {ChainRow | null} the chain as a page draws it, or null where it stands on nothing */
function onPage(chain, town) {
  const standing = chainStandingOf(chain, town);
  if (standing === 'off') return null;
  if (standing === 'passes') {
    const passing = passingTradeOf(chain, town);
    // a ware on its way through is held up by nothing the place lacks: only a crisis stops it, and the crisis is read apart
    return passing ? { ...chain, status: 'entrepot', supply: undefined, upstreamNote: null, processingInstitutions: [...passing.houses], outputs: passingWaresShown(chain, town), passes: true } : null;
  }
  chain = /** @type {ChainRow} */ (chainAsWorkedHere(chain, town)); // who works it here, on what, and what comes of it
  if (!chain) return null;
  const ware = Object.prototype.hasOwnProperty.call(PASSING_TRADE, String(chain.chainId)); // a ware the forge drew as not passing says entrepot: false
  if ((chain.entrepot !== true && !ware) || !AT_WORK.has(String(chain.status)) || ['own', 'substitute'].includes(chainCarrierOf(chain, town).kind)) return chain;
  if (standing === 'bought') {
    const gone = takenOffFrom(chain, town);
    return gone.length > 0 ? { ...chain, status: 'impaired', supply: { state: 'short', wares: gone } } : { ...chain, status: 'vulnerable', supply: { state: 'bought', wares: [] } };
  }
  return chain.status === 'entrepot' ? { ...chain, status: 'operational' } : chain;
}

/**
 * The chains a page prints for this settlement, in the record's order.
 * @param {unknown} town the settlement as the page holds it @returns {ChainRow[]}
 */
export function chainsOnPage(town) {
  return recorded(town).map((chain) => onPage(chain, town)).filter((chain) => chain !== null);
}

/**
 * THE ONE QUESTION A PAGE ASKS BEFORE IT CALLS A SETTLEMENT A PLACE OF PASSING GOODS: does a trade of the passing table pass here? A chain on the page
 * is marked Transit exactly there. (The record's own `isEntrepot` is the same answer as the economy was made; the world may have moved since.)
 * @param {unknown} town @returns {boolean}
 */
export const waresPassHere = (town) => chainsOnPage(town).some((chain) => chain.passes === true);

/** The settlement with the chains a page prints in the record's place, for a reader that takes the settlement whole. @template T @param {T} town @returns {T} */
export function townWithChainsOnPage(town) {
  const s = /** @type {{ economicState?: { activeChains?: unknown } | null } | null | undefined} */ (/** @type {unknown} */ (town));
  if (!s || typeof s !== 'object' || !Array.isArray(s.economicState?.activeChains)) return town;
  return /** @type {T} */ (/** @type {unknown} */ ({ ...s, economicState: { ...s.economicState, activeChains: chainsOnPage(town) } }));
}

/**
 * THE INCOME A CHAIN'S CARD TELLS. A share of the income that only chains left off the page fed is told by the first chain on
 * the page that works through one of the same institutions, and by that one alone; where none does, the Income Sources tell it.
 * @template {{ source?: unknown }} S
 * @param {unknown} town @param {ReadonlyArray<S>} incomes @param {(chain: ChainRow, incomes: ReadonlyArray<S>) => S | null} shareOf the card's own reading of its share
 * @returns {(chain: ChainRow) => S[]} the shares a chain of `chainsOnPage` tells, its own first
 */
export function incomeSharesOnPage(town, incomes, shareOf) {
  const shown = chainsOnPage(town), idOf = (/** @type {ChainRow} */ c) => `${c.needKey}.${c.chainId}`;
  const own = new Map(shown.map((c) => [idOf(c), shareOf(c, incomes)]));
  const told = new Set(own.values()), standing = new Set(own.keys());
  /** @type {Map<string, S[]>} */ const taken = new Map();
  // two chains share an institution where the roster gives both the same one, never where two names begin alike
  const institutions = /** @type {{ institutions?: unknown } | null | undefined} */ (town)?.institutions;
  const roster = (Array.isArray(institutions) ? institutions : []).map((i) => i?.name).filter(Boolean);
  const housesOf = (/** @type {ChainRow} */ c) => chainHousesOf(Array.isArray(c.processingInstitutions) ? c.processingInstitutions : [], roster).map((h) => h.name);
  for (const gone of recorded(town).filter((c) => !standing.has(idOf(c)))) {
    const share = shareOf(gone, incomes);
    if (!share || told.has(share)) continue;
    const houses = housesOf(gone);
    const heir = shown.find((c) => housesOf(c).some((h) => houses.includes(h)));
    if (!heir) continue;
    told.add(share);
    taken.set(idOf(heir), [...(taken.get(idOf(heir)) ?? []), share]);
  }
  return (chain) => /** @type {S[]} */ ([own.get(idOf(chain)), ...(taken.get(idOf(chain)) ?? [])].filter(Boolean));
}
