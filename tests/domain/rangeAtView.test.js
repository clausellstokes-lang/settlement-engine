/**
 * tests/domain/rangeAtView.test.js — THE ORIGINAL AT THE HEAD AT VIEW (point 125, RANGE; the twelfth chair's ruling of
 * 2026-11-29, point 3): the four view-time pools that draw by a modulo or by no draw keep their own pick, and an added line
 * takes the place only where it outranks it. The seat sentence (`governanceAccount.js`, three arrangements by `hash % 3`),
 * the crisis mark (`crisisStoppedRow.js :: crisisMarkText`, one line a kind), the hall's line and the patrons' lines (the
 * DM view, `people/patronage.js :: dmPowerViewOf`, one rule-picked line a branch).
 *
 * THIS FILE REDS WHEN a line planted in the range tables (`data/viewRangeLines.js`; `data/people/dmPowerLines.js ::
 * CAPTURE_RANGE_LINES`, `PATRONAGE_RANGE_LINES`) never prints, prints as anything but a move TO it from the site's own pick,
 * takes a share far from k / (n + k) of the towns (n the site's originals: 3 arrangements, else the rule's 1 line), prints
 * in a rule-branch it does not declare itself true in, or a planted mark of one kind prints for another (red before the
 * sites ranked the range tables: the planted lines never printed). One born town (and one under a siege) is read under
 * 1,200 ids: the view's key is the town's id (point 124).
 */
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';

vi.mock('../../src/data/viewRangeLines.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  const plant = () => /** @type {any} */ (globalThis).__RANGE_VIEW__ ?? {};
  return {
    ...real,
    get SEAT_SENTENCE_RANGE() { return plant().seat ?? real.SEAT_SENTENCE_RANGE; },
    get CRISIS_MARK_RANGE() { return plant().mark ?? real.CRISIS_MARK_RANGE; },
  };
});
vi.mock('../../src/data/people/dmPowerLines.js', async (importOriginal) => {
  const real = /** @type {Record<string, unknown>} */ (await importOriginal());
  const plant = () => /** @type {any} */ (globalThis).__RANGE_VIEW__ ?? {};
  return {
    ...real,
    get CAPTURE_RANGE_LINES() { return plant().capture ?? real.CAPTURE_RANGE_LINES; },
    get PATRONAGE_RANGE_LINES() { return plant().patronage ?? real.PATRONAGE_RANGE_LINES; },
  };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
const { governanceAccountOf } = await import('../../src/domain/display/governanceAccount.js');
const { crisisMarkText } = await import('../../src/domain/display/crisisStoppedRow.js');
const { dmPowerViewOf } = await import('../../src/domain/people/patronage.js');

/** @param {unknown} plant */
const plantWith = (plant) => { /** @type {any} */ (globalThis).__RANGE_VIEW__ = plant; };
afterEach(() => plantWith(undefined));

const IDS = Array.from({ length: 1200 }, (_, i) => `s_range_view_${i}`);
/** @type {Record<string, unknown>} */ let calm;
/** @type {Record<string, unknown>} */ let siege;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = (/** @type {string} */ seed, /** @type {string[]} */ stresses) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town', selectedStressesRandom: false, selectedStresses: stresses }), null, { seed, customContent: {} });
  calm = born('range-view-calm-0', []);
  siege = born('range-view-siege-0', ['under_siege']);
}, 120000);

/** @param {Record<string, unknown>} town @param {(t: Record<string, unknown>) => unknown} read */
const across = (town, read) => IDS.map((id) => read({ ...town, id }));
/** the share of towns whose reading moved, and the readings a move reached that are not planted @param {unknown[]} a @param {unknown[]} b @param {(x: unknown) => boolean} planted */
function moves(a, b, planted) {
  const moved = a.map((x, i) => JSON.stringify(x) !== JSON.stringify(b[i]));
  return { share: moved.filter(Boolean).length / a.length, stray: b.filter((x, i) => moved[i] && !planted(x)).slice(0, 3) };
}

