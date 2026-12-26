/**
 * domain/display/incomeLinesHad.js: AN INCOME'S LINE THAT LEANS ON THE PLACE'S OWN GOODS, HELD AGAINST THE GOODS. The forge picks "Local ore feeds the smithy, so
 * metalwork here does not depend on the trade route." by one good nearby. The work needs a second: charcoal for the ore, a mine at the coal, salt for the fish, dyes
 * for the cloth, a standing wood and a saw for the planks, a quarry at work for the stone. Here every line of the table asks for all of them on the settlement as it stands today, so that it holds at a birth and after every change; where one
 * is bought, short or gone, the plainer line of the same trade stands in its place. Read at print by `economicsCrisisMarks.js :: incomeDescShown`,
 * after `incomeSoldAway.js` has asked the exports; nothing is stored.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyMusts.test.js
 */
import { SUPPLY_GROUNDS } from '../../data/supplyRecipes.js';
import { accountMarksOf } from '../facts/accountMarks.js';
import { hadHere, lackedHere } from '../facts/hadHere.js';
import { idOfHouse } from '../facts/supplyStory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { wareBroughtIn } from '../supply/broughtIn.js';
import { resourceStateOf } from '../supply/resourceState.js';
import {
  ALCHEMIST_SUPPLEMENTS_LINE, REMEDIES_LINE, CLOTH_WORKED_LINE, FISH_EXPORT_LINE, FISH_LANDED_LINE, LOCAL_COAL_LINE, LOCAL_ORE_LINE, METAL_WORKED_LINE, QUARRY_LINE,
  QUARRY_OWN_LINE, TIMBER_BOUGHT_LINE, TIMBER_LINE, TIMBER_MANAGED_LINE, TIMBER_PLAIN_LINE, TIMBER_SAWN_LINE, TIMBER_SHORT_LINE, WOOL_LOCAL_LINE, WOOL_LOCAL_WORKED_LINE,
} from './incomeOrdinaryLines.js';
import { TIMBER_SOLD_HERE_LINE, soldAwayLine } from './incomeSoldAway.js';
import { exportsAsPrinted } from './tradeListDisplay.js';

/** @typedef {{ config?: Record<string, unknown> | null, economicState?: { primaryExports?: unknown } | null, institutions?: unknown } | null | undefined} Town */

const IRON = Object.freeze(['bar_iron', 'iron_ore']), FUEL = Object.freeze(['charcoal', 'coal']);

/** Who digs coal, by the catalogue's ids. */
const MINES = new Set(['mine', 'mine_open_cast']);

/** Coal is dug here: it lies here, it is not worked out, and a mine stands. @param {Town} town */
const coalDug = (town) => {
  const near = town?.config?.nearbyResources;
  return Array.isArray(near) && near.includes('coal_deposits') && resourceStateOf(town?.config, 'coal_deposits') !== 'depleted'
    && liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)).some((i) => MINES.has(idOfHouse(i)));
};
/** An institution stands here. @param {Town} town @param {string} id the catalogue's */
const stands = (town, id) => liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)).some((i) => idOfHouse(i) === id);

/** One of these institutions stands here and has not stopped. @param {Town} town @param {ReadonlySet<string>} ids */
const atWork = (town, ids) => {
  const idle = new Set((accountMarksOf(town) || []).filter(({ state }) => state === 'stopped').map(({ house }) => house));
  return liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (town)).some((i) => ids.has(String(idOfHouse(i))) && !idle.has(String(i?.name)));
};
const SAWMILLS = new Set(['sawmill', 'sawmill_commercial']), QUARRIES = new Set(['stone_quarry']);

/** A ground here still gives the good: it lies here, and it is not worked out. @param {Town} town @param {string} good */
const groundGives = (town, good) => {
  const near = town?.config?.nearbyResources, grounds = /** @type {Record<string, { gives?: ReadonlyArray<string> }>} */ (SUPPLY_GROUNDS);
  return Array.isArray(near) && near.some((key) => (grounds[key]?.gives ?? []).includes(good) && resourceStateOf(town?.config, key) !== 'depleted');
};

