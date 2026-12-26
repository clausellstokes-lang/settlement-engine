/**
 * domain/display/chainNeedShown.js — WHAT A CHAIN CARD SAYS A NEED DOES (W2-C-LEAVES-6 item 6, 2026-11-14; the round-three
 * cut's #920, #1044, #1047, #1049: "Needs Iron + fuel · affects: law enforcement, patrol, investigation", a chip row of
 * the model's own need label and service keys; the first leaves lane's #1152: the bowyer's card carrying the craft
 * guilds' need for fine jewellery).
 *
 * RULED (the chair, 2026-11-13): ONE plain sentence of consequence, naming only services the town's own roster holds;
 * nothing printed where nothing the town has depends on the need; and (23:40 UTC) a card states a need only where it is
 * the need of a house WHOSE TRADE IS THAT CHAIN'S (`tradeListDisplay.js :: houseDoesChainsWork`, the goods pills' reading
 * of a chain's houses). The record is not touched (`chain.dependency`, written by `computeActiveChains.js` from
 * `economicState.tradeDependencies`); this leaf reads it:
 *   · the house: the dependency's own house, standing on the live roster (`facts/institutions.js ::
 *     liveInstitutionNames`), never a road to a neighbour's (`ACCESS_ONLY`), and one that does this chain's work;
 *   · the services: that house's own (`dependency.affectedServices`, its row of `data/economicData.js ::
 *     TRADE_DEPENDENCY_NEEDS`), the first three, as the card printed them;
 *   · the goods: the parts of the need the record's imports bring (`importsAsPrinted(s).arriving`, matched as a need is,
 *     `needMetBy`; by its wares where the record keeps an account of goods, and nothing where the house is stopped for want of one); a part that is no good (trade access, capital, a harbour, water power, knowledge, a ley line) or that
 *     the record does not import is not said to come in; where no part is left, nothing is printed;
 *   · the consequence, by the town's state, said of the supply and never of how far the services fall (the record's
 *     "Operating at minimal capacity or shut down" is one word for every house, a cathedral's stone and a tavern's grain
 *     alike): under a siege in force (`chainStateShown.js :: tradeStoppedHere`, the siege's own note "The siege has cut
 *     every road in") the goods come from outside and the siege has cut them off (no present "brought in", W2-C-LEAVES-3
 *     #169); on an isolated route (`economicState.tradeAccess`) the record's own reading of the need decides: met by
 *     magic (its severity not critical: the generator's "teleportation imports replace road access") or run on stores
 *     ("running on existing stockpiles only"); else the goods are brought in, and a siege, a closed road or a blockade
 *     would cut them off (the record's "Siege, road closure, or blockade would impair operations").
 *
 * Pure: no randomness, no clock, no write.
 */
import { ACCESS_ONLY, liveInstitutionNames } from '../facts/institutions.js';
import { arrivingOf, houseDoesChainsWork, needMetBy } from './tradeListDisplay.js';
import { tradeStoppedHere } from './chainStateShown.js';
import { minorRoutesReach } from '../facts/tradeReach.js'; // BAR6-MARKS (CN1): the poor road an isolated place still has
import { filterDeclared, lineText } from '../facts/drawDeclared.js';
import { factsOf } from '../facts/factsOf.js';
import { defenceKeepsService } from '../facts/defence.js';
import { resolveSettlementCulture } from '../resolveCulture.js'; import { greatHouseWord } from './churchWordCultures.js';
import { liveHouseOf } from '../facts/presence.js';
import { hasGoodsAccount } from '../fortune/fortuneLaw.js';
import { rowMarkText } from './supplyShown.js';
import { storedStopped } from './crisisStoppedRow.js';
import { bringsWareOf, namesTakenOff } from '../supply/goodsTownInputs.js';

/**
 * CL-2 (the chair's ruling of 2026-12-05 on the owner's word; M1-CULTURE-LEAKS.md S2): A NEED'S SERVICE LABEL FOLLOWS THE TOWN'S
 * CULTURE. In a town that names one (since the slip 248 of 2026-12-25 in all of them, whose great house prints "Great temple") a church word in
 * the stored label prints the house-name seam's own word for that house (`institutionDisplayName.js`: "Cathedral (10,000+
 * only)" -> "Great temple"; the Celtic "Great sanctuary" by `churchWordCultures.js :: greatHouseWord`). A record that names no culture prints the label as stored. Read at print; nothing stored moves.
 */
/**
 * A chain need's service label as this town prints it. @param {string} service the stored label
 * @param {Parameters<typeof resolveSettlementCulture>[0]} record @returns {string}
 */
export function chainServiceShown(service, record) {
  // the walls of a place made smaller defend no city (round 2 of 2026-12-25, road.md class 3)
  if (service.toLowerCase() === 'city defence' && !['city', 'metropolis'].includes(String(/** @type {{ tier?: unknown } | null | undefined} */ (record)?.tier))) return 'defence';
  return resolveSettlementCulture(record) == null || service.toLowerCase() !== 'cathedral repairs' ? service : `${greatHouseWord(record)} repairs`;
}

