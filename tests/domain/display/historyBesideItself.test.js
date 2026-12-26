/**
 * historyBesideItself.test.js: each stored line of a history beside the rest of it (the slips 14, 35 to 37, 52, 64, 65, 88, 116, 216, 217,
 * 250, 272 and 273 of docs/chair/2026-12-25/slips/place.md), at the function and as the page and the hooks print it.
 */
import { describe, expect, test } from 'vitest';
import { HISTORICAL_EVENTS_DATA } from '../../../src/data/historyData.js';
import { HISTORY_DESC_VARIANTS } from '../../../src/data/historyDescVariants.js';
import { characterBeside, effectBeside, eventHookBeside, eventLineBeside, HOOKS_TOLD_LATER, trialBeside } from '../../../src/domain/display/historyBesideItself.js';
import { LINES_SAID_ANEW } from '../../../src/domain/display/linesSaidAnew.js';
import { sidesBeside, tensionHookBeside } from '../../../src/domain/display/tensionOfToday.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';

const row = (/** @type {string} */ type) => /** @type {any} */ (HISTORICAL_EVENTS_DATA.find((e) => e.type === type));

describe('an event beside the founding', () => {
  test('whoever the newcomers met in a place not forty years old were the first families, in every wording; later they are the old population', () => {
    const lines = [row('population_friction').description, ...HISTORY_DESC_VARIANTS.population_friction];
    expect(lines.length).toBeGreaterThan(2);
    for (const l of lines) {
      expect(eventLineBeside(l, { yearsAgo: 47 }, { age: 58 }), l).toMatch(/the first families/);
      expect(eventLineBeside(l, { yearsAgo: 47 }, { age: 58 }), l).not.toMatch(/old population|long-settled/);
      expect(eventLineBeside(l, { yearsAgo: 47 }, { age: 200 })).toBe(l);
    }
  });
  test('the trade that failed is the one the settlement lived by', () => {
    expect(eventLineBeside('The overland trade that had built the settlement failed, and within a few hard years the money was gone', { yearsAgo: 57 }, { age: 92 }))
      .toBe('The overland trade that the settlement lived by failed, and within a few hard years the money was gone');
  });
  test('three settlements that grew together had no local people against them; other founders did', () => {
    const three = { foundedBy: 'three smaller settlements that slowly grew together and came under a single administration' };
    expect(trialBeside('local people who did not want them there', three)).toBe('quarrels over which of the three should lead');
    expect(trialBeside('poor early harvests', three)).toBe('poor early harvests');
    expect(trialBeside('local people who did not want them there', { foundedBy: 'merchants' })).toBe('local people who did not want them there');
  });
});

describe('an effect, the sides and the character beside the years', () => {
  test('the iron papers no longer deny the outcome, and the newcomers of a lifetime ago are families', () => {
    expect(effectBeside('The papers still do not agree on who holds the rights to the iron', { yearsAgo: 12 })).toBe('Some old papers still name the losing side as the owner of the iron');
    expect(effectBeside('Newcomers and the old families still keep apart', { yearsAgo: 97 })).toBe('The families that came then and the older families still keep apart');
    expect(effectBeside('Newcomers and the old families still keep apart', { yearsAgo: 12 })).toBe('Newcomers and the old families still keep apart');
  });
  test('a flood of eighty years ago has the sides of today, one of ten years ago its own', () => {
    const flood = row('great_flood'); const h = (/** @type {number} */ yearsAgo) => ({ historicalEvents: [{ templateType: 'great_flood', yearsAgo }] });
    expect(sidesBeside([...flood.factions], { type: 'great_flood' }, h(80))).toEqual(flood.byMemory.unanchored.factions);
    expect(sidesBeside([...flood.factions], { type: 'great_flood' }, h(10))).toEqual(flood.factions);
    expect(sidesBeside(['The millers', flood.factions[0]], { type: 'great_flood' }, h(80))).toEqual(['The millers', flood.factions[0]]);
    expect(tensionHookBeside(flood.plotHooks[0], { type: 'great_flood' }, h(80))).toBe(flood.byMemory.unanchored.plotHooks[0]);
    expect(tensionHookBeside(flood.plotHooks[0], { type: 'great_flood' }, h(10))).toBe(flood.plotHooks[0]);
  });
  test('an event the page calls two generations old is not called recent, and the custom is what people think well of', () => {
    const said = 'People here are careful not to show off their money. The Guild War is recent enough that flaunting wealth looks like having learned nothing from it';
    const h = (/** @type {number} */ yearsAgo) => ({ historicalEvents: [{ name: 'The Guild War', yearsAgo }] });
    expect(characterBeside(said, h(49))).toBe('People here think badly of anyone who shows off their money. The Guild War is long past, but flaunting wealth still looks like having learned nothing from it');
    expect(characterBeside(said, h(20))).toBe('People here think badly of anyone who shows off their money. The Guild War is recent enough that flaunting wealth looks like having learned nothing from it');
  });
});

