/** @vitest-environment jsdom */
/**
 * forgingScreen.test.jsx: THE FORGING SCREEN'S BEHAVIOUR (FORGING 1, cases (b) to (f); the owner's words of Y-24 to
 * Y-36 in the twenty-second chair's file, drawn in its drawings/FORGING-BOX.md).
 *
 *   (b) one brush position drives both the ink's mask and the words' colour: each step carries one number (--b), and
 *       the sheet derives the ink's cut and the words' turn from it alone;
 *   (c) under reduced motion the blots, the light words and the formed seal stand at once, and the dots stand still;
 *   (d) the screen stays a live region that speaks the title once and the words; the cycling dots and the seal are
 *       hidden from screen readers, and the seal takes no pointer;
 *   (e) where the film does not play, the pace of Y-31 exactly, the sealed sheet staying until the settlement opens;
 *   (f) the film never seeks hard once it runs, and holds still while the paper fades (the overlay's own chase rule,
 *       driven frame by frame by the progress the screen hands it).
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// RE-AIMED (WORDS NEW 1, the chair's ruling of 11:58 UTC on 2026-12-19): resolveNeighbour has no label now, so a labelled step stands in its place.
const STEP_IDS = ['resolveResources', 'resolveStress', 'generateEconomy', 'assembleInstitutions'];
const state = {
  pipelineHistory: STEP_IDS.map(id => ({ id })),
  settlement: { name: 'Spitzplatz', tier: 'town' },
};
const overlay = { progress: [] };
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel(state) }));
vi.mock('../../src/lib/analytics.js', () => ({ Funnel: { track: vi.fn() }, EVENTS: {} }));
vi.mock('../../src/components/loadingJourney/ProgressJourneyOverlay.jsx', () => ({
  default: ({ progress }) => { overlay.progress.push(progress); return null; },
}));
vi.mock('../../src/components/loadingJourney/JourneyFilm.jsx', () => ({ default: () => null }));

import PipelineReveal from '../../src/components/generate/PipelineReveal.jsx';
import { forgingPlan, filmProgressAt, FORGING } from '../../src/components/generate/forgingPlan.js';
import { computeChaseStep, CHASE } from '../../src/components/loadingJourney/progressChase.js';
import { tx } from '../../src/copy/index.js';

const SHEET = readFileSync(join(process.cwd(), 'src/components/generate/pipelineReveal.css'), 'utf8');
const LABELS = STEP_IDS.map(id => tx('pipelineSteps')[id]);

/** matchMedia as a desk with a fine pointer (the film plays), or a phone, or reduced motion. */
function setMedia({ fine = true, reduced = false } = {}) {
  window.matchMedia = (q) => ({
    matches: q.includes('reduced-motion') ? reduced : q.includes('pointer: fine') ? fine : false,
    media: q, addEventListener() {}, removeEventListener() {},
  });
}

const rows = (c) => [...c.querySelectorAll('.pr-step')];
const brush = (r) => Number(r.style.getPropertyValue('--b'));

