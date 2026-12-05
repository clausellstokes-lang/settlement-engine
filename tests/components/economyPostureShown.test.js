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
  for (const tier of ['thorp', 'village']) {
    for (let i = 0; i < 100; i += 1) {
      const seed = `ar-${tier}-${i}`;
      const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} })));
      const u = /** @type {any} */ (economyDeskRead(s, { tierNoun: tier, tier, playerView: false }))?.exportPosture;
      rows.push({ seed, recordStatus: deriveExportPosture(s).status, shown: exportsAsPrinted(s).length, text: u ? (u.text ?? u.sentence ?? null) : null });
    }
  }
}, 600_000);

describe('the export posture states a count only as the page prints the exports (AR-2b)', () => {
  it('the corpus holds a record whose posture count the page disagrees with, both ways (non-vacuity)', () => {
    expect(rows.find((r) => r.seed === 'ar-village-6')).toMatchObject({ recordStatus: 'limited', shown: 0 });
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
