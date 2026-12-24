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
// RE-AIMED again (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): the loop's words; the tick drawing left the page with its caption.
const LOOP_CAPTION = 'You set the first. Each of the others is forged from what stands before it.';

async function plates() {
  const About = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
  const { container } = render(<About />);
  const all = [...container.querySelectorAll('figure.sg-plate')];
  const byCaption = (c) => all.find((f) => f.querySelector('figcaption')?.textContent === c);
  return { all, loop: byCaption(LOOP_CAPTION) };
}

const css = readFileSync(resolve(process.cwd(), 'src/styles/aboutPage.css'), 'utf-8');
const bareRule = (css.match(/\.sg \.sg-plate-ring\.sg-plate-ring--bare\s*\{([^}]*)\}/) || [])[1];

describe("the five steps' drawing on \"What this is\" (LOOK SITE 5, find (f))", () => {
  it('finds the plate by its caption, its words the approved ones', async () => {
    const { all, loop } = await plates();
    expect(all.filter((f) => !f.classList.contains('sg-dossier')).length, 'one drawing; the dossier\'s page is text').toBe(1);
    expect(loop).toBeTruthy();
    const steps = [...loop.querySelectorAll('svg[role="img"] text')].map((t) => t.textContent.trim());
    // RE-AIMED (CURES AFTER 7, L43; STRICT H 1 rows 10 and 13): 'Simulator' is 'Forge', the arc 'play sets the next conditions'
    for (const word of ['Conditions', 'Institutions', 'Economy', 'Powers', 'People', 'ask why, and follow it back']) {
      expect(steps).toContain(word);
    }
  });

  it("the loop's ring is drawn bare", async () => {
    const { loop } = await plates();
    const loopRing = loop.querySelector(':scope > .sg-plate-ring');
    expect(loopRing.classList.contains('sg-plate-ring--bare')).toBe(true);
  });

  it("About's own stylesheet takes the bare ring's border and fill away, and nothing else", () => {
    expect(bareRule, 'the rule for the bare ring').toBeTruthy();
    const decls = bareRule.split(';').map((d) => d.trim()).filter(Boolean)
      .map((d) => d.split(':').map((x) => x.trim()));
    expect(decls).toEqual([['border', '0'], ['background', 'none']]);
  });
});
