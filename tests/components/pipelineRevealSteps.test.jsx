/** @vitest-environment jsdom */
/**
 * pipelineRevealSteps.test.jsx — THE WAIT'S STEPS TO COME CAN BE READ, IN A FACE THE SITE LOADS (P21).
 *
 * ⛔ MEASURED 2026-12-06 (SITE-DEFECTS B, the sixteenth chair; COMMON-SITE-DEFECTS.md
 * section B, P21) in Chromium on /create, a free account, 1440 and 390, during the wait:
 * every step still to come drew `#5a4530` at opacity 0.4 and measured 1.17 to 1.24 to 1
 * against the ground the card showed under it (sampled from the rendered page, the
 * lightest rgb(65, 51, 31)). And the step list named "JetBrains Mono", from the type
 * tokens' mono stack, while the page had loaded two faces only (Nunito and Crimson Text):
 * no reader ever got the face the token names.
 *
 * What is held:
 *   1. Each step to come, composited over the LIGHTEST ground the card can show (its top,
 *      85% ink, over a white film frame: rgb(75, 66, 52)), clears 4.5 to 1.
 *   2. No type token reaches a face the site does not load before it reaches one it does
 *      (or a generic family): the faces are read from src/index.css's @font-face blocks.
 *   3. The step list is set in the token's own stack, not a private copy of it.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const STEP_IDS = ['resolveResources', 'resolveStress', 'resolveNeighbour', 'assembleInstitutions'];
const state = {
  pipelineHistory: STEP_IDS.map(id => ({ id })),
  settlement: { name: 'Spitzplatz', tier: 'town' },
};
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel(state) }));
vi.mock('../../src/lib/analytics.js', () => ({ Funnel: { track: vi.fn() }, EVENTS: {} }));
vi.mock('../../src/components/loadingJourney/ProgressJourneyOverlay.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/loadingJourney/JourneyFilm.jsx', () => ({ default: () => null }));

import PipelineReveal from '../../src/components/generate/PipelineReveal.jsx';
import { fontFamily } from '../../src/design/tokens.js';
import { tx } from '../../src/copy/index.js';

afterEach(cleanup);

/** The card's lightest possible ground: its top (85% of rgb(43,33,16)) over a white frame. */
const LIGHTEST_GROUND = [43, 33, 16].map(v => Math.round(0.85 * v + 0.15 * 255));

function rgb(css) {
  const hex = /^#([0-9a-f]{6})$/i.exec(css);
  if (hex) return [0, 2, 4].map(i => parseInt(hex[1].slice(i, i + 2), 16));
  return css.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
}
function luminance(c) {
  const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function contrastOver(color, opacity, ground) {
  const seen = rgb(color).map((v, k) => v * opacity + ground[k] * (1 - opacity));
  const [a, b] = [luminance(seen), luminance(ground)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

const GENERIC = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui',
  'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong']);
const LOADED = new Set([...readFileSync(join(process.cwd(), 'src/index.css'), 'utf8')
  .matchAll(/@font-face\s*\{[^}]*?font-family:\s*['"]([^'"]+)['"]/g)].map(m => m[1]));

/** The first face of a stack that is either loaded or generic, and every face before it. */
function unloadedLead(stack) {
  const faces = stack.split(',').map(f => f.trim().replace(/^['"]|['"]$/g, ''));
  const out = [];
  for (const f of faces) {
    if (GENERIC.has(f) || LOADED.has(f)) break;
    out.push(f);
  }
  return out;
}

function stepRows() {
  const first = screen.getByText(tx('pipelineSteps')[STEP_IDS[0]]);
  return [...first.parentElement.children];
}

describe('the wait (P21)', () => {
  test('the site loads faces at all (anchor for the token rule)', () => {
    expect(LOADED.has('Nunito')).toBe(true);
  });

  test('every step still to come clears 4.5 to 1 over the lightest ground the card can show', () => {
    render(<PipelineReveal onComplete={() => {}} />);
    const rows = stepRows();
    expect(rows).toHaveLength(STEP_IDS.length);
    const toCome = rows.slice(1); // the first step is the active one on the first frame
    expect(toCome.length).toBeGreaterThan(0);
    for (const row of toCome) {
      const ratio = contrastOver(row.style.color, Number(row.style.opacity || 1), LIGHTEST_GROUND);
      expect(ratio, `"${row.textContent.trim()}" reads at ${ratio.toFixed(2)} to 1 (P21)`).toBeGreaterThanOrEqual(4.5);
    }
  });

  // ⛔ P21b (the chair's ruling on 5ef1e6f62): the first cure left the steps DONE at 2.4 to 1 (the old
  // `#a08060` faded to 0.7) under steps to come at 6.45 or better: the order of emphasis upside down.
  // Done and to come are told apart by their MARK (✓ or none), never by fading one; the current step is
  // the strongest ink; all three clear 4.5 to 1 over the lightest ground the card can show.
  test('P21b: done, current and to come all clear 4.5 to 1; the current step is the strongest; none is faded', () => {
    vi.useFakeTimers();
    try {
      render(<PipelineReveal onComplete={() => {}} />);
      act(() => { vi.advanceTimersByTime(600); }); // two steps done, the third current
      const rows = stepRows();
      const mark = (r) => r.firstElementChild.textContent.trim();
      const done = rows.filter(r => mark(r) === '✓');
      const current = rows.filter(r => mark(r) === '•'); // the step under way: the ink dot, no triangle (CURES LOOK B 2, (47))
      const toCome = rows.filter(r => mark(r) === '');
      expect([done.length, current.length, toCome.length], 'anchor: the three states are on screen').toEqual([2, 1, 1]);
      const ratio = (r) => contrastOver(r.style.color, Number(r.style.opacity || 1), LIGHTEST_GROUND);
      for (const r of rows) {
        expect(ratio(r), `"${r.textContent.trim()}" reads at ${ratio(r).toFixed(2)} to 1`).toBeGreaterThanOrEqual(4.5);
        if (r !== current[0]) {
          expect(ratio(current[0]), `the current step is not the strongest ink against "${r.textContent.trim()}"`)
            .toBeGreaterThan(ratio(r));
        }
      }
      for (const r of [...done, ...toCome]) expect(Number(r.style.opacity || 1), 'a state told apart by fading').toBe(1);
      expect(done[0].style.color, 'done and to come differ by more than their mark').toBe(toCome[0].style.color);
    } finally {
      vi.useRealTimers();
    }
  });

  test('no type token leads with a face the site never loads', () => {
    for (const [role, stack] of Object.entries(fontFamily)) {
      expect(unloadedLead(stack), `the ${role} token names faces no reader gets: ${stack}`).toEqual([]);
    }
  });

  test('the step list is set in the mono token, not a private stack', () => {
    render(<PipelineReveal onComplete={() => {}} />);
    expect(stepRows()[0].parentElement.style.fontFamily).toBe(fontFamily.mono);
  });
});
