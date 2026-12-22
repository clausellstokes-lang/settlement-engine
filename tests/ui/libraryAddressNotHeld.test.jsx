/** @vitest-environment jsdom */
/**
 * libraryAddressNotHeld.test.jsx: A SAVED SETTLEMENT'S OWN ADDRESS, OPENED BY SOMEONE WHOSE LIBRARY DOES NOT HOLD IT (row 464).
 * The Library opens in its place and says so at its head, once the sign-in is known and the list has come: the same words for an
 * address that does not exist and for one that is another person's, for nothing but the reader's own list is asked.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const DB = vi.hoisted(() => ({ rows: [], list: null, asked: [] }));
vi.mock('../../src/lib/saves.js', async (original) => ({ ...(await original()), saves: new Proxy({}, {
  get: (_t, name) => (...args) => { DB.asked.push([String(name), ...args]); return name === 'list' ? DB.list() : Promise.resolve(null); },
}) }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/components/SettlementDetail.jsx', () => ({ default: ({ detail }) => <div data-testid="open">{detail.name}</div> }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
import { useStore } from '../../src/store/index.js';
import SettlementsPanel from '../../src/components/SettlementsPanel.jsx';

const SIGNED_IN = 'This settlement is not in your Library. If someone sent you this address, ask them for its private link.';
const SIGNED_OUT = 'Sign in to open this settlement. If someone sent you this address, ask them for its private link.';
const MINE = { id: 's-mine', name: 'Oakham', tier: 'town', settlement: { name: 'Oakham', tier: 'town' } };
const FROZEN = { id: 's-frozen', name: 'Ashford', tier: 'town', accessState: 'inactive', settlement: { name: 'Ashford', tier: 'town' } };

beforeEach(() => {
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  DB.rows = [MINE, FROZEN]; DB.asked = []; DB.list = () => Promise.resolve(DB.rows);
});
afterEach(cleanup);

/** @param {{ routeId?: string | null, user?: any, loading?: boolean }} o */
async function open({ routeId = null, user = { id: 'me' }, loading = false }) {
  useStore.setState((s) => ({ getSettlementDeletionBlock: () => null, getCampaignMembershipBlock: () => null, auth: { ...s.auth, user, tier: user ? 'free' : 'anon', loading }, savedSettlements: [], savedSettlementsLoaded: false, savedSettlementsOwnerId: user?.id ?? null }));
  let v;
  await act(async () => { v = render(<SettlementsPanel routeId={routeId} />); await new Promise((r) => setTimeout(r, 20)); });
  return v;
}
const told = (v) => [...v.container.querySelectorAll('[role="status"]')].map((p) => p.textContent).filter((t) => /private link/.test(t));

describe('an address the Library does not hold', () => {
  test('signed in: the same words for an address that does not exist and for another person\'s', async () => {
    const none = await open({ routeId: 'no-such-row' });
    expect(told(none)).toEqual([SIGNED_IN]);
    const heading = none.container.querySelector('h1');
    expect(heading.compareDocumentPosition(none.container.querySelector('[role="status"]')) & 4, 'at the head of the Library, under its title').toBeTruthy();
    const html = none.container.innerHTML; const asked = JSON.stringify(DB.asked);
    cleanup(); DB.asked = [];
    // a row that stands in another person's Library: this reader's list does not hold it, and nothing asks for it by its id
    const other = await open({ routeId: 's-of-another-person' });
    expect(other.container.innerHTML).toBe(html);
    expect(JSON.stringify(DB.asked)).toBe(asked);
    expect(asked).not.toContain('no-such-row'); // anchored: the same record of what was asked equals the one above, and holds the list
    expect(asked).toContain('list');
  });

  test('signed out: it asks for the sign-in', async () => {
    DB.rows = [];
    expect(told(await open({ routeId: 's-mine', user: null }))).toEqual([SIGNED_OUT]);
  });

  test('nothing is said of the Library\'s own address, of a settlement it holds, or of a frozen one', async () => {
    expect(told(await open({ routeId: null }))).toEqual([]);
    cleanup();
    const v = await open({ routeId: 's-mine' });
    expect(v.getByTestId('open').textContent).toBe('Oakham');
    cleanup();
    const frozen = await open({ routeId: 's-frozen' });
    expect(told(frozen)).toEqual([]);
    expect(frozen.container.textContent, 'the frozen one is in the list').toContain('Ashford');
  });

  test('nothing is said while the sign-in is not known, while the list is on its way, or when it could not be read', async () => {
    expect(told(await open({ routeId: 'x', loading: true }))).toEqual([]);
    cleanup();
    DB.list = () => new Promise(() => {});
    expect(told(await open({ routeId: 'x' }))).toEqual([]);
    cleanup();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    DB.list = () => Promise.reject(new Error('offline'));
    const v = await open({ routeId: 'x' });
    expect(told(v)).toEqual([]);
    expect(v.container.querySelector('[role="alert"]'), 'the failed reading says so itself').toBeTruthy();
  });
});
