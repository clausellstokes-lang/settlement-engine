/**
 * round2ForceChanged.test.js: THE SWEEP OF ROUND 2, force, OVER SETTLEMENTS THAT THEIR MAKER CHANGED (docs/chair/2026-12-25/round-2/force.md): a
 * crisis laid or lifted, the watch or the court taken out, a size made larger or smaller, walls or a garrison added, another ruler or
 * government, a ground worked out, the country made embattled. Each change goes through the one door.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { born, changed, CLASSES, pagesOf } from '../../helpers/round2Force.js';

/** A birth, and the changes laid on it, each by itself. @type {ReadonlyArray<readonly [string, string]>} */
const CHANGES = [
  ['b-thorp-6', 'plagued siege garrison'], ['b-hamlet-1', 'siege war walls'], ['b-hamlet-14', 'siege war void'], ['b-hamlet-26', 'plagued ruler siege'], ['b-hamlet-12', 'garrison spent famine'],
  ['b-hamlet-18', 'walls garrison occ'], ['b-hamlet-10', 'void siege'], ['b-village-25', 'larger nowatch siege'], ['b-village-0', 'larger'], ['b-village-11', 'fracture famine beasts'], ['b-village-10', 'beasts siege'],
  ['b-village-2', 'gov siege'], ['b-village-3', 'siege'], ['b-town-1', 'nowatch beasts siege'], ['b-town-10', 'gov occ smaller'], ['b-town-15', 'smaller siege void'], ['b-town-17', 'siege war'], ['b-town-24', 'siege'],
  ['b-city-3', 'nowatch siege'], ['b-city-8', 'fracture void'], ['b-city-14', 'beasts nocourt'], ['b-city-16', 'nocourt smaller siege'], ['b-metropolis-5', 'smaller'],
  ['x-occupied-thorp-1', 'lift siege'], ['x-occupied-town-2', 'lift'], ['x-under_siege-thorp-2', 'lift'], ['x-under_siege-hamlet-0', 'walls lift'], ['x-famine-town-0', 'siege lift'], ['x-politically_fractured-thorp-0', 'lift siege'],
  // 2026-12-26, the second reading: two crises at once, a citadel alone, walls or a hireling hall with nobody under arms, a crisis of the maker's own
  ['b-hamlet-8', 'nowalls+frontier+garrison'], ['b-hamlet-10', 'nowalls+frontier+garrison'], ['b-hamlet-1', 'nowalls+frontier+garrison occ+beasts occ+siege+walls'], ['b-village-2', 'nowalls+frontier+garrison siege+own occ+beasts+walls'], ['b-village-11', 'occ+siege occ+siege+beasts'], ['b-town-10', 'occ+beasts occ+siege siege+own'],
  ['b-city-3', 'occ+siege occ+beasts'], ['x-under_siege-town-1', 'occ own'], ['x-occupied-village-1', 'siege beasts'], ['x-monster_pressure-city-0', 'occ'],
  ['b-thorp-6', 'nowalls+citadel nowalls+citadel+siege nowalls+citadel+beasts nowalls+citadel+garrison'], ['b-hamlet-14', 'nowalls+citadel+garrison+siege nowalls+citadel+occ'],
  ['b-town-15', 'nohall+nowatch+walls nohall+nowatch+walls+hall'], ['b-city-16', 'nohall+nowatch nohall+nowatch+hall'], ['b-metropolis-12', 'smaller smaller+plagued'], ['b-metropolis-5', 'nohall+nowatch nohall+nowatch+hall'], ['b-village-10', 'nohall+nowatch+walls nohall+nowatch+walls+hall'],
  // 2026-12-26, the third: an occupation alone in open country, the second crisis laid on a birth under the first, a citadel beside a palisade, the clergy's governments
  ['b-village-3', 'frontier+walls+garrison+occ plagued+walls+garrison+occ frontier+walls+occ walls+citadel+siege'], ['b-town-24', 'frontier+occ plagued+occ siege+occ'], ['b-hamlet-26', 'walls+citadel+siege frontier+occ+siege'],
  ['b-city-1', 'frontier+occ siege+occ'], ['x-under_siege-city-1', 'occ'], ['x-under_siege-village-1', 'occ'], ['x-under_siege-hamlet-0', 'occ walls+occ'], ['x-occupied-city-0', 'siege frontier plagued'],
  // 2026-12-26, the fifth: who keeps the gates and the order of an occupied place, by the force it has, the works it has and the crisis beside
  ['b-thorp-2', 'nohall+nowatch+occ nohall+nowatch+militia+occ'], ['b-hamlet-4', 'nohall+nowatch+occ nohall+nowatch+occ+siege'], ['b-village-4', 'nohall+nowatch+militia+walls+occ nohall+nowatch+occ+famine nohall+nowatch+hired+occ'],
  ['b-town-3', 'nohall+nowatch+occ nohall+nowatch+watch+walls+gates+occ nohall+nowatch+garrison+walls+gates+occ+siege nohall+nowatch+hired+walls+gates+occ nohall+nowatch+watch+walls+gates+occ+plague'],
  ['b-city-4', 'nohall+nowatch+nocourt+occ nohall+nowatch+garrison+occ+famine nohall+nowatch+watch+occ+siege'], ['b-metropolis-3', 'nohall+nowatch+occ occ occ+siege'],
  ...['Temple Stewardship', 'Assembly of the Faithful', 'Priest Lord', 'Temple Council'].flatMap((name) => [['b-village-0', `faith:${name}`], ['b-village-25', `faith:${name}`]]),
  ['b-city-8', 'garrison+smaller'], ['b-metropolis-2', 'smaller'], ['b-city-1', 'smaller'], ['b-city-5', 'smaller'],
];
/** @type {Array<{ key: string, s: any, p: ReturnType<typeof pagesOf> }>} */
const TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [key, kinds] of CHANGES) {
    const s = born(key);
    for (const kind of (kinds.startsWith('faith:') ? [kinds] : kinds.split(' '))) { const after = changed(s, kind); if (after) TOWNS.push({ key: `${key} ${kind}`, s: after, p: pagesOf(after) }); }
  }
}, 180_000);

describe('round 2, force: no line stands beside the fact that denies it, after a change', () => {
  test('the changes were laid', () => {
    expect(TOWNS.length).toBeGreaterThanOrEqual(60);
    expect(TOWNS.filter(({ p }) => p.crises.length > 1).length).toBeGreaterThan(5);
  });
  test.each(CLASSES)('%s', (_name, stands) => {
    expect(TOWNS.filter(({ p, s }) => stands(p, s)).map((t) => t.key)).toEqual([]);
  });
});
