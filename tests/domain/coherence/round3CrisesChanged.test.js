/**
 * round3CrisesChanged.test.js: THE SWEEP OF A CRISIS LAID ON, AND OF ONE TAKEN AWAY (ROUND 3, crises, 2026-12-26). Settlements of every size are born as the
 * forge button sends them and changed once through the one door: a crisis laid on a calm place, a second one laid on the first, and the first or the
 * second of two taken away. What a crisis brought leaves with it, and nothing says two things of one fact. The faults: tests/helpers/round3CrisesFaults.js.
 */
import { beforeAll, expect, test } from 'vitest';
import { bornUnder, changed, FAULTS, lawPayloads, pageUnder, SIZES, THEIRS } from '../../helpers/round3CrisesFaults.js';

/** the crises of the birth, and the change @type {ReadonlyArray<readonly [string[], 'add-crisis' | 'remove-crisis', string]>} */
const CHANGES = Object.freeze([
  [[], 'add-crisis', 'recently_betrayed'], [['infiltrated'], 'remove-crisis', 'infiltrated'], [['insurgency'], 'add-crisis', 'occupied'], [['wartime'], 'add-crisis', 'famine'],
  [['under_siege', 'famine'], 'remove-crisis', 'under_siege'], [['occupied'], 'add-crisis', 'plague_onset'], [['mass_migration'], 'add-crisis', 'famine'], [['monster_pressure'], 'add-crisis', 'under_siege'],
  [['recently_betrayed'], 'add-crisis', 'infiltrated'], [['succession_void', 'indebted'], 'remove-crisis', 'succession_void'], [['infiltrated', 'recently_betrayed'], 'remove-crisis', 'infiltrated'],
]);
/** Births under a siege and a famine with a siege's own secret on somebody, found among more: the removal of the siege asks for it. */
const SIEGE_SECRETS = Object.freeze(['r3n-metropolis-under_siege+famine-234']);
const TOWNS = CHANGES.flatMap(([born, kind, type], c) => SIZES.map((size) => ({ size, born, kind, type, seed: `r3c-${c}-${size}` })))
  .concat(SIEGE_SECRETS.map((seed) => ({ size: 'metropolis', born: ['under_siege', 'famine'], kind: /** @type {const} */ ('remove-crisis'), type: 'under_siege', seed })))
  // one that was read: a betrayal laid on a city that keeps a garrison and a watch
  .concat([{ size: 'city', born: [], kind: 'add-crisis', type: 'recently_betrayed', seed: 'round-3-02-betrayed-large' }]);

/** @type {any[]} */ let pages = [];
beforeAll(async () => {
  await lawPayloads();
  pages = TOWNS.map(({ size, born, kind, type, seed }) => { const was = bornUnder(size, seed, [...born]); return { seed, ...pageUnder(changed(was, kind, type), kind === 'add-crisis' ? { was, laid: type } : { was, gone: type }) }; });
}, 180000);

test('every size was changed, and every change took', () => {
  expect(pages.length).toBeGreaterThanOrEqual(60);
  for (const p of pages) expect(p.laid ? p.crises.has(p.laid) : !p.crises.has(p.gone), p.seed).toBe(true);
});
test.each(FAULTS.filter(([name]) => !THEIRS.includes(name.split(':')[0])))('%s', (_name, asked, fault) => {
  expect(pages.filter((p) => asked(p)).flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${JSON.stringify(line).slice(0, 200)}`] : []; })).toEqual([]);
});
