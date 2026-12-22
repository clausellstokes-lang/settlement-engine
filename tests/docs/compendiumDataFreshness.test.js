/**
 * tests/docs/compendiumDataFreshness.test.js — THE DRIFT CONTRACT for the Compendium.
 *
 * The public Compendium renders every enumerable and every count from the committed
 * artifact src/domain/compendium/generated/compendiumData.generated.js. This suite
 * is the contract that keeps that artifact honest:
 *
 *   1. BYTE-IDENTITY — the committed file must equal a fresh generation. If a
 *      registry gains/loses an entry and nobody regenerated, this reds.
 *   2. PARITY — the committed COUNTS must equal the LIVE registries' counts, so a
 *      drift gives a specific, named failure (not just "bytes differ").
 *   3. THE OP-WALKER — every registered operation appears in the op-registry render.
 *
 * Regenerate on any red: npm run gen:compendium-data
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

import { buildCompendiumData, DATA_PATH } from '../../scripts/generate-compendium-data.mjs';
import { COMPENDIUM_DATA } from '../../src/domain/compendium/generated/compendiumData.generated.js';

import { SYSTEM_VARIABLES, CAUSAL_BANDS } from '../../src/domain/causalState.js';
import { PRESSURE_KINDS } from '../../src/domain/autonomy/signalRegistry.js';
import { POPULATION_RANGES, TIER_ORDER, PROSPERITY_TIERS } from '../../src/data/constants.js';
import { OPERATIONS, EXEMPT_OPERATIONS } from '../../src/store/operationRegistry.js';
import { SIMULATION_RULE_PRESETS, infoModeOf } from '../../src/domain/worldPulse/simulationRules.js';
import { ARCHETYPES, REL_TYPES } from '../../src/domain/compendium/catalogData.js';
import { APPROVED_CORPUS, CORPUS_KINDS } from '../../src/domain/compendium/corpusStaging.js';

describe('Compendium data — the drift contract', () => {
  it('the committed artifact is byte-identical to a fresh generation', () => {
    const committed = readFileSync(DATA_PATH, 'utf8');
    expect(committed, 'compendiumData.generated.js is stale. Run: npm run gen:compendium-data')
      .toBe(buildCompendiumData());
  });

  it('renders the real causal-variable count (never the stale "14" doc comment)', () => {
    expect(COMPENDIUM_DATA.causal.variableCount).toBe(SYSTEM_VARIABLES.length);
    expect(COMPENDIUM_DATA.causal.variables).toEqual([...SYSTEM_VARIABLES]);
    expect(COMPENDIUM_DATA.causal.bands).toEqual([...CAUSAL_BANDS]);
  });

  it('renders the real pressure count from PRESSURE_KINDS (the "nine pressures")', () => {
    expect(COMPENDIUM_DATA.pressures.count).toBe(PRESSURE_KINDS.length);
    expect(COMPENDIUM_DATA.pressures.kinds).toEqual([...PRESSURE_KINDS]);
  });

  it('renders tier population bands from the engine POPULATION_RANGES (corrected)', () => {
    expect(COMPENDIUM_DATA.tiers.map((t) => t.id)).toEqual([...TIER_ORDER]);
    for (const t of COMPENDIUM_DATA.tiers) {
      expect(t.min, `tier ${t.id} min`).toBe(POPULATION_RANGES[t.id].min);
      expect(t.max, `tier ${t.id} max`).toBe(POPULATION_RANGES[t.id].max);
    }
    expect(COMPENDIUM_DATA.prosperity.tiers).toEqual([...PROSPERITY_TIERS]);
  });

  it('THE OP-WALKER: every registered operation renders, with its class and scope', () => {
    const registered = Object.keys(OPERATIONS);
    expect(COMPENDIUM_DATA.operations.count).toBe(registered.length);
    expect(COMPENDIUM_DATA.operations.exemptCount).toBe(Object.keys(EXEMPT_OPERATIONS).length);
    const rendered = new Set(COMPENDIUM_DATA.operations.entries.map((e) => e.opType));
    for (const opType of registered) {
      expect(rendered.has(opType), `operation "${opType}" is missing from the op-registry render`).toBe(true);
    }
    // Every rendered op carries the honest trust fields (class + scope), never a schema.
    for (const e of COMPENDIUM_DATA.operations.entries) {
      expect(['canon', 'macro', 'mechanical']).toContain(e.klass);
      expect(['save', 'campaign', 'global']).toContain(e.targetScope);
    }
    // The byKlass tally must sum to the total (no op dropped from the histogram).
    const sum = Object.values(COMPENDIUM_DATA.operations.byKlass).reduce((a, b) => a + b, 0);
    expect(sum).toBe(registered.length);
  });

  it('renders the real archetype and relationship counts, and no removed block', () => {
    // The premade-deity roster was removed by owner ruling (2026-07-21): no premade
    // deities; they enter a world only via custom-content authoring. The compendium
    // publishes no deity block, so there is nothing to count here.
    expect(COMPENDIUM_DATA.deities).toBeUndefined();
    // The map lenses (with their style schema and the district bands) and the facets
    // (the interior grammar) were removed from the Compendium by owner order 2026-09-16:
    // neither feature ships, so the artifact publishes none of those blocks.
    expect(COMPENDIUM_DATA.lenses).toBeUndefined();
    expect(COMPENDIUM_DATA.districts).toBeUndefined();
    expect(COMPENDIUM_DATA.facets).toBeUndefined();
    expect(COMPENDIUM_DATA.archetypes.count).toBe(ARCHETYPES.length);
    expect(COMPENDIUM_DATA.relationships.count).toBe(REL_TYPES.length);
  });

  it('every operation renders with an authored label + description (legibility lane)', () => {
    for (const e of COMPENDIUM_DATA.operations.entries) {
      expect(typeof e.label === 'string' && e.label.trim().length > 0, `op ${e.opType} label`).toBe(true);
      expect(/[a-z][A-Z]/.test(e.label), `op ${e.opType} label "${e.label}" is raw camelCase`).toBe(false);
      expect(typeof e.description === 'string' && e.description.trim().length > 0, `op ${e.opType} description`).toBe(true);
    }
  });

  it('the Living-World vocabularies render authored labels + descriptions (legibility lane)', () => {
    for (const s of COMPENDIUM_DATA.systems) {
      expect(typeof s.blurb === 'string' && s.blurb.trim().length > 0, `system ${s.id} blurb`).toBe(true);
    }
    expect(COMPENDIUM_DATA.causal.variableEntries.map((v) => v.id)).toEqual([...SYSTEM_VARIABLES]);
    for (const v of COMPENDIUM_DATA.causal.variableEntries) {
      expect(v.label && v.label.trim().length > 0, `var ${v.id} label`).toBe(true);
      expect(v.description && v.description.trim().length > 0, `var ${v.id} description`).toBe(true);
    }
    expect(COMPENDIUM_DATA.pressures.entries.map((p) => p.id)).toEqual([...PRESSURE_KINDS]);
    for (const p of COMPENDIUM_DATA.pressures.entries) {
      expect(p.label && p.label.trim().length > 0, `pressure ${p.id} label`).toBe(true);
      expect(p.description && p.description.trim().length > 0, `pressure ${p.id} description`).toBe(true);
    }
  });

  it('renders the corpus block from the OWNER-COMMITTED APPROVED_CORPUS only (V-5)', () => {
    // Parity: the generated corpus count equals the committed canon leaf's length. Staged/
    // rejected candidates live in the runtime store and can NEVER inflate this number —
    // gen:compendium-data reads corpusStaging.js, not the store (the approval boundary).
    expect(COMPENDIUM_DATA.corpus.count).toBe(APPROVED_CORPUS.length);
    expect(COMPENDIUM_DATA.corpus.entries).toHaveLength(APPROVED_CORPUS.length);
    expect(COMPENDIUM_DATA.corpus.kinds).toEqual([...CORPUS_KINDS]);
    expect(COMPENDIUM_DATA.corpus.authored).toBe(true);
    // Every canon entry carries provenance (no anonymous corpus in the compendium).
    for (const e of COMPENDIUM_DATA.corpus.entries) {
      expect(e.provenance && typeof e.provenance.source === 'string').toBe(true);
    }
  });

  it('derives preset-lighting membership from the real preset configs', () => {
    const presetIds = Object.keys(SIMULATION_RULE_PRESETS);
    expect(COMPENDIUM_DATA.presets.map((p) => p.id)).toEqual(presetIds);
    // Each system's preset membership must match the live rule objects exactly.
    for (const sys of COMPENDIUM_DATA.systems) {
      // Lit, and given what it waits for (row 1322): war for the three war systems, news that takes time for two.
      const live = presetIds.filter((id) => {
        const rules = SIMULATION_RULE_PRESETS[id]?.rules || {};
        if (rules[sys.flag] !== true) return false;
        if (['supplyWebWarfareEnabled', 'peaceEngineEnabled', 'interventionEnabled'].includes(sys.flag)) return rules.warLayerEnabled === true;
        if (['momentumEnabled', 'distancePricedNewsEnabled'].includes(sys.flag)) return infoModeOf(rules) !== 'omniscient';
        return true;
      });
      expect(sys.presets, `system "${sys.id}" preset membership drifted`).toEqual(live);
    }
  });
});
