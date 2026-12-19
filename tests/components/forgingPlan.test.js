/**
 * forgingPlan.test.js: THE FORGING SCREEN'S PLAN OF TIMES (FORGING 1, case (a); the owner's words of Y-28 to Y-36 in the
 * twenty-second chair's file, drawn in its drawings/FORGING-BOX.md, "THE PACE" and "THE ENDING").
 *
 * The plan is one pure function of the screen's window and the count of steps. Held:
 *   1. the mockup's village (a 5.38 s window, ten lines): the drawing's own figures, moment by moment;
 *   2. every window of every tier: a step at least about 333 ms where the screen grows by at most 1 s for it, never
 *      under about 180 ms; the screen between about 5.45 s and 11.05 s; the full view 0.8 s, the wash's lift 1 s and
 *      the last half second at every size; the seal's moment and the fade scaled between three quarters and one and a
 *      quarter of their lengths;
 *   3. the film glides to the arrival, holds there while the paper fades, and moves on at its own speed, never backward;
 *   4. where the film does not play, Y-31's pace exactly, the sealed sheet staying until the settlement opens.
 * And (g): the chase rule's file is byte for byte the one this screen was built on.
 */
import { describe, expect, test } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  FORGING, forgingPlan, brushAt, brushEase, filmAt, paperAt, washAt, sealAt, stepAt, dotsAt,
} from '../../src/components/generate/forgingPlan.js';

const near = (a, b, tol = 1) => expect(Math.abs(a - b), `${a} is not within ${tol} of ${b}`).toBeLessThanOrEqual(tol);

describe('(a) the mockup\'s village: a 5.38 s window, ten lines', () => {
  const p = forgingPlan({ windowMs: 5380, count: 10, film: true });
  test('the drawing\'s own moments', () => {
    near(p.step, 333);
    near(p.linesEnd, 3330);
    near(p.seal.end, 4530);
    near(p.stop, 5330);
    near(p.fadeEnd, 5930);
    near(p.liftEnd, 6930);
    near(p.total, 7430);
    near(p.seal.gather - p.seal.start, 280);
    near(p.seal.mould - p.seal.start, 780);
  });
  test('the wash is half gone half a second after it starts lifting', () => {
    near(washAt(p, p.fadeEnd + 500), 0.5, 1e-9);
    expect(washAt(p, p.fadeEnd)).toBe(1);
    expect(washAt(p, p.liftEnd)).toBe(0);
  });
});

const TIERS = [[3, 5], [4, 7], [5, 8], [6, 9], [7, 10]];

describe('(a) every window of every tier, with the film', () => {
  const windows = [];
  for (const [lo, hi] of TIERS) for (let s = lo * 1000; s <= hi * 1000; s += 125) windows.push(s);
  test('a step is at least about 333 ms where 1 s of growth gives it, and never under about 180 ms', () => {
    for (const w of windows) {
      const p = forgingPlan({ windowMs: w, count: 10, film: true });
      const grown = p.total - (w + FORGING.FULL_VIEW_MS + FORGING.QUARTER_MS);
      expect(grown, `window ${w}`).toBeGreaterThanOrEqual(-1e-6);
      expect(p.step, `window ${w}`).toBeGreaterThanOrEqual(FORGING.STEP_FLOOR_MS - 1e-6);
      if (grown < FORGING.GROW_MAX_MS - 1e-6) expect(p.step, `window ${w}`).toBeGreaterThanOrEqual(FORGING.STEP_GOAL_MS - 1e-6);
      if (grown > FORGING.GROW_MAX_MS + 1e-6) near(p.step, FORGING.STEP_FLOOR_MS, 1e-3);
      // screens whose steps already have 333 ms do not grow
      if (grown > 1e-6 && grown <= FORGING.GROW_MAX_MS + 1e-6 && p.step > FORGING.STEP_GOAL_MS + 1e-3) throw new Error(`window ${w} grew with room to spare`);
    }
  });
  test('the screen is about 5.45 s at the least and about 11.05 s at the most', () => {
    const totals = windows.map((w) => forgingPlan({ windowMs: w, count: 10, film: true }).total);
    near(Math.min(...totals), 5450, 5);
    near(Math.max(...totals), 11050, 5);
    near(forgingPlan({ windowMs: 10000, count: 10, film: true }).step, 650);
  });
  test('the full view 0.8 s, the lift 1 s and the last half second at every size; the seal and the fade scaled', () => {
    for (const w of windows) {
      const p = forgingPlan({ windowMs: w, count: 10, film: true });
      near(p.stop - p.seal.end, 800, 1e-6);
      near(p.liftEnd - p.fadeEnd, 1000, 1e-6);
      near(p.total - p.liftEnd, 500, 1e-6);
      expect(p.scale).toBeGreaterThanOrEqual(0.75);
      expect(p.scale).toBeLessThanOrEqual(1.25);
      near(p.seal.end - p.seal.start, 1200 * p.scale, 1e-6);
      near(p.fadeEnd - p.stop, 600 * p.scale, 1e-6);
      near(p.linesEnd, 10 * p.step, 1e-6);
      expect(p.seal.start).toBe(p.linesEnd);
    }
  });
});

