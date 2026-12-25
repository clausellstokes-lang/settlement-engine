/**
 * pdfCureStampServedExports.test.js — PDF-CURE D-13 (the fifteenth chair's ruling (A), 2026-12-05).
 *
 * THE PLAYERS' PAGE SAYS WHAT IT SELLS BY THE COLUMN IT PRINTS. The public economy stamp's export posture (DS-ECO-10; AR-2b
 * chose its pool by the count of exports the page prints) was composed off the OWNER's record, while the players' page
 * prints the exports of the SERVED page's record (the public projection under the party link's resting share veil), which
 * drops a contraband transit (its house hidden): a thorp
 * whose one export is "Contraband goods (transit)" told its players "Ask what this thorp sells and you get one answer, ..."
 * over an empty column (2 of 2,100 births: Nektarrema, Knockwell). The composer now hands the economy sites the served
 * page's record (`ctx.servedRecord`), and the posture's count and its {good} read it. A share whose veil the owner moves
 * after the save prints by its own veil until the next save (the stamp is composed at the save alone).
 *
 * THE STANDING ARM: over a corpus, through the party link's own build chain (`lib/gallery.js`:
 * projectShareVeil(toPublicSafe(the saved record))), the stamp's posture is the draw counted off the served projection, and
 * its pool's count class is the players' column's. A later change to what the page drops reds here, not on a page.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse, publicProseOf } from '../../src/domain/display/publicProse.js';
import { defaultVeilFor, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** A birth at the Create page's dials, by the measure's own seed. @param {number} i */
const birth = (i) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...RIDERS, settType: TIERS[i % TIERS.length] }), null, { seed: `d13-create-${i}`, customContent: {} });
/** The same thorp, its maker having taken every export but the contraband off: a page of one export. @param {any} owner */
const onlyContraband = (owner) => ({ ...owner, economicState: { ...owner.economicState, primaryExports: owner.economicState.primaryExports.filter((/** @type {string} */ x) => /^Contraband goods/.test(x)) } });
/** The players' page as the party link builds it, and what it prints. @param {any} owner */
function pageOf(owner) {
  const page = projectShareVeil(toPublicSafe(withPublicProse(owner, composePublicProse(owner))), writeShareVeil({}, []));
  const stamp = /** @type {any} */ (publicProseOf(page, 'economy:economics'))?.exportPosture ?? null;
  const served = projectShareVeil(toPublicSafe(owner), writeShareVeil({}, []));
  const drawn = /** @type {any} */ (economyDeskRead(owner, { playerView: true, tier: owner.tier, exportsFrom: served })).exportPosture;
  return { column: tradeListsAsPrinted(page).exports, stamp: stamp?.sentence ?? null, drawn: drawn?.sentence ?? null, pool: drawn?.provenance?.poolKey ?? null };
}
/** The pool the posture takes for a printed count (AR-2b's ladder). @param {number} n */
const poolForCount = (n) => (n === 0 ? 'POSTURE: none' : n === 1 ? 'POSTURE: limited' : 'POSTURE: established');
const COUNTED = new Set(['POSTURE: none', 'POSTURE: limited', 'POSTURE: established']);

describe('D-13: the stamp\'s export posture counts the column the players\' page prints', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('Nektarrema and Knockwell: a contraband transit the page does not print is not counted', () => {
    // RE-KEYED 2026-12-25: d13-create-438 and -330 send out no contraband now -> -240 (Rhodostoon), the lowest thorp of the measure that sends it beside one other good. No thorp of the first
    // 1,400 sends out contraband alone any more (trade follows the houses and the land since b04432ed7a), so the empty column is the same thorp's with the other good taken off.
    // [the page's record, the owner's printed exports, the players' column]
    const towns = /** @type {Array<[any, number, number]>} */ ([[onlyContraband(birth(240)), 1, 0], [birth(240), 2, 1]]);
    const failures = collectSeedFailures(towns, ([owner, ownerCount, columnCount]) => {
      const { column, stamp, drawn, pool } = pageOf(owner);
      expect(tradeListsAsPrinted(owner).exports.length, `${owner.name}: the owner's column (non-vacuity)`).toBe(ownerCount);
      expect(column.length, `${owner.name}: the players' column`).toBe(columnCount);
      expect(pool, owner.name).toBe(poolForCount(columnCount));
      expect(stamp, `${owner.name}: the stamp is the served projection's draw`).toBe(drawn);
    });
    expectNoSeedFailures(failures, 'the stamp counts the players\' column');
  }, 120000);

  test('THE KNOWN LIMIT (named, the chair\'s ruling): a share whose veil the owner lifts prints the contraband the stamp counted out', () => {
    // the stamp is composed at the save under the RESTING veil; a share whose veil is lifted later prints by its own veil until
    // the next save, so its stamp says less than its page (never more). A unit that cures this must change this pin.
    const owner = onlyContraband(birth(240)); // RE-KEYED 2026-12-25: -438 -> -240, as above
    const saved = withPublicProse(owner, composePublicProse(owner));
    const projection = toPublicSafe(saved);
    const lifted = writeShareVeil({}, defaultVeilFor(projection).map((d) => ({ address: d.address, hidden: false })));
    const page = projectShareVeil(projection, lifted);
    expect(tradeListsAsPrinted(page).exports, `${owner.name}: the lifted share's column`).toEqual(['Contraband goods (transit)']);
    expect(/** @type {any} */ (publicProseOf(page, 'economy:economics'))?.exportPosture?.sentence, owner.name).toBe(pageOf(owner).drawn);
    expect(pageOf(owner).pool, `${owner.name}: the stamp counted the resting page's empty column`).toBe('POSTURE: none');
  }, 120000);

  test('THE STANDING ARM: over the corpus, every stamp is the served draw and its count class is the players\' column\'s', () => {
    const ids = Array.from({ length: 48 }, (_, k) => 300 + k * 3).concat([240, 330, 438]);
    let counted = 0;
    const failures = collectSeedFailures(ids, (i) => {
      const owner = birth(i);
      const { column, stamp, drawn, pool } = pageOf(owner);
      expect(stamp, `${owner.name}: the stamp is the served draw`).toBe(drawn);
      if (!COUNTED.has(String(pool))) return; // entrepôt, vulnerable: the record's own status
      counted += 1;
      expect(pool, `${owner.name}: ${column.length} printed`).toBe(poolForCount(column.length));
    });
    expectNoSeedFailures(failures, 'the stamp and the column are one list');
    expect(counted).toBeGreaterThan(20);
  }, 600000);
});
