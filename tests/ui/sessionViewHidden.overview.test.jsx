/** @vitest-environment jsdom */
/**
 * THE SESSION VIEW HIDDEN: NO TONIGHT PRESS AT THE HEAD OF THE OVERVIEW, NO TABLE VIEW WHATEVER THE STORE HOLDS (CURES AFTER 1,
 * job (A); the owner's word of about 23:25 UTC on 2026-12-16, "I think you should remove the session view", and at about 23:33
 * UTC, "I agree with you").
 *
 * On a settlement's page (`OutputContainer.jsx`) the Overview's head press opens the phone's table view (`TableView.jsx`), which
 * mounts while the store's `tableViewOpen` holds true. With the switch of `config/sessionView.js` as it ships (off) the Overview
 * is handed no opener, so no press is drawn, and no table view mounts even with the store holding it open; with the switch on
 * (the control) the press is drawn and opens it, as before.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { setSessionViewShown, SHIPPED } from '../helpers/sessionViewSwitch.js';

vi.mock('../../src/config/sessionView.js', async () => (await import('../helpers/sessionViewSwitch.js')).SWITCH_MODULE);
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { TONIGHT_COPY } from '../../src/domain/summary/tonightSheet.js';
import { useStore } from '../../src/store/index.js';
import { preloadCampaignRuntimeForStore } from '../../src/store/campaignRuntimeBridge.js';
import OutputContainer from '../../src/components/OutputContainer.jsx';

window.matchMedia = window.matchMedia || /** @type {any} */ ((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));

const overlay = () => document.querySelector(`[role="dialog"][aria-label^="${TONIGHT_COPY.title}:"]`);
const press = (/** @type {Element} */ c) => [...c.querySelectorAll('button')].find((b) => b.textContent === TONIGHT_COPY.open);
/** @param {boolean} open */
const pref = (open) => act(() => { useStore.getState().setUserPref('tableViewOpen', open); });
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 250)); });

afterEach(() => { cleanup(); pref(false); setSessionViewShown(SHIPPED); });

describe('the session view hidden: the Overview draws no tonight press and no table view mounts', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await preloadCampaignRuntimeForStore(useStore);
    await import('../../src/components/TableView.jsx'); // the lazy chunk loaded, so a page that mounts it shows it at once
    town = { ...generateSettlementPipeline({ settType: 'town' }, null, { seed: 'session-view-hidden', customContent: {} }), id: 'sav_page' };
  }, 240000);

  /** @param {boolean} held */
  async function page(held) {
    pref(held);
    const view = render(<OutputContainer settlement={town} readOnly saveId="sav_page" />);
    // anti-vacuity: the Overview's own head is drawn (its name), so a press it would carry would be there to find
    await waitFor(() => expect(view.container.querySelector('.lk-head .lk-head__name')?.textContent, 'the Overview\'s head names its town').toBe(String(town.name)), { timeout: 20000 });
    await settle();
    return view;
  }

  test('switch off (as shipped): no press on the Overview, and the store holding it open mounts nothing', async () => {
    const shut = await page(false);
    expect(press(shut.container), 'no tonight press at the head of the Overview').toBeUndefined();
    shut.unmount();
    await page(true);
    expect(overlay(), 'no table view, whatever the store holds').toBeNull();
  }, 300000);

  test('switch on (the control): the press is drawn and opens the table view, as before', async () => {
    setSessionViewShown(true);
    const { container } = await page(false);
    const p = press(container);
    expect(p, 'the Overview draws its press').toBeTruthy();
    expect(overlay()).toBeNull();
    fireEvent.click(/** @type {Element} */ (p));
    await waitFor(() => expect(overlay(), 'the press opens the table view').toBeTruthy(), { timeout: 20000 });
  }, 300000);
});
