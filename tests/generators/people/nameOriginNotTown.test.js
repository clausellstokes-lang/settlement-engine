/**
 * AN ORIGIN IS NEVER THE TOWN'S OWN NAME (the nineteenth chair's N-27 point 5 (b), its first half; NAME FORMS BUILD 3): where
 * the maker is handed the town's name, the origin's choice passes over that place, with no draw more. Read on a HANDED row (the
 * wiring's fixture), so no birth of the product moves. The control: handed no town, the same cards do name that place, so the
 * test can see a miss.
 */
import { describe, expect, it } from 'vitest';
import { makeName } from '../../../src/generators/people/nameMaker.js';
import { ROW } from './nameFormFixture.js';

const ROWS = { testland: ROW };
const PLACES = ROW.pools.originPrefixes.flatMap((p) => ROW.pools.originEndings.map((e) => `${p}${e}`));
const placeOf = (second) => second.replace(/in$/, '').replace(/e?r$/, (m) => (m === 'er' ? '' : 'e'));
/** Every card of a middling standing over many keyed values, handed `townName`, that took the origin's form. */
const origins = (townName) => Array.from({ length: 4000 }, (_, i) => makeName({
  culture: 'testland', gender: i % 2 ? 'female' : 'male', given: 'Konrad', second: 'Today', value: (i * 7919 % 10007) / 10007,
  id: `npc_${i}`, title: 'the cloth merchant', houseKey: 'Cloth market', tier: 'town', townName,
}, ROWS)).filter((m) => m.form === 'origin').map((m) => placeOf(m.name.split(' ')[1]));

describe('NAME FORMS: an origin is never the town\'s own name', () => {
  it('the control: handed no town, every place of the pool is borne as an origin', () => {
    const borne = new Set(origins(null));
    for (const place of PLACES) expect(borne.has(place), place).toBe(true);
  });

  it('handed the town\'s name, no card bears it as an origin, in any case of its letters', () => {
    for (const place of PLACES) {
      for (const townName of [place, place.toUpperCase()]) {
        const made = origins(townName);
        expect(made.length).toBeGreaterThan(300);
        expect(made.filter((p) => p.toLowerCase() === place.toLowerCase()), `${townName}`).toEqual([]);
      }
    }
  });

  it('handed the town\'s name, a card whose first pick was that place takes another of the pool, never today\'s name', () => {
    for (const place of PLACES) {
      const made = origins(place);
      expect(made.length, place).toBe(origins(null).length);
      expect(made.filter((p) => !PLACES.includes(p)), place).toEqual([]);
    }
  });
});
