/**
 * tests/generators/safeBandWallNoteGate.test.js — AR-5 (the chair's ruling of 2026-12-04; vetoable by the owner).
 *
 * THE GUARANTEE: the Safe band's walls sentence ("The walls keep most trouble outside." and its pool) is said only of walls that have
 * a gate of record, the fact the Very-safe band's cure (COHERENCE-AGREE-3 F5) reads (`domain/facts/defence.js`: the gate
 * home). A walled town with no gate prints none of it beside its own "…has a wall but no proper gate in it…".
 * AR-5b (the chair's ruling of 2026-12-04): in every band, a walled town with no gate of record takes the band's no-walls
 * branch for its walls sentence — the Moderate and Unsafe pools (src/data/safetyDescLines.js) are drawn only where the
 * gate stands, so no walls'-effect line prints beside the page's no-gate sentence. No new words.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { defenceOf } from '../../src/domain/facts/defence.js';
import { configForIndex } from '../../scripts/audit/generation-certification-soak.mjs';
import { MODERATE_WALLS, SAFE_WALLS, UNSAFE_WALLS } from '../../src/data/safetyDescLines.js';

// ROUND 1 (2026-12-25): the sentence is one of a pool of three; the claim is the same, only where the walls have a gate
const LINES = SAFE_WALLS.map((l) => l.text.trim());
const says = (desc) => LINES.some((t) => desc.includes(t));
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
    expect(safeWalled().filter((b) => b.gate && !says(b.desc)).map((b) => b.seed)).toEqual([]);
  });

  it('a Safe walled town with no gate never says it', () => {
    expect(safeWalled().filter((b) => !b.gate && says(b.desc)).map((b) => b.seed)).toEqual([]);
  });
});

describe("every band's walls sentence follows the gate of record (AR-5b)", () => {
  const WALL_LINES = [...MODERATE_WALLS, ...UNSAFE_WALLS].filter((l) => !(l.needs || []).includes('gate')).map((l) => l.text.trim());
  const band = (b) => b.label.split(' — ')[0];
  it('the corpus holds gateless walled Moderate towns, and gated ones that draw a walls line (non-vacuity)', () => {
    expect(births.filter((b) => b.walls && !b.gate && band(b) === 'Moderate').length).toBeGreaterThan(0);
    expect(births.filter((b) => b.walls && b.gate && WALL_LINES.some((t) => b.desc.includes(t))).length).toBeGreaterThan(0);
  });
  it('no walled town without a gate prints a line of the walls pools', () => {
    expect(births.filter((b) => b.walls && !b.gate && WALL_LINES.some((t) => b.desc.includes(t))).map((b) => `${b.seed} ${band(b)}`)).toEqual([]);
  });
});
