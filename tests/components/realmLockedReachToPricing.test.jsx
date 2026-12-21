/** @vitest-environment jsdom */
/**
 * realmLockedReachToPricing.test.jsx: POP-UPS 10, G1 (READER 1's finding on the removal of the "Buy credits" part; the owner's
 * word: "Remove this entirely"). The Realm's locked reaches (InstantWorldEntry's "See Cartographer", the living-world gates,
 * "Map geography") are buy presses, class (1): with the part gone they fired only a pricing moment, and a moment shows nothing
 * inside its cooldown or without storage, so a second press, or a press in private mode, did nothing. Every press now leads
 * on: the moment where it shows, else the pricing page.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

let state = {};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(state); }
  useStore.getState = () => state;
  return { useStore };
});

// Purchases open (lib/launchGate.js): while they are closed "See Cartographer" is disabled and no press reaches it.
vi.mock('../../src/lib/launchGate.js', async (importOriginal) => ({ ...(await importOriginal()), purchasesOpen: () => true }));

import InstantWorldEntry from '../../src/components/instant/InstantWorldEntry.jsx';
import LivingWorldGates from '../../src/components/settlements/LivingWorldGates.jsx';
import { resetAllPricingMoments } from '../../src/lib/pricingMoments.js';

beforeEach(() => {
  resetAllPricingMoments();
  window.history.replaceState(null, '', '/realm');
  state = {
    auth: { tier: 'free', user: { id: 'u1' } },
    isElevated: () => false,
    setActivePricingMoment: vi.fn(),
    canonizeCampaignWorldSpatial: vi.fn(),
    updateCampaignSimulationRules: vi.fn(),
    mapState: {},
    geographyMayHaveDiverged: false,
  };
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); resetAllPricingMoments(); });

const campaign = { id: 'k1', worldState: {}, settlementIds: [], simulationRules: {} };

const reaches = [
  ['InstantWorldEntry "See Cartographer"', () => { render(<InstantWorldEntry />); return screen.getByRole('button', { name: /See Cartographer/ }); }],
  ['a living-world gate', () => { render(<LivingWorldGates campaign={campaign} canWrite={false} />); return screen.getByLabelText('Relationship drift'); }],
  ['"Map geography"', () => { render(<LivingWorldGates campaign={campaign} canWrite={false} />); return screen.getByTestId('spatial-canon-gate'); }],
];

describe('G1: every press on a Realm locked reach leads on', () => {
  for (const [name, reach] of reaches) {
    test(`${name}: the first press shows the moment; a second inside the cooldown goes to the pricing page`, () => {
      const press = reach();
      fireEvent.click(press);
      expect(state.setActivePricingMoment).toHaveBeenCalledTimes(1);
      expect(window.location.pathname).toBe('/realm');
      fireEvent.click(press);
      expect(window.location.pathname).toBe('/pricing');
    });

    test(`${name}: in private mode (no storage) the press goes to the pricing page`, () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('private'); });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('private'); });
      state.setActivePricingMoment = vi.fn(() => { throw new Error('no moment'); });
      fireEvent.click(reach());
      expect(window.location.pathname).toBe('/pricing');
    });
  }

  // G1 (2), the chair's ruling (17:19 UTC): the server's not_entitled refusal of "Map geography" says "Cartographer feature
  // locked", letter for letter as LockedDestination says it (it said nothing and left the statement to the part).
  for (const privateMode of [false, true]) {
    test(`"Map geography" refused not_entitled ${privateMode ? 'in private mode' : 'inside the cooldown'} says the refusal`, async () => {
      if (privateMode) {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('private'); });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('private'); });
      } else {
        window.localStorage.setItem('sf:pricing_moment:map_realm_teaser', String(Date.now()));
      }
      state.canonizeCampaignWorldSpatial = vi.fn(async () => ({ ok: false, reason: 'not_entitled' }));
      render(<LivingWorldGates campaign={campaign} canWrite />);
      await act(async () => { fireEvent.click(screen.getByTestId('spatial-canon-gate')); });
      expect(screen.getByText('Cartographer feature locked')).toBeTruthy();
    });
  }
});
