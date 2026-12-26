/**
 * domain/display/incomeLineOfPlace.js: AN INCOME'S LINE NAMES A HOUSE, A STALL, A FERRY OR A GATE ONLY WHERE IT STANDS (ROUND 2, trade 7). Each of these lines
 * is written for a place that has all it lists (`generators/economy/economicState.js`). The page asks the live roster for each thing on the list and leaves
 * out what does not stand; the record keeps its line, so a settlement saved before, and one whose houses were changed, are said right as well.
 *
 *   incomeLineOfPlace(town, desc)   the line as the page prints it; any other line as it came
 *
 * Pure: no draw, no write. A line its maker wrote never comes here (`economicsCrisisMarks.js :: incomeDescShown`).
 * @enforced-by tests/domain/coherence/round2TradeIncomes.test.js
 */
import { hasMarketInstitution } from '../facts/market.js';
import { idOfHouse } from '../facts/supplyStory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';

/** The houses each thing on a list is, by catalogue id. */
const PUBLIC_BUILDINGS = Object.freeze(['town_hall', 'city_hall', 'courthouse', 'multiple_courthouses', 'multiple_court_buildings', 'palace_government_complex', 'royal_seat']);
const DISTRICT_MARKETS = Object.freeze(['district_markets_5_10', 'multiple_market_squares']);
const FERRIES = Object.freeze(['river_ferry']);
const WHARVES = Object.freeze(['docks_port_facilities']);
const LODGINGS = Object.freeze(['wayside_inn', 'travelers_inn', 'inn_multiple', 'coaching_inn', 'inns_and_taverns_district', 'caravanserai', 'waystation', 'monastery_or_friary', 'multiple_monasteries', 'major_monasteries_5_10']);
const GRAVES_ALONE = Object.freeze(['graveyard', 'burial_ground', 'parish_burial_grounds', 'burial_grounds_and_charnel_house', 'cemetery_network']);
const CLERGY = Object.freeze(['parish_church', 'parish_churches_2_5', 'parish_churches_10_30', 'parish_churches_50_100', 'priest_resident', 'monastery_or_friary', 'multiple_monasteries', 'major_monasteries_5_10',
  'cathedral_10_000_only', 'great_cathedral', 'wayside_shrine']);

/** @param {ReadonlyArray<string>} things @returns {string} "a", "a and b", "a, b, and c", as these lines list them */
const listed = (things) => (things.length < 3 ? things.join(' and ') : `${things.slice(0, -1).join(', ')}, and ${things[things.length - 1]}`);
const capital = (/** @type {string} */ text) => text.charAt(0).toUpperCase() + text.slice(1);

/** @typedef {{ has: (ids: ReadonlyArray<string>) => boolean, market: boolean }} Stands */
/** The lines, each with what it says of a place. @type {ReadonlyArray<{ re: RegExp, say: (m: RegExpExecArray, at: Stands) => string }>} */
const LINES = Object.freeze([
  { re: /^Ground rents on public buildings, stalls, and house plots (.+)$/,
    say: (m, at) => `Ground rents on ${listed([...(at.has(PUBLIC_BUILDINGS) ? ['public buildings'] : []), ...(at.market ? ['stalls'] : []), 'house plots'])} ${m[1]}` },
  { re: /^Duties on goods sold in each district\b(.*)$/,
    say: (m, at) => (at.has(DISTRICT_MARKETS) || !at.market ? m[0] : `Duties on goods sold at the market${m[1]}`) },
  { re: /^Tolls on river traffic, dock fees, and ferry rights\.$/,
    say: (_m, at) => `${capital(listed(['tolls on river traffic', ...(at.has(WHARVES) ? ['dock fees'] : []), ...(at.has(FERRIES) ? ['ferry rights'] : [])]))}.` },
  { re: /^Tithes, offerings, and fees for burials and sacraments, taken by the clergy here\.$/,
    say: (m, at) => (!at.has(CLERGY) && at.has(GRAVES_ALONE) ? 'Offerings, and fees for burials.' : m[0]) },
  { re: /^Offerings from pilgrims, and what they spend here on lodging, relics, and other goods\.$/,
    say: (m, at) => (at.has(LODGINGS) ? m[0] : 'Offerings from pilgrims, and what they spend here on relics and other goods.') },
]);

/**
 * @template T @param {unknown} town the settlement as the page holds it @param {T} desc @returns {T}
 */
export function incomeLineOfPlace(town, desc) {
  if (typeof desc !== 'string' || !town || typeof town !== 'object') return desc;
  for (const { re, say } of LINES) {
    const m = re.exec(desc);
    if (!m) continue;
    const houses = liveInstitutions(/** @type {any} */ (town));
    const ids = new Set(houses.map((h) => idOfHouse(/** @type {any} */ (h))));
    const out = say(m, { has: (list) => list.some((id) => ids.has(id)), market: hasMarketInstitution(/** @type {any} */ (houses)) });
    return /** @type {T} */ (/** @type {unknown} */ (out));
  }
  return desc;
}