beforeEach(() => {
  overlay.progress = [];
  // the window rolled for a town: 6 s + 0.5 * 3 s = 7.5 s
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
  vi.useFakeTimers();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe('(b) one brush position drives both the ink and the words', () => {
  test('each step carries one number, rising from 0 to 1 over its own step, the same number for its ink and its words', () => {
    setMedia({ fine: true });
    const { container } = render(<PipelineReveal onComplete={() => {}} />);
    const plan = forgingPlan({ windowMs: 7500, count: 4, film: true });
    act(() => { vi.advanceTimersByTime(Math.round(plan.step * 1.5)); });
    const [a, b, c] = rows(container);
    expect(brush(a)).toBe(1);
    expect(brush(b)).toBeGreaterThan(0.3);
    expect(brush(b)).toBeLessThan(0.7);
    expect(brush(c)).toBe(0);
    // the words are the step's own child, and carry no number of their own
    expect(b.querySelector('.pr-step__words').getAttribute('style')).toBe(null);
  });
  test('the sheet derives the ink\'s cut and the words\' turn from that number alone', () => {
    const rule = (sel) => {
      const i = SHEET.indexOf(`${sel} {`);
      expect(i, sel).toBeGreaterThan(-1);
      return SHEET.slice(i, SHEET.indexOf('}', i));
    };
    // the line where the words turn, in the step's own box, from --b
    expect(rule('.pr-forge .pr-step')).toMatch(/--forge-line: calc\(var\(--b, 0\)/);
    // the words: the paper's tone behind the line, the ink ahead of it, at one sharp line
    expect(rule('.pr-forge .pr-step__words')).toMatch(/var\(--oc-btn-blotchosenink\) var\(--forge-line\), var\(--oc-ink-strong\) var\(--forge-line\)/);
    // the ink: the blot's own outline, cut by the band of full ink and its edge, both from --b
    const ink = rule('.pr-forge.pr-forge .pr-forge__steps.pr-forge__steps .pr-step.pr-step.sf-blot::before');
    expect(ink).toMatch(/--forge-solid: calc\(var\(--b, 0\)/);
    expect(ink).toMatch(/var\(--blot-shape\)/);
    expect(ink).toMatch(/var\(--forge-edge\) calc\(var\(--b, 0\)/);
    // nothing else moves a step: no transition and no animation of its own
    expect(SHEET).not.toMatch(/transition|animation/); // anchored: the same sheet is found to hold the forge's ink rules above
  });
});

describe('(c) under reduced motion', () => {
  test('each blot and its light words stand whole as its step is reached; the dots stand still; the seal stands formed', () => {
    setMedia({ fine: true, reduced: true });
    const { container } = render(<PipelineReveal onComplete={() => {}} />);
    const plan = forgingPlan({ windowMs: 7500, count: 4, film: false });
    const dots = () => container.querySelector('.pr-forge__dots-ink').textContent;
    const seen = new Set();
    for (const t of [1, 0.2, 0.5, 1.1].map(f => Math.round(plan.step * f))) {
      act(() => { vi.advanceTimersByTime(t); });
      seen.add(dots());
      for (const r of rows(container)) expect([0, 1]).toContain(brush(r));
    }
    expect([...seen]).toEqual(['...']);
    const wax = container.querySelector('.pr-forge__seal-wax');
    expect(wax.style.visibility).toBe('hidden');
    act(() => { vi.advanceTimersByTime(Math.ceil(plan.seal.start) - Math.round(plan.step * 2.8) + 1); });
    expect(rows(container).map(brush)).toEqual([1, 1, 1, 1]);
    expect(wax.style.visibility).toBe('visible');
    expect(wax.style.filter).toBe('none');
    expect(wax.querySelector('img').style.clipPath).toBe('inset(0 0 0.00% 0)');
  });
  test('with motion allowed, the dots cycle', () => {
    setMedia({ fine: true });
    const { container } = render(<PipelineReveal onComplete={() => {}} />);
    const seen = [];
    for (let i = 0; i < 3; i += 1) {
      act(() => { vi.advanceTimersByTime(FORGING.DOTS_MS); });
      seen.push(container.querySelector('.pr-forge__dots-ink').textContent);
    }
    expect(new Set(seen).size).toBe(3);
  });
});

describe('(d) a live region that speaks the title once and the words', () => {
  test('the dots and the seal are hidden from screen readers; the seal takes no pointer', () => {
    setMedia({ fine: true });
    const { container } = render(<PipelineReveal onComplete={() => {}} />);
    const root = container.firstElementChild;
    expect(root.getAttribute('role')).toBe('status');
    expect(root.getAttribute('aria-live')).toBe('polite');
    // what a reader hears: the text outside every aria-hidden part
    const spoken = (el) => [...el.childNodes].map((n) => (n.nodeType === 3 ? n.textContent
      : n.getAttribute?.('aria-hidden') === 'true' ? '' : spoken(n))).join('');
    const title = container.querySelector('.pr-forge__title');
    expect(spoken(title)).toBe('Forging Spitzplatz…');
    expect(container.querySelector('.pr-forge__dots').getAttribute('aria-hidden')).toBe('true');
    expect(spoken(container.querySelector('.pr-forge__steps'))).toBe(LABELS.join(''));
    const seal = container.querySelector('.pr-forge__seal');
    expect(seal.getAttribute('aria-hidden')).toBe('true');
    expect(seal.querySelector('img').getAttribute('alt')).toBe('');
    expect(seal.querySelectorAll('img')).toHaveLength(1);
    const i = SHEET.indexOf('.pr-forge__seal {');
    expect(SHEET.slice(i, SHEET.indexOf('}', i))).toMatch(/pointer-events: none;/);
    // the title is one node of text, spoken once: the dots change, the spoken title does not
    act(() => { vi.advanceTimersByTime(FORGING.DOTS_MS); });
    expect(spoken(title)).toBe('Forging Spitzplatz…');
  });
});

describe('(e) where the film does not play', () => {
  test('a phone: Y-31\'s pace, no fade, the sealed sheet staying until the settlement opens at the window and 0.8 s', () => {
    setMedia({ fine: false });
    const done = vi.fn();
    const { container } = render(<PipelineReveal onComplete={done} />);
    const plan = forgingPlan({ windowMs: 7500, count: 4, film: false });
    expect(plan.total).toBe(8300);
    act(() => { vi.advanceTimersByTime(Math.round(plan.step) + 1); });
    expect(brush(rows(container)[0])).toBe(1);
    act(() => { vi.advanceTimersByTime(8299 - Math.round(plan.step) - 1); });
    expect(done).not.toHaveBeenCalled();
    const sheet = container.querySelector('.pr-forge__sheet');
    expect(Number(sheet.style.getPropertyValue('--forge-paper'))).toBe(1);
    expect(container.querySelector('.pr-forge__seal-wax').style.visibility).toBe('visible');
    expect(overlay.progress.every((p) => p === 0)).toBe(true);
    act(() => { vi.advanceTimersByTime(1); });
    expect(done).toHaveBeenCalledTimes(1);
  });
  test('the desk: the screen\'s plan with the film, the settlement opening half a second after the wash is gone', () => {
    setMedia({ fine: true });
    const done = vi.fn();
    render(<PipelineReveal onComplete={done} />);
    const plan = forgingPlan({ windowMs: 7500, count: 4, film: true });
    act(() => { vi.advanceTimersByTime(Math.ceil(plan.total) - 1); });
    expect(done).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(done).toHaveBeenCalledTimes(1);
    expect(Math.max(...overlay.progress)).toBeGreaterThan(FORGING.ARRIVAL_S / FORGING.FILM_S);
  });
});

describe('the film expected and never starting', () => {
  test('the screen runs its whole plan on its own clock: the lines, the seal, the fade, the lift, and the settlement', () => {
    // the desk (the film expected), the overlay drawing nothing at all: the asset absent, still probing, or failed
    setMedia({ fine: true });
    const done = vi.fn();
    const { container } = render(<PipelineReveal onComplete={done} />);
    const plan = forgingPlan({ windowMs: 7500, count: 4, film: true });
    const sheet = container.querySelector('.pr-forge__sheet');
    const wash = () => Number(container.firstElementChild.style.getPropertyValue('--forge-wash'));
    act(() => { vi.advanceTimersByTime(Math.ceil(plan.linesEnd)); });
    expect(rows(container).map(brush)).toEqual([1, 1, 1, 1]);
    act(() => { vi.advanceTimersByTime(Math.ceil(plan.seal.end - plan.linesEnd)); });
    expect(container.querySelector('.pr-forge__seal-wax').style.visibility).toBe('visible');
    act(() => { vi.advanceTimersByTime(Math.ceil(plan.fadeEnd - plan.seal.end)); });
    expect(Number(sheet.style.getPropertyValue('--forge-paper'))).toBe(0);
    expect(wash()).toBe(1);
    act(() => { vi.advanceTimersByTime(Math.ceil(plan.liftEnd - plan.fadeEnd)); });
    expect(wash()).toBe(0);
    expect(done).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(Math.ceil(plan.total) - Math.ceil(plan.liftEnd) - 3); });
    act(() => { vi.advanceTimersByTime(10); });
    expect(done).toHaveBeenCalledTimes(1);
  });
});

describe('(f) the film never seeks hard once it runs, and holds still while the paper fades', () => {
  // The overlay's own chase rule, run frame by frame at 60 frames a second against the progress the screen hands it, the
  // video moving by its rate at each frame (as a decoder that keeps up does).
  for (const [windowMs, count] of [[3000, 10], [5380, 10], [7500, 10], [10000, 10], [3000, 4]]) {
    test(`window ${windowMs}, ${count} steps`, () => {
      const plan = forgingPlan({ windowMs, count, film: true });
      const d = FORGING.FILM_S, dt = 1000 / 60;
      let cur = 0, prevTarget = null, seeks = 0, moved = 0, firstPlay = null;
      for (let t = 0; t <= plan.total; t += dt) {
        const p = filmProgressAt(plan, t);
        const target = Math.max(0, Math.min(p * d, d - CHASE.EPS));
        const targetVel = prevTarget == null ? 0 : (target - prevTarget) / (dt / 1000);
        prevTarget = target;
        const step = computeChaseStep({ progress: p, duration: d, currentTime: cur, targetVel });
        if (step.seekTo != null) { seeks += 1; cur = step.seekTo; }
        if (step.play) { if (firstPlay == null) firstPlay = t; const was = cur; cur += step.playbackRate * dt / 1000; if (t > plan.stop + 40 && t < plan.fadeEnd) moved += cur - was; }
        if (firstPlay == null) expect(t).toBeLessThan(100);
        expect(step.playbackRate).toBeLessThanOrEqual(CHASE.MAX_RATE);
      }
      expect(seeks, 'a hard seek once the film runs').toBe(0);
      // held still while the paper fades (a frame's settling at its start is all it may move)
      expect(moved, 'the film moved while the paper faded').toBeLessThan(0.02);
      // and it ends near where the plan puts it
      expect(Math.abs(cur - filmProgressAt(plan, plan.total) * d)).toBeLessThan(0.2);
    });
  }
});
