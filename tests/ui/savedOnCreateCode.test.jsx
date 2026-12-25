/** @vitest-environment jsdom */
/**
 * SAVED ON CREATE (2026-12-25): the saved page's code on a connection that drops. It is asked for again after 2 and 8 seconds, as the Library's list is;
 * after the third answer the page says so, and "Opening the settlement" does not stand for good.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';

const net = vi.hoisted(() => ({ asks: 0, down: 0 }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/components/generate/SavedOnCreate.jsx', () => ({
  get default() { net.asks += 1; if (net.asks <= net.down) throw new Error('offline'); return () => <div data-testid="page" />; },
}));
vi.mock('../../src/components/OutputContainer.jsx', () => ({ default: () => <div data-testid="draft" /> }));

const TOWN = { id: 'town-1', name: 'Amberfold', tier: 'town' };
const ROW = { id: 'save-1', name: 'Amberfold', tier: 'town', accessState: 'active', settlement: TOWN };

async function comeBack(down) {
  vi.resetModules();
  Object.assign(net, { asks: 0, down });
  const { useStore } = await import('../../src/store/index.js');
  const { default: GenerateWizard } = await import('../../src/components/GenerateWizard.jsx');
  const now = useStore.getState();
  useStore.setState({ auth: { ...now.auth, tier: 'free', user: { id: 'u-1' } }, settlement: TOWN, activeSaveId: 'save-1', savedSettlementsOwnerId: 'u-1', savedSettlementsLoaded: true, savedSettlements: [ROW] });
  vi.useFakeTimers({ shouldAdvanceTime: true });
  render(<GenerateWizard isMobile={false} onSignIn={() => {}} onNavigate={() => {}} />);
}
const pass = (ms) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
beforeEach(() => { window.scrollTo = () => {}; });
afterEach(() => { vi.useRealTimers(); cleanup(); });

describe('the page\'s code', () => {
  test('that fails once is asked for again, and the page stands', async () => {
    await comeBack(1);
    await pass(100);
    expect(screen.getByText(/Opening the settlement/)).toBeTruthy();
    await pass(2100);
    expect(await screen.findByTestId('page')).toBeTruthy();
    expect(net.asks).toBe(2);
  }, 60000);

  test('that fails three times is said, in the words the page has', async () => {
    await comeBack(99);
    await pass(2100);
    expect(screen.getByText(/Opening the settlement/)).toBeTruthy();
    await pass(8100);
    expect(screen.getByRole('alert').textContent).toMatch(/The Library did not load/);
    expect(screen.queryByText(/Opening the settlement/)).toBeNull();
    expect(net.asks).toBe(3);
  }, 60000);
});
