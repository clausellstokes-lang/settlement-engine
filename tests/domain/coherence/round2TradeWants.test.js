/**
 * tests/domain/coherence/round2TradeWants.test.js: A GOAL TAKES NO SUPPLY FOR GRANTED THAT ECONOMICS LISTS AS WANTING. Settlements as the forge button sends them; an
 * import is then taken off through the one door. Every goal is read as the page prints it, beside the list "Needed, and not brought in". The words alone change: the
 * people keep the goal their record holds, the maker's own words stand, and with the import back the page reads as before.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { GOAL_FAMILY_LINES } from '../../../src/data/people/goalFamilies.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { keepAsTyped, letPageGo, townPrinted } from '../../../src/domain/display/townPrinted.js';
import { npcGoalShownOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { SUPPLY_TAKEN, WANTED } from '../../../src/domain/display/wantNamed.js';
import { goodsNeededNotBroughtIn, needListOf } from '../../../src/domain/facts/needNotBroughtIn.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { button } from '../../helpers/round2Trade.js';

/** What no birth under a siege is dealt: the table's own `excludes`. */
const ASKS_TRADE = /^(?:Find a second supplier of|Lay in a season of|Buy .+ at the market in bulk this season|Keep .+ working through the season even if the supply of)/;

vi.unmock('../../../src/domain/display/townPrinted.js');

const SIZES = ['hamlet', 'village', 'town', 'city', 'metropolis'];
const VANTAGES = /** @type {const} */ (['short', 'long']);
const TAKEN = VANTAGES.flatMap((v) => SUPPLY_TAKEN[v]).map((line) => new RegExp(`^${line.replace(/\./g, '\\.').replace('{resource}', '(?<good>.+?)').replace('{house}', '.+?')}$`));
/** @type {Array<{ seed: string, label: string, was: any, s: any }>} */ const changed = [];
/** @type {Array<{ seed: string, was: any, s: any }>} */ const besieged = [];

/** The goals of a page as it prints them. @param {any} s @returns {string[]} */
function goalsPrinted(s) {
  keepAsTyped(s);
  try { return s.npcs.flatMap((/** @type {any} */ p) => { const { goal } = npcGoalShownOf(s, p); return VANTAGES.map((v) => String(townPrinted(goal?.[v] ?? ''))); }); } finally { letPageGo(s); }
}
/** The goals that lean on a supply of what the list says is wanting. @param {any} s @param {string[]} goals */
function denied(s, goals) {
  const needs = needListOf(s);
  return goals.filter((goal) => { const good = TAKEN.map((line) => line.exec(goal)?.groups?.good).find(Boolean); return good && (goodsNeededNotBroughtIn(s, good.replace(/ and /g, ' + '), needs).length > 0 || (/metal ore/.test(good) && needs.some((need) => /^(?:iron|copper|tin)(?: ore)?$/i.test(need)))); });
}

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (let i = 0; i < 40; i += 1) {
    const seed = `goal-want-${i}`, was = /** @type {any} */ (generateSettlementPipeline(birthConfig(/** @type {never} */ (button(SIZES[i % SIZES.length]))), null, { seed, customContent: {} }));
    const imports = (was.economicState.primaryImports ?? []).map((/** @type {any} */ x) => x.label ?? x.name ?? x);
    for (const label of imports.filter((/** @type {string} */ x) => /iron|grain|flour|salt|timber|wool/i.test(x)).slice(0, 2)) {
      const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: was }, { kind: 'remove-import', label }));
      if (r.ok) changed.push({ seed, label, was, s: r.town.settlement });
    }
    const siege = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: was }, { kind: 'add-crisis', type: 'under_siege' }));
    if (siege.ok) besieged.push({ seed, was, s: siege.town.settlement });
  }
}, 180000);

describe('a goal and the list of what is wanting', () => {
  test('the changes bring the case, and no page prints it', () => {
    expect(changed.filter(({ s }) => denied(s, s.npcs.flatMap((/** @type {any} */ p) => [p.goal?.short ?? '', p.goal?.long ?? ''])).length > 0).length).toBeGreaterThan(5);
    expect(changed.flatMap(({ seed, label, s }) => denied(s, goalsPrinted(s)).map((goal) => `${seed}, ${label}: ${goal}`))).toEqual([]);
  });

  test('no other goal moves by it, and none is empty', () => {
    for (const { s } of changed) {
      const stored = s.npcs.flatMap((/** @type {any} */ p) => [p.goal?.short ?? '', p.goal?.long ?? '']), wanting = new Set(denied(s, stored));
      const shown = s.npcs.flatMap((/** @type {any} */ p) => { const { goal } = npcGoalShownOf(s, p); return [goal?.short ?? '', goal?.long ?? '']; });
      goalsPrinted(s).forEach((goal, i) => { expect(goal).not.toMatch(/undefined|\{/); if (!wanting.has(stored[i])) expect(goal).toBe(townPrinted(shown[i])); });
    }
  });

  test('under a siege laid afterwards nobody plans on carts and the market', () => {
    const plans = besieged.map(({ s }) => goalsPrinted(s).filter((goal) => ASKS_TRADE.test(goal)));
    expect(besieged.some(({ s }) => s.npcs.some((/** @type {any} */ p) => ASKS_TRADE.test(p.goal?.short ?? '')))).toBe(true);
    expect(plans.flat()).toEqual([]);
  });

  test('what the maker typed stands', () => {
    const one = /** @type {any} */ (structuredClone(changed.find(({ s }) => denied(s, s.npcs.map((/** @type {any} */ p) => p.goal?.short ?? '')).length > 0)?.s));
    const person = one.npcs.find((/** @type {any} */ p) => denied(one, [p.goal?.short ?? '']).length > 0), words = person.goal.short;
    person._userEdits = { ...person._userEdits, goal: { value: { ...person.goal } } };
    expect(goalsPrinted(one)).toContain(townPrinted(words));
  });

  test('the lines are those of the goals\' own table', () => {
    const { dependency, want } = GOAL_FAMILY_LINES.SUPPLY;
    const said = (/** @type {any} */ cell) => cell.map((/** @type {any} */ x) => (typeof x === 'string' ? x : x.line ?? x.text));
    for (const v of VANTAGES) {
      expect(said(dependency[v]).filter((/** @type {string} */ x) => !x.startsWith('Learn who controls'))).toEqual([...SUPPLY_TAKEN[v]]);
      expect(said(want[v])).toEqual([...WANTED[v]]);
    }
  });
});
