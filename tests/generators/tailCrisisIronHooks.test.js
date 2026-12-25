/**
 * TAIL-CRISIS K9/K17 (READ-ALL 22079 22080 20908; the seat TAIL-CRISIS-3): THE PEACETIME IRON HOOKS NAME NO SMITHS, NO
 * FORGE AND NO IRON MERCHANTS (`generators/economy/foodBalance.js`, the three literals by the chair's exception, and their
 * keys in `generators/economy/outlookHookSiblings.js :: PEACE_IRON_HOOKS`). The hooks are stored on the record
 * (`economicViability.plotHooks`): the test reads the birth's own. One collected test on births of the census's own seeds (CENSUS-3
 * seedcfg.mjs, the r2r-/r2s- arms, copied): each FALSE pair is a (seed, words) the town printed at the base and must not
 * print now, with what prints in its place; each KEEP pair a true sibling that prints at both.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { pricedText } from '../../src/domain/display/priceLines.js';
import { PEACE_IRON_HOOKS } from '../../src/generators/economy/outlookHookSiblings.js';
import { pricedTown } from '../helpers/pricedTown.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-town-20 -> r2r-town-113, r2r-town-17 -> r2r-town-31, r2r-town-49 -> r2r-town-64

// RE-KEYED 2026-12-23 (RUN 17; the forge's figures were set for the opening: 967fc90e9b what a place sells and buys, 3d53e4737e what stands where): the lowest seed of the same family that shows the row by itself, searched over 400: FALSE r2r-town-113 -> r2r-town-2, r2r-town-1 -> r2r-town-15, r2r-town-31 -> r2r-town-1, r2r-town-64 -> r2r-city-181 and KEEP r2r-town-26 -> r2r-city-8 (no town, village, hamlet or thorp of 400 each holds the last two: the next family the census uses)

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** @type {Map<string, any>} */
const born = new Map();
/** @type {(seed: string) => any} */
let birth;

beforeAll(async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  birth = (seed) => {
    if (born.has(seed)) return born.get(seed);
    let m = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
    let cfg;
    if (m) cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
    else {
      m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
      if (!m) throw new Error(`no configuration for ${seed}`);
      cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
    }
    const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
    born.set(seed, s);
    return s;
  };
}, 120000);

/** The stored outlook hooks of a birth, joined. @param {any} s */
const hooks = (s) => (s.economicViability?.plotHooks || []).map((h) => String(h?.hook ?? h ?? '')).join('\n');

const stands = (/** @type {any} */ s, /** @type {RegExp} */ re) => (s.institutions || []).some((/** @type {any} */ i) => re.test(String(i.name)));
const PEACE = /** the hooks are peacetime's, and ride on iron bought in */ (/** @type {any} */ s) => [s.stress || []].flat().every((/** @type {any} */ e) => !/^(wartime|under_siege|occupied)$/.test(e?.type)) && (s.economicState?.primaryImports || []).some((/** @type {string} */ x) => /^iron\b/i.test(x));
/** what each re-keyed seed must hold for its row to ask anything, asserted first @type {Record<string, [string, (s: any) => boolean]>} */
const PREMISE = {
  'r2r-city-115': ['peace, iron bought in, a smith stands', (s) => PEACE(s) && stands(s, /smith/i)],
  'r2r-town-85': ['peace, iron bought in, a smith stands', (s) => PEACE(s) && stands(s, /smith/i)],
  'r2r-town-188': ['peace, iron bought in, a smith stands', (s) => PEACE(s) && stands(s, /smith/i)],
  'r2r-city-181': ['peace, iron bought in, no smith stands', (s) => PEACE(s) && !stands(s, /smith/i)],
  'r2r-metropolis-75': ['peace, iron bought in, no smith stands', (s) => PEACE(s) && !stands(s, /smith/i)],
};
const held = (/** @type {string} */ seed, /** @type {any} */ s) => { const p = PREMISE[seed]; if (p) expect(p[1](s), `premise: ${seed}: ${p[0]}`).toBe(true); };

/** [seed, words that must NOT print, what prints in their place] */
const FALSE = [
  // RE-KEYED BY IDENTITY (TAIL-CLOSE-TESTS-B, the crisis seat's answer): since 2ac50c55 (TAIL-DEFECON-3's declared move: an
  // iron hook prints only where the import list holds iron) r2r-hamlet-35 and r2r-hamlet-30 import only salt and incense, so no
  // iron hook prints there at all. The same two lines are read where they print: r2r-town-20 (the doubled line, iron ore
  // imported) and r2r-town-1 (the rations line, iron imported).
  // RE-AIMED 2026-12-25: a stored line that states a price prints only where the settlement's own prices bear it (b6e5e3277d); else the late carts stand for it.
  // r2r-town-2 -> r2r-city-115, the lowest where iron costs double; r2r-town-1 -> r2r-town-188, the lowest where the toll's line stands; r2r-city-181 has more iron
  // than anyone buys and reads that (f9eed3ae9b), and its own line is read on a made price below (no birth of 1,000 without a smith pays double for iron)
  ['r2r-city-115', 'The iron merchants have doubled their price this season, and the smiths', 'Iron costs at least double this season, and tools are being mended with scrap.'], // 20908
  // RE-KEYED 2026-12-25: r2r-town-15 -> -85, why: iron costs no more than usual at -15 and nobody is short of it, so its carts are not late (wantingLines.js); the lowest town with a smith where they are
  ['r2r-town-85', 'The smiths are rationing what they have', 'What iron there is will not last long, and after that no tool gets mended.'], // 22079
  ['r2r-town-188', 'The smiths blame whoever set it', 'People blame whoever set it, and the tools still need mending.'], // 22080
  ['r2r-city-181', 'The iron merchants have doubled their price this season, and iron for tools', 'Carts of iron keep coming, and there is more of it here than anyone will buy.'], // the twin, same fault
];

/** [seed, a true sibling that must still print] */
const KEEP = [
  // RE-KEYED 2026-12-25: r2r-city-8 -> r2r-metropolis-75, the lowest without a smith that still waits for its carts; 8 has iron to spare (f9eed3ae9b)
  ['r2r-metropolis-75', 'The iron carts are three weeks late and the carters will not say why. Broken tools stay broken, and work waits.'], // the twin, unchanged
];

describe('TAIL-CRISIS K9/K17: the peacetime iron hooks name no smiths, forge or iron merchants', () => {
  it('no FALSE words print, and the reworded line prints in their place', () => {
    const failures = collectSeedFailures(FALSE, ([seed, gone, instead]) => {
      held(seed, birth(seed));
      const text = hooks(birth(seed));
      expectAbsentWithAnchor(text, gone, instead, seed);
      expect(text, seed).toContain(instead);
    });
    expectNoSeedFailures(failures, 'each FALSE town prints no false words, and the reworded line in their place');
  }, 300000);
  it('where no smith stands and iron costs double, the twin of the doubled price says so and names no merchants', () => {
    const twin = PEACE_IRON_HOOKS[0][1];
    const said = pricedText(twin, pricedTown(birth('r2r-city-181'), { wares: { bar_iron: 'double' } }));
    expect(said).toContain('Iron costs at least double this season, and metal for tools and repairs is hard to come by.');
    expect(said).not.toMatch(/smith|merchant/i); // anchored: the line above reads the same text
  });
  it('every KEEP sibling still prints', () => {
    const failures = collectSeedFailures(KEEP, ([seed, kept]) => { held(seed, birth(seed)); expect(hooks(birth(seed)), seed).toContain(kept); });
    expectNoSeedFailures(failures, 'every KEEP sibling still prints');
  }, 300000);
});
