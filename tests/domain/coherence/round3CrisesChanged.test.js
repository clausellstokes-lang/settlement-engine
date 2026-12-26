/**
 * round3CrisesChanged.test.js: THE SWEEP OF A CRISIS LAID ON (ROUND 3, crises, 2026-12-26). Settlements of every size are born as the forge button sends
 * them and changed once through the one door: a crisis laid on a calm place, or a second one laid on the first. Nothing says two things of one fact.
 * The faults: tests/helpers/round3CrisesFaults.js. A crisis taken away: round3CrisesTaken.test.js; a file each, so that each stays under a minute.
 */
import { beforeAll, expect, test } from 'vitest';
import { bornUnder, changed, FAULTS, lawPayloads, pageUnder, SIZES, THEIRS } from '../../helpers/round3CrisesFaults.js';

/** the crises of the birth, and the one laid on @type {ReadonlyArray<readonly [number, string[], string]>} */
const CHANGES = Object.freeze([
  [0, [], 'recently_betrayed'], [2, ['insurgency'], 'occupied'], [3, ['wartime'], 'famine'], [5, ['occupied'], 'plague_onset'],
  [6, ['mass_migration'], 'famine'], [7, ['monster_pressure'], 'under_siege'], [8, ['recently_betrayed'], 'infiltrated'],
]);
const TOWNS = CHANGES.flatMap(([c, born, type]) => SIZES.map((size) => ({ size, born, type, seed: `r3c-${c}-${size}` })))
  // one that was read: a betrayal laid on a city that keeps a garrison and a watch
  .concat([{ size: 'city', born: [], type: 'recently_betrayed', seed: 'round-3-02-betrayed-large' }]);

/** @type {any[]} */ let pages = [];
beforeAll(async () => {
  await lawPayloads();
  pages = TOWNS.map(({ size, born, type, seed }) => { const was = bornUnder(size, seed, [...born]); return { seed, ...pageUnder(changed(was, 'add-crisis', type), { was, laid: type }) }; });
}, 180000);

test('every size was changed, and every change took', () => {
  expect(pages.length).toBeGreaterThanOrEqual(43);
  for (const p of pages) expect(p.crises.has(p.laid), p.seed).toBe(true);
});
test.each(FAULTS.filter(([name]) => !THEIRS.includes(name.split(':')[0])))('%s', (_name, asked, fault) => {
  expect(pages.filter((p) => asked(p)).flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${JSON.stringify(line).slice(0, 200)}`] : []; })).toEqual([]);
});
