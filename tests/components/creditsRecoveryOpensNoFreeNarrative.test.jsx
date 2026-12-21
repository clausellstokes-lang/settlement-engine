/** @vitest-environment jsdom */
/**
 * THE RECOVERY AFTER A CREDIT ERROR OPENS NO CARD THAT PROMISES A FREE NARRATIVE
 * (PLAIN REST 2, unit 4; PLAIN REST 1's STOP on the welcome's trigger, ruled at 04:10 UTC
 * on 2026-12-14: the welcome's words stand where its own card shows them; the fault is
 * the trigger).
 *
 * A person who meets "not enough credits" has, as a rule, spent the free Narrative. The
 * dossier's recovery ("View plans") used to fire the welcome_credit pricing moment, whose
 * card says "Your first Narrative is on us." It now opens the purchase dialog itself,
 * where that card's own button led a signed-in person. While purchases are closed the
 * button stays disabled with the Available at launch pill (held by
 * tests/components/launchLock.dossier.test.jsx); here the door is open so the press is
 * read.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ state: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  useStore.setState = (next) => Object.assign(mocks.state, typeof next === 'function' ? next(mocks.state) : next);
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: true }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({
  ...(await importOriginal()),
  purchasesOpen: () => true,
}));

import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { en } from '../../src/copy/en.js';

afterEach(() => cleanup());

describe('the recovery after a credit error', () => {
  it('opens the purchase dialog, and no card that promises a free Narrative', async () => {
    await ensureLaws();
    const settlement = normalizeSettlement(birth(0).settlement);
    window.history.replaceState({}, '', '/create');
    window.matchMedia = vi.fn((query) => ({ media: query, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
    const setPurchaseModalOpen = vi.fn();
    const setActivePricingMoment = vi.fn();
    for (const k of Object.keys(mocks.state)) delete mocks.state[k];
    Object.assign(mocks.state, {
      auth: { tier: 'free', user: { id: 'u-spent' } },
      settlement,
      savedSettlements: [],
      isElevated: () => false,
      aiError: 'Not enough credits for a Narrative.',
      setPurchaseModalOpen,
      setActivePricingMoment,
      campaigns: [],
      userPrefs: {},
      editMode: false,
      applyUserEditAction: () => {},
      revertUserEditAction: () => {},
    });
    const OutputContainer = (await import('../../src/components/OutputContainer.jsx')).default;
    render(React.createElement(OutputContainer, { settlement }));

    // The anchor: the credit error's notice is on the page with its one action.
    const notice = await screen.findByRole('alert', {}, { timeout: 20000 });
    expect(notice.textContent).toContain('Not enough credits for a Narrative.');
    const viewPlans = screen.getByRole('button', { name: /^View plans/ });
    expect(viewPlans.disabled).toBe(false);

    window.history.replaceState(null, '', '/');
    fireEvent.click(viewPlans);

    // RE-AIMED (2026-12-21, POP-UPS 10, unit (e)): THE OWNER'S WORD on the "Buy credits" part, "Remove this entirely".
    // OLD the press opened the purchase dialog; NEW it goes to the pricing page, its words kept.
    expect(window.location.pathname).toBe('/pricing');
    const welcome = en.moments.welcome_credit;
    const promisedFree = setActivePricingMoment.mock.calls
      .map(([content]) => content)
      .filter((content) => content?.reason === 'welcome_credit' || content?.body === welcome.body || content?.headline === welcome.headline);
    expect(promisedFree).toEqual([]);
    expect(setActivePricingMoment).toHaveBeenCalledTimes(0);
  });
});
