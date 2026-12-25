/**
 * governmentNamesEdgeSrc127.test.js — CULTURE-TRUE 127, U6b (the thirteenth chair's ruling 127-7 (b), 2026-11-30): THE EDGE SIDE
 * BUILT FROM SRC ACCEPTS A TOWN THAT HOLDS AN OLD GOVERNMENT NAME AND ONE THAT HOLDS THE NEW NAME ALIKE. The alias table
 * (data/governmentNameAliases.js) is in every edge entry's graph through domain/seat/seatTable.js (engine, aiCharter,
 * aiGrounding, aiOutputSchema; measured with esbuild's metafile, nothing written). This file runs the AI grounding entry
 * FROM SRC (`domain/aiGrounding.js :: buildAiGroundingPayload`, what aiGroundingBundle.js is built from) on two V births whose
 * governing power is renamed and on each one's OLD twin (the same record with the old name written in): the two payloads
 * are equal once the name itself is read as one token, each way. MEASURED: the grounding reads a government's name as TEXT
 * only (with every alias switched off it still grounds both alike), so an old deployed AI function neither rejects a new
 * name nor needs the table to accept it. The table's reader that the four entries DO include (seatTable.js :: formKindOf)
 * resolves the old and the new name alike: the second arm (MUTANT: the seat table's alias removed reds it). NO BUNDLE IS REBUILT: the bundles' own freshness tests
 * stay red as they were on the line (stale since before this unit).
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { buildAiGroundingPayload } from '../../src/domain/aiGrounding.js';
import { formKindOf } from '../../src/domain/seat/seatTable.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
// RE-KEYED 2026-12-23 (RUN 25): dp-town-26 to dp-town-13. Since the houses of a place were tuned (3d53e4737e) no Temple Council rules -26; -13 is the
// lowest dp-town of the plan that it rules, and whose grounding says so.
const CASES = /** @type {const} */ ([['dp-town-13', 'Temple Council', 'Church Council'], ['dp-city-20', 'High Temple Council', 'Ecclesiastical Council']]);
/** @param {unknown} payload @param {string} name @returns {string} the payload with the government's name as one token, in every
 *  spelling the payload gives it: as written, lower-cased in a sentence ("ruled by a temple council"), and as an id's slug
 *  ("faction.temple_council"), with the article that agrees with it (measured: the only places the two payloads differ) */
const canon = (payload, name) => [name, name.toLowerCase(), name.toLowerCase().replace(/ /g, '_')]
  .reduce((x, n) => x.split(n).join('<GOV>'), JSON.stringify(payload))
  .replace(/\b[Aa]n? <GOV>/g, 'A <GOV>'); // the article agrees with the name ("an ecclesiastical council", "a high temple council")

describe('127-7 (b): the AI grounding entry, from src, grounds an old-named town as it grounds the new-named one', () => {
  /** @type {Array<{ seed: string, name: string, oldName: string, now: any, old: any }>} */ const towns = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const rows = JSON.parse(readFileSync(PLAN_V, 'utf8'));
    expectNoSeedFailures(collectSeedFailures(CASES, ([seed, name, oldName]) => {
      const row = rows.find((/** @type {any} */ r) => r.seed === seed);
      // BORN UNDER LAW 2 (the dial at 3, 2026-12-22): these two were read under the law before the grid of governments
      const now = generateSettlementPipeline({ ...birthConfig(row.config), _seatLawVersion: 2 }, null, { seed: row.seed, customContent: {} });
      expect(now.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning)?.faction, `premise: ${seed} is ruled by it`).toBe(name);
      towns.push({ seed, name, oldName, now, old: JSON.parse(JSON.stringify(now).split(name).join(oldName)) });
    }), 'each case town is ruled by the government it names');
  });

  test('each way: the new name grounds, and the old name grounds the same (the name read as one token)', () => {
    for (const t of towns) {
      const fromNew = buildAiGroundingPayload(t.now); const fromOld = buildAiGroundingPayload(t.old);
      expect(JSON.stringify(fromNew), `${t.seed}: the new name reaches the grounding`).toContain(t.name);
      expect(JSON.stringify(fromOld), `${t.seed}: the old name reaches the grounding`).toContain(t.oldName);
      expect(canon(fromOld, t.oldName), t.seed).toBe(canon(fromNew, t.name));
    }
  });

  test('the seat reader every edge entry includes resolves the old and the new name alike, each way', () => {
    for (const [, name, oldName] of [...CASES, ['', 'Council of Notables', 'Council of Aldermen']]) {
      expect(formKindOf(name), name).not.toBe(null);
      expect(formKindOf(oldName), oldName).toBe(formKindOf(name));
    }
  });
});
