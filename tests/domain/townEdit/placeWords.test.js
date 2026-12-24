/**
 * placeWords.test.js: THE LINES THAT NAME THE SIZE, THE NUMBER OF PEOPLE, THE LAND OR A RESOURCE (the order of 2026-12-24, B 5). After a change every
 * such line is told for the settlement as it is now; only the past keeps its words, and what the maker wrote is never touched.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { recordBatteryFindings } from '../../../src/generators/recordBatteryFindings.js';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { toldAtSize } from '../../../src/domain/townEdit/placeWords.js';
import { settlementToShareSummary } from '../../../src/lib/shareImage.js';
import { frozenSave } from './townEditTowns.js';
import { wire } from './placeTowns.js';

let TOWN; let CITY;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = (settType, seed) => wire(generateSettlementPipeline({ settType, terrainOverride: 'hills', tradeRouteAccess: 'road', monsterThreat: 'frontier' }, null, { seed, customContent: {} }));
  TOWN = born('town', 'place-words-1'); CITY = born('city', 'place-words-2');
});
const changed = (settlement, change) => {
  const done = /** @type {any} */ (applyTownChange(frozenSave(settlement), { kind: 'change-place', ...change }));
  expect(done.code ?? 'ok').toBe('ok');
  return done.town.settlement;
};

describe('a line that calls the settlement by its size', () => {
  it('is told at the new size; a name, a comparison and an office stay', () => {
    const tell = toldAtSize('city', 'village', ['City granaries']);
    expect(tell("The city's trade feeds this city.")).toBe("The village's trade feeds this village.");
    expect(tell('The city granaries stand full.')).toBe('The city granaries stand full.');
    expect(tell('Few speak of a city this size.')).toBe('Few speak of a village this size.');
    expect(toldAtSize('town', 'town', [])('The town sleeps.')).toBe('The town sleeps.');
  });
  it('no line of the people, the crises, the powers or the services calls a grown town a town', () => {
    const grown = changed(TOWN, { size: 'city', population: 9000 });
    expect([grown.tier, grown.population]).toEqual(['city', 9000]);
    const names = new Set([...grown.institutions.map((i) => i.name), String(grown.powerStructure.government ?? ''), String(grown.powerStructure.governingName ?? '')].map((name) => name.toLowerCase()));
    const left = recordBatteryFindings(grown).filter((f) => f.path === 'battery.tier-noun' && ![...names].some((name) => name && f.evidence.toLowerCase().includes(name))); // a goal names the town watch, which stands
    const before = recordBatteryFindings(TOWN).filter((f) => f.path === 'battery.tier-noun').map((f) => f.evidence);
    expect(left.map((f) => f.evidence).filter((line) => !before.includes(line))).toEqual([]);
  });
  it('the short description of a shared link says the new size and number', () => {
    const [was, now] = [settlementToShareSummary(CITY), settlementToShareSummary(changed(CITY, { size: 'village', population: 300 }))];
    expect(JSON.stringify(was)).toMatch(/city/i);
    expect(JSON.stringify(now)).toMatch(/village/i);
    expect(/\bcity\b/i.test(JSON.stringify(now))).toBe(false);
  });
});

describe('what never moves', () => {
  it('the past keeps its words, and a word of the maker\'s own stays letter for letter', () => {
    const own = wire(TOWN);
    own.npcs[0].personality = { ...(own.npcs[0].personality ?? {}), dominant: 'The town is mine, says the town.' };
    own.npcs[0]._userEdits = { 'personality.dominant': { at: 1 } };
    const grown = changed(own, { size: 'city', population: 9000, terrain: 'mountain' });
    expect(grown.history.historicalEvents).toEqual(own.history.historicalEvents);
    expect(grown.history.historicalCharacter).toEqual(own.history.historicalCharacter);
    expect(grown.npcs[0].personality.dominant).toBe('The town is mine, says the town.');
  });
});
