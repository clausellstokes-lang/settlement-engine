/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountPreferencesSection.test.jsx — Phase A2 Product Preferences UI.
 *
 * Pins that each product-default control persists to the store via
 * setProductPref. Email choices live in the separate durable category section.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
// THE REALM DOOR (src/lib/underDevelopment.js) is opened for this file by the one helper
// (tests/helpers/openDoors.js): it pins what the open Realm offers, every assertion held.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) =>
  (await import('../helpers/openDoors.js')).openDoors(await importOriginal(), ['realm']));
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { flip } from '../helpers/onOff.js';

afterEach(cleanup);

const setProductPref = vi.fn();
const storeState = {
  productPrefs: {
    pdfStyle: 'classic',
    campaignMapAutosave: true,
  },
  setProductPref,
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});

let AccountPreferencesSection;
beforeEach(async () => {
  vi.clearAllMocks();
  ({ default: AccountPreferencesSection } = await import('../../src/components/account/AccountPreferencesSection.jsx'));
});

describe('AccountPreferencesSection — persistence', () => {
  // RE-AIMED 2026-12-26: an enhancement is ordered at its own page, one at a time, at a price shown first. No switch orders one by default.
  it('no switch enhances new settlements by default; the other defaults stand', () => {
    render(<AccountPreferencesSection />);
    expect(screen.getByLabelText('Default PDF style')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/enhance new settlements/i);
  });

  it('PDF style persists via setProductPref', () => {
    render(<AccountPreferencesSection />);
    fireEvent.change(screen.getByLabelText('Default PDF style'), { target: { value: 'parchment' } });
    expect(setProductPref).toHaveBeenCalledWith('pdfStyle', 'parchment');
  });

  it('campaign map autosave persists via setProductPref', () => {
    render(<AccountPreferencesSection />);
    flip('Auto-save campaign map edits');
    expect(setProductPref).toHaveBeenCalledWith('campaignMapAutosave', false);
  });

  it('does not duplicate the retired generic email-notifications toggle', () => {
    render(<AccountPreferencesSection />);
    expect(screen.queryByLabelText('Email notifications preference')).toBeNull();
  });
});
