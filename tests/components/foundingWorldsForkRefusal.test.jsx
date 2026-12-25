/** @vitest-environment jsdom */
/**
 * foundingWorldsForkRefusal.test.jsx: A SAMPLE'S "VISIT" CANNOT BE REFUSED, SO NOTHING IS LEFT UNSAID.
 *
 * ── WHAT WAS REPORTED (ODQ §934.22 item 3, 2026-09-19) ─────────────────────────
 * "Fork this sample" on Mossgate produced NOTHING: the visitor had spent the day's allowance, and the strip answered with a navigation to the page
 * they were already looking at. The owner then ruled (§934.24) that a sample is no free generation and that no gate refuses silently.
 *
 * ── RE-AIMED 2026-12-25 (SAMPLE WORDS I8) ──────────────────────────────────────
 * OLD the strip forged a sample and said the forge's refusals. NEW a visit asks nothing of the forge: it leads to the sample's page, whatever the day's
 * allowance, the account and the size. So the reviewed click is held here over the REAL counter and the REAL tier rule, and the strip stays out of what the
 * forge refuses elsewhere.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import FoundingWorlds from '../../src/components/generate/FoundingWorlds.jsx';
import { useStore } from '../../src/store/index.js';
import { REFUSAL_REASONS, refusalOf } from '../../src/lib/refusalReasons.js';
import { TIER_GATE } from '../../src/store/authSlice.js';
import { ANON_MAX_TIER } from '../../src/config/tierFacts.js';
import { SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import {
  DEFAULT_DAILY_REROLL_CAP, anonAtCap, getAnonFullCount, getAnonRerollCount, incrementAnonFull, incrementAnonReroll, resetAnonGenCounter,
} from '../../src/lib/anonGenCounter.js';

const generate = vi.fn();
beforeEach(() => {
  window.localStorage.clear(); resetAnonGenCounter(); generate.mockReset(); window.scrollTo = () => {};
  window.history.replaceState(null, '', '/create');
  window.matchMedia = vi.fn((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
  useStore.setState((/** @type {any} */ s) => ({ auth: { ...s.auth, tier: 'anon', user: null }, generateSettlement: generate, lastRefusal: null }));
});
afterEach(() => { cleanup(); window.localStorage.clear(); });

const visit = (/** @type {{ name: string }} */ s) => fireEvent.click(screen.getByRole('link', { name: `Visit ${s.name}` }));

describe('"Visit <name>" (was "Fork this sample"): the reviewed click', () => {
  test('the trio is the reviewed one: a Town, and a City above what a visitor forges', () => {
    // ANTI-VACUITY for everything below, which means nothing if the trio changed.
    expect(SAMPLE_SETTLEMENTS.find((s) => s.tier === ANON_MAX_TIER), `no sample at the anon ceiling (${ANON_MAX_TIER})`).toBeTruthy();
    expect(SAMPLE_SETTLEMENTS.find((s) => s.tier === 'city'), 'no sample above the anon ceiling').toBeTruthy();
    expect(TIER_GATE.anon.maxTier, 'the anon gate moved: re-read this fixture').toBe(ANON_MAX_TIER);
    expect(useStore.getState().isTierAllowed('city'), 'a visitor may not forge a city').toBe(false);
  });

  test('THE REVIEWED CLICK: with the day\'s allowance spent each sample opens, and the allowance is as it was', () => {
    incrementAnonFull();
    for (let i = 0; i < DEFAULT_DAILY_REROLL_CAP; i += 1) incrementAnonReroll();
    expect(anonAtCap()).toBe(true);
    const before = [getAnonFullCount(), getAnonRerollCount()];
    render(<FoundingWorlds />);
    for (const sample of SAMPLE_SETTLEMENTS) {
      visit(sample);
      expect(window.location.pathname).toBe(`/gallery/${sample.name.toLowerCase().replace(/ /g, '-')}`);
    }
    expect(generate).not.toHaveBeenCalled();
    expect([getAnonFullCount(), getAnonRerollCount()]).toEqual(before);
    expect(useStore.getState().lastRefusal).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the three presses above moved the page
  });

  test('the stored form keeps the reader\'s own settings, letter for letter', () => {
    const before = JSON.stringify(useStore.getState().config);
    render(<FoundingWorlds />);
    visit(SAMPLE_SETTLEMENTS[0]);
    expect(JSON.stringify(useStore.getState().config)).toBe(before);
    expect(useStore.getState().config).not.toHaveProperty('_forkedFromSample'); // anchored: the whole form is compared above
  });

  test('what the forge refused elsewhere is not said on the strip', () => {
    useStore.setState({ lastRefusal: refusalOf(REFUSAL_REASONS.TIER, { size: 'city', max: 'Town' }) });
    render(<FoundingWorlds />);
    expect(screen.getAllByRole('link', { name: /^Visit / })).toHaveLength(3);
    expect(screen.queryByRole('alert')).toBeNull(); // anchored: the strip is drawn, on the line above
  });
});