/** The parts of a need label that are no good a cart or a ship brings in. */
const NOT_BROUGHT = /\btrade access\b|\bcapital\b|\bharbou?r\b|\bwater power\b|\bknowledge\b|\bley lines?\b/i;

/** @param {ReadonlyArray<string>} xs @param {string} last the last joining word @returns {string} */
const listed = (xs, last) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${last} ${xs[xs.length - 1]}`);

/**
 * The need's goods the record brings in, in plain words ("Iron + fuel" → ["iron"] where only iron is imported; "Wool /
 * flax" → ["wool or flax"]; "Timber/rags (paper)" → ["timber or rags for paper"]).
 * A settlement that keeps an account of goods is asked by its wares (supply/goodsTownInputs.js :: bringsWareOf): "stone" is not met by gemstones, nor
 * precious metals by iron. Only for a part that names no ware are the words compared as before, and whole words then.
 * @param {string} need the dependency's need label @param {ReadonlyArray<string>} arriving the imports as printed @param {string | null} house whose need it is, where the record keeps an account
 * @param {(good: string) => boolean} takenOff whether the maker took it off the imports, though something made of it still comes @returns {string[]}
 */
function goodsBroughtIn(need, arriving, house, takenOff) {
  /** @param {string} p @param {string} imp */
  const byWord = (p, imp) => { const [word] = p.toLowerCase().split(/[\s/]/); return house ? imp.toLowerCase().split(/[^a-z]+/).includes(word) : imp.toLowerCase().includes(word); };
  /** @param {string} p @param {string} imp */
  const met = (p, imp) => (house ? bringsWareOf(p, imp, house) : null) ?? (needMetBy(p, imp) || byWord(p, imp));
  return need.split(/\s*\+\s*/).map((p) => p.trim()).filter((p) => p && !NOT_BROUGHT.test(p))
    .map((p) => (takenOff(p) ? p.split(/\s*\/\s*|\s+or\s+/).filter((one) => !takenOff(one)).join(' / ') : p))
    .filter((p) => p && arriving.some((imp) => met(p, imp)))
    .map((p) => p.toLowerCase().replace(/\s*\/\s*/g, ' or ').replace(/\s*\(([^)]*)\)/g, ' for $1'));
}

/**
 * The card's one sentence of consequence for its need, or '' where it states none.
 * @param {unknown} chain one of `economicState.activeChains`
 * @param {unknown} record the settlement record
 * @param {boolean} [first] whether this is the first card of the page to state a need: the shared clause of the calm and
 *   the isolated forms prints there only (X-50, BOILERPLATE ONCE: the record gives every need of a town the same impact)
 * @returns {string}
 */
export function chainNeedLine(chain, record, first = true) {
  const c = /** @type {{ processingInstitutions?: unknown, dependency?: { institution?: unknown, resource?: unknown, severity?: unknown, affectedServices?: unknown } | null } | null} */ (
    chain && typeof chain === 'object' ? chain : null);
  const dep = c?.dependency;
  if (!dep || !record || typeof record !== 'object') return '';
  const house = String(dep.institution ?? '');
  if (!house || ACCESS_ONLY.test(house) || !liveInstitutionNames(/** @type {Parameters<typeof liveInstitutionNames>[0]} */ (record)).includes(house)) return '';
  if (!houseDoesChainsWork(c, house)) return '';
  const account = hasGoodsAccount(/** @type {object} */ (record));
  if (account && storedStopped(record, house)) return ''; // nothing it needs comes in: its mark says so
  // TAIL-DISPLAY-ECON-2 (12560, 12562): a service the town has no house for is not named: "gate control" only where a
  // gate stands; the watch's other work stays. TAIL-CLOSE-SRC-2: the home answers it (`facts/defence.js ::
  // defenceKeepsService`, over the one reader of the defence atoms), and its gate is the law: a palisade alone keeps none.
  const services = (Array.isArray(dep.affectedServices) ? dep.affectedServices : []).filter((x) => typeof x === 'string' && x.trim()).slice(0, 3).map(String)
    .filter((x) => defenceKeepsService(/** @type {Parameters<typeof defenceKeepsService>[0]} */ (record), x))
    .map((x) => chainServiceShown(x, /** @type {Parameters<typeof chainServiceShown>[1]} */ (record))); // CL-2
  if (services.length === 0) return '';
  const r = /** @type {{ name?: unknown, config?: { customTradeGoods?: Record<string, unknown> } | null, economicState?: { tradeAccess?: unknown, primaryImports?: unknown } | null }} */ (record);
  const force = forceOfRounds(house, dep.affectedServices);
  const goods = goodsBroughtIn(String(dep.resource ?? ''), arrivingOf(/** @type {Parameters<typeof arrivingOf>[0]} */ (record)), account ? house : null, (good) => namesTakenOff(good, r.config, r.economicState?.primaryImports)).filter((x) => x !== 'fuel' || !FORCE_HOUSE.test(house)); // the arrivals alone: a page asks this once a card, and the needs are dear
  if (goods.length === 0) return '';
  // Row 568: a service that already joins two ("bread and pastry") is opened before the list is joined, so it says "and" once.
  const svcs = force ? `the arms and gear of the ${force}` : listed(services.flatMap((x) => (services.length > 1 ? x.split(/ and /) : x)), 'and'), Svcs = svcs.charAt(0).toUpperCase() + svcs.slice(1);
  const name = typeof r.name === 'string' && r.name ? r.name : 'the town';
  if (tradeStoppedHere(record)) {
    // where the settlement keeps an account of goods, an institution that has all it needs has lost nothing to the siege
    const row = account ? liveHouseOf(record, house) : null;
    if (row && !rowMarkText(record, 'house', row)) return '';
    // W2-C-LEAVES-9 (the chair's ruling of 2026-11-14 05:28 (1)): the siege form names the siege, so it is DECLARED through
    // the list door: it prints only where the vocabulary's own reader holds a siege in force (the same home
    // `tradeStoppedHere` reads, `crisisOf`), byte-identical wherever it printed.
    const [siege] = filterDeclared([{ text: `${Svcs} here depend on ${listed(goods, 'and')} from outside, which the siege has cut off.`,
      needs: ['crisis: under_siege'] }], { facts: () => factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (record)), poolId: 'chainNeedShown:siege', surface: 'economics', drawKind: 'A' });
    return siege ? lineText(siege) : '';
  }
  if (r.economicState?.tradeAccess === 'isolated') {
    // BAR6-MARKS under RULING CN1 (the chair, 2026-11-16; vetoable by the owner; RECORD's 9d.isolated): an isolated village or
    // larger still has a poor road where no siege cuts it (`facts/tradeReach.js :: minorRoutesReach`, the food balance's own
    // minor-route rates): there the goods come in late by the minor roads; "no trade road reaches" is kept for the
    // thorp, the hamlet and the siege
    const cfg = /** @type {{ config?: { tradeRouteAccess?: unknown } | null, tier?: unknown }} */ (record);
    if (minorRoutesReach({ route: cfg.config?.tradeRouteAccess, tier: cfg.tier, siege: tradeStoppedHere(record) })) {
      return dep.severity === 'critical'
        ? `${Svcs} here depend on ${listed(goods, 'and')} brought in late by the minor roads.`
        : `${Svcs} here depend on ${listed(goods, 'and')} brought in by magic, or late by the minor roads.`;
    }
    return dep.severity === 'critical'
      ? `${Svcs} here run on stored ${listed(goods, 'and')}${first ? `: no trade road reaches ${name}` : ''}.`
      : `${Svcs} here depend on ${listed(goods, 'and')} brought in by magic${first ? `: no trade road reaches ${name}` : ''}.`;
  }
  // BAR2-LABELS-2 (LB6, C26982): food "brought in" only where the food record brings food in (`foodSecurity.importPct`):
  // where it is 0, all the town eats is grown here and its grain or livestock is no need from outside.
  const calm = foodBroughtIn(record) ? goods : goods.filter((g) => !FOOD_GOOD.test(g));
  if (calm.length === 0) return '';
  return `${Svcs} here depend on ${listed(calm, 'and')} brought in${first ? ', which a siege, a closed road or a blockade would cut off' : ''}.`;
}

