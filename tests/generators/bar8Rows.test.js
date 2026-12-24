// THE GUARD OF BAR8-J-ROWS (BRIEF-BAR8, seat J-ROWS, 2026-11-17): G1, THE GENERAL GAP LINE BESIDE THE SUPPLY STORY'S OWN.
// The Resources tab printed "No iron ore reaches the mine." beside "The mine is worked out. its own ground is depleted (…)",
// "No clay reaches the potter." beside "The potter stands abandoned, …": two lines for one house and one material, and for a
// source house the general line misstates the work (the mine digs its ore). THE CURE IS A READING AT PRINT
// (`validationOnPage.js :: resourceGapLines`): where the house's own story line is printed, the general line does not name
// that material; a gap row with no story line keeps the general line, and no town loses its only gap line. The page's
// marks ("Short of stone.", the venture's mark) do not move: the mark's own reading of one house keeps the general line.
// The towns are the 150's (`docs/chair/2026-11-17/birth/birth3/seeds.w150.txt`) where the base printed the pair (auditor J's
// rule 11g), each beside a negative of the same town or kind. The counts over the thirty, the 150 and the 720 are in
// docs/chair/2026-11-17/bar8/BAR8-J-ROWS-HANDBACK.md. Items 1 and 2 of the seat's section are left by name there.
import { beforeAll, describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { resourceGapLines } from '../../src/domain/display/validationOnPage.js';
import { housesShortOfInput } from '../../src/domain/display/supplyLack.js';
import { supplyOfHouse } from '../../src/domain/display/supplyShown.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil } from '../../src/domain/display/galleryVeil.js';
import { olderSettlement } from '../helpers/olderSettlement.js'; // what these pages say of a lack is read from the facts
// RE-KEYED 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement): the lowest of the same family that holds the row's own rule: the worked-out mine bar0-metropolis-calm-rand-32 -> 11 (11 15 18 of 200), the mine beside the potter's clay 29 -> 18 (the one of 200), the timber house that stands abandoned bar0-village-calm-rand-40 (a sawmill) -> 56 (a carpenter: no sawmill stands abandoned in any family cached here, 3,000 settlements)

/** The towns, with the house whose story line the base doubled and the general line that must stay (a row with no story). */
const TOWNS = Object.freeze({
  'bar0-hamlet-under_siege-rand-37': { house: "hunter's lodge", story: 'is worked out' },
  'bar0-metropolis-calm-rand-11': { house: 'mine', story: 'is worked out' },
  'bar0-metropolis-calm-rand-18': { house: 'mine', story: 'is worked out', keeps: 'Short of clay: the potter, the brickmaker.' },
  'bar0-town-calm-rand-32': { house: 'potter', story: 'stands abandoned' },
  'bar0-village-calm-rand-56': { house: 'carpenter', story: 'stands abandoned' },
  'bar0-town-calm-rand-29': { house: null, keeps: 'Short of clay: the potter, the brickmaker.' },
  // a worked-out peat cutter: its marsh yields reeds, and the page's mark reads "peat" off the general line in its own reading
  'r2r-hamlet-49': { house: 'peat cutter', story: 'is worked out' },
});

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
/** CENSUS-3 seedcfg.mjs's census and bar arms, verbatim in shape (as `bar7Lines.test.js` reads them). @param {string} seed */
function configOf(seed) {
  const c = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
  if (c) return { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded', settType: c[1] };
  const m = seed.match(new RegExp(`^bar0-${SIZE}-([a-z_+]+)-([a-z_]+)-(\\d+)$`));
  if (!m) throw new Error(`a guard seed is a census or a read seed: ${seed}`);
  const st = m[2] === 'calm' ? [] : m[2].split('+'); const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return { ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: st, _randomizePriorities: true };
}

/** A settlement whose siege stops the institution of the story: the crisis's mark stands first and alone, here as on its card. */
const CRISIS_FIRST = new Set(['bar0-hamlet-under_siege-rand-37']);
const GENERAL = /^Short of (.+?): (.+?)\.$/; // the owner's number 124, 2026-12-24: one line for all the institutions of one word
/** Every general gap line printed for a house whose own story line is printed too. @param {string[]} lines */
export function doubledGapLines(lines) {
  const out = [];
  for (const line of lines) {
    const m = GENERAL.exec(line);
    if (!m) continue;
    for (const house of m[2].split(', ')) {
      const cap = house.charAt(0).toUpperCase() + house.slice(1);
      const own = lines.find((l) => l.startsWith(`${cap} is worked out.`) || l.startsWith(`${cap} is failing:`) || l.startsWith(`${cap} stands abandoned`));
      if (own) out.push(`${line} | ${own}`);
    }
  }
  return out;
}

/** @type {Map<string, any>} */
const BORN = new Map();
beforeAll(async () => {
  const boundary = await import('../../src/domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  await boundary.loadGenerationLawPayloads();
  for (const seed of Object.keys(TOWNS)) BORN.set(seed, generateSettlementPipeline(olderSettlement(boundary.birthConfig({ ...DEFAULT_CONFIG, ...configOf(seed) })), null, { seed, customContent: {} }));
}, 600000);

describe('BAR8-J-ROWS G1: one house, one material, one gap line', () => {
  it('the detector fires on the pair as the base printed it, and not on a lone general line', () => {
    expect(doubledGapLines(['Short of iron ore: the mine.', 'The mine is worked out. Its own ground is depleted.'])).toHaveLength(1);
    expect(doubledGapLines(['Short of clay: the brickmaker, the potter.', 'The potter stands abandoned, a venture of an earlier time: no clay lies near and none is brought in.'])).toHaveLength(1);
    // anchored: a literal list built here, its positive twin asserted on the line above
    expect(doubledGapLines(['Short of clay: the potter.', 'Short of grapes: the vintner.'])).toEqual([]);
  });

  it('no town prints the general line beside the story line of the same house; the story line still prints', () => {
    expectNoSeedFailures(collectSeedFailures([...BORN], ([seed, town]) => {
      const lines = resourceGapLines(town).map((l) => l.impact);
      expect(doubledGapLines(lines), `${seed}: one house, one material, one line`).toEqual([]);
      const want = TOWNS[/** @type {keyof typeof TOWNS} */ (seed)];
      if (want.house && !CRISIS_FIRST.has(seed)) {
        const story = `The ${want.house} ${want.story}`;
        const general = lines.find((l) => (GENERAL.exec(l)?.[2] ?? '').split(', ').includes(`the ${want.house}`));
        expect(lines.some((l) => l.startsWith(story)), `${seed}: "${story} …" prints`).toBe(true);
        expect(general, `${seed}: no general line for the ${want.house}`).toBeUndefined();
      }
      if (!CRISIS_FIRST.has(seed)) expect(lines.length, `${seed}: the town keeps a gap line`).toBeGreaterThan(0);
    }), 'no general line beside the story line of the same house');
  });

  it('a gap row with no story line keeps the general line', () => {
    expectNoSeedFailures(collectSeedFailures(Object.entries(TOWNS).filter(([, want]) => !!want.keeps), ([seed, want]) => {
      const lines = resourceGapLines(BORN.get(seed)).map((l) => l.impact);
      expect(lines, `${seed}`).toContain(want.keeps);
    }), 'a row with no story line keeps its general line');
    const lines = resourceGapLines(BORN.get('bar0-metropolis-calm-rand-18')).map((l) => l.impact);
    expectAbsentWithAnchor(lines, 'Short of coal: the mine.', 'Short of clay: the potter, the brickmaker.');
    expect(housesShortOfInput(BORN.get('r2r-hamlet-49')).get('Peat cutter'), 'the worked-out peat cutter\'s mark keeps its peat').toBe('peat');
  });

  it('the mark\'s own reading of one house keeps the noun, and the page prints its story alone', () => {
    const town = BORN.get('r2r-hamlet-49');
    expect(supplyOfHouse(town, 'Peat cutter')?.mark).toBe('Short of peat.');
    const lines = resourceGapLines(town).map((l) => l.impact);
    expectAbsentWithAnchor(lines, 'Short of peat: the peat cutter.', lines.find((l) => l.startsWith(`The peat cutter ${TOWNS['r2r-hamlet-49'].story}.`)));
  });

  it('the page\'s mark still reads every house the story line tells of', () => {
    expectNoSeedFailures(collectSeedFailures(Object.entries(TOWNS).filter(([, want]) => !!want.house), ([seed, want]) => {
      const short = housesShortOfInput(BORN.get(seed));
      const name = [...short.keys()].find((k) => k.toLowerCase().startsWith(String(want.house)));
      expect(name, `${seed}: the ${want.house} is still marked short`).toBeTruthy();
    }), 'the mark still reads every house the story line tells of');
  });

  it('N4: the owner\'s page, the public projection and the share veil print the same gap lines', () => {
    expectNoSeedFailures(collectSeedFailures([...BORN], ([seed, town]) => {
      const own = resourceGapLines(structuredClone(town)).map((l) => l.impact);
      if (!CRISIS_FIRST.has(seed)) expect(own.length, `${seed}: a gap line prints`).toBeGreaterThan(0);
      expect(resourceGapLines(toPublicSafe(structuredClone(town))).map((l) => l.impact), `${seed}: public`).toEqual(own);
      expect(resourceGapLines(projectShareVeil(toPublicSafe(structuredClone(town)), null)).map((l) => l.impact), `${seed}: veil`).toEqual(own);
    }), 'N4: the owner\'s page, the public projection and the share veil alike');
  });
});
