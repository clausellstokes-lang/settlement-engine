/** @vitest-environment jsdom */
/**
 * LOOK SITE 5, find (f): THE FIVE STEPS' DRAWING ON "What this is" LOSES ITS BOX.
 *
 * The chair's own look (T-46 point 3 (e)): on /about/what-this-is the drawing of the
 * five steps (the loop: Simulator, Dossier, Maps, AI, Play) stood in a filled box
 * with a straight border, the plate's ring (`.sg .sg-plate-ring`: a hairline and the
 * card's fill). By the look's law it loses its fill and its border; no word of it
 * moves. The ring is shared (the tick drawing's plate, the Guide's plate), so the
 * cure is scoped to the loop's plate alone, by a rule of About's own stylesheet.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(cleanup);

const storeState = {
  generateSettlement: vi.fn(), updateConfig: vi.fn(), setWizardMode: vi.fn(), setRandomSliderMode: vi.fn(),
  clearNeighbour: vi.fn(), lastRefusal: null, clearRefusal: vi.fn(),
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

// RE-AIMED (CURES AFTER 7, L43): the two captions as STRICT H 1 built them (docs/chair/2026-12-14/twentieth/strict/H/TABLE.md rows 8
// and 24), accepted; were 'The simulator derives the dossier; ... the next turn.' and 'A seed, your constraints and the prior state
// feed one deterministic tick.'
const LOOP_CAPTION = 'Your conditions forge the dossier; the dossier draws the maps; AI writes the narration from it; play sets the next conditions.';
const TICK_CAPTION = 'Your conditions and what came before go in; the same start always forges the same settlement.';

async function plates() {
  const About = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
  const { container } = render(<About />);
  const all = [...container.querySelectorAll('figure.sg-plate')];
  const byCaption = (c) => all.find((f) => f.querySelector('figcaption')?.textContent === c);
  return { all, loop: byCaption(LOOP_CAPTION), tick: byCaption(TICK_CAPTION) };
}

const css = readFileSync(resolve(process.cwd(), 'src/styles/aboutPage.css'), 'utf-8');
const bareRule = (css.match(/\.sg \.sg-plate-ring\.sg-plate-ring--bare\s*\{([^}]*)\}/) || [])[1];

describe("the five steps' drawing on \"What this is\" (LOOK SITE 5, find (f))", () => {
  it('finds both plates by their captions, words unchanged', async () => {
    const { all, loop, tick } = await plates();
    expect(all.length).toBe(2);
    expect(loop).toBeTruthy();
    expect(tick).toBeTruthy();
    const steps = [...loop.querySelectorAll('svg[role="img"] text')].map((t) => t.textContent.trim());
    // RE-AIMED (CURES AFTER 7, L43; STRICT H 1 rows 10 and 13): 'Simulator' is 'Forge', the arc 'play sets the next conditions'
    for (const word of ['Forge', 'Dossier', 'Maps', 'AI', 'Play', 'play sets the next conditions']) {
      expect(steps).toContain(word);
    }
  });

  it("the loop's ring is drawn bare; the tick's ring is not touched", async () => {
    const { loop, tick } = await plates();
    const loopRing = loop.querySelector(':scope > .sg-plate-ring');
    const tickRing = tick.querySelector(':scope > .sg-plate-ring');
    expect(loopRing.classList.contains('sg-plate-ring--bare')).toBe(true);
    expect(tickRing.classList.contains('sg-plate-ring--bare')).toBe(false);
  });

  it("About's own stylesheet takes the bare ring's border and fill away, and nothing else", () => {
    expect(bareRule, 'the rule for the bare ring').toBeTruthy();
    const decls = bareRule.split(';').map((d) => d.trim()).filter(Boolean)
      .map((d) => d.split(':').map((x) => x.trim()));
    expect(decls).toEqual([['border', '0'], ['background', 'none']]);
  });
});
