/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountSectionTitleContract.test.jsx — the Account page titles the tab by
 * the section it shows (P30, the sixteenth chair's site-defects lane A, 2026-12-06).
 *
 * Measured on the e2e build, a free account, 1440: every section of /account
 * (?section=profile, security, subscription, data, ...) left the tab reading
 * "Account · SettlementForge", so two open sections could not be told apart. The
 * title now leads with the section's own heading, in its own case, through the
 * page-state seam (lib/seo.js setViewStateTitle). The harness mounts the page the
 * way App does (the page's effects first, then App's per-route head).
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { useEffect } from 'react';
import { render, cleanup, within } from '@testing-library/react';

afterEach(cleanup);

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(),
  Funnel: { track: vi.fn() },
  EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

const storeState = {
  auth: {
    user: { id: 'u1', email: 'tester@example.com' },
    session: { access_token: 'session-u1' },
    loading: false,
    tier: 'free',
    role: 'user',
    displayName: 'Tester',
    avatarUrl: '',
    emailNotifications: true,
    modelPreference: null,
  },
  creditBalance: 0,
  isElevated: () => false,
  isDeveloper: () => false,
  savedSettlements: [],
  campaigns: [],
  maxSaves: () => 3,
  canSave: () => true,
  authSignOut: vi.fn(),
  removeSavedSettlement: vi.fn(),
  clearSavedSettlements: vi.fn(),
  deleteCampaign: vi.fn(),
  importAccountData: vi.fn(),
  productPrefs: {},
  setProductPref: vi.fn(),
  setAuth: vi.fn(),
};

vi.mock('../../src/store/index.js', () => {
  function useStore(selector) {
    return selector(storeState);
  }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

import { applyDocumentHead } from '../../src/lib/seo.js';
import AccountPage from '../../src/components/AccountPage.jsx';

function AsApp({ section }) {
  useEffect(() => { applyDocumentHead('account', { section }); }, [section]);
  return <AccountPage routeSection={section} onNavigateAdmin={() => {}} />;
}

describe('the Account page is titled by the section it shows (P30)', () => {
  test('each section is titled by the heading its panel prints', () => {
    for (const section of ['profile', 'security', 'subscription', 'messages', 'support', 'data', 'preferences']) {
      const { container } = render(<AsApp section={section} />);
      // The page's one content panel: the focusable landmark the section rail switches.
      const panel = container.querySelector('section[tabindex="-1"]');
      const heading = within(panel).getAllByRole('heading', { level: 2 })[0].textContent;
      expect(document.title, section).toBe(`${heading} · Account · SettlementForge`);
      cleanup();
    }
  });

  test('two sections are not titled alike', () => {
    const { rerender } = render(<AsApp section="profile" />);
    const first = document.title;
    rerender(<AsApp section="data" />);
    expect(document.title).not.toBe(first);
    expect(document.title).toBe('Data and privacy · Account · SettlementForge');
  });
});
