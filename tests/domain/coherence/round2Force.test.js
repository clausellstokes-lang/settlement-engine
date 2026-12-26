/**
 * round2Force.test.js: THE SWEEP OF ROUND 2, force, AT A BIRTH (docs/chair/2026-12-25/round-2/force.md): who keeps order, who judges, and what
 * the defence says under a crisis. Its twin over settlements that their maker changed stands beside it (round2ForceChanged.test.js).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { born, CLASSES, pagesOf, SIZES } from '../../helpers/round2Force.js';
import { GOVERNMENT_BOXES } from '../../../src/data/governmentGrid.js';
import { quarrelJudgeOf } from '../../../src/domain/display/whoJudges.js';

/** Eight of every size by chance, and the crises that the lines speak in. */
const BIRTHS = [
  ...SIZES.slice(0, 5).flatMap((size) => Array.from({ length: 8 }, (_, i) => `b-${size}-${i}`)), ...['b-metropolis-0', 'b-metropolis-3', 'b-metropolis-11'],
  'b-village-23', 'b-city-20', 'b-city-22', 'b-hamlet-26', 'b-town-10', 'b-town-29', 'b-village-28',
  'x-under_siege-hamlet-0', 'x-under_siege-hamlet-2', 'x-under_siege-village-1', 'x-under_siege-town-1', 'x-under_siege-city-1', 'x-occupied-thorp-0', 'x-occupied-village-0', 'x-occupied-town-0', 'x-occupied-city-0',
  'x-under_siege+occupied-hamlet-0', 'x-under_siege+occupied-village-1', 'x-under_siege+occupied-town-0', 'x-under_siege+occupied-city-1',
  'x-monster_pressure-village-1', 'x-monster_pressure-hamlet-2', 'x-monster_pressure-city-2', 'x-monster_pressure-metropolis-0', 'x-wartime-village-0', 'x-wartime-city-1', 'x-famine-hamlet-0', 'x-famine-thorp-0',
  'x-succession_void-town-0', 'x-politically_fractured-town-0', 'x-politically_fractured-village-0',
];
/** @type {Array<{ key: string, s: any, p: ReturnType<typeof pagesOf> }>} */
const TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const key of BIRTHS) { const s = born(key); TOWNS.push({ key, s, p: pagesOf(s) }); }
}, 180_000);

describe('round 2, force: no line stands beside the fact that denies it, at a birth', () => {
  test('the births print what the classes are read from', () => {
    expect(TOWNS.length).toBeGreaterThan(60);
    const all = TOWNS.map(({ p }) => Object.values(p).filter((v) => typeof v === 'string').join('\n')).join('\n');
    for (const seen of [/against the siege/, /The occupiers already hold the place/, /Creatures are pressing on the place now/, /the watch would have to hold them/, /the law is/, /the headman|the headwoman|the elders|the priest/]) expect(all).toMatch(seen);
  });
  test.each(CLASSES)('%s', (_name, stands) => {
    expect(TOWNS.filter(({ p, s }) => stands(p, s)).map((t) => t.key)).toEqual([]);
  });
});

describe('2: under a religious government the judge is the one its own line names', () => {
  const judgeOf = (/** @type {any} */ b, /** @type {string} */ sex) => quarrelJudgeOf({ powerStructure: { seat: { name: b.name, box: b.key, kind: 'religious', sex }, factions: [], governingName: b.name }, institutions: [], npcs: [] })?.who;
  const boxes = GOVERNMENT_BOXES.filter((b) => b.power === 'religion');
  test('a small place names the priest, the assembly, the steward, or the lord and the lady', () => {
    const small = Object.fromEntries(boxes.filter((b) => b.band === 'small').map((b) => [b.way, [judgeOf(b, 'male'), judgeOf(b, 'female')]]));
    expect(small).toEqual({ crown: ['the lord', 'the lady'], office: ['the priest', 'the priest'], council: ['the priest', 'the priest'], assembly: ['the assembly', 'the assembly'], steward: ['the steward', 'the steward'] });
  });
  test('a town or a city names the priests', () => {
    expect([...new Set(boxes.filter((b) => b.band !== 'small').map((b) => judgeOf(b, 'male')))]).toEqual(['the priests']);
  });
});
