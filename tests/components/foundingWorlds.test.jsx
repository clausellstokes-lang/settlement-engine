/** @vitest-environment jsdom */
/**
 * foundingWorlds.test.jsx: the strip of three sample settlements (the home page's foot).
 *
 * The cards render the Cnocby / Mossgate / Black Crag trio (imported from src/data/sampleSettlements.js, the same source the empty Library uses), and
 * "Visit <name>" leads to that sample's page in the Gallery.
 *
 * RE-AIMED 2026-12-25 (SAMPLE WORDS I8): a visit forges nothing any more. OLD the cases held what a press asked of the forge (the seed as the argument, no
 * `seed` and no intent in the stored form); NEW they hold that the forge is not asked at all and the stored form is not written, so neither key can get there.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';

const actions = { generateSettlement: vi.fn(), updateConfig: vi.fn(), auth: { tier: 'premium' }, lastRefusal: null, clearRefusal: vi.fn() };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(actions); }
  useStore.getState = () => actions;
  return { useStore };
});

import FoundingWorlds from '../../src/components/generate/FoundingWorlds.jsx';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';

beforeEach(() => {
  window.matchMedia = vi.fn((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
  window.scrollTo = () => {};
  window.history.replaceState(null, '', '/');
});
afterEach(cleanup);
const visits = () => screen.getAllByRole('link', { name: /^Visit / });

describe('FoundingWorlds', () => {
  test('renders a card per sample settlement with its name and its way there', () => {
    render(<FoundingWorlds />);
    for (const s of SAMPLE_SETTLEMENTS) expect(screen.getByText(s.name)).toBeTruthy();
    expect(visits()).toHaveLength(SAMPLE_SETTLEMENTS.length);
  });

  test('visiting a sample opens its page in the Gallery; nothing is forged and the stored form is not written', () => {
    render(<FoundingWorlds />);
    expect(SAMPLE_SETTLEMENTS[0].name).toBe('Cnocby');
    fireEvent.click(visits()[0]);
    expect(window.location.pathname).toBe('/gallery/cnocby');
    expect(actions.generateSettlement).not.toHaveBeenCalled();
    expect(actions.updateConfig).not.toHaveBeenCalled();
  });
});

describe('FoundingWorlds: the Visit face (site-page landing step 4, 2026-12-08)', () => {
  // RE-AIMED (CURES AFTER 18, unit (R18)): the blot's ink is read from `--blot-ink`; the box's own fill is empty at
  // first paint by `f06cdb496a` (BLOT EACH 1 (B1), the owner's words of 2026-12-19: no button shows its box).
  const faces = () => visits().map((b) => b.style.getPropertyValue('--blot-ink'));
  test('without a face named: the three Visits stay the gold primary', () => {
    render(<FoundingWorlds />);
    // the main action's ink by its token (CURES LOOK B 1, unit (18))
    expect(faces()).toEqual(Array(3).fill('var(--oc-btn-blotgold)'));
  });
  test('the landing (face="landing"): the three wear the plain face', () => {
    render(<FoundingWorlds face="landing" />);
    expect(faces()).toEqual(['var(--oc-btn-blotsepia)', 'var(--oc-btn-blotsepia)', 'var(--oc-btn-blotsepia)']); // THE INK BLOTS (LOOK BUTTONS 1): the plain face's ink
  });
});

// RE-AIMED 2026-12-25 (the owner, 2026-12-25: a sample is visited, the same one for everybody): "Visit <name>" leads to
// the sample's own page; was "Forge your own <name>", a new draft under the presser's own seed (row 33).
describe('FoundingWorlds: "Visit <name>" names the act', () => {
  for (const face of ['create', 'landing']) {
    test(`${face}: each reads "Visit <name>" and leads to that sample's own page`, () => {
      render(<FoundingWorlds face={face} />);
      expect(visits().map((b) => [b.textContent, b.getAttribute('href')])).toEqual([
        ['Visit Cnocby', '/gallery/cnocby'], ['Visit Mossgate', '/gallery/mossgate'], ['Visit Black Crag', '/gallery/black-crag'],
      ]);
      expect(screen.queryAllByRole('button')).toHaveLength(0); // anchored: the strip's three controls are read on the line above
    });
  }
});
