/**
 * tests/domain/tailDefeconDisplayLines.test.js — TAIL-DEFECON-D batch 1 (2026-11-15; the READ-ALL worklists of the
 * DEFECON group and of DISPLAY-ECON's Outlook rows (the chair's D11), `docs/chair/2026-11-14/tail/TAIL-DEFECON-D-HANDBACK.md`):
 * the Defense tab's and the Outlook's lines say only what the record holds. Each GONE pair is a census town (the 720's
 * configuration) that printed the sentence where its own record makes it false, red at the base 345f13157; each names
 * what prints in its place. Each KEEP pair is a town where the original is true, and still prints it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as birthConfigToday, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { criminalOpNote, deriveCriminalStructure, deriveSupportingCapabilities, foodEnduranceLine } from '../../src/domain/display/defenseDisplay.js';
import { deriveViability } from '../../src/domain/display/dossierViewModel.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

// The census's 720 configuration (SECOND-WAVE-CENSUS births.mjs): every random dial on.
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
// RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): Organized Crime stands among the powers of every occupied town
// of today (0..263) that keeps organized crime, and its rank heads another line, so B00162's town is born under the seat law before
// RE-KEYED 2026-12-23 (3d53e4737e, 3d544685b9: what stands, how a place is ruled): was -15, which keeps no criminal house now; -16 is the lowest of the family under that law
const OLDER_LAW = new Set(['r2s-occupied-town-16']);
function censusBirth(seed) {
  const birthConfig = (/** @type {any} */ cfg) => ({ ...birthConfigToday(cfg), ...(OLDER_LAW.has(seed) ? { _seatLawVersion: 2 } : {}) });
  let m = seed.match(/^r2r-(\w+)-(\d+)$/);
  if (m) return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} });
  m = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] }), null, { seed, customContent: {} });
}
/** The lines this batch's writers print: the Outlook, the supporting rows' notes, the criminal structure and operations, food endurance. */
function displayText(s) {
  const ops = (s.economicState?.safetyProfile?.criminalInstitutions ?? []).map((c) => (typeof c === 'string' ? c : c?.name));
  return [deriveViability(s).summary, ...deriveSupportingCapabilities(s).map((c) => c.note), deriveCriminalStructure(s)?.note,
    ...ops.map((n) => criminalOpNote(n)), foodEnduranceLine(s)?.sentence].filter(Boolean).join('\n');
}

