/**
 * round3Crises.test.js: THE SWEEP OF THE CRISES NOBODY HAD READ, AND OF TWO AT ONCE (ROUND 3, crises, 2026-12-26). Births of every size as the forge button
 * sends them, under the five crises and under pairs that a maker is likely to choose. No line that the lane cured stands in one settlement beside the
 * line that denies it, as the pages print them. The faults, one a class: tests/helpers/round3CrisesFaults.js.
 */
import { beforeAll, expect, test } from 'vitest';
import { bornUnder, FAULTS, lawPayloads, pageUnder, SIZES, THEIRS } from '../../helpers/round3CrisesFaults.js';

const LARGE = Object.freeze(['town', 'city', 'metropolis']);
const PAIRS = Object.freeze([['under_siege', 'famine'], ['occupied', 'plague_onset'], ['succession_void', 'indebted'], ['mass_migration', 'famine'], ['monster_pressure', 'under_siege'], ['insurgency', 'occupied'], ['wartime', 'famine'], ['recently_betrayed', 'infiltrated']]);
/** @type {Array<[string, string, string[]]>} */
const TOWNS = [...['recently_betrayed', 'infiltrated', 'insurgency', 'slave_revolt', 'wartime'].map((c) => [c]), ...PAIRS]
  .flatMap((crises) => (crises[0] === 'slave_revolt' ? [...LARGE, ...LARGE] : SIZES).map((size, i) => /** @type {[string, string, string[]]} */ ([size, `r3s-${crises.join('+')}-${size}-${i}`, crises])))
  // six of the settlements that were read, and five found among more births, each with a line that few births hold
  .concat([['metropolis', 'round-3-06-insurgency-large', ['insurgency']], ['town', 'round-3-07-revolt-small', ['slave_revolt']], ['city', 'round-3-10-wartime-large', ['wartime']], ['town', 'round-3-13-succession-debt', ['succession_void', 'indebted']], ['village', 'round-3-16-plague-famine', ['plague_onset', 'famine']],
    ['thorp', 'r3n-thorp-plague_onset-15', ['plague_onset']], ['thorp', 'r3n-thorp-occupied+plague_onset-12', ['occupied', 'plague_onset']], ['village', 'r3n-village-monster_pressure-114', ['monster_pressure']],
    ['thorp', 'round-3-09-wartime-small', ['wartime']], ['hamlet', 'r3o-hamlet-occupied-0', ['occupied']], ['hamlet', 'r3o-hamlet-occupied-1', ['occupied']]]);

/** @type {any[]} */ let pages = [];
beforeAll(async () => { await lawPayloads(); pages = TOWNS.map(([size, seed, crises]) => ({ seed, ...pageUnder(bornUnder(size, seed, crises)) })); }, 180000);

test('every size was born, under each of the five and under two at once', () => {
  expect(new Set(TOWNS.map(([size]) => size)).size).toBe(6);
  expect(pages.length).toBeGreaterThanOrEqual(60);
  for (const [, seed, crises] of TOWNS) expect([...(pages.find((p) => p.seed === seed)?.crises ?? [])], seed).toEqual(expect.arrayContaining([...crises]));
});
test.each(FAULTS.filter(([name]) => !THEIRS.includes(name.split(':')[0])))('%s', (_name, asked, fault) => {
  expect(pages.filter((p) => asked(p)).flatMap((p) => { const line = fault(p); return line ? [`${p.seed}: ${JSON.stringify(line).slice(0, 200)}`] : []; })).toEqual([]);
});
