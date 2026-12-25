/**
 * claimsReadInHallForm.test.js: ENGINE-CURE 20 (the nineteenth chair's N-107 point 7 (a); ENGINE-CURE CHECK 1's find 2). WHERE THE
 * CONSERVATION LOWERS A WORD, NO STORED CLAIM THE TABLE REFUSES AT THE FINAL WORD STANDS BESIDE IT, IN WHATEVER FORM THE SEAT'S
 * WORD HAS GIVEN IT. Under a seat that is no council the power step puts a claim's "council" in its "hall" form after the rungs
 * read it (`power/claimStanding.js :: settleClaimsToLabel`); the conservation's second reading (`settleClaimsToFinalLabel`) must
 * meet the claim in that form. The reader's three towns, made as a person makes a town with every Create dial on Random (the
 * census's shape, `bar5PowersStanding.test.js :: born`), and one control where a claim in the hall form stands beside a word that
 * fell but does not deny it. THE TWO LAWS, UNCHANGED: powerDescClaimLabel's CLAIMS, read from that file's own text (sliced and
 * evaluated, never retyped), and bar5's detector (`tests/helpers/pageLaws/law1.mjs :: law1c, law1d`) over the record's printed
 * lines as bar5PowersStanding reads them.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { law1c, law1d } from '../helpers/pageLaws/law1.mjs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { cardStandingLine } from '../../src/domain/display/cardStandingRead.js';
// RE-KEYED 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement): r2r-metropolis-43 (The Guild Alliance) -> 56 (Merchants), the lowest whose merchant power is Suppressed after the power step gave it this very claim and whose card prints the ladder's rung (read at `claimStanding.js :: settleRungsToLabel`; in 50 the same power holds the seat, and its card prints the holder's line)

// powerDescClaimLabel.test.js's own CLAIMS, sliced from its text and evaluated (the law has one home)
const LAW_TEXT = readFileSync(new URL('./powerDescClaimLabel.test.js', import.meta.url), 'utf8');
const LAW_START = LAW_TEXT.indexOf('const CLAIMS = [');
const LAW_END = LAW_TEXT.indexOf('];', LAW_START);
if (LAW_START < 0 || LAW_END < 0) throw new Error('powerDescClaimLabel.test.js: CLAIMS not found');
/** @type {RegExp[]} */
const CLAIMS = new Function(`return ${LAW_TEXT.slice(LAW_START + 'const CLAIMS = '.length, LAW_END + 1)};`)();

/** the census's dials (bar5PowersStanding.test.js, CENSUS-3 :: seedcfg.mjs) */
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed */
const born = (seed) => /** @type {any} */ (generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'metropolis' }), _seatLawVersion: 2 }, null, { seed, customContent: {} }));
/** the record's own printed lines, as bar5PowersStanding.test.js :: recordTabs reads them @param {any} s */
const recordTabs = (s) => ({
  'Systems/Power': (s?.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f?.desc || '')),
  'Summary/People': (s?.npcs || []).flatMap((/** @type {any} */ n) => { const st = cardStandingLine(n, s); return [`${n.name} ●`, String(n.structuralPosition || ''), ...(st ? [`Standing ${st}`] : [])]; }),
});

/** the reader's three: [town, the power, its word, the claim's opening as the power step left it] */
const READER = /** @type {Array<[string, string, string, string]>} */ ([
  ['r2r-metropolis-35', 'The Commercial Circle', 'Minor', 'Dominant commercial class at a trade nexus;'],
  // RE-KEYED 2026-12-25: r2r-metropolis-22 -> 173, the forge moved on 2026-12-24 and 2026-12-25 and 22 has no Landed Bloc now; the one of 200 whose bloc is told this very claim once the
  // conservation's second reading is taken out of a scratch copy
  ['r2r-metropolis-173', 'The Landed Bloc', 'Minor', 'Hereditary landowners whose land rights and military obligations are structurally embedded'],
  ['r2r-metropolis-56', 'Merchants', 'Suppressed', 'The established merchants fund civic works and expect access to the hall in return.'],
]);
/** the control: a claim in its hall form beside a word that fell and does not deny it (Strong to Significant) */
const KEEP = /** @type {[string, string, string, string]} */ (['r2r-metropolis-31', 'Military', 'Significant', 'Standing army with genuine political weight; command appointments are patronage, and the hall knows it.']);

/** @type {Record<string, any>} */
const towns = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of [...READER.map((r) => r[0]), KEEP[0]]) towns[seed] = born(seed);
}, 600000);

describe('ENGINE-CURE 20 · the two laws over the reader\'s towns (a claim the seat\'s word has put in its hall form)', () => {
  it('powerDescClaimLabel\'s law: no covered claim beside a Minor or Suppressed word', () => {
    const failures = collectSeedFailures([...READER.map((r) => r[0]), KEEP[0]], (seed) => {
      const claiming = (towns[seed].powerStructure?.factions || [])
        .filter((/** @type {any} */ f) => (f.powerLabel === 'Minor' || f.powerLabel === 'Suppressed') && CLAIMS.some((re) => re.test(String(f.desc))))
        .map((/** @type {any} */ f) => `${f.faction} (${f.powerLabel}): ${String(f.desc).slice(0, 80)}`);
      expect(claiming, seed).toEqual([]);
    });
    expectNoSeedFailures(failures, 'no covered claim beside a Minor or Suppressed word');
  });
  it('bar5\'s law: law1c and law1d find nothing', () => {
    const failures = collectSeedFailures([...READER.map((r) => r[0]), KEEP[0]], (seed) => {
      const found = [...law1c({ record: towns[seed], tabs: recordTabs(towns[seed]), town: seed }), ...law1d({ record: towns[seed], tabs: recordTabs(towns[seed]), town: seed })];
      expect(found.map((x) => `${x.law}: ${String(x.line?.line || x.line || '').slice(0, 80)}`), seed).toEqual([]);
    });
    expectNoSeedFailures(failures, '1c and 1d: zero');
  });
  for (const [seed, power, word, opening] of READER) {
    it(`${seed}: ${power}, ${word}, no longer opens "${opening.slice(0, 40)}…"`, () => {
      const row = (towns[seed].powerStructure?.factions || []).find((/** @type {any} */ f) => f.faction === power);
      expect(row?.powerLabel).toBe(word);
      expect(String(row?.desc).startsWith(opening)).toBe(false);
    });
  }
  it(`KEEP ${KEEP[0]}: ${KEEP[1]}, ${KEEP[2]}, keeps its claim in the hall form (the word does not deny it)`, () => {
    const row = (towns[KEEP[0]].powerStructure?.factions || []).find((/** @type {any} */ f) => f.faction === KEEP[1]);
    expect(row?.powerLabel).toBe(KEEP[2]);
    expect(String(row?.desc).startsWith(KEEP[3])).toBe(true);
  });
});