/** [row, seed, the sentence that must NOT print, what prints instead] */
const GONE = [
  // RE-AIMED 2026-12-22 (the grid's law): B00162 was r2s-occupied-town-1 (KEEP r2r-town-7), B11428 r2s-plague_onset-village-3 (KEEP r2r-town-35)
  // RE-KEYED 2026-12-25: r2r-thorp-27 -> -9, why: 27 buys goods in now (ea2fd379b6, what a place sells and buys), so the refused words are true there; the lowest r2r-thorp to which nothing comes
  ['00585', 'r2r-thorp-9', 'buying in some of what its own land and trades do not provide', // VIABILITY-TRUE (G61): the twin's words take "some of"
    'gets through the year on its own land and trades, and goes without what they do not provide.'],
  // D13 STABLE-PICKS (point 120): each viability row below sits on a place that DRAWS the line it guards under the rendezvous
  // (DC2 for #00628; DC4 for #14073, #14072, #14075; DC3 out-hashing the rest but refused for #01134), so the old words red it
  ['00628', 'r2s-plague_onset-thorp-9', 'and the difference arrives', 'grows less than it eats, and part of the difference arrives'], // point 124 (the keys stand on the town's id): re-keyed by identity from r2s-plague_onset-thorp-1, probed
  ['14073', 'r2s-plague_onset-hamlet-5', 'Much of what', 'eats is brought in by road; its own land does not produce enough.'],
  ['14072', 'r2s-slave_revolt-village-12', 'Much of what', 'eats is brought in by river; its own land does not produce enough.'], // point 124 (the keys stand on the town's id): re-keyed by identity from r2s-slave_revolt-village-7, probed
  ['14075', 'r2s-plague_onset-village-28', 'Much of what', 'eats is brought in from outside; its own land does not produce enough.'], // point 124 (the keys stand on the town's id): re-keyed by identity from r2s-plague_onset-village-11, probed
  ['01134', 'r2s-slave_revolt-town-5', 'keeps order and pays its way', 'eats is brought in by road; its own land does not produce enough.'],
  ['B13779', 'r2s-plague_onset-thorp-0', 'the sick are tended by their own families', "No healer's house stands here; the sick are tended by one of the place's own."],
  ['B02441', 'r2r-city-2', 'A criminal operation with a hold on part of the place or its trade.', 'A quarter given over to pleasure, some of it barely legal.'],
  ['B00162', 'r2s-occupied-town-16', 'criminal ring decides what crime is allowed', 'The money from crime here passes through shops that look honest, and whoever runs it keeps out of sight.'],
  ['B11428', 'r2s-plague_onset-town-65', 'It keeps the streets quiet', 'One criminal ring decides what crime is allowed here.'], // point 121: the next vantage in rank (RING-2 > RING-4 > …) // point 124: under the id RING-2 still heads the rank (refused: streets not quiet) and the next is RING-1 (it was RING-4)
  ['09264', 'r2s-plague_onset-thorp-0', 'for about two months at full rations', 'household stores would carry the thorp for about a month and a half at full rations'],
];
/** [row, seed, a true sibling that must still print] */
const KEEP = [
  ['00585', 'r2r-thorp-6', 'buying in some of what its own land and trades do not provide'], // VIABILITY-TRUE (G61)
  // RE-KEYED 2026-12-25: thorp-4 -> -61 and town-13 -> -117, why: a gap of five parts in a hundred of the need or less is no gap now (facts/foodGap.js); the lowest of each family that prints the line
  ['00628', 'r2r-thorp-61', 'cannot feed itself: part of its food comes in by road.'], // point 124 (the keys stand on the town's id): re-keyed by identity from r2r-thorp-16, probed
  ['01134', 'r2r-town-117', 'keeps order and pays its way, but it has to buy food'], // D13: a DC3 drawer
  ['B13779', 'r2r-thorp-0', 'No healer is kept here; the sick are tended by their own families.'],
  ['B02441', 'r2r-city-2', 'Gambling without a licence.'],
  ['B00162', 'r2r-town-14', 'One criminal ring decides what crime is allowed here.'], // point 121: re-seated from r2r-town-7 (its rank now heads RING-4) to a town whose rank heads RING-1 // point 124 (the keys stand on the town's id): re-keyed by identity from r2r-town-40, probed
  ['B11428', 'r2r-town-17', 'It keeps the streets quiet because trouble brings the law'], // RE-KEYED 2026-12-23 (d2c40b09df, safe or dangerous): was r2r-town-58, whose streets are not quiet now // point 124 (the keys stand on the town's id): re-keyed by identity from r2r-town-0, probed
  // the lit birth's value (THE FLIP, 2026-11-23, both birth laws lit): the granary's months moved (was "about five months")
  ['09264', 'r2r-town-0', 'the stored grain would carry the town for about six months at full rations'],
];

const towns = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...GONE, ...KEEP].map((r) => r[1]))) towns[seed] = displayText(censusBirth(seed));
}, 600000);

describe('TAIL-DEFECON-D batch 1: the Defense tab\'s and the Outlook\'s lines say only what the record holds', () => {
  for (const [row, seed, gone, instead] of GONE) {
    test(`#${row} ${seed}: not "${gone}"; "${instead}"`, () => {
      expectAbsentWithAnchor(towns[seed], gone, instead, `#${row} ${seed}`);
    });
  }
  for (const [row, seed, kept] of KEEP) {
    test(`#${row} ${seed} keeps "${kept}"`, () => expect(towns[seed]).toContain(kept));
  }
});
