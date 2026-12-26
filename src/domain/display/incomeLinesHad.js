/**
 * domain/display/incomeLinesHad.js: AN INCOME'S LINE THAT LEANS ON THE PLACE'S OWN GOODS, HELD AGAINST THE GOODS. The forge picks "Local ore feeds the smithy, so
 * metalwork here does not depend on the trade route." by one good nearby. The work needs a second: charcoal for the ore, a mine at the coal, salt for the fish, dyes
 * for the cloth. Here every line of the table asks for all of them on the settlement as it stands today, so that it holds at a birth and after every change; where one
 * is bought, short or gone, the plainer line of the same trade stands in its place. Read at print by `economicsCrisisMarks.js :: incomeDescShown`; nothing is stored.
 *
 * Pure: no draw, no clock, no write.
 * @enforced-by tests/domain/coherence/round1EconomyMusts.test.js
 */
import { hadHere, lackedHere } from '../facts/hadHere.js';
import { idOfHouse } from '../facts/supplyStory.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { wareBroughtIn } from '../supply/broughtIn.js';
import { resourceStateOf } from '../supply/resourceState.js';
import {
  ALCHEMIST_SUPPLEMENTS_LINE, REMEDIES_LINE, CLOTH_WORKED_LINE, FISH_EXPORT_LINE, FISH_LANDED_LINE, LOCAL_COAL_LINE, LOCAL_ORE_LINE, METAL_WORKED_LINE, WOOL_LOCAL_LINE, WOOL_LOCAL_WORKED_LINE,
} from './incomeOrdinaryLines.js';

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
/** Something of this name is sold out of the place. @param {Town} town @param {RegExp} name */
const sold = (town, name) => { const out = town?.economicState?.primaryExports; return Array.isArray(out) && out.some((line) => name.test(String(line))); };

/** Each line: the one that stands today, in its own words or in the plainer ones. @type {Readonly<Record<string, (town: Town) => string>>} */
const HELD = Object.freeze({
  [LOCAL_ORE_LINE]: (town) => (hadHere(town, IRON) && hadHere(town, FUEL) ? LOCAL_ORE_LINE : METAL_WORKED_LINE),
  [LOCAL_COAL_LINE]: (town) => (coalDug(town) && !lackedHere(town, FUEL) && wareBroughtIn(town, 'bar_iron') !== null ? LOCAL_COAL_LINE : METAL_WORKED_LINE),
  [WOOL_LOCAL_LINE]: (town) => (!hadHere(town, ['wool']) ? CLOTH_WORKED_LINE : lackedHere(town, ['dyes']) || !sold(town, /cloth|textile|wool/i) ? WOOL_LOCAL_WORKED_LINE : WOOL_LOCAL_LINE),
  [WOOL_LOCAL_WORKED_LINE]: (town) => (hadHere(town, ['wool']) ? WOOL_LOCAL_WORKED_LINE : CLOTH_WORKED_LINE),
  [ALCHEMIST_SUPPLEMENTS_LINE]: (town) => (stands(town, 'alchemist_shop') && !stands(town, 'alchemist_quarter') ? ALCHEMIST_SUPPLEMENTS_LINE : REMEDIES_LINE),
  [FISH_EXPORT_LINE]: (town) => (lackedHere(town, ['salt']) || !sold(town, /\bsalt(?:ed)? fish\b/i) ? FISH_LANDED_LINE : FISH_EXPORT_LINE),
});

/** @template T @param {T} line an income's line @param {unknown} town the settlement as it stands @returns {T | string} */
export const incomeLineHad = (line, town) => (typeof line === 'string' && Object.hasOwn(HELD, line) ? HELD[line](/** @type {Town} */ (town)) : line);