describe('a hook of a past event', () => {
  const lines = HISTORICAL_EVENTS_DATA.flatMap((e) => /** @type {any[]} */ (e.plotHooks || []).map((h) => (typeof h === 'string' ? h : h.text)));
  test('every row of the table finds a line of the pool, or the older words of one that saved settlements hold', () => {
    const held = [...lines, ...LINES_SAID_ANEW.map(([was]) => was), 'A private archive holds proof of which charter is older, and its owner has gone missing']; // the last is the charter's hook as hookWithPapers has just said it; // 2026-12-25: the power lane reworded the ailing ruler's hook; its older words are kept in that table
    for (const [, re] of HOOKS_TOLD_LATER) expect(held.some((l) => re.test(l)), String(re)).toBe(true);
    expect(eventHookBeside('Someone who hopes to lead next wants an errand done quietly before people choose', { yearsAgo: 51 })).toBe('Someone who hoped to lead wanted an errand done quietly, and it was never finished');
  });
  test('told in its frame, a forgery of fifty-nine years ago was used and is not about to be', () => {
    expect(eventHookBeside('What survives from that time says: a forged document is about to be introduced as evidence; someone knows it\'s fake', { yearsAgo: 59 }))
      .toBe('What survives from that time says: a forged document was used as evidence, and someone knew it was forged');
  });
  test('the survivors of a plague remember it for a lifetime and no longer', () => {
    const l = 'The quarantine was used to settle old scores, and the survivors remember exactly who';
    expect(eventHookBeside(l, { yearsAgo: 40 })).toBe(l);
    expect(eventHookBeside(l, { yearsAgo: 78 })).toBe('The quarantine was used to settle old scores, and some families still know whose');
  });
  test('two charters lodged with the court leave the archive its proof alone', () => {
    const l = 'The original charter is held in a private archive whose owner has gone missing';
    expect(eventHookBeside(l, { yearsAgo: 20, lastingEffects: ['Rival charters over the land are both still lodged with the court'] })).toBe('A private archive holds proof of which charter is older, and its owner has gone missing');
    expect(eventHookBeside(l, { yearsAgo: 20, lastingEffects: [] })).toBe(l);
  });
});

test('the pages read it whole, the record stands, and a maker\'s own line is not touched', () => {
  const event = { name: 'The Migration', templateType: 'population_friction', type: 'demographic', yearsAgo: 47, description: 'There was steady friction between the newcomers and the old population, though it was rarely violent', lastingEffects: ['Newcomers and the old families still keep apart'], plotHooks: [] };
  const past = { name: 'The Succession Crisis', templateType: 'succession_crisis', type: 'political', yearsAgo: 51, description: 'x', plotHooks: ['A would-be heir approaches outsiders to investigate a rival\'s past'] };
  const town = /** @type {any} */ ({ name: 'Testholm', tier: 'village', history: { age: 58, historicalEvents: [event, past], currentTensions: [] } });
  const before = JSON.stringify(town);
  const shown = /** @type {any} */ (withHistoryShown(town)).history.historicalEvents[0];
  expect(shown.description).toBe('Newcomers came to live here, and there was steady friction with the first families, though it was rarely violent'); // told at its moment (the four points)
  expect(shown.lastingEffects).toEqual(['The families that came then and the older families still keep apart']);
  expect(collectPlotHooks(town).map((h) => h.text)).toEqual(['A family passed over in the succession wants outsiders to find out how it was decided.']);
  expect(JSON.stringify(town)).toBe(before);
  const mine = { ...event }; applyUserEdit(/** @type {never} */ (mine), 'description', 'There was steady friction between the newcomers and the old population, though it was rarely violent');
  expect(/** @type {any} */ (withHistoryShown({ ...town, history: { ...town.history, historicalEvents: [mine] } })).history.historicalEvents[0].description).toBe(event.description);
});
