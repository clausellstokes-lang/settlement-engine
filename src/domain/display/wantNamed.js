/**
 * domain/display/wantNamed.js: A PERSON'S GOAL TAKES NO SUPPLY FOR GRANTED THAT THE PAGE LISTS AS WANTING. A goal was dealt while iron came in: "Find a second supplier
 * of iron, so one lost cart cannot stop the work at the smithy." Once the import is taken off, Economics says that iron is needed and not brought in. A birth
 * says such a goal as a want (`generators/people/goals.js`, "the words follow the page's list"); a change leaves the people as they are, so the page's last step
 * (townPrinted.js) says the same goal in the want's own words: the same person, the same house, the same good. Two people never share a wording where another is
 * free. Nothing is written, so the goal is as it was once the good comes in again; what a maker typed stands (townPrinted.js).
 *
 * Pure: no draw, no clock.
 * @enforced-by tests/domain/coherence/round2TradeWants.test.js
 */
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

const READ = Object.freeze(/** @type {const} */ (['short', 'long']).flatMap((v) => SUPPLY_TAKEN[v].map((line) => Object.freeze({
  v, line: new RegExp(`^${line.replace(/\./g, '\\.').replace('{resource}', '(?<good>.+?)').replace('{house}', '(?<house>.+?)')}$`),
}))));

/** @typedef {ReadonlyArray<{ from: string, to: string }>} Wants */

/** @param {unknown} record the settlement @returns {Wants | null} null where no goal takes for granted what is wanting */
export function wantsUnmetOf(record) {
  const people = /** @type {{ npcs?: unknown } | null | undefined} */ (record)?.npcs;
  if (!Array.isArray(people)) return null;
  const goals = people.map((p) => p?.goal ?? {});
  const said = goals.flatMap((goal) => READ.flatMap(({ v, line }) => { const at = typeof goal[v] === 'string' ? line.exec(goal[v]) : null; return at ? [{ v, text: goal[v], good: String(at.groups?.good), house: at.groups?.house }] : []; }));
  if (said.length === 0) return null;
  const needs = needListOf(record), taken = new Set(goals.flatMap((goal) => [goal.short, goal.long]));
  const wants = [];
  for (const { v, text, good, house } of said) {
    const lacking = goodsNeededNotBroughtIn(record, good.replace(/ and /g, ' + '), needs).map((x) => x.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase());
    if (lacking.length === 0) continue;
    const lines = (house ? WANTED[v] : WANTED_ALONE).map((line) => line.replace('{resource}', lacking.join(' and ')).replace('{house}', house ?? ''));
    const to = lines.find((line) => !taken.has(line)) ?? lines[0];
    taken.add(to);
    wants.push({ from: text, to });
  }
  return wants.length ? wants : null;
}

/** @param {string} text @param {Wants | null} wants @returns {string} */
export const wantNamed = (text, wants) => (wants ?? []).reduce((line, { from, to }) => line.replaceAll(from, to), text);
