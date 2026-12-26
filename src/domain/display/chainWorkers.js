/**
 * domain/display/chainWorkers.js: WHO WORKS A CHAIN HERE, ON WHAT, AND WHAT COMES OF IT, as its card says it. The record files a chain under the
 * institutions of its template that met the roster, and under the ground of its template. For some chains neither is who does the work: the news is filed
 * under the mapmakers, leather goods under the stables, coin under the metalworkers; and a chain that lives on what is brought in is still filed under
 * a ground of the settlement that is worked out. This leaf reads each such chain once more, for every page that prints one (`chainsOnPage.js`):
 *
 *   - `Via` names the institutions here that make or sell what the card says comes of it, and no mine or quarry that is worked out;
 *   - `From` names no ground that is worked out, unless magic keeps it up or the chain is short for want of it, and no ground its institutions don't work;
 *     a ground that stands in for it is named in its place;
 *   - what a card names is made here: no freshwater fish from the sea, no coal where only charcoal is burnt, no stone from a quarry that is
 *     worked out;
 *   - a harvest whose ground is worked out is no harvest, and news that nobody prints or cries is no news: neither has a card.
 *
 * The record is never written. Pure: no randomness, no clock.
 * @enforced-by tests/domain/coherence/slipsEconomyWords.test.js
 */
import { chainWorksResource } from '../facts/chainWorking.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { institutionMatchesProcessor } from '../institutions/processorMatch.js';
import { isDugOut } from './supplyLack.js';
import { magicNoteStanding } from './magicProvisionShown.js';
import { chainOutputsShown, houseMakesGoodNamed } from './tradeListDisplay.js';
import { offerFamiliesOfLabel, townOffersOf } from './townOffers.js';

/** @typedef {Record<string, unknown> & { status?: string, chainId?: string, magicNote?: unknown }} ChainRow */
/** @typedef {{ not?: RegExp, by?: Readonly<Record<string, RegExp>>, sellers?: boolean, cardless?: boolean }} Workers */

/**
 * The chains filed under an institution that does not do the work: `not`, whom the card leaves out where somebody else stands; `by`, who makes a good
 * where the goods' own table names more than belong to this chain; `sellers`, a chain of services, worked by whoever sells them here; `cardless`, no card
 * where nothing comes of it. @type {Readonly<Record<string, Workers>>}
 */
const WORKERS = Object.freeze({
  news_information: { not: /cartograph/i, sellers: true, cardless: true },
  livestock: { not: /cooper|^stable|pack animal/i, by: { 'Preserved foods': /butcher|dairy/i, 'Leather goods': /tann|leather|cobbler/i } },
  tavern_social: { sellers: true },
  animal_husbandry: { not: /merchant guild/i, by: { 'Cavalry mounts': /^stable|beast trainer/i, 'Draft horses': /^stable|beast trainer|pack animal/i, 'Working animals': /^stable|beast trainer|pack animal/i } },
  precious_metals_mining: { by: { 'Coin minting': /\bmint\b/i } },
  fuel: { by: { Coal: /\bmines?\b/i, Charcoal: /charcoal/i, 'Peat fuel': /\bpeat/i } },
  petty_mining: { not: /charcoal/i, by: { Coal: /\bmines?\b/i }, cardless: true },
});
/**
 * WHOSE WORK A CHAIN IS BY ITS NATURE. The templates file a chain under stand-ins too: a caravan's post for the harbour's dues and the storehouses, an
 * inn for the river's toll, a cooper for the ale. Where an institution whose work it is stands here, the card names it and no stand-in; where none
 * does, the stand-ins are who does it. A row reads the settlement's roster, not the template: the docks load and store, though no template says so.
 * Dues and tolls are taken where the traffic passes: at the quays of a port, at the crossing of a river, at the gate or bridge of a road.
 * @type {Readonly<Record<string, RegExp | Readonly<Record<string, RegExp>>>>}
 */
