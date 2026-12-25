/**
 * mintedFaceUnderworld.test.js — COHERENCE-POWERS-7 (the brief's leftover 1, from R2-CODE-A item 7): A MINTED FACE'S
 * SECRET NAMES NO THIEVES' GUILD THE TOWN LACKS. The roster's cards are rewritten by `npcGenerator.js :: mergeNPCLists`;
 * a face minted later, at the seam (`people/castPowers.js :: landMemberships`: a noble body's lord, a bloc's speaker, a
 * claimant), drew its secret after that pass and kept "On the payroll of the thieves' guild, and tells it what they hear" in a
 * town whose crime is a smuggling network or rival gangs. The cure is one rule in the crime signal's home
 * (`domain/crimeSignal.js :: withTownsOwnUnderworld`), run on the minted face after its draw: no crime at all, F4's
 * "a powerful outside interest"; crime with no thieves' or criminal guild, "the local underworld". A criminal power's
 * NAME is never written in (a power can be hidden by hand; record 331's law).
 *
 * Before the cure, at the lane's base 714381934 (the census's 720 births, app shape): four minted faces carry the line —
 * r2r-metropolis-39 (the lord of Noble Houses), r2s-politically_fractured-city-1 (the bloc's speaker),
 * r2s-indebted-city-0 and r2s-succession_void-city-2 (the lord of The Peerage). Every expected word is a literal.
 *
 * RE-KEYED BY IDENTITY (POWERS-13): the line's merge (835cce92c) re-dealt r2s-succession_void-city-2's roster (The
 * Peerage and The Landed Bloc are no longer minted there; its minted lords draw other secrets), so the town no longer
 * carries the exposure. Its row is now r2r-metropolis-213 (the lord of Noble Houses), the first town of a scan of fresh
 * seeds at 3909655c3 (r2r-city/metropolis-71..250, r2s-<crisis>-city/metropolis-10..19) whose minted face draws the
 * payroll line in a town with no thieves' or criminal guild; the scan read exposure only. On the 720 at 3909655c3 the
 * other three towns are the only such faces.
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): the next r2r-city after 243 with no thieves' or criminal guild whose minted lord reads the cured line, r2r-city-246 -> r2r-city-486 (243 486 545 of 243..699)
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { withTownsOwnUnderworld } from '../../../src/domain/crimeSignal.js';

const DIALS = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat',
  nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true,
  magicExists: true, contentProfile: 'grounded',
});
/** The census's seed shapes: r2r-<size>-<i> calm, r2s-<crisis>-<size>-<i> forced. @param {string} seed @param {boolean} [lawOne] */
function born(seed, lawOne = false) {
  const calm = seed.match(/^r2r-(\w+)-\d+$/);
  const forced = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const cfg = calm ? { ...DEFAULT_CONFIG, ...DIALS, settType: calm[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, settType: forced[2], selectedStresses: [forced[1]], selectedStressesRandom: false };
  return generateSettlementPipeline({ ...birthConfig(cfg), _seatLawVersion: 2, ...(lawOne ? { _seatLawVersion: 1, _fortuneLawVersion: 1 } : {}) }, null, // BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the census's rows, read under the law before the grid
    { seed, customContent: {} });
}
const GUILD = /thie(?:f|ves)['’]?\s+guild|criminal guild/i;
/** Whether the town has a thieves' or criminal guild among its powers or houses. @param {any} s */
const hasGuild = (s) => [...(s.powerStructure?.factions || []).map((f) => f.faction), ...(s.institutions || []).map((i) => i.name)]
  .some((n) => /thie|criminal guild/i.test(String(n || '')));
/** The minted faces (the seam's ids). @param {any} s */
const minted = (s) => (s.npcs || []).filter((c) => c?.institution?.kind === 'power');

describe('COHERENCE-POWERS-7 leftover 1 · the rule, in its home', () => {
  const LINE = "On the payroll of the thieves' guild, and tells it what they hear";
  it('no crime at all: F4\'s "a powerful outside interest"', () => {
    expect(withTownsOwnUnderworld(LINE, { present: false, factions: [], houses: [] }, null))
      .toBe('On the payroll of a powerful outside interest, and tells it what they hear');
  });
  it('crime with no thieves\' guild: "the local underworld", and never a criminal power\'s name', () => {
    expect(withTownsOwnUnderworld(LINE, { present: true, factions: ['The Black Circle'], houses: ['Smuggling network'] }, 'The Black Circle'))
      .toBe('On the payroll of the local underworld, and tells it what they hear');
    expect(withTownsOwnUnderworld("Is on the thieves' guild payroll", { present: true, factions: [], houses: ['Rival gangs'] }, null))
      .toBe('Is on the payroll of the local underworld');
  });
  it('a town with a thieves\' guild keeps the line; a line with no guild is untouched', () => {
    expect(withTownsOwnUnderworld(LINE, { present: true, factions: [], houses: ["Thieves' guild chapter"] }, null)).toBe(LINE);
    expect(withTownsOwnUnderworld(LINE, { present: true, factions: ["Thieves' Guild"], houses: [] }, "Thieves' Guild")).toBe(LINE);
    expect(withTownsOwnUnderworld('Owes the miller', { present: false, factions: [], houses: [] }, null)).toBe('Owes the miller');
  });
});

describe('COHERENCE-POWERS-7 leftover 1 · the four minted faces of the census\'s 720', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });
  it('every minted face of the four towns reads "the local underworld", and no minted face names a guild the town lacks', () => {
    expectNoSeedFailures(collectSeedFailures([
    // BORN UNDER LAW 1 (THE FLIP, CLOSE-6 F-JOIN-2, 2026-11-23; the chair's ruling on the STOP, the bar4 (e2) form): r2r-metropolis-39's
    // case, a minted lord drawing the payroll line in a town with no thieves' or criminal guild, is extinct lit beyond this arm's
    // own rows: of 2,080 lit births searched (r2r-metropolis 0..699, r2r-city 0..299, r2r-town 0..299, r2s metropolis 0..11 and
    // r2s city and town 0..19 of every crisis) it holds only at r2r-metropolis-213 and r2s-indebted-city-0, both rows here.
    // PLAUSIBLE, by reading: the lit roster seats a thieves' guild at r2r-metropolis-39 and re-deals the minted faces' draws, and
    // the payroll draw on a lord is rare. Under both laws at 1 the metropolis is the one the review read; the other three rows
    // stay lit.
    // RE-ANCHORED (births (d) re-deal, 2026-12-21, the chair's ruling D): the births re-deal the minted faces' draws, and neither
    // r2r-metropolis-39 (law 1) nor r2r-metropolis-213 keeps a minted face drawing the payroll line; scanned lit, r2r-city 0..299
    // then r2r-metropolis 0..699, the first towns with no thieves' or criminal guild whose minted face reads the cured line (written
    // by withTownsOwnUnderworld alone) are r2r-city-243 and r2r-city-246, each its lord (then r2r-city-279)
    // RE-KEYED 2026-12-25: r2r-city-243, r2s-indebted-city-0 and r2r-city-486 -> the first town, city and metropolis of the succession's births whose lord reads the
    // cured line: none of r2r-city 0..508 and r2s-indebted-city 0..399 has such a lord today, so the file's next family
    ['r2s-succession_void-town-14', 'the lord', false],
    ['r2s-politically_fractured-city-1', "the bloc's speaker", false],
    ['r2s-succession_void-city-68', 'the lord', false],
    ['r2s-succession_void-metropolis-25', 'the lord', false],
  ], ([seed, title, lawOne]) => {
    const s = born(seed, lawOne);
    expect(hasGuild(s)).toBe(false);
    const faces = minted(s);
    expect(faces.filter((c) => GUILD.test(String(c.secret?.what || ''))).map((c) => `${c.title}: ${c.secret.what}`)).toEqual([]);
    // RE-KEYED BY IDENTITY (TAIL-TITLES K-C): a minted face is found by the FACE it holds (`institution.title`); a woman
    // lord's title reads "the lady" (r2r-metropolis-213's minted lord is a woman)
    expect(faces.filter((c) => (c.institution?.title ?? c.title) === title).map((c) => c.secret?.what))
      .toContain('On the payroll of the local underworld, and tells it what they hear');
  }), 'every minted face of the four towns reads "the local underworld", and no minted face names a guild the town lacks');
  }, 240_000);
});