/**
 * SLIPS (195, 299): WHAT A ROUND NEEDS. A watch or a militia walks its rounds without iron or fuel; what comes in for it is the
 * iron of its arms and gear, so the sentence names those, and fuel for a forge somewhere else is not said of it.
 * @param {string} house @param {unknown} services the house's own service keys @returns {'watch' | 'militia' | null}
 */
function forceOfRounds(house, services) {
  if (!(Array.isArray(services) ? services : []).some((x) => /patrol|law enforcement|investigation/i.test(String(x)))) return null;
  return /watch/i.test(house) ? 'watch' : /militia|levy/i.test(house) ? 'militia' : null;
}

/** The houses of people under arms: a forge burns fuel, and they do not. */
const FORCE_HOUSE = /watch|militia|levy|garrison|barracks|citadel/i;

/** The need's goods that are food (the census's 720: "grain", "livestock or game"). */
const FOOD_GOOD = /^(?:grain|livestock|game|fish|flour|meat)\b/;

/**
 * Does the food record bring food in (BAR2-LABELS-2 LB6): `economicState.foodSecurity.importPct` above 0, or not stated.
 * @param {unknown} record @returns {boolean}
 */
function foodBroughtIn(record) {
  const pct = /** @type {{ economicState?: { foodSecurity?: { importPct?: unknown } | null } | null }} */ (record).economicState?.foodSecurity?.importPct;
  return typeof pct !== 'number' || pct > 0;
}