/** A line on the timber of the place: it is short, or no wood here gives it, or nobody saws it. @param {Town} town @param {string} line @param {boolean} [sawn] */
const timberSaid = (town, line, sawn = false) => {
  if (sawn && lackedHere(town, ['timber'])) return TIMBER_SHORT_LINE;
  if (!groundGives(town, 'timber')) return wareBroughtIn(town, 'timber') !== null ? TIMBER_BOUGHT_LINE : line;
  return !sawn || atWork(town, SAWMILLS) ? line : line === TIMBER_LINE ? TIMBER_MANAGED_LINE : String(soldAwayHere(TIMBER_PLAIN_LINE, town));
};

/** A line on the stone that is sold: no line where no quarry works, and no steady income where the stone is worked out or lacked. @param {Town} town */
const quarrySaid = (town) => {
  if (!atWork(town, QUARRIES)) return '';
  return groundGives(town, 'stone') && !lackedHere(town, ['stone', 'cut_stone']) ? QUARRY_LINE : QUARRY_OWN_LINE;
};

/** Stone stands among the exports the page prints. @param {Town} town */
const stoneSold = (town) => Array.isArray(town?.economicState?.primaryExports) && soldAwayHere(QUARRY_LINE, town) === QUARRY_LINE;

/** Each line: the one that stands today, in its own words or in the plainer ones. @type {Readonly<Record<string, (town: Town) => string>>} */
const HELD = Object.freeze({
  [LOCAL_ORE_LINE]: (town) => (hadHere(town, IRON) && wareBroughtIn(town, 'bar_iron') === null && hadHere(town, FUEL) ? LOCAL_ORE_LINE : METAL_WORKED_LINE),
  [LOCAL_COAL_LINE]: (town) => (coalDug(town) && !lackedHere(town, FUEL) && wareBroughtIn(town, 'bar_iron') !== null ? LOCAL_COAL_LINE : METAL_WORKED_LINE),
  [WOOL_LOCAL_LINE]: (town) => (!hadHere(town, ['wool']) ? CLOTH_WORKED_LINE : lackedHere(town, ['dyes']) ? WOOL_LOCAL_WORKED_LINE : WOOL_LOCAL_LINE),
  [WOOL_LOCAL_WORKED_LINE]: (town) => (hadHere(town, ['wool']) ? WOOL_LOCAL_WORKED_LINE : CLOTH_WORKED_LINE),
  [ALCHEMIST_SUPPLEMENTS_LINE]: (town) => (stands(town, 'alchemist_shop') && !stands(town, 'alchemist_quarter') ? ALCHEMIST_SUPPLEMENTS_LINE : REMEDIES_LINE),
  [TIMBER_LINE]: (town) => timberSaid(town, TIMBER_LINE, true),
  [TIMBER_SAWN_LINE]: (town) => timberSaid(town, TIMBER_SAWN_LINE, true),
  [TIMBER_MANAGED_LINE]: (town) => timberSaid(town, TIMBER_MANAGED_LINE),
  [TIMBER_PLAIN_LINE]: (town) => timberSaid(town, TIMBER_PLAIN_LINE),
  [TIMBER_SOLD_HERE_LINE]: (town) => timberSaid(town, TIMBER_SOLD_HERE_LINE),
  [QUARRY_LINE]: quarrySaid,
  [QUARRY_OWN_LINE]: (town) => (stoneSold(town) ? quarrySaid(town) : atWork(town, QUARRIES) ? QUARRY_OWN_LINE : ''),
  [FISH_EXPORT_LINE]: (town) => (lackedHere(town, ['salt']) ? FISH_LANDED_LINE : FISH_EXPORT_LINE),
});

/** @template T @param {T} line an income's line @param {unknown} town the settlement as it stands @returns {T | string} */
export const incomeLineHad = (line, town) => (typeof line === 'string' && Object.hasOwn(HELD, line) ? HELD[line](/** @type {Town} */ (town)) : line);

/** A line that says a good is sold away, asked of the exports the page prints; a record that holds no list is asked nothing. @param {unknown} desc @param {unknown} town @returns {unknown} */
export function soldAwayHere(desc, town) {
  const s = /** @type {Parameters<typeof exportsAsPrinted>[0]} */ (town);
  return Array.isArray(s?.economicState?.primaryExports) ? soldAwayLine(desc, () => exportsAsPrinted(s, { audience: 'owner' })) : desc;
}