describe('(a) the brush, the paper and the film move as one', () => {
  const p = forgingPlan({ windowMs: 6200, count: 10, film: true });
  test('each line is brushed over its own step, eased, and stays', () => {
    for (let i = 0; i < 10; i += 1) {
      expect(brushAt(p, i, i * p.step - 1)).toBe(0);
      expect(brushAt(p, i, (i + 1) * p.step)).toBe(1);
      near(brushAt(p, i, (i + 0.5) * p.step), 0.5, 1e-6);
      expect(brushAt(p, i, p.total)).toBe(1);
    }
    // a gentle start and a gentle finish
    expect(brushEase(0.1)).toBeLessThan(0.05);
    expect(brushEase(0.9)).toBeGreaterThan(0.95);
    expect(stepAt(p, p.step * 3.5, 10)).toBe(3);
    expect(stepAt(p, p.total, 10)).toBe(10);
  });
  test('the film glides to the arrival as the full view ends, holds while the paper fades, then moves on', () => {
    expect(filmAt(p, 0)).toBe(0);
    near(filmAt(p, p.stop), FORGING.ARRIVAL_S, 1e-9);
    expect(filmAt(p, (p.stop + p.fadeEnd) / 2)).toBe(FORGING.ARRIVAL_S);
    expect(paperAt(p, p.stop)).toBe(1);
    expect(paperAt(p, p.fadeEnd)).toBe(0);
    // one steady pace before the ease
    const v1 = filmAt(p, 1000) - filmAt(p, 900), v2 = filmAt(p, 2100) - filmAt(p, 2000);
    near(v1, v2, 1e-9);
    // never backward, and at its own speed once moving again
    let prev = -1;
    for (let t = 0; t <= p.total; t += 5) { const s = filmAt(p, t); expect(s).toBeGreaterThanOrEqual(prev); prev = s; }
    near((filmAt(p, p.total) - filmAt(p, p.total - 100)) * 10, 1, 1e-9);
    expect(filmAt(p, p.total)).toBeLessThan(FORGING.FILM_S);
  });
  test('the seal gathers, moulds, then drips, and stands formed', () => {
    expect(sealAt(p, p.seal.start - 1).phase).toBe('none');
    expect(sealAt(p, p.seal.start + 1).phase).toBe('gather');
    expect(sealAt(p, p.seal.gather + 1).phase).toBe('mould');
    expect(sealAt(p, p.seal.mould + 1).phase).toBe('drip');
    expect(sealAt(p, p.seal.end).phase).toBe('formed');
  });
});

describe('(e) where the film does not play: Y-31\'s pace exactly', () => {
  for (const w of [3000, 5380, 10000]) {
    test(`window ${w}`, () => {
      const p = forgingPlan({ windowMs: w, count: 10, film: false });
      near(p.step, (w - 400) / 10, 1e-6);
      near(p.seal.start, w - 400, 1e-6);
      near(p.total, w + 800, 1e-6);
      expect(p.seal.end).toBeLessThanOrEqual(p.total + 1e-6);
      // the sealed sheet stays until the settlement opens: no fade, no lift
      expect(paperAt(p, p.total)).toBe(1);
      expect(washAt(p, p.total)).toBe(1);
    });
  }
});

describe('(c) under reduced motion', () => {
  const p = forgingPlan({ windowMs: 5000, count: 10, film: false });
  test('each blot stands whole as its step is reached; the seal stands formed at once; the dots stand still', () => {
    expect(brushAt(p, 2, 2 * p.step - 1, true)).toBe(0);
    expect(brushAt(p, 2, 2 * p.step, true)).toBe(1);
    expect(sealAt(p, p.seal.start, true).phase).toBe('formed');
    for (const t of [0, 400, 800, 1200]) expect(dotsAt(t, true)).toBe(3);
    expect([0, 400, 800, 1200].map((t) => dotsAt(t))).toEqual([1, 2, 3, 1]);
  });
});

describe('the film\'s length, from which the arrival is mapped, is the shipped film\'s own', () => {
  test('FORGING.FILM_S is the duration in the film\'s own header (public/videos/realm-journey.mp4, its mvhd box)', () => {
    const buf = readFileSync(join(process.cwd(), 'public/videos/realm-journey.mp4'));
    const i = buf.indexOf('mvhd');
    expect(i, 'the film carries its header').toBeGreaterThan(0);
    const v = buf[i + 4];
    const scale = v === 0 ? buf.readUInt32BE(i + 16) : buf.readUInt32BE(i + 24);
    const dur = v === 0 ? buf.readUInt32BE(i + 20) : Number(buf.readBigUInt64BE(i + 28));
    expect(dur / scale).toBeCloseTo(FORGING.FILM_S, 3);
    expect(FORGING.ARRIVAL_S).toBeLessThan(FORGING.FILM_S);
  });
});

describe('(g) the chase rule\'s file is unchanged', () => {
  test('progressChase.js is byte for byte the file this screen was built on', () => {
    const buf = readFileSync(join(process.cwd(), 'src/components/loadingJourney/progressChase.js'));
    expect(createHash('sha256').update(buf).digest('hex')).toBe('0932c8f405e482e36b5fb99cd24d9d05c03554303c64988c9f0a673fba3b92b0');
  });
});
