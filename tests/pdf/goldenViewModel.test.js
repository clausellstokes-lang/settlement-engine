/**
 * @vitest-environment jsdom
 *
 * goldenViewModel.test.js — A+ pdf.6.
 *
 * Two guarantees that sit on top of the field-level VALUE parity
 * (viewModelParity.test.js, which proves canon === PDF view-model per fact):
 *
 *   1. GOLDEN SNAPSHOT — the canonical values of every SHARED_FIELDS fact for a
 *      fixed seed are snapshotted, so ANY change to a derived dossier value is
 *      surfaced for review (not auto-updated) instead of slipping through.
 *      ⚠ REVIEWED AND RE-RECORDED 2026-08-30 (lane TE-RESIDUE-1, ODQ §708.5):
 *      `headcounts.institutions` 54 → 55, and NOTHING ELSE in the snapshot moved.
 *      The cause is the burial-ladder content car — the catalog could bury the dead
 *      at exactly one tier, so a `required: true` burial row was authored for the
 *      other five and this fixture's settlement gains exactly one institution. The
 *      +1 IS the review: a required row adds one member and consumes no draw, so a
 *      second moved field here would have meant something else had changed with it.
 *      ⚠ REVIEWED AND RE-RECORDED THROUGH THE SIGNED DOOR 2026-11-03 (FOOD-2, ODQ §934.104, THE
 *      COHERENCE AND SCALE WINDOW; record docs/shift-records/2026-11-03-food-2-food-base-numbers.json):
 *      `food.deficit (lb/day)` 97 → 0, `food.deficitPct` 1 → 0, `food.surplus (lb/day)` 0 → 547, and
 *      NOTHING ELSE moved. The food base numbers read one terrain table with no hidden /1.3 divisor and
 *      draw the town's hinterland as normal supply, so this fixed-seed town now feeds itself.
 *
 *      ⚠ REVIEWED AND RE-RECORDED THROUGH THE SIGNED DOOR 2026-12-23 (DIAL 5, ODQ §934.105; record
 *      docs/shift-records/2026-12-23-the-second-recording-pdf-golden-view-model.json): `headcounts.institutions` 43 → 40 and
 *      `headcounts.npcs` 35 → 32, and NOTHING ELSE moved: the tuning gives a town fewer houses, and with them fewer named people.
 *
 *   2. RENDER-LEAF — parity of the view-model is necessary but not sufficient: a
 *      section can read the right value yet fail to PRINT it. This renders the
 *      owning PDF section and asserts the value actually reaches its text leaves.
 *      (PDF components are plain hook-free functions returning element trees, so
 *      we execute them and collect the text leaves — same trade-off as
 *      missingValuePlaceholders.test.js / sections.smoke.test.js; no PDF bytes.)
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { deriveDossierViewModel } from '../../src/domain/display/dossierViewModel.js';
import { SHARED_FIELDS, getByPath } from '../../src/domain/display/parityContract.js';
import { Overview } from '../../src/pdf/sections/Overview.jsx';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';

// Recursively flatten an element tree to its text leaves. Function components are
// executed (plain functions in src/pdf — no hooks); hosts walked via children.
function collectText(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) collectText(n, out); return out; }
  if (typeof node === 'object') {
    if (typeof node.type === 'function') return collectText(node.type(node.props), out);
    return collectText(node.props?.children, out);
  }
  return out;
}

const CFG = { settType: 'town', culture: 'germanic', terrain: 'river', tradeRouteAccess: 'road' };
const SEED = 'parity-town-2026';

let settlement, canon, vm;
beforeAll(() => {
  settlement = generateSettlementPipeline(CFG, null, { seed: SEED, customContent: {} });
  canon = deriveDossierViewModel(settlement);
  vm = buildViewModel({ settlement });
});

describe('pdf.6 — golden snapshot of the SHARED_FIELDS canon values', () => {
  it('canon values for the fixed seed are golden (review any change, do not auto-update)', () => {
    const snap = {};
    for (const row of SHARED_FIELDS) snap[row.fact] = getByPath(canon, row.canonPath);
    expect(snap).toMatchSnapshot();
  });
});

describe('pdf.6 — render-leaf: pinned values reach the rendered PDF section', () => {
  it('the prosperity label is printed in the Overview chapter (vm value → page)', () => {
    const label = canon.prosperity.label;
    expect(label, 'fixture should produce a prosperity label').toBeTruthy();
    const texts = collectText(Overview({ settlement, vm }));
    // Distinctive string fact (unlike ambiguous integer counts); match
    // case-insensitively since the chapter may upper-case its labels.
    const hit = texts.some(t => t.toLowerCase().includes(String(label).toLowerCase()));
    expect(hit, `Overview text leaves must contain prosperity label "${label}"; got: ${texts.join(' | ').slice(0, 300)}`).toBe(true);
  });

  it('pdf-export-3: the AI arrival scene + pressure sentence reach the Overview chapter', () => {
    const aiSettlement = {
      arrivalScene: 'The gate of ARRIVAL_SENTINEL yawns open before you.',
      pressureSentence: 'A PRESSURE_SENTINEL hangs over the market.',
    };
    const aiVm = buildViewModel({ settlement, aiSettlement, narrativeMode: true });
    expect(aiVm.overview.arrivalScene, 'AI-mode vm carries the arrival scene').toContain('ARRIVAL_SENTINEL');
    const joined = collectText(Overview({ settlement, narrativeMode: true, vm: aiVm })).join(' | ');
    expect(joined, 'Overview must print the arrival scene').toContain('ARRIVAL_SENTINEL');
    expect(joined, 'Overview must print the pressure sentence').toContain('PRESSURE_SENTINEL');
  });

  it('the headcount totals reach the chapter that prints them, Institutions', () => {
    // Re-aimed 2026-12-23 (DIAL 5): the Overview holds no headcount since the institutions stand in their own chapter
    // (Overview.jsx, rows 1499 and 1500). Until the second recording this case held by chance: the old count, 43,
    // stood inside another figure of the Overview. The same question is put to the chapter that prints the total, and
    // the total is asked for as the whole number at the head of its line, never as digits inside another figure.
    const total = canon.headcounts.institutions;
    expect(total, 'fixture should produce institutions').toBeGreaterThan(0);
    const texts = collectText(Institutions({ settlement, vm }));
    expect(texts.some(t => t.startsWith(`${total} institutions`)), `the chapter's headline must say "${total} institutions"`).toBe(true);
  });
});
