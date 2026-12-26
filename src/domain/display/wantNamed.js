/**
 * domain/display/wantNamed.js: A PERSON'S GOAL TAKES NO SUPPLY FOR GRANTED THAT THE PAGE LISTS AS WANTING. A goal was dealt while iron came in: "Find a second supplier
 * of iron, so one lost cart cannot stop the work at the smithy." Once the import is taken off, Economics says that iron is needed and not brought in. A birth
 * says such a goal as a want (`generators/people/goals.js`, "the words follow the page's list"); a change leaves the people as they are, so the page's last step
 * (townPrinted.js) says the same goal in the want's own words: the same person, the same house, the same good. Two people never share a wording where another is
 * free. Nothing is written, so the goal is as it was once the good comes in again; what a maker typed stands (townPrinted.js).
 *
 * Under a siege no cart comes and nothing is bought at the market in bulk, and a birth deals no such line there (the table's own `excludes`); where the siege is
 * laid afterwards, the four of them are said in the table's own words for a siege.
 *
 * Pure: no draw, no clock.
 * @enforced-by tests/domain/coherence/round2TradeWants.test.js
 */
import { tradeStoppedHere } from './chainStateShown.js';
import { goodsNeededNotBroughtIn, needListOf } from '../facts/needNotBroughtIn.js';

/** The lines of `data/people/goalFamilies.js` (SUPPLY, dependency) that take a supply for granted, as they stand there. */
export const SUPPLY_TAKEN = Object.freeze({
  short: Object.freeze([
    'Find a second supplier of {resource}, so one lost cart cannot stop the work at {house}.',
    'Lay in a season of {resource} at {house} while it can still be had.',
    'Buy {resource} at the market in bulk this season, while the price is still fair.',
    'Keep {house} working through the season even if the supply of {resource} should fail.',
    'Keep {house} working with whatever {resource} can be found.',
    'Get by at {house} on a smaller supply of {resource}.',
  ]),
  long: Object.freeze([
    'Free {house} from depending on a single source of {resource}.',
    'Secure a steady supply of {resource} for {house} that no one else can cut off.',
    'Own a share in the supply of {resource}, so that nobody can hold {house} to ransom.',
    'Learn to do the work at {house} with half the usual {resource}.',
    'Build up a store of {resource} at {house} large enough to last two bad years.',
    'Never let {house} come to a stop for want of {resource}.',
  ]),
});
/** The lines of the same table's `want`, and what is said where the older line names no house. */
export const WANTED = Object.freeze({
  short: Object.freeze(['Find something to use at {house} in place of {resource}.', 'Gather what {resource} can be found close to home, for use at {house}.']),
  long: Object.freeze(['Find a way to bring {resource} in to {house} and keep it open.', 'Have {resource} brought in for {house} season after season.']),
});
const WANTED_ALONE = Object.freeze(['Find something to use in place of {resource}.']);

/** The first four short lines ask for trade, which a siege stops: what the same table says there. */
const UNDER_SIEGE = Object.freeze(['Keep {house} working with whatever {resource} can be found.', 'Get by at {house} on a smaller supply of {resource}.']);
const UNDER_SIEGE_ALONE = Object.freeze(['Learn who controls the supply of {resource}, and get on good terms with them.']);
const ASKS_TRADE = new Set(SUPPLY_TAKEN.short.slice(0, 4));
/** A price may have turned the end of the line already (`wantOnPrices.js`). */
const FAIR = ', while the price is still fair', DEAR = ', before it costs even more';
/** A dependency's label that names no metal: the ores and metals of the list that it stands for. */
const METAL_ORE = 'metal ore', METALS = /^(?:iron|copper|tin|lead)(?: ore)?s?$/;

const READ = Object.freeze(/** @type {const} */ (['short', 'long']).flatMap((v) => SUPPLY_TAKEN[v].map((line) => Object.freeze({
  v, trade: ASKS_TRADE.has(line), line: new RegExp(`^${line.replace(/\./g, '\\.').replace(FAIR, `(?:${FAIR}|${DEAR})`).replace('{resource}', '(?<good>.+?)').replace('{house}', '(?<house>.+?)')}$`),
}))));

/** @typedef {ReadonlyArray<{ from: string, to: string }>} Wants */

/** @param {unknown} record the settlement @returns {Wants | null} null where no goal takes for granted what is wanting */
export function wantsUnmetOf(record) {
  const people = /** @type {{ npcs?: unknown } | null | undefined} */ (record)?.npcs;
  if (!Array.isArray(people)) return null;
  const goals = people.map((p) => p?.goal ?? {});
  const said = goals.flatMap((goal) => READ.flatMap(({ v, trade, line }) => { const at = typeof goal[v] === 'string' ? line.exec(goal[v]) : null; return at ? [{ v, trade, text: goal[v], good: String(at.groups?.good), house: at.groups?.house }] : []; }));
  if (said.length === 0) return null;
  const siege = tradeStoppedHere(/** @type {Parameters<typeof tradeStoppedHere>[0]} */ (record)), needs = needListOf(record), taken = new Set(goals.flatMap((goal) => [goal.short, goal.long]));
  const wants = [];
  for (const { v, trade, text, good, house } of said) {
    const named = goodsNeededNotBroughtIn(record, good.replace(/ and /g, ' + '), needs).map((x) => x.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase());
    const lacking = named.length === 0 && good.includes(METAL_ORE) && needs.some((x) => METALS.test(x.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase())) ? [METAL_ORE] : named;
    const besieged = siege && trade && lacking.length === 0;
    if (lacking.length === 0 && !besieged) continue;
    const table = besieged ? (house ? UNDER_SIEGE : UNDER_SIEGE_ALONE) : house ? WANTED[v] : WANTED_ALONE;
    const lines = table.map((line) => line.replace('{resource}', besieged ? good : lacking.join(' and ')).replace('{house}', house ?? ''));
    const to = lines.find((line) => !taken.has(line)) ?? lines[0];
    taken.add(to);
    wants.push({ from: text, to });
    if (text.includes(FAIR)) wants.push({ from: text.replace(FAIR, DEAR), to }); // as the card's own step says it where the good is dear
  }
  return wants.length ? wants : null;
}

/** @param {string} text @param {Wants | null} wants @returns {string} */
export const wantNamed = (text, wants) => (wants ?? []).reduce((line, { from, to }) => line.replaceAll(from, to), text);
