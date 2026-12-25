/** @vitest-environment jsdom */
/**
 * doorsCuresImportIntro.test.jsx: THE ACCOUNT IMPORT'S INTRODUCTION, A SENTENCE THAT NAMED A
 * CLOSED THING (src/lib/underDevelopment.js; the seventeenth chair's prompt to DOORS 24, unit 2).
 *
 * Guaranteed: while custom content is closed, the introduction under "Import data" on the
 * Account page's "Data and privacy" section names only what the import takes, settlements and
 * campaigns, and does not name custom content; its second sentence stands. With the door
 * opened by the one helper (tests/helpers/openDoors.js), the introduction is the base's
 * sentence to the character. Read off the section as rendered.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});
vi.mock('../../src/lib/accountData.js', () => ({
  DELETION_GRACE_DAYS: 7,
  ACCOUNT_EXPORT_VERSION: 4,
  downloadAccountExport: vi.fn(),
  requestAccountDeletion: vi.fn(),
}));
vi.mock('../../src/lib/operatorMessageExport.js', () => ({ getMyOperatorServiceExport: vi.fn() }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: vi.fn().mockResolvedValue([]) } }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/lib/consent.js', () => ({
  getConsent: () => ({ essential: true, research: false, ai_prose: false }),
  setConsent: (p) => ({ essential: true, research: false, ai_prose: false, ...p }),
  dntEnabled: () => false,
  onConsentChange: () => () => {},
}));
const STATE = vi.hoisted(() => ({
  auth: { user: { id: 'u1', email: 'me@example.test' } },
  savedSettlements: [{ id: 's1' }],
  savedSettlementsLoaded: true,
  savedSettlementsOwnerId: 'u1',
  savedSettlementsHydrationGeneration: 0,
  campaigns: [],
  campaignsLoaded: true,
  customContent: { institutions: [] },
  customContentSyncedAt: '2026-07-25T00:00:00.000Z',
  canUseCustomContent: () => true,
  productPrefs: { galleryPublicDefault: false, shareDefault: 'unlisted', playerViewDefault: false },
}));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(STATE); }
  useStore.getState = () => STATE;
  useStore.subscribe = () => () => {};
  return { useStore };
});

import AccountDataPrivacySection from '../../src/components/account/AccountDataPrivacySection.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const AUTH = { user: { id: 'u1', email: 'me@example.test' } };
const INTRO_OPEN = 'Add settlements, campaigns, and private custom content from an export file.';
const INTRO_CLOSED = 'Add settlements and campaigns from an export file.';
const SECOND = 'Nothing you have is overwritten. Chronicles are not imported.';

/** The introduction: the paragraph under the heading "Import data". */
function introduction() {
  render(<AccountDataPrivacySection auth={AUTH} settlementCount={1} campaignCount={0} />);
  const p = screen.getByText('Import data').nextElementSibling;
  expect(p?.tagName).toBe('P');
  return p.textContent.replace(/\s+/g, ' ').trim();
}

beforeEach(() => { H.open = null; });
afterEach(() => { cleanup(); });

describe('custom content closed: the import introduction names only what the import takes', () => {
  test('settlements and campaigns, not custom content; the second sentence stands', () => {
    const intro = introduction();
    expect(intro).toBe(`${INTRO_CLOSED} ${SECOND}`);
    expectAbsentWithAnchor(intro.toLowerCase(), 'custom content', 'settlements and campaigns', 'the import introduction, custom content closed');
  });
});

describe('custom content opened by the helper: the introduction is what it was', () => {
  test("today's sentence to the character", () => {
    H.open = [DOOR.CUSTOM_CONTENT];
    expect(introduction()).toBe(`${INTRO_OPEN} ${SECOND}`);
  });
});