const BY_NATURE = Object.freeze({
  crossroads_trade: Object.freeze({ port: /^docks?\b|port facilit|^harbou?r|customs/i, river: /\btoll|customs|^docks?\b|port facilit|river ferry/i, road: /\btoll|customs/i }),
  mountain_pass_trade: /\btoll|customs/i,
  warehouse_logistics: /warehouse|storehouse|^docks?\b|port facilit/i,
  brewing: /\bbrew|\bale ?house|maltster/i,
  fishing: /\bfish|salt works/i,
  river_fishing: /\bfish/i,
  reed_marsh: /peat|thatch|wildfowl|\breed|ropemaker|basket/i,
  date_palm_harvest: /farm/i,
  cartography: /cartograph|surveyor/i,
  scholarship: /\bsage|librar|universit|scholar|printing/i,
  alchemy: /alchem/i,
  hospital: /hospital|surgeon/i,
  garrison: /barracks|garrison/i,
  bowyer_fletcher: /bowyer|fletcher/i,
  ceramics_brick: /\bpotter|\bbrick/i,
  wine_spirits: /vintner|wine ?maker|vineyard/i,
  textiles: /weaver|tailor|\bfuller|\bdyer|draper/i,
  herbalism: /apothecar|herbal|warden|grove council/i,
});

/** The chains that are the winning of a ground's own good, and nothing more. */
const HARVESTS = new Set(['reed_marsh', 'forage', 'hunting', 'river_fishing']);
/** The good a chain wins from its ground, beside what is made here of goods brought in: a worked-out ground gives none. @type {Readonly<Record<string, string>>} */
const WON_FROM_THE_GROUND = Object.freeze({ stone: 'Quarried stone', furs_north: 'Furs and pelts', precious_metals_mining: 'Precious metals' });
/** The magic notes that tell of stores, of healing or of goods made without the usual materials, and nothing of the ground (`magicProvisionShown.js`). */
const NOT_OF_THE_GROUND = /stores|remedies|healing|processed goods/i;
/** The states of a chain at work. */
const AT_WORK = new Set(['running', 'operational', 'entrepot', 'vulnerable']);
/** How many outputs a card names. */
export const NAMED = 3;

/** @param {unknown} v @returns {string[]} */
const strings = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** The institutions at work here, by name; a road to a neighbour's is none. @param {unknown} town @returns {Array<{ name: string }>} */
const housesOf = (town) => /** @type {Array<{ name: string }>} */ (liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town))
  .filter((i) => typeof i?.name === 'string' && !/^access to/i.test(i.name)));

/** The first institution that sells what a chain's output names. @param {unknown} town @param {string} good @returns {string[]} all of them */
function sellersOf(town, good) {
  const families = offerFamiliesOfLabel(good);
  return families.length ? townOffersOf(town, { audience: 'owner' }).filter((o) => o.institution && o.families.some((f) => families.includes(f))).map((o) => o.institution) : [];
}

/** @param {ChainRow} chain @param {unknown} town @returns {ChainRow | null} the chain under the institutions that do its work; null where none does and it has no card without */
function underItsWorkers(chain, town) {
  const row = Object.hasOwn(WORKERS, String(chain.chainId)) ? WORKERS[String(chain.chainId)] : null;
  if (!row) return chain;
  const roster = housesOf(town);
  const goods = chainOutputsShown(/** @type {Parameters<typeof chainOutputsShown>[0]} */ (chain), /** @type {Parameters<typeof chainOutputsShown>[1]} */ (town)).slice(0, NAMED);
  const patterns = strings(chain.processingInstitutions);
  const filed = roster.filter((h) => patterns.some((p) => institutionMatchesProcessor(h, p))).map((h) => h.name);
  const kept = filed.filter((name) => !row.not?.test(name));
  const makes = (/** @type {string} */ good, /** @type {string} */ name) => {
    const own = row.by?.[good];
    return own ? own.test(name) : houseMakesGoodNamed(good, name, /** @type {Parameters<typeof houseMakesGoodNamed>[2]} */ (town));
  };
  const added = goods.flatMap((good) => {
    const able = row.sellers ? sellersOf(town, good) : roster.map((h) => h.name).filter((name) => makes(good, name));
    const all = able.length || !row.sellers ? able : roster.map((h) => h.name).filter((name) => makes(good, name) && !row.not?.test(name));
    return all.length === 0 || all.some((name) => kept.includes(name)) ? [] : [all[0]];
  });
  const houses = [...new Set([...kept, ...added])];
  if (houses.length === 0 && row.cardless) return null;
  return houses.length === 0 || (houses.length === filed.length && houses.every((h, i) => h === filed[i])) ? chain : { ...chain, processingInstitutions: houses };
}

/** @param {ChainRow} chain @param {unknown} town @returns {ChainRow} the chain under those whose work it is, where any of them stands here */
function byItsNature(chain, town) {
  const id = String(chain.chainId ?? '');
  if (!Object.hasOwn(BY_NATURE, id)) return chain;
  const row = BY_NATURE[id], access = String(/** @type {{ config?: { tradeRouteAccess?: unknown } | null } | null | undefined} */ (town)?.config?.tradeRouteAccess ?? '');
  const work = row instanceof RegExp ? row : row[access] ?? row.road;
  const theirs = housesOf(town).map((h) => h.name).filter((name) => work.test(name));
  return theirs.length === 0 ? chain : { ...chain, processingInstitutions: theirs };
}

