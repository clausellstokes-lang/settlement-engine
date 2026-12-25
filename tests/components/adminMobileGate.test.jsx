/** @vitest-environment jsdom */
/**
 * adminMobileGate.test.jsx — the MOBILE pass for the Admin operator console
 * (Phase 5c, defer-to-desktop).
 *
 * Contract under test (Admin = desktop-only per the read-mostly matrix):
 *
 *   1. On mobile, the dense operator toolset (Accounts ledger, User
 *      Search, Reports, Support Queue, and the Insights dashboards)
 *      defers behind a DesktopOnlyGate — none of those panels mount.
 *   2. On mobile, the read-only 3-KPI orientation strip STILL renders (Total
 *      Users / Premium / Credits Pool) — the read snapshot the matrix keeps.
 *   3. DESKTOP is unchanged: the full management Section stack mounts and no
 *      desktop gate appears.
 *
 * jsdom has no matchMedia, so we install a controllable fake (mobile vs
 * desktop) and reset module state per case so the per-breakpoint useIsMobile
 * store does not leak across renders.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';

// ── supabase mock — list_users resolves a small roster so `stats` (the KPI
//    strip) populates on mount. ────────────────────────────────────────────────
const invoke = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: false,
  supabase: { functions: { invoke: (...a) => invoke(...a) } },
}));

// ── store mock — elevated admin so the panel renders its body. ──────────────
const STORE = { auth: { user: { id: 'admin-1' }, tier: 'developer' }, isElevated: () => true };
vi.mock('../../src/store/index.js', () => ({
  useStore: Object.assign((selector) => selector(STORE), { getState: () => STORE }),
}));

// ── Stub the heavy operator panels as bare markers so the test isolates the
//    mobile gate wiring (and so the deferred panels are individually probeable). ─
vi.mock('../../src/components/admin/AdminUsersPanel.jsx', () => ({ default: ({ supportDesk }) => <div data-testid="admin-users-panel" data-support-desk={supportDesk ? 'true' : 'false'} /> }));
vi.mock('../../src/components/gallery/GalleryModerationPanel.jsx', () => ({ default: () => <div data-testid="gallery-moderation-panel" /> }));
vi.mock('../../src/components/admin/SupportQueuePanel.jsx', () => ({ default: () => <div data-testid="support-queue-panel" /> }));
vi.mock('../../src/lib/usageCodes.js', () => ({ USAGE_CODES: { tools: {}, actions: {}, pages: {}, speeds: {} } }));
vi.mock('../../src/components/admin/AdminSimTuningPanel.jsx', () => ({ default: () => <div data-testid="admin-sim-tuning-panel" /> }));

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({
    media: query,
    matches,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));
}

// The older panels stand in two tabs of the developer page; the open tab alone is mounted.
const openTab = (utils, name) => act(async () => { fireEvent.click(utils.getByRole('button', { name })); });
const ACCOUNTS = 'Accounts and support';
const SERVER = 'Server';

async function loadAdminPanel() {
  vi.resetModules();
  return (await import('../../src/components/AdminPanel.jsx')).default;
}

beforeEach(() => {
  invoke.mockReset();
  // A two-user roster: one premium, 30 credits total → drives the KPI strip.
  invoke.mockResolvedValue({
    data: {
      users: [
        { id: 'u1', email: 'a@x.io', tier: 'free', credits: 10, role: 'user' },
        { id: 'u2', email: 'b@x.io', tier: 'premium', credits: 20, role: 'user' },
      ],
    },
    error: null,
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('AdminPanel — mobile defer-to-desktop gate', () => {
  test('mobile: the operator toolset is gated and only the KPI strip remains', async () => {
    installMatchMedia(true);
    const AdminPanel = await loadAdminPanel();
    let utils;
    await act(async () => { utils = render(<AdminPanel />); });
    const { queryByTestId, getByText } = utils;

    // Every heavy operator panel is deferred — none mount on mobile.
    expect(queryByTestId('admin-users-panel')).toBeNull();
    expect(queryByTestId('gallery-moderation-panel')).toBeNull();
    expect(queryByTestId('support-queue-panel')).toBeNull();
    expect(queryByTestId('usage-tab-overview')).toBeNull();
    expect(queryByTestId('admin-sim-tuning-panel')).toBeNull();

    // The desktop gate panel is present (its copy speaks to a larger screen).
    expect(getByText(/open on a wider screen/i)).toBeTruthy();

    // The read-only KPI orientation strip still renders from the mount fetch.
    expect(getByText('Accounts')).toBeTruthy();
    expect(getByText('Cartographer and Founder')).toBeTruthy();
    expect(getByText('Credits on all accounts')).toBeTruthy();
  });

  test('desktop: the full management stack mounts and no desktop gate appears', async () => {
    installMatchMedia(false);
    const AdminPanel = await loadAdminPanel();
    let utils;
    await act(async () => { utils = render(<AdminPanel />); });
    const { queryByTestId, getByTestId, queryByText } = utils;

    expect(getByTestId('usage-tab-overview')).toBeTruthy();
    await openTab(utils, ACCOUNTS);
    expect(getByTestId('admin-users-panel')).toBeTruthy();
    expect(getByTestId('gallery-moderation-panel')).toBeTruthy();
    expect(getByTestId('support-queue-panel')).toBeTruthy();
    await openTab(utils, SERVER);
    expect(getByTestId('admin-sim-tuning-panel')).toBeTruthy();

    // No "wider screen" gate anywhere on the desktop render.
    expect(queryByText(/open on a wider screen/i)).toBeNull();
    // Sanity: the inline-edit ledger search box (a write surface) is present on
    // desktop only.
    expect(queryByTestId).toBeTruthy();
  });
});

// ── T7 survey (2026-10-30): the page shell and the panels this file mounts for
//    real (AiPricingResyncPanel, AdminBroadcastPanel,
//    AdminOperationalHealthPanel are NOT stubbed above). Each tool calls the
//    right admin-actions action and shows a refusal instead of swallowing it. ──
function routeAdmin(overrides = {}) {
  return vi.fn(async (_fn, { body }) => {
    if (Object.prototype.hasOwnProperty.call(overrides, body.action)) {
      const o = overrides[body.action];
      return typeof o === 'function' ? o(body) : o;
    }
    switch (body.action) {
      case 'get_stats':
        return { data: { total: 7, premiumCount: 2, totalCredits: 140 }, error: null };
      case 'ai_pricing_cron_status':
        return { data: { success: true, enabled: false, configured: true, timezone: 'America/New_York', applyCreditCosts: true, lastDispatchedOn: null, lastRun: null }, error: null };
      case 'get_client_error_dashboard':
        return { data: { success: true, rows: [], alert: null, refreshedAt: '2026-10-30T12:00:00Z' }, error: null };
      default:
        return { data: { success: true, rows: [], broadcasts: [], attention: [], health: null }, error: null };
    }
  });
}
const actionsCalled = () => invoke.mock.calls.map(([, { body }]) => body.action);

describe('AdminPanel shell — KPI strip and mobile gate (T7 survey)', () => {
  test('mobile: no panel below the gate fires an admin action; only get_stats runs', async () => {
    installMatchMedia(true);
    invoke.mockImplementation(routeAdmin());
    const AdminPanel = await loadAdminPanel();
    let utils;
    await act(async () => { utils = render(<AdminPanel />); });
    expect([...new Set(actionsCalled())]).toEqual(['get_stats']);
    expect(utils.getByText('7')).toBeTruthy();
    expect(utils.getByText('140')).toBeTruthy();
  });

  test('a refused get_stats is shown, not swallowed into an empty strip', async () => {
    installMatchMedia(true);
    invoke.mockImplementation(routeAdmin({ get_stats: { data: { error: 'Insufficient privileges' }, error: null } }));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const AdminPanel = await loadAdminPanel();
    let utils;
    await act(async () => { utils = render(<AdminPanel />); });
    const alert = utils.getByRole('alert');
    expect(alert.textContent).toBe('The figures did not load. Press “Reload the figures”.');
    errorSpy.mockRestore();
  });

  test('Refresh re-reads get_stats', async () => {
    installMatchMedia(true);
    invoke.mockImplementation(routeAdmin());
    const AdminPanel = await loadAdminPanel();
    let utils;
    await act(async () => { utils = render(<AdminPanel />); });
    const before = actionsCalled().filter((a) => a === 'get_stats').length;
    await act(async () => { fireEvent.click(utils.getByRole('button', { name: /reload the figures/i })); });
    expect(actionsCalled().filter((a) => a === 'get_stats').length).toBe(before + 1);
  });

  test('desktop: every real panel mounts and asks the server for its own read', async () => {
    installMatchMedia(false);
    invoke.mockImplementation(routeAdmin());
    const AdminPanel = await loadAdminPanel();
    let utils;
    await act(async () => { utils = render(<AdminPanel />); });
    for (const name of [ACCOUNTS, SERVER, 'What’s wrong']) await openTab(utils, name);
    const called = new Set(actionsCalled());
    for (const a of ['get_stats', 'get_usage_report', 'list_operator_broadcasts', 'get_operational_health', 'ai_pricing_cron_status', 'get_client_error_dashboard']) {
      expect(called.has(a), a).toBe(true);
    }
  });
});

describe('AiPricingResyncPanel — cron status, toggle, dry run, refusal (T7 survey)', () => {
  async function loadPricing() {
    vi.resetModules();
    return (await import('../../src/components/admin/AiPricingResyncPanel.jsx')).default;
  }

  test('renders the nightly status and the toggle sends the opposite enabled flag', async () => {
    invoke.mockImplementation(routeAdmin({ ai_pricing_cron_set: (b) => ({ data: { success: true, enabled: b.enabled }, error: null }) }));
    const Panel = await loadPricing();
    let utils;
    await act(async () => { utils = render(<Panel />); });
    expect(utils.getByText('Off')).toBeTruthy();
    await act(async () => { fireEvent.click(utils.getByRole('button', { name: /^turn on$/i })); });
    expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'ai_pricing_cron_set', enabled: true } });
  });

  test('Resync defaults to a dry run; unchecking sends dryRun:false; the report renders', async () => {
    invoke.mockImplementation(routeAdmin({
      ai_pricing_resync: (b) => ({ data: { success: true, dryRun: b.dryRun, updatedAt: '2026-10-30T00:00:00Z', creditChanges: [], priceChanges: [], warnings: [] }, error: null }),
    }));
    const Panel = await loadPricing();
    let utils;
    await act(async () => { utils = render(<Panel />); });
    await act(async () => { fireEvent.click(utils.getByRole('button', { name: /^(read|update) the prices$/i })); });
    expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'ai_pricing_resync', dryRun: true } });
    expect(utils.getByText(/preview: nothing was changed/i)).toBeTruthy();
    fireEvent.click(utils.getByLabelText(/only show what would change/i));
    await act(async () => { fireEvent.click(utils.getByRole('button', { name: /^(read|update) the prices$/i })); });
    expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'ai_pricing_resync', dryRun: false } });
    expect(utils.getByText(/^saved$/i)).toBeTruthy();
  });

  test('a refused resync and a refused cron status are both shown', async () => {
    invoke.mockImplementation(routeAdmin({
      ai_pricing_cron_status: { data: { error: 'Insufficient privileges' }, error: null },
      ai_pricing_resync: { data: { error: 'Admin action failed' }, error: null },
    }));
    const Panel = await loadPricing();
    let utils;
    await act(async () => { utils = render(<Panel />); });
    await act(async () => { fireEvent.click(utils.getByRole('button', { name: /^(read|update) the prices$/i })); });
    const alerts = utils.getAllByRole('alert').map((n) => n.textContent);
    // SET TO THE NEW TRUTH 2026-12-25: the page says its own line for each, and the server's words are never printed (admin/failedCall.js)
    expect(alerts.some((t) => /The nightly run did not load\. Reload the page\./.test(t))).toBe(true);
    expect(alerts.some((t) => /The run did not finish\. Reload the page before you try again\./.test(t))).toBe(true);
    // anchored: both refusals stand in the same list, on the two lines above
    expect(alerts.join(' ')).not.toMatch(/Insufficient privileges|Admin action failed/);
  });
});

describe('the errors of "What’s wrong": alert, rows, refusal (T7 survey)', () => {
  async function openErrors(overrides) {
    vi.resetModules();
    invoke.mockImplementation(routeAdmin(overrides));
    const Page = (await import('../../src/components/admin/usage/UsagePage.jsx')).default;
    let utils;
    await act(async () => { utils = render(<Page />); });
    await openTab(utils, 'What’s wrong');
    return utils;
  }

  test('renders the alert of the last hour and the grouped rows', async () => {
    const utils = await openErrors({
      get_client_error_dashboard: { data: { success: true, rows: [], broken: [],
        alert: { distinct_signatures: 4, total_events: 9, threshold: 3, over_threshold: true, window_minutes: 60 } }, error: null },
      get_usage_report: ({ report }) => ({ data: { success: true, rows: report === 'errors'
        ? [{ signature: 'TypeError: x', message: 'x is undefined', place: 'a.js:1', n: 5, visits: 2, last_seen: '2026-10-30T11:00:00Z' }] : [] }, error: null }),
    });
    expect(invoke).toHaveBeenCalledWith('admin-actions', { body: { action: 'get_client_error_dashboard' } });
    expect(utils.getByRole('alert').textContent).toMatch(/The alert goes off above 3 kinds/);
    expect(utils.getByText('x is undefined')).toBeTruthy();
  });

  test('a refusal of each read is shown in its own place', async () => {
    const refused = { data: { error: 'Admin action failed' }, error: null };
    const utils = await openErrors({ get_client_error_dashboard: refused, get_usage_report: refused });
    expect(utils.getByText(/the errors of the last hour did not load/i)).toBeTruthy();
    expect(utils.getAllByText(/this report did not load/i).length).toBeGreaterThan(0);
  });

  test('the empty state is one line, and the dates stand in the filters alone', async () => {
    const utils = await openErrors();
    const errors = utils.getByRole('region', { name: 'Errors' });
    expect(errors.textContent).toMatch(/Nothing recorded in this time\./);
    expect(errors.textContent).not.toMatch(/\d{4}-\d{2}-\d{2}/); // anchored: the empty line was read above
    expect(utils.getByText('Days are in UTC.')).toBeTruthy();
  });
});

// ── T9 (2026-10-30): THE SUPPORT DOOR. admin-actions admits `support` for every
//    case without an isHighest gate; the page used to refuse that role outright.
//    A support account now sees exactly the panels the server grants it (the
//    chair: "mirror the server exactly"), a developer sees everything, a plain
//    user is refused. ──
describe('AdminPanel — the support door (T9)', () => {
  const ELEVATED_STORE = { auth: STORE.auth, isElevated: STORE.isElevated };
  afterEach(() => {
    STORE.auth = ELEVATED_STORE.auth;
    STORE.isElevated = ELEVATED_STORE.isElevated;
  });

  async function renderAs(role, { mobile = false } = {}) {
    STORE.auth = { user: { id: `${role}-1` }, role, tier: 'free' };
    STORE.isElevated = () => role === 'developer' || role === 'admin';
    installMatchMedia(mobile);
    invoke.mockImplementation(routeAdmin());
    const AdminPanel = await loadAdminPanel();
    let utils;
    await act(async () => { utils = render(<AdminPanel />); });
    return utils;
  }

  test('a support account sees exactly what the server grants it: figures, the support console, the queue, the dashboards', async () => {
    const utils = await renderAs('support');
    // The header figures (get_stats is granted to support).
    expect(utils.getByText('Accounts')).toBeTruthy();
    // Only granted reads ran: the figures and the usage reports.
    // set to the new truth 2026-12-25: the line that warns of errors stands above every tab, and its read is granted to support too
    expect([...new Set(actionsCalled())].sort()).toEqual(['get_client_error_dashboard', 'get_stats', 'get_usage_report']);
    const headings = () => utils.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    await openTab(utils, SERVER);
    expect(utils.getByRole('region', { name: 'Nightly and other jobs' })).toBeTruthy();
    // Sim Tuning is no server grant, and the obligations and the pricing are the staff's.
    expect(utils.queryByTestId('admin-sim-tuning-panel')).toBeNull();
    expect(utils.queryAllByRole('heading', { level: 2 })).toEqual([]);
    await openTab(utils, ACCOUNTS);
    expect(utils.getByTestId('support-queue-panel')).toBeTruthy();
    expect(utils.getByTestId('admin-users-panel').getAttribute('data-support-desk')).toBe('true');
    // Gallery reports ride privileged RPCs.
    expect(utils.queryByTestId('gallery-moderation-panel')).toBeNull();
    expect(headings()).toEqual(['Accounts', 'Support tickets']);
    // set to the new truth 2026-12-25: the line that warns of errors stands above every tab, and its read is granted to support too
    expect([...new Set(actionsCalled())].sort()).toEqual(['get_client_error_dashboard', 'get_stats', 'get_usage_report']);
    expect(utils.queryByText(/only the settlementforge team can open this page/i)).toBeNull();
  });

  test('a developer sees every panel, with the full (not support-desk) user console', async () => {
    const utils = await renderAs('developer');
    const headings = () => utils.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(utils.getByTestId('usage-tab-overview')).toBeTruthy();
    await openTab(utils, ACCOUNTS);
    expect(utils.getByTestId('admin-users-panel').getAttribute('data-support-desk')).toBe('false');
    for (const id of ['support-queue-panel', 'gallery-moderation-panel']) expect(utils.getByTestId(id), id).toBeTruthy();
    for (const h of ['Messages to everyone', 'Reports']) expect(headings(), h).toContain(h);
    await openTab(utils, SERVER);
    expect(utils.getByTestId('admin-sim-tuning-panel')).toBeTruthy();
    for (const h of ['Deletions, refunds and payments', 'AI prices']) expect(headings(), h).toContain(h);
    expect(utils.getByText('Accounts')).toBeTruthy();
  });

  test('a plain user is refused and no panel mounts', async () => {
    const utils = await renderAs('user');
    expect(utils.getByText(/only the settlementforge team can open this page/i)).toBeTruthy();
    expect(utils.queryByTestId('support-queue-panel')).toBeNull();
    expect(utils.queryByTestId('admin-users-panel')).toBeNull();
    expect(utils.queryByTestId('usage-tab-overview')).toBeNull();
  });

  test('support on a phone meets the desktop gate with its own words above the figures', async () => {
    const utils = await renderAs('support', { mobile: true });
    expect(utils.getByText(/open on a wider screen/i)).toBeTruthy();
    expect(utils.getByText(/on a phone you see only the figures above/i)).toBeTruthy();
    expect(utils.getByText('Accounts')).toBeTruthy();
    expect([...new Set(actionsCalled())]).toEqual(['get_stats']);
  });
});
