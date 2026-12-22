/** @vitest-environment jsdom */
/**
 * firstHundredWindow.test.jsx - the First Hundred's drawn surfaces inside and outside its window (the owner, 2026-12-21:
 * "First 100 will only show for the first six months"; HUNDRED 2 of the twenty-fifth chair, unit (b)).
 *
 *   - the Founders' Hall page draws its line and link to the First Hundred inside the window and neither outside it;
 *   - at the First Hundred's address outside the window the shell draws the page not found, as App does for an unknown
 *     address, and the roll (first_hundred_roll) is never read; inside it the page is drawn and reads the roll.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { Suspense } from 'react';

const storeRef = vi.hoisted(() => ({ current: { auth: { user: null, tier: 'anon' }, isFounder: () => false } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(storeRef.current);
  useStore.getState = () => storeRef.current;
  useStore.setState = () => {};
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/hooks/useMissedPath.js', () => ({ default: () => ({ missedPath: null, dismiss: () => {} }) }));

const rpc = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    rpc: (...args) => rpc(...args),
    from: () => ({}),
    storage: { from: () => ({ getPublicUrl: (p) => ({ data: { publicUrl: `https://p.test/avatars/${p}` } }) }) },
  },
}));

import * as hall from '../../src/lib/foundersHall.js';
import { NOT_FOUND_VIEW, resolveLocation } from '../../src/lib/routes.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const { default: FoundersHallPage } = await import('../../src/components/founders/FoundersHallPage.jsx');
const { AppViews } = await import('../../src/AppViews.jsx');

const OVER = '2020-01-01';

beforeEach(() => {
  rpc.mockResolvedValue({ data: { taken: 0, holder: false, shown: [] }, error: null });
  vi.spyOn(hall, 'fetchFounderChairs').mockResolvedValue([]);
});
afterEach(() => { cleanup(); rpc.mockReset(); vi.restoreAllMocks(); vi.unstubAllEnvs(); });

async function renderHall() {
  const utils = render(<FoundersHallPage onNavigate={() => {}} />);
  await act(async () => { await Promise.resolve(); });
  return utils;
}

/** The view App draws for an address (App.jsx: `notFound ? NOT_FOUND_VIEW : route.view`), drawn by the shell's views. */
async function renderAddress(address) {
  const route = resolveLocation(address);
  const view = route.notFound ? NOT_FOUND_VIEW : route.view;
  render(
    <Suspense fallback={null}>
      <AppViews view={view} isMobile={false} setView={() => {}} setAuthModalOpen={() => {}}
        authTier="anon" isElevated={false} authLoading={false} params={route.params} />
    </Suspense>,
  );
  return view;
}

const rollReads = () => rpc.mock.calls.filter(([name]) => name === 'first_hundred_roll').length;

describe("the Founders' Hall link", () => {
  test('inside the window: the line and its link to /first-hundred are drawn', async () => {
    const { container } = await renderHall();
    const link = screen.getByRole('link', { name: 'The First Hundred' });
    expect(link.getAttribute('href')).toBe('/first-hundred');
    // RE-AIMED 2026-12-22 (RUN 2, row 39): the line says what the roll is.
    expect(container.textContent).toContain('is a separate roll, for the first hundred people to sign in.');
  });

  test('outside the window: no link and no line naming it', async () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    const { container } = await renderHall();
    expect(screen.queryByRole('link', { name: 'The First Hundred' })).toBeNull();
    expect(container.querySelector('a[href="/first-hundred"]')).toBeNull();
    expectAbsentWithAnchor(container.textContent, 'First Hundred', 'The Founders’ Hall');
  });
});

describe('the page at its address', () => {
  test('inside the window: the page is drawn and reads the roll', async () => {
    expect(await renderAddress('/first-hundred')).toBe('first-hundred');
    expect(await screen.findByRole('heading', { name: 'The First Hundred', level: 1 })).toBeTruthy();
    await waitFor(() => expect(rollReads()).toBe(1));
  });

  test('outside the window: the page not found is drawn and the roll is never read', async () => {
    vi.stubEnv('VITE_LAUNCHED_ON', OVER);
    expect(await renderAddress('/first-hundred')).toBe(NOT_FOUND_VIEW);
    expect(await screen.findByRole('heading', { name: 'Page not found', level: 1 })).toBeTruthy();
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    expect(screen.queryByRole('heading', { name: 'The First Hundred' })).toBeNull();
    expect(rollReads()).toBe(0);
  });
});