/** A mine or a quarry that is worked out feeds no chain, where somebody else works it. @param {ChainRow} chain @param {unknown} town @returns {ChainRow} */
function withoutTheDugOut(chain, town) {
  const patterns = strings(chain.processingInstitutions);
  const filed = housesOf(town).filter((h) => patterns.some((p) => institutionMatchesProcessor(h, p))).map((h) => h.name);
  const kept = filed.filter((name) => !isDugOut(town, name));
  return kept.length === 0 || kept.length === filed.length ? chain : { ...chain, processingInstitutions: kept };
}

/** @param {ChainRow} chain @param {unknown} town @returns {ChainRow} the chain with what it can yield here, and from where */
function onItsGround(chain, town) {
  const id = String(chain.chainId ?? ''), outputs = strings(chain.outputs), roster = housesOf(town).map((h) => h.name);
  if (id === 'fishing' && chain.resourceKey === 'fishing_grounds' && chain.substituteActive !== true && outputs.includes('Freshwater catch')) return { ...chain, outputs: outputs.filter((o) => o !== 'Freshwater catch') };
  // coal is dug: where nobody digs, or the seams are worked out, the charcoal burner burns wood
  if (id === 'fuel' && (chain.resourceDepleted === true || !roster.some((n) => /\bmines?\b/i.test(n)))) {
    const burnt = outputs.filter((o) => o !== 'Coal');
    const burner = roster.some((n) => /charcoal/i.test(n)), cutter = roster.some((n) => /\bpeat/i.test(n));
    return { ...chain, ...(cutter ? {} : { resource: null }), outputs: [...(burner ? ['Charcoal'] : []), ...burnt] };
  }
  // a brickmaker works no quarry, and a wall quarries nothing
  if (typeof chain.resourceInputKey === 'string' && chain.resourceInputKey
    && !chainWorksResource({ economicState: { activeChains: [{ ...chain, resourceInputAvailable: true, status: 'running' }] } }, chain.resourceInputKey)) {
    return { ...chain, resource: null, outputs: outputs.filter((o) => id !== 'stone' || o !== 'Quarried stone') };
  }
  return chain;
}

/**
 * A chain as its card tells it, or null where it has none.
 * @template {ChainRow} C @param {C} chain a row of `economicState.activeChains` @param {unknown} town the settlement @returns {C | null}
 */
export function chainAsWorkedHere(chain, town) {
  const id = String(chain.chainId ?? ''), sustained = chain.status === 'magically_sustained', note = sustained ? '' : magicNoteStanding(chain, town);
  const dry = chain.resourceDepleted === true && !sustained && chain.substituteActive !== true;
  // where the card says that magic makes up for it, a harvest stands; and the ground is named where it is the ground that magic helps
  const spent = dry && (!note || NOT_OF_THE_GROUND.test(String(chain.magicNote)));
  if (dry && !note && HARVESTS.has(id)) return null;
  const short = chain.status === 'impaired' || ['short', 'stopped'].includes(String(/** @type {{ state?: unknown } | undefined} */ (chain.supply)?.state ?? ''));
  // where another ground of the settlement stands in for the worked-out one, that ground is the source (`chainHouses.js :: chainSourceOf`)
  const stoodIn = chain.resourceDepleted === true && chain.substituteActive === true && chain.resourceInputCondition === 'available';
  let out = underItsWorkers(byItsNature(onItsGround(stoodIn ? { ...chain, resourceCondition: 'absent', resourceDepleted: false } : chain, town), town), town);
  if (!out) return null;
  out = withoutTheDugOut(out, town);
  if (spent && !short && AT_WORK.has(String(chain.status))) {
    const won = Object.hasOwn(WON_FROM_THE_GROUND, id) ? WON_FROM_THE_GROUND[id] : null;
    out = { ...out, resource: null, ...(won ? { outputs: strings(out.outputs).filter((o) => o !== won) } : {}) };
  }
  if (Object.hasOwn(WORKERS, id) && WORKERS[id].cardless && chainOutputsShown(/** @type {Parameters<typeof chainOutputsShown>[0]} */ (out), /** @type {Parameters<typeof chainOutputsShown>[1]} */ (town)).length === 0) return null;
  return /** @type {C} */ (out);
}
