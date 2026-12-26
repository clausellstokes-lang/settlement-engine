/**
 * round3CrisesTaken.test.js: THE SWEEP OF A CRISIS TAKEN AWAY (ROUND 3, crises, 2026-12-26). Settlements of every size are born under one crisis or two
 * as the forge button sends them, and one of them is taken away through the one door. What a crisis brought leaves with it, and nothing says two
 * things of one fact. The faults: tests/helpers/round3CrisesFaults.js. A crisis laid on: round3CrisesChanged.test.js.
 */
import { beforeAll, expect, test } from 'vitest';
import { bornUnder, changed, FAULTS, lawPayloads, pageUnder, SIZES, THEIRS } from '../../helpers/round3CrisesFaults.js';

/** the crises of the birth, and the one taken away @type {ReadonlyArray<readonly [number, string[], string]>} */
const CHANGES = Object.freeze([
  [1, ['infiltrated'], 'infiltrated'], [4, ['under_siege', 'famine'], 'under_siege'], [9, ['succession_void', 'indebted'], 'succession_void'], [10, ['infiltrated', 'recently_betrayed'], 'infiltrated'],
]);
const TOWNS = CHANGES.flatMap(([c, born, type]) => SIZES.map((size) => ({ size, born, type, seed: `r3c-${c}-${size}` })))
  // a birth under a siege and a famine with a siege's own secret on somebody, found among more: the removal of the siege asks for it
  .concat([{ size: 'metropolis', born: ['under_siege', 'famine'], type: 'under_siege', seed: 'r3n-metropolis-under_siege+famine-234' }]);

/** @type {any[]} */ let pages = [];
beforeAll(async () => {
  await lawPayloads();
  pages = TOWNS.map(({ size, born, type, seed }) => { const was = bornUnder(size, seed, [...born]); return { seed, ...pageUnder(changed(was, 'remove-crisis', type), { was, gone: type }) }; });
}, 180000);

test('every size was changed, and every change took', () => {
  expect(pages.length).toBeGreaterThanOrEqual(25);
  for (const p of pages) expect(p.crises.has(p.gone), p.seed).toBe(false);
});
test.each(FAULTS.filter(([name]) => !THEIRS.includes(name.split(':')[0])))('%s', (_name, asked, fault) => {
  expect(pages.filter((p) => asked(p)).flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${JSON.stringify(line).slice(0, 200)}`] : []; })).toEqual([]);
});
