/**
 * tests/components/economyPostureShown.test.js — AR-2b (the chair's ruling of 2026-12-04; vetoable by the owner).
 *
 * THE GUARANTEE: the economy desk's export posture (DS-ECO-10) states a count of exports only as the page prints them
 * (`tradeListDisplay.js :: exportsAsPrinted`): a sentence of the "limited" pool (one export) prints only where the page
 * prints exactly one, one of the "established" pool (several) only where it prints two or more. One reader in the desk's
 * read (`economyDeskRead.js`); the other statuses are the record's.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { exportsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { deriveExportPosture } from '../../src/domain/display/exportPosture.js';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';
import { DOSSIER_STATE_PROSE_ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';

const poolRes = (key) => DOSSIER_STATE_PROSE_ECONOMY['DS-ECO-10'].pools[key].map((v) => new RegExp(`^${v.text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[a-z]+\}/g, '.+').replace(/\btown\b/g, '\\w+')}$`)); // the corpus writes the tier noun as "town"; the desk renders it per tier
/** @type {Array<{ seed: string, recordStatus: string, shown: number, text: string|null }>} */
const rows = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [tier, crisis] of [['thorp', null], ['village', null], ['village', 'under_siege']]) {
    for (let i = crisis ? 38 : 0; i < (crisis ? 39 : 100); i += 1) {
      const seed = `ar-${tier}-${i}`;
      const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...(crisis ? { selectedStressesRandom: false, selectedStresses: [crisis] } : {}) }), null, { seed, customContent: {} })));
      const u = /** @type {any} */ (economyDeskRead(s, { tierNoun: tier, tier, playerView: false }))?.exportPosture;
      rows.push({ seed: crisis ? `${seed}+${crisis}` : seed, recordStatus: deriveExportPosture(s).status, shown: exportsAsPrinted(s).length, text: u ? (u.text ?? u.sentence ?? null) : null });
    }
  }
}, 600_000);

describe('the export posture states a count only as the page prints the exports (AR-2b)', () => {
  it('the corpus holds a record whose posture count the page disagrees with, both ways (non-vacuity)', () => {
    // RE-KEYED 2026-12-23 (RUN 22): was ar-village-6, which sends out several goods now and prints one. Neither ar-village-0..399 nor
    // ar-thorp-0..399 holds a record of one export that the page leaves out, so the crisis is chosen in the form, the sample kept whole and
    // one row longer: ar-village-38 besieged is the lowest. Cause: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
    // RE-KEYED 2026-12-25: ar-village-38 besieged (an entrepot now) -> ar-village-25, of the sample itself; the joined lanes of 2026-12-24 and 25 (goods, trade and the people of a conflict) dealt the births anew; the lowest of the family that shows it. The besieged row stays in the sample
    expect(rows.find((r) => r.seed === 'ar-village-25')).toMatchObject({ recordStatus: 'limited', shown: 0 });
    expect(rows.find((r) => r.seed === 'ar-thorp-67')).toMatchObject({ recordStatus: 'established', shown: 1 });
  });
  it('a "limited" sentence prints only where the page prints exactly one export', () => {
    const limited = poolRes('POSTURE: limited');
    expect(rows.filter((r) => r.text && limited.some((re) => re.test(r.text)) && r.shown !== 1).map((r) => r.seed)).toEqual([]);
  });
  it('an "established" sentence prints only where the page prints two or more', () => {
    const established = poolRes('POSTURE: established');
    expect(rows.filter((r) => r.text && established.some((re) => re.test(r.text)) && r.shown < 2).map((r) => r.seed)).toEqual([]);
  });
});
