/**
 * governmentNameDoors127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's rulings 127-5 (2) and 127-11 (3) of
 * 2026-11-30): AT EVERY DOOR A TOWN COMES IN BY, AN OLD GOVERNMENT NAME RESOLVES TO THE SAME GOVERNMENT AS THE NEW ONE.
 * Three V births whose governing power is renamed (dp-town-26 "Temple Council", dp-city-20 "High Temple Council",
 * dp-town-7 "Council of Notables"), each with its OLD twin (the same record with the old name written in, as a town saved
 * before the rename holds it). Through each door, each way, the governing power resolves alike in every reader that keys on
 * its name (the seat table's kind, the office family and title, the fixer's title, the word matchers' "church" test), and
 * the door keeps the name it was given.
 * THE DOORS: a saved town (`savedSettlementsHydration.js :: commitSavedSettlementsHydration`: rows as stored), an import
 * (`normalizeSettlement`, the gallery import's and the PDF's adapter), a share (`galleryVeil.js :: galleryPayloadFor`).
 * A saved CONFIG and the CREATION SCREEN hold no government name (no config field names one; no option list offers one):
 * measured below, so they have no old name to resolve.
 * ⚠ THE LIMIT FOR SAVED TOWNS (127-11 (3)): a town that holds the OLD name as its stored power name PRINTS the old name
 * ("Church Council") wherever it prints its own name, and its stored sentences keep their words: a stored item is not
 * rewritten on the catalogue's word. Only what is drawn anew (a transfer's form, a new birth) prints the new name.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { commitSavedSettlementsHydration } from '../../src/store/savedSettlementsHydration.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { galleryPayloadFor } from '../../src/domain/display/galleryVeil.js';
import { formKindOf } from '../../src/domain/seat/seatTable.js';
import { officeFamilyOfForm, todayOfficeTitle, GOVERNMENT_FAMILY } from '../../src/data/cultureOfficeTitles.js';
import { seatMintTitleFor } from '../../src/generators/people/mintTitles.js';
import { governmentMatchName } from '../../src/data/governmentNameAliases.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json'; // the census's V corpus (the plan rows U6b measured)
// RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): an Arcane Council governs dp-town-26 now; the lowest V town a Temple Council governs is dp-town-13
const CASES = /** @type {const} */ ([['dp-town-13', 'Temple Council', 'Church Council'], ['dp-city-20', 'High Temple Council', 'Ecclesiastical Council'],
  ['dp-town-7', 'Council of Notables', 'Council of Aldermen']]);

/** @param {any} t @returns {string} the governing power's stored name */
const governing = (t) => String((t?.powerStructure?.factions || []).find((/** @type {any} */ f) => f?.isGoverning)?.faction ?? '');
/** @param {string} name @param {string} tier the readers' answers for a government's name */
const resolved = (name, tier) => ({ kind: formKindOf(name), family: officeFamilyOfForm(name), title: todayOfficeTitle(name, tier),
  mint: seatMintTitleFor(name).fallback ? 'head' : seatMintTitleFor(name).title, church: governmentMatchName(name).toLowerCase().includes('church') });
/** The doors: each takes a town and returns the town as it comes through. @type {Record<string, (t: any) => any>} */
const DOORS = {
  'a saved town': (t) => { const state = { savedSettlements: [] }; commitSavedSettlementsHydration((/** @type {any} */ fn) => fn(state), [t]); return state.savedSettlements[0]; },
  'an import': (t) => normalizeSettlement(t),
  'a share': (t) => galleryPayloadFor(t, { shareDm: true }),
};

describe('127 U6b: an old government name resolves alike at every door, each way', () => {
  /** @type {Array<{ seed: string, tier: string, now: any, old: any, name: string, oldName: string }>} */ const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
    for (const [seed, name, oldName] of CASES) {
      const row = rows.find((/** @type {any} */ r) => r.seed === seed);
      // its rule belongs to the seat law before the grid's
      const now = generateSettlementPipeline({ ...birthConfig(row.config), _seatLawVersion: 2 }, null, { seed: row.seed, customContent: {} });
      const old = JSON.parse(JSON.stringify(now).split(name).join(oldName));
      towns.push({ seed, tier: now.tier, now, old, name, oldName });
    }
  });

  test('anti-vacuity: each birth is governed by its renamed power, and its old twin by the old name', () => {
    expect(towns.map((t) => [governing(t.now), governing(t.old)])).toEqual(CASES.map(([, n, o]) => [n, o]));
  });

  for (const door of Object.keys(DOORS)) {
    test(`${door}: the old name keeps its words (the limit) and resolves as the new name does; the new name as itself`, () => {
      for (const t of towns) {
        const throughOld = DOORS[door](t.old); const throughNew = DOORS[door](t.now);
        const oldName = governing(throughOld); const newName = governing(throughNew); // every door carries the powers (measured: the DM's share too)
        expect(oldName, `${door} ${t.seed}: the stored word stays`).toBe(t.oldName);
        expect(newName).toBe(t.name);
        expect(resolved(oldName, t.tier), `${door} ${t.seed}`).toEqual(resolved(newName, t.tier));
        expect(resolved(newName, t.tier).family, `${door} ${t.seed}: a known government`).not.toBe(null);
      }
    });
  }

  test('a saved config and the creation screen hold no government name (nothing to resolve)', () => {
    const names = new Set(Object.keys(GOVERNMENT_FAMILY));
    expect(Object.entries(DEFAULT_CONFIG).filter(([, v]) => typeof v === 'string' && names.has(v))).toEqual([]);
    expect(DEFAULT_CONFIG.powerDynamicsConfig).toBe(null);
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(jsx?)$/.test(f) ? [p] : []; });
    const offered = files('src/components').filter((f) => /['"](Temple Council|Church Council|Theocratic Council|Elder Council)['"]/.test(readFileSync(f, 'utf8')));
    expect(offered).toEqual([]);
  });
});