describe('the seat sentence keeps its arrangement unless an added line outranks all three', () => {
  it('moves only TO a planted line, in about 4 of every 7 towns', () => {
    const seatOf = (/** @type {Record<string, unknown>} */ t) => String(governanceAccountOf(t)?.text ?? "").split(/(?<=\.) /).slice(0, 2).join(' ');
    const before = across(calm, seatOf);
    expect(before.every((t) => /holds its seat|holds the seat|seat is held/.test(String(t)))).toBe(true);
    plantWith({ seat: ['S1', 'S2', 'S3', 'S4'].map((id) => ({ id, text: `PLANTED ${id}: {who} for {ruler} in {place}.`, occupied: `PLANTED OCCUPIED ${id}.` })) });
    const after = across(calm, (t) => String(governanceAccountOf(t)?.text));
    const planted = after.filter((x) => /^PLANTED S\d: /.test(x)).length;
    const stray = after.filter((x, i) => !/^PLANTED S\d: /.test(x) && !x.startsWith(String(before[i]))).slice(0, 3);
    expect(stray, 'a town whose seat sentence moved anywhere but to a planted line').toEqual([]);
    expect(Math.abs(planted / IDS.length - 4 / 7), `moved ${planted} of ${IDS.length}`).toBeLessThan(0.05);
    expect(after.some((x) => x.includes('OCCUPIED')), 'the occupied twin outside an occupation').toBe(false);
  });
});

describe('the crisis mark keeps its one line a kind unless an added one outranks it', () => {
  it('moves only TO a planted mark of its own kind, in about 2 of every 3 towns', () => {
    const before = across(siege, (t) => crisisMarkText(t, 'under_siege'));
    expect(new Set(before)).toEqual(new Set(['Stopped by the siege.']));
    plantWith({ mark: [
      { id: 'M1', kind: 'under_siege', text: 'PLANTED M1.', needs: ['crisis: under_siege'] },
      { id: 'M2', kind: 'under_siege', text: 'PLANTED M2.', needs: ['crisis: under_siege'] },
      { id: 'M3', kind: 'famine', text: 'PLANTED M3.', needs: ['crisis: famine'] },
      { id: 'M4', kind: 'under_siege', text: 'PLANTED M4, refused here.', needs: ['crisis: famine'] },
    ] });
    const after = across(siege, (t) => crisisMarkText(t, 'under_siege'));
    const { share, stray } = moves(before, after, (x) => x === 'PLANTED M1.' || x === 'PLANTED M2.');
    expect(stray).toEqual([]);
    expect(Math.abs(share - 2 / 3), `moved ${share}`).toBeLessThan(0.05);
    expect(across(calm, (t) => crisisMarkText(t, 'under_siege')).every((x) => x === null)).toBe(true);
  });
});

describe('the DM view\'s hall and patrons keep their rule-picked line unless an added line outranks it', () => {
  it('the hall: a planted line true in the branch, in about 1 of every 2 towns; one of another branch never', () => {
    const hallOf = (/** @type {Record<string, unknown>} */ t) => dmPowerViewOf(t)?.hall?.line;
    const before = across(calm, hallOf);
    plantWith({ capture: { none: [{ id: 'C1', alternateOf: [0, 1, 2], say: () => 'PLANTED C1.' }, { id: 'C2', alternateOf: [9], say: () => 'PLANTED C2.' }] } });
    const after = across(calm, hallOf);
    const { share, stray } = moves(before, after, (x) => x === 'PLANTED C1.');
    expect(stray).toEqual([]);
    expect(Math.abs(share - 1 / 2), `moved ${share}`).toBeLessThan(0.05);
  });

  it('the patrons: each line moves only TO a planted line, in about 1 of every 2 rows', () => {
    const rowsOf = (/** @type {Record<string, unknown>} */ t) => { const v = dmPowerViewOf(t); return [...(v?.boosts ?? []).map((b) => b.line), ...(v?.rulingThree ?? []).flatMap((r) => r.lends.map((l) => l.line))]; };
    const before = across(calm, rowsOf).flat();
    expect(before.length).toBeGreaterThan(0);
    const say = () => 'PLANTED P1.';
    plantWith({ patronage: { open: [{ id: 'P1', alternateOf: [0, 1, 2], say }], hidden: [{ id: 'P1', alternateOf: [0, 1, 2], say }] } });
    const after = across(calm, rowsOf).flat();
    const { share, stray } = moves(before, after, (x) => x === 'PLANTED P1.');
    expect(stray).toEqual([]);
    expect(Math.abs(share - 1 / 2), `moved ${share}`).toBeLessThan(0.06);
  });
});
