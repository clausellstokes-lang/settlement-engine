/**
 * THE PLACE'S CLASSES AFTER A CHANGE (2026-12-25, docs/chair/2026-12-25/round-2/again-place.md): settlements born as the Forge button sends
 * them, each changed once through the one door in one of the kinds a class turns on, and asked what the births are asked.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { births, changed, faultsOf, printed, rulerOf } from './round1PlaceBirths.js';
import { QUESTIONS } from './round1PlaceSweep.js';

/** @type {Array<{ key: string, s: any, was: any, change: string }>} */
let after = [];
beforeAll(async () => { after = changed(await births('again', 13)); for (const { s } of after) printed(s); }, 600000);

describe('the place after a change', () => {
  test('at least sixty are read, and most kinds of change were laid', () => {
    expect(after.length).toBeGreaterThanOrEqual(60);
    expect(new Set(after.map((a) => a.change)).size).toBeGreaterThanOrEqual(12);
  });
  for (const [name, asks] of Object.entries(QUESTIONS)) test(`class ${name}`, () => expect(faultsOf(after, asks)).toEqual([]));
  test('class again 4: one who kept the house of a lord\'s agent does not keep it as the lord, once the rule is a crown', async () => {
    const agent = (/** @type {any} */ s) => /^Lord's (?:steward|reeve)$/.test(String(rulerOf(s)?.institution?.family ?? ''));
    const agents = (await births('crown', 8, {}, ['thorp', 'hamlet', 'village', 'town'])).filter(({ s }) => s.powerStructure?.seat?.way === 'steward' && agent(s));
    expect(agents.length).toBeGreaterThan(2);
    const crowned = changed(agents, ['crown']).filter(({ s }) => s.powerStructure.seat.way === 'crown');
    expect(crowned.length).toBeGreaterThan(2);
    expect(crowned.filter(({ s }) => agent(s)).map(({ key, s }) => `${key}: ${rulerOf(s).role}`)).toEqual([]);
    for (const { s, was } of crowned) {
      expect(rulerOf(s).name).toBe(rulerOf(was).name);
      expect(rulerOf(s).institution.kind).toBe('power');
      const [back] = changed([{ key: 'back', s }], ['steward']); // the maker thinks better of it: the house has its keeper again
      if (back.s.powerStructure.seat.name === was.powerStructure.seat.name) expect(rulerOf(back.s).institution).toEqual(rulerOf(was).institution);
      expect(s.institutions.map((/** @type {any} */ i) => i.name)).toEqual(was.institutions.map((/** @type {any} */ i) => i.name)); // the house stands
    }
  });
});
