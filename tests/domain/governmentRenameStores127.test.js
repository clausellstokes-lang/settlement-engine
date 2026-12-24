/**
 * governmentRenameStores127.test.js — CULTURE-TRUE 127 (the thirteenth chair's ruling 127-18 of 2026-11-30, reader 127's
 * addendum): THE DM'S RENAME OF A NEW-NAMED SEAT STORES WHAT ITS OLD-NAMED TWIN STORES. At the rename, 124b's writer
 * (`facts/powerKind.js :: kindFromName`, read by `factionRename.js :: kindOfRecordBefore`) and the seat's form
 * (`seat/formVerdicts.js :: formVerdicts`) STORE what the classifiers say of the OLD name: the ruler kind (`priest`), the order
 * (`lawful`), the faith, the form's row and family. A classifier read without the door would freeze the misreading into the
 * record for good. The door sits INSIDE the classifiers (127-13: `rulerKindOfLabel`, `formPatterns.js`, `formKindOf`,
 * `officeFamilyOfForm` read `governmentMatchName`), so the store cannot meet a new name raw.
 * The three V births reader 127 rendered (dp-town-134 "Temple Council", dp-city-134 "High Temple Council", dp-town-7
 * "Council of Notables"), each against its twin (the same record, only the name swapped to the old one), renamed through
 * the store's own action: the governing power's stored kind is the same, and holds the old name's verdicts.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from '../../src/store/settlementSlice.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { governingFactionOf } from '../../src/domain/rulingPower.js';
import { powerKindOf } from '../../src/domain/facts/powerKind.js';
import { formVerdicts } from '../../src/domain/seat/formVerdicts.js';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
const CASES = /** @type {const} */ ([['dp-town-134', 'Temple Council', 'Church Council'], ['dp-city-134', 'High Temple Council', 'Ecclesiastical Council'],
  ['dp-town-7', 'Council of Notables', 'Council of Aldermen']]);
/** @param {unknown} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
const stubSlice = () => ({
  auth: { user: null, tier: 'free', loading: false },
  config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
  institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {},
  customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true,
  isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {},
});
/** The governing power's stored kind after the DM renames it, through the store's own action. @param {any} rec */
async function kindAfterRename(rec) {
  const store = create(immer((/** @type {any[]} */ ...a) => ({ ...stubSlice(), .../** @type {any} */ (createSettlementSlice)(...a) })));
  store.setState((/** @type {any} */ s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const s = /** @type {any} */ (store.getState()).settlement;
  await /** @type {any} */ (store.getState()).renameFaction((s.powerStructure.factions || []).indexOf(governingFactionOf(s)), 'The Ashen Compact');
  return powerKindOf(governingFactionOf(/** @type {any} */ (store.getState()).settlement));
}

/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
  for (const seed of [...CASES.map(([sd]) => sd), 'dp-town-13', 'dp-city-20']) {
    const row = rows.find((/** @type {any} */ r) => r.seed === seed);
    // its rule belongs to the seat law before the grid's
    born[seed] = generateSettlementPipeline({ ...birthConfig(row.config), _seatLawVersion: 2 }, null, { seed: row.seed, customContent: {} });
  }
}, 600_000);

describe('127-18: the DM\'s rename of a new-named seat stores what its old-named twin stores', () => {
  for (const [seed, name, oldName] of CASES) {
    test(`${seed}: ${name} / ${oldName}`, async () => {
      const rec = born[seed];
      expect(governingFactionOf(rec)?.faction, 'anti-vacuity: the birth is governed by the new name').toBe(name);
      const twin = JSON.parse(JSON.stringify(rec).split(name).join(oldName));
      const kind = await kindAfterRename(rec); const twinKind = await kindAfterRename(twin);
      expect(kind, 'anti-vacuity: the rename stored a kind').toBeTruthy();
      expect(kind).toEqual(twinKind);
      if (oldName === 'Church Council') expect(/** @type {any} */ (kind).ruler, 'the stored ruler kind').toBe('priest');
      if (oldName === 'Ecclesiastical Council') expect(/** @type {any} */ (kind).form?.order, 'the stored order').toBe('lawful');
    });
  }
  test('the stored verdicts are the old names\' own: a priest\'s seat for the temple councils, lawful for the high one', () => {
    expect(formVerdicts('Temple Council')).toEqual(formVerdicts('Church Council'));
    expect(formVerdicts('High Temple Council')).toEqual(formVerdicts('Ecclesiastical Council'));
    expect(formVerdicts('Council of Notables')).toEqual(formVerdicts('Council of Aldermen'));
    expect(formVerdicts('High Temple Council').order).toBe('lawful');
  });
});

// RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening, so every seed deals another settlement): was dp-town-26, an Arcane Council
// now; dp-town-13 is the lowest town of the plan under a Temple Council whose religious power stands beside it. dp-city-20 stays.
describe('127-19 / 127-21 (2): the religious power\'s birth line reads the seat\'s name through the door (rulingStructure.js)', () => {
  test('a Temple Council town prints the Church Council\'s line; a High Temple Council city the Ecclesiastical Council\'s', () => {
    const descs = (/** @type {any} */ rec) => (rec.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f?.desc || ''));
    expect(born['dp-town-13'].powerStructure?.government, 'anti-vacuity').toBe('Temple Council');
    expect(descs(born['dp-town-13']).some((d) => d.includes('Church authority is the formal source of governing legitimacy here'))).toBe(true);
    expect(born['dp-city-20'].powerStructure?.government, 'anti-vacuity').toBe('High Temple Council');
    expect(descs(born['dp-city-20']).some((d) => d.includes('tithes, land, and courts are all ecclesiastical'))).toBe(true);
  });
});
