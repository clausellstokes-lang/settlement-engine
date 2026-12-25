/**
 * THE PLACE'S CLASSES AFTER A CHANGE (2026-12-25, docs/chair/2026-12-25/round-2/again-place.md): settlements born as the Forge button sends
 * them, each changed once through the one door in one of the kinds a class turns on, and asked what the births are asked.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { births, changed, faultsOf, printed } from './round1PlaceBirths.js';
import { QUESTIONS } from './round1PlaceSweep.js';

/** @type {Array<{ key: string, s: any, was: any, change: string }>} */
let after = [];
beforeAll(async () => { after = changed(await births('again', 14)); for (const { s } of after) printed(s); }, 600000);

describe('the place after a change', () => {
  test('at least sixty are read, and most kinds of change were laid', () => {
    expect(after.length).toBeGreaterThanOrEqual(60);
    expect(new Set(after.map((a) => a.change)).size).toBeGreaterThanOrEqual(12);
  });
  for (const [name, asks] of Object.entries(QUESTIONS)) test(`class ${name}`, () => expect(faultsOf(after, asks)).toEqual([]));
  test('class again 4: nobody rules and keeps the house of a lord\'s agent as well, once the rule is a crown', () => {
    const agents = after.filter(({ s, change }) => change === 'crown' && s.powerStructure?.seat?.way === 'crown').flatMap(({ key, s }) => {
      const power = s.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning)?.faction;
      const first = (s.npcs || []).find((/** @type {any} */ n) => n.memberships?.some((/** @type {any} */ m) => m.power === power && m.rank === 1));
      return /^Lord's (?:steward|reeve)$/.test(String(first?.institution?.family ?? '')) ? [`${key}: ${first.role}`] : [];
    });
    expect(agents).toEqual([]);
  });
});
