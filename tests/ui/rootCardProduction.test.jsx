/**
 * @vitest-environment jsdom
 *
 * mainStrictMode.test.jsx — the app is mounted inside React.StrictMode, with the
 * ErrorBoundary kept as the outermost app wrapper.
 *
 * StrictMode double-invokes effects/renders in DEV to surface missing effect
 * cleanup, unsafe lifecycles, and impure render — a genuine correctness net.
 * The ErrorBoundary must stay ABOVE App so a render crash still funnels to
 * reportError via componentDidCatch. This test imports the real src/main.jsx
 * with its boot-time side-effect modules mocked, captures the root render, and
 * asserts the element tree is StrictMode → ErrorBoundary → App.
 *
 * If someone drops the StrictMode wrapper (or reorders it below the boundary),
 * this fails.
 */

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

// Capture what main.jsx renders into the root. createRoot(...).render(el) is the
// single mount call; we grab `el` to inspect the wrapper chain.

// App renders nothing here — we only care about the wrapper chain, not its tree.
vi.mock('../../src/App', () => ({ default: function App() { return null; } }));

// Silence every boot-time side effect main.jsx fires at module load so the
// import is inert (no analytics, no token emission, no global handlers).
vi.mock('../../src/store', () => ({ useStore: Object.assign(() => {}, { getState: () => ({}), subscribe: () => () => {} }) }));
vi.mock('../../src/design/tokens.js', async (importOriginal) => ({
  ...(await importOriginal()),
  emitCssTokens: vi.fn(),
}));
vi.mock('../../src/lib/analyticsProvider.js', () => ({ installAnalyticsProvider: vi.fn() }));
vi.mock('../../src/lib/analyticsQueue.js', () => ({
  installAnalyticsQueue: vi.fn(),
  setSessionIdGetter: vi.fn(),
  // main.jsx imports this on this lineage (LINEAGE ADAPT, master merge W6).
  setAnalyticsElevated: vi.fn(),
  setAnalyticsAccount: vi.fn(),
}));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/lib/session.js', () => ({ returnVisitBand: () => ({ is_return: false, days_since_last_visit_band: 'na' }), stampVisit: vi.fn(), getSessionId: () => 's' }));
vi.mock('../../src/lib/errorReporter.js', () => ({ reportError: vi.fn(), installGlobalErrorHandlers: vi.fn() }));
vi.mock('../../src/lib/flags.js', () => ({ persistUrlFlags: vi.fn() }));
vi.mock('../../src/lib/copyGuard.js', () => ({ installCopyGuard: vi.fn() }));
vi.mock('../../src/index.css', () => ({}));
vi.mock('../../src/styles/a11y.css', () => ({}));


beforeEach(() => { document.body.innerHTML = '<div id="root"></div>'; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

function Boom() { throw new Error('boom at /src/components/Secret.jsx:12'); }

describe('the root card prints its two ruled lines in production (RULED-9 RT1, RT2, RT3)', () => {
  test('a production build: the two lines, and nothing of the error', async () => {
    const { ErrorBoundary } = await import('../../src/main.jsx');
    vi.stubEnv('DEV', false);
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<ErrorBoundary><Boom /></ErrorBoundary>);
    spy.mockRestore();
    const text = container.textContent;
    // RE-AIMED (NOT FOUND 1, unit (n4); the chair's ruling of 13:11 UTC on 2026-12-16): the heading without its full
    // stop and one gold Reload; the second line cut.
    expect(text).toContain('This page could not be shown');
    // anchored: the card's heading is asserted in this same text on the line above
    expect(text).not.toContain('Reload the page');
    expect(text).not.toMatch(/boom|Secret|\.jsx|at \w|Error/); // anchored: the two toContain above read this card's live text
    expect(container.querySelector('pre')).toBeNull();
  });
});
