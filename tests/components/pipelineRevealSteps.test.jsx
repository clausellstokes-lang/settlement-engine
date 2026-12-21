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
 *
 * RE-AIMED BY FORGING 1 (the owner's words of Y-22 to Y-25 in the twenty-second chair's file): the dark card, its
 * typewriter face and its ticks are gone. The words stand on the pages' paper (the page tone, opaque over the box) in
 * full-strength ink, in the book serif; each step, as it is reached, is brushed onto the buttons' black blot, its words
 * taking the paper's tone, and the blot is the mark of a step reached (no bold, no ink of its own for the step under
 * way, so the old "the current step is the strongest ink" gives way to "every state is told apart by the blot alone").
 * Held now: 1. every step to come clears 4.5 to 1 on the paper; P21b: the words on a blot and the words ahead of the
 * brush each clear 4.5 to 1, none is faded, and the state is the blot's alone; 3. the step list is set in the serif
 * token's own stack. The colours are the sheet's own tokens (generate/pipelineReveal.css), read from their source.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// RE-AIMED (WORDS NEW 1, the chair's ruling of 11:58 UTC on 2026-12-19): resolveNeighbour has no label now, so a labelled step stands in its place.
const STEP_IDS = ['resolveResources', 'resolveStress', 'generateEconomy', 'assembleInstitutions'];
const state = {
  pipelineHistory: STEP_IDS.map(id => ({ id })),
  settlement: { name: 'Spitzplatz', tier: 'town' },
};
vi.mock('../../src/store/index.js', () => ({ useStore: (sel) => sel(state) }));
vi.mock('../../src/lib/analytics.js', () => ({ Funnel: { track: vi.fn() }, EVENTS: {} }));
vi.mock('../../src/components/loadingJourney/ProgressJourneyOverlay.jsx', () => ({ default: () => null }));
vi.mock('../../src/components/loadingJourney/JourneyFilm.jsx', () => ({ default: () => null }));

import PipelineReveal from '../../src/components/generate/PipelineReveal.jsx';
import { fontFamily, color } from '../../src/design/tokens.js';
import { tx } from '../../src/copy/index.js';
import { forgingPlan } from '../../src/components/generate/forgingPlan.js';

afterEach(cleanup);

/** The sheet's colours, by the tokens generate/pipelineReveal.css names, read from their source (styles/organicVars.css,
 *  design/tokens.js). The words stand on the paper, the page tone, flat and opaque over the box. */
const SHEET = readFileSync(join(process.cwd(), 'src/components/generate/pipelineReveal.css'), 'utf8');
const VARS = readFileSync(join(process.cwd(), 'src/styles/organicVars.css'), 'utf8');
const tokenHex = (name) => new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6});`).exec(VARS)[1];
const PAPER = rgb(color['parchment-50']);
const WORDS = tokenHex('--oc-ink-strong');
const BLOT = rgb(tokenHex('--oc-btn-blotchosen'));
const ON_BLOT = tokenHex('--oc-btn-blotchosenink');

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
  return [...first.parentElement.parentElement.children];
}

describe('the wait (P21)', () => {
  test('the site loads faces at all (anchor for the token rule)', () => {
    expect(LOADED.has('Nunito')).toBe(true);
  });

  test('every step still to come clears 4.5 to 1 on the paper it stands on', () => {
    render(<PipelineReveal onComplete={() => {}} />);
    const rows = stepRows();
    expect(rows).toHaveLength(STEP_IDS.length);
    const toCome = rows.slice(1); // the first step is the one brushed on the first frame
    expect(toCome.length).toBeGreaterThan(0);
    // anchor: the sheet names the words' ink ahead of the brush, the token read here
    expect(SHEET).toMatch(/var\(--oc-btn-blotchosenink\) var\(--forge-line\), var\(--oc-ink-strong\) var\(--forge-line\)/);
    for (const row of toCome) {
      expect(Number(row.style.getPropertyValue('--b')), 'a step to come carries no ink').toBe(0);
      const ratio = contrastOver(WORDS, Number(row.style.opacity || 1), PAPER);
      expect(ratio, `"${row.textContent.trim()}" reads at ${ratio.toFixed(2)} to 1 (P21)`).toBeGreaterThanOrEqual(4.5);
    }
  });

  // ⛔ P21b (the chair's ruling on 5ef1e6f62): the first cure left the steps DONE at 2.4 to 1 (the old
  // `#a08060` faded to 0.7) under steps to come at 6.45 or better: the order of emphasis upside down.
  // Done and to come are told apart by their MARK (now the blot, the ticks gone), never by fading one; every state's
  // words clear 4.5 to 1 on what they stand on.
  test('P21b: done, current and to come all clear 4.5 to 1; the state is the blot\'s alone; none is faded', () => {
    vi.useFakeTimers();
    try {
      vi.spyOn(Math, 'random').mockReturnValue(0.5); // the town's window: 7.5 s
      render(<PipelineReveal onComplete={() => {}} />);
      // jsdom has no media queries: the pace where the film does not play
      const plan = forgingPlan({ windowMs: 7500, count: STEP_IDS.length, film: false });
      act(() => { vi.advanceTimersByTime(Math.round(plan.step * 2.5)); }); // two steps brushed, the third under way
      const rows = stepRows();
      const b = (r) => Number(r.style.getPropertyValue('--b'));
      const done = rows.filter(r => b(r) === 1);
      const current = rows.filter(r => b(r) > 0 && b(r) < 1);
      const toCome = rows.filter(r => b(r) === 0);
      expect([done.length, current.length, toCome.length], 'anchor: the three states are on screen').toEqual([2, 1, 1]);
      // on the blot: the paper's tone on the black; ahead of the brush: the ink on the paper
      expect(contrastOver(ON_BLOT, 1, BLOT), 'the words on a blot').toBeGreaterThanOrEqual(4.5);
      expect(contrastOver(WORDS, 1, PAPER), 'the words on the paper').toBeGreaterThanOrEqual(4.5);
      for (const r of rows) {
        expect(Number(r.style.opacity || 1), 'a state told apart by fading').toBe(1);
        // no bold, no face and no ink of its own: the blot is the mark
        expect([r.style.fontWeight, r.style.color, r.style.fontFamily]).toEqual(['', '', '']);
      }
      expect(done[0].className, 'done and to come are one kind of line').toBe(toCome[0].className);
    } finally {
      vi.useRealTimers();
      vi.restoreAllMocks();
    }
  });

  test('no type token leads with a face the site never loads', () => {
    for (const [role, stack] of Object.entries(fontFamily)) {
      expect(unloadedLead(stack), `the ${role} token names faces no reader gets: ${stack}`).toEqual([]);
    }
  });

  test('the step list is set in the serif token, not a private stack', () => {
    render(<PipelineReveal onComplete={() => {}} />);
    const sheet = stepRows()[0].parentElement.parentElement;
    expect(sheet.style.fontFamily).toBe(fontFamily.serif);
  });
});
