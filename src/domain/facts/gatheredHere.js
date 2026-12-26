/**
 * domain/facts/gatheredHere.js: WHETHER ANYBODY HERE WINS A GOOD OF THE GROUND THAT NO HOUSEHOLD BRINGS HOME (docs/chair/2026-12-25/round-1/economy.md, 3 and 7).
 * A spring, a ruin or a grove nearby puts its goods on the lists of a settlement; where no institution of their trade stands, nobody bottles the water, digs
 * the relics or cuts the wood. The table is `data/groundGatherers.js`; a good without a row is gathered or made as the other tables have it.
 *
 * Read where the lists are settled (`supply/settleTradeLists.js`) and where a page prints them (`display/tradeListDisplay.js`). Pure.
 * @enforced-by tests/domain/coherence/round1EconomyGoods.test.js
 */
import { GATHERER_WORDS, GROUND_GATHERERS } from '../../data/groundGatherers.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { accountMarksOf } from './accountMarks.js';
import { idOfHouse } from './supplyStory.js';

/** The words of a good's workers: an institution of no catalogue (a maker's own, "Bathhouse of Oren") is read by them, each whole or in the plural. @param {ReadonlySet<string>} ids @param {unknown} name */
const tradeInName = (ids, name) => { const words = new Set(String(name ?? '').toLowerCase().split(/[^a-z]+/)); return [...ids].some((id) => (GATHERER_WORDS[id] ?? []).some((word) => words.has(word) || words.has(`${word}s`))); };
/** @type {ReadonlyMap<string, ReadonlySet<string>>} */
const GATHERERS = new Map(Object.entries(GROUND_GATHERERS).map(([good, ids]) => [good.toLowerCase(), new Set(ids)]));

/**
 * @param {unknown} settlement @param {string} good its name, whatever marks follow it
 * @param {{ atWork?: boolean }} [options] atWork: an institution that stands still for want of something gathers nothing either; for what a page says today
 * @returns {boolean} false only where the table names who gathers it and none of them stands here
 */
export function gatheredHere(settlement, good, { atWork = false } = {}) {
  const name = good.toLowerCase().replace(/\s*\((?:transit|naval route only|taxed by occupation)\)/g, '').trim();
  const ids = GATHERERS.get(name);
  if (!ids) return true;
  const idle = atWork ? new Set((accountMarksOf(settlement) || []).filter(({ state }) => state === 'stopped').map(({ house }) => house)) : null;
  return liveInstitutions(/** @type {Parameters<typeof liveInstitutions>[0]} */ (settlement)).some((house) => { const id = idOfHouse(house); return (id ? ids.has(id) : tradeInName(ids, house?.name)) && !idle?.has(String(house?.name)); });
}
