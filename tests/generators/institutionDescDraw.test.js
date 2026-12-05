/**
 * tests/generators/institutionDescDraw.test.js — CENSUS-1f unit 1b, Appendix B site 18 (H): the
 * institution description draw keeps its fnv pick and resolves the drawn text through
 * `drawDeclared` against CENSUS-4c's `DESC_VARIANT_DECLARATIONS` and CENSUS-1c's walls siblings.
 *
 * @enforced-by npx vitest run tests/generators/institutionDescDraw.test.js
 */
import { describe, expect, it } from 'vitest';
import { DESC_VARIANT_DECLARATIONS, DESC_VARIANT_SIBLINGS, INSTITUTION_DESC_VARIANTS } from '../../src/data/institutionDescVariants.js';
import { drawInstitutionDesc } from '../../src/generators/steps/institutionDescDraw.js';
import { pickVariant } from '../../src/kernel/proseHash.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { CALM_FACTS_ADMIT_ALL } from '../helpers/calmFactsDouble.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const ADMIT_ALL = { ...CALM_FACTS_ADMIT_ALL, guild: true, tier: 'metropolis', terrain: 'forest' };
/** A village with no market, no guild, no walls, inland plains. */
const BARE = factsOf({ institutions: [], tier: 'village', config: { terrainType: 'plains', tradeRouteAccess: 'road' } });

/** The site's pool (`[catalogDesc, ...variants]`; the catalogue line declares nothing) and a seed that draws a declared text. */
function declaredDraw(key) {
  const pool = ['The catalogue line, which presumes nothing.', ...INSTITUTION_DESC_VARIANTS[key]];
  for (let n = 0; n < 500; n++) {
    const seed = `s${n}:inst`;
    const t = pickVariant(pool, seed);
    if (DESC_VARIANT_DECLARATIONS[t]) return { pool, seed, drawn: t };
  }
  throw new Error(`no seed draws a declared text in ${key}`);
}

describe('the institution description draw resolves through drawDeclared (CENSUS-1f, site 18)', () => {
  it('a declared text the record refuses is not printed (village dairy farmer needs a market)', () => {
    const { pool, seed, drawn } = declaredDraw('village|Economy|Dairy farmer');
    const got = drawInstitutionDesc(pool, seed, BARE, 'village|Economy|Dairy farmer');
    expect(got).not.toBe(drawn);
    expect(DESC_VARIANT_DECLARATIONS[got]).toBeUndefined();
    expect(pool).toContain(got);
  });

  it('a record that admits every line keeps the old pick, for every table key (byte witness)', () => {
    // RE-KEYED BY THE PREMISE (FORCED-A (1), 67f28665bd, the chair's ruling of 2026-12-05). ADMIT_ALL never admitted the
    // thorp burial ground's "no clergy" line: it holds the `church` atom (LAST-DECLARE LR4) and leaves `church access`
    // unanswered, and an unanswered exclusion refuses. The old pick held only because the line's twin (then needing `church
    // access`) was refused too, and a set that admits nothing keeps its stored line; the twin now declares nothing, so the
    // door rightly gives it. The record that admits every line of a pool holding a line that excludes `church` answers both
    // atoms false (no church here, none within reach); that no line of such a pool needs either is asserted, so the premise
    // is proved, not assumed (was: ADMIT_ALL for every key; thorp|Religious|Burial ground @ a:x, b:y, c:z)
    const declOf = (/** @type {string} */ t) => /** @type {{ needs?: string[], excludes?: string[] }} */ (DESC_VARIANT_SIBLINGS[t]?.[0] ?? DESC_VARIANT_DECLARATIONS[t] ?? {});
    const NO_CHURCH = { ...ADMIT_ALL, faith: { ...ADMIT_ALL.faith, hasChurch: false, accessOnly: false } };
    const admitsAllOf = (/** @type {string[]} */ pool) => {
      if (!pool.some((t) => (declOf(t).excludes || []).includes('church'))) return ADMIT_ALL;
      expect(pool.filter((t) => (declOf(t).needs || []).some((a) => a === 'church' || a === 'church access')), 'no line of a pool that excludes the church needs it').toEqual([]);
      return NO_CHURCH;
    };
    const cases = Object.entries(INSTITUTION_DESC_VARIANTS).flatMap(([key, variants]) => ['a:x', 'b:y', 'c:z'].map((seed) => ({ key, pool: [...variants], seed })));
    expect(cases.filter(({ pool }) => admitsAllOf(pool) === NO_CHURCH).map(({ key, seed }) => `${key} @ ${seed}`), 'anti-vacuity: the re-keyed cases').toEqual(
      ['thorp|Religious|Burial ground @ a:x', 'thorp|Religious|Burial ground @ b:y', 'thorp|Religious|Burial ground @ c:z']);
    const failures = collectSeedFailures(cases, ({ key, pool, seed }) => {
      expect(drawInstitutionDesc(pool, seed, admitsAllOf(pool), key), `${key} @ ${seed}`).toBe(pickVariant(pool, seed));
    });
    expectNoSeedFailures(failures, 'every table key keeps its old pick under an admit-all record');
  });

  it('a walls sibling still resolves to its twin where the roster has no walls', () => {
    const [original, set] = Object.entries(DESC_VARIANT_SIBLINGS)[0];
    const twin = set.find((l) => l.twinOf);
    expect(drawInstitutionDesc([original], 'any:seed', BARE, 'sibling')).toBe(twin.text);
  });
});
