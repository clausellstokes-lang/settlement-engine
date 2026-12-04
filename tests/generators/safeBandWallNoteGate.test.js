/**
 * tests/generators/safeBandWallNoteGate.test.js — AR-5 (the chair's ruling of 2026-12-04; vetoable by the owner).
 *
 * THE GUARANTEE: the Safe band's walls sentence ("The walls keep most trouble outside.") is said only of walls that have
 * a gate of record, the fact the Very-safe band's cure (COHERENCE-AGREE-3 F5) reads (`domain/facts/defence.js`: the gate
 * home). A walled town with no gate prints none of it beside its own "…has a wall but no proper gate in it…".
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { defenceOf } from '../../src/domain/facts/defence.js';
import { configForIndex } from '../../scripts/audit/generation-certification-soak.mjs';

const LINE = 'The walls keep most trouble outside.';
/** @type {Array<{ seed: string, label: string, walls: boolean, gate: boolean, desc: string }>} */
const births = [];

beforeAll(async () => {
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  for (let k = 0; k < 300; k += 1) {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...configForIndex(k) }), null, { seed: `soak-${k}`, customContent: {} });
    const d = defenceOf({ institutions: s.institutions || [] });
    const sp = s.economicState?.safetyProfile || {};
    births.push({ seed: `soak-${k}`, label: String(sp.safetyLabel || ''), walls: !!d.walls, gate: !!d.gate, desc: String(sp.safetyDesc || '') });
  }
}, 600_000);

describe("the Safe band's walls sentence follows the gate of record (AR-5)", () => {
  const safeWalled = () => births.filter((b) => b.label.split(' — ')[0] === 'Safe' && b.walls);

  it('the corpus holds Safe walled towns with a gate and without one (non-vacuity)', () => {
    expect(safeWalled().filter((b) => b.gate).length).toBeGreaterThan(0);
    expect(safeWalled().filter((b) => !b.gate).length).toBeGreaterThan(0);
  });

  it('a Safe walled town with a gate says the walls keep trouble outside', () => {
    expect(safeWalled().filter((b) => b.gate && !b.desc.includes(LINE)).map((b) => b.seed)).toEqual([]);
  });

  it('a Safe walled town with no gate never says it', () => {
    expect(safeWalled().filter((b) => !b.gate && b.desc.includes(LINE)).map((b) => b.seed)).toEqual([]);
  });
});
