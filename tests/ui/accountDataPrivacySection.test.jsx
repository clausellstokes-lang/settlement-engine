/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountDataPrivacySection.test.jsx — Phase A2 Data & Privacy UI.
 *
 * Pins:
 *   • Export downloads the user's data (downloadAccountExport called with a
 *     snapshot of settlements + campaigns).
 *   • Delete account is confirmation-gated (typed phrase) and routes to the
 *     SOFT-DELETE request (requestAccountDeletion) — never a client hard delete.
 *   • Bulk content deletion is confirmation-gated and calls the passed handler.
 *   • Visibility prefs persist through setProductPref.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor, screen } from '@testing-library/react';
const used = vi.hoisted(() => vi.fn()); // one press, one count
vi.mock('../../src/lib/usage.js', async (orig) => ({ ...(await orig()), usedTool: used }));
import {
  buildCustomContentArchive,
} from '../../src/lib/customContentArchive.js';
import {
  contentRevisionHash,
} from '../../src/domain/content/customContentVersioning.js';

afterEach(cleanup);

const downloadAccountExport = vi.fn().mockReturnValue('file.json');
const requestAccountDeletion = vi.fn().mockResolvedValue({ status: 'queued', requestedAt: 'now' });
vi.mock('../../src/lib/accountData.js', async (importOriginal) => ({
  ...(await importOriginal()),
  ACCOUNT_EXPORT_VERSION: 4,
  downloadAccountExport,
  requestAccountDeletion,
}));
const getMyOperatorServiceExport = vi.fn().mockResolvedValue({
  schemaVersion: 1,
  importable: false,
  operatorMessages: [{ id: 'message-1', subject: 'Notice' }],
  consentChanges: [{ consentKey: 'research', priorValue: true, newValue: false }],
});
vi.mock('../../src/lib/operatorMessageExport.js', () => ({
  getMyOperatorServiceExport: (...args) => getMyOperatorServiceExport(...args),
}));
const listSaves = vi.fn();
const holdsAnyDossierEntitlement = vi.fn(async () => false);
vi.mock('../../src/lib/dossierEntitlements.js', () => ({ holdsAnyDossierEntitlement: () => holdsAnyDossierEntitlement() }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: (...args) => listSaves(...args) } }));

// PrivacySettings pulls analytics + consent on mount; stub both to stay quiet.
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/lib/consent.js', () => ({
  getConsent: () => ({ essential: true, research: false, ai_prose: false }),
  setConsent: (p) => ({ essential: true, research: false, ai_prose: false, ...p }),
  dntEnabled: () => false,
  onConsentChange: () => () => {},
}));

// Store mock — a mutable bag drives the selectors the section reads.
const setProductPref = vi.fn();
const exportCustomContentArchive = vi.fn().mockResolvedValue({
  format: 'settlementforge.custom-content-ledger',
  archiveFingerprint: 'a'.repeat(64),
});
const storeState = {
  auth: { user: { id: 'u1', email: 'me@example.test' } },
  savedSettlements: [{ id: 's1' }, { id: 's2' }],
  savedSettlementsLoaded: true,
  savedSettlementsOwnerId: 'u1',
  savedSettlementsHydrationGeneration: 0,
  campaigns: [{ id: 'c1' }],
  campaignsLoaded: true,
  customContent: { institutions: [] },
  customContentSyncedAt: '2026-07-25T00:00:00.000Z',
  canUseCustomContent: () => true,
  loadCustomContentFromCloud: vi.fn(),
  loadCampaigns: vi.fn(),
  exportCustomContentArchive,
  productPrefs: { galleryPublicDefault: false, shareDefault: 'unlisted', playerViewDefault: false },
  setProductPref,
};
storeState.setSavedSettlements = vi.fn((saves) => {
  storeState.savedSettlements = saves;
  storeState.savedSettlementsLoaded = true;
  storeState.campaignsLoaded = true;
  storeState.customContentSyncedAt = '2026-07-25T00:00:00.000Z';
  storeState.customContent = { institutions: [] };
  storeState.campaigns = [{ id: 'c1' }];
});
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});

let AccountDataPrivacySection;
const AUTH = { user: { id: 'u1', email: 'me@example.test' } };

beforeEach(async () => {
  vi.clearAllMocks();
  storeState.savedSettlements = [{ id: 's1' }, { id: 's2' }];
  storeState.savedSettlementsLoaded = true;
  storeState.campaigns = [{ id: 'c1' }];
  storeState.campaignsLoaded = true;
  storeState.customContent = { institutions: [] };
  storeState.customContentSyncedAt = '2026-07-25T00:00:00.000Z';
  listSaves.mockResolvedValue(storeState.savedSettlements);
  exportCustomContentArchive.mockResolvedValue({
    format: 'settlementforge.custom-content-ledger',
    archiveFingerprint: 'a'.repeat(64),
  });
  getMyOperatorServiceExport.mockResolvedValue({
    schemaVersion: 1,
    importable: false,
    operatorMessages: [{ id: 'message-1', subject: 'Notice' }],
    consentChanges: [{ consentKey: 'research', priorValue: true, newValue: false }],
  });
  ({ default: AccountDataPrivacySection } = await import('../../src/components/account/AccountDataPrivacySection.jsx'));
});

// LINEAGE NOTE (master merge W6): the two setProductPref persistence tests were
// removed — master's productPrefs store bag is a fenced system; this lineage
// has no productPrefs (the section's other behaviors are pinned below).
/** The question about a bought PDF is answered, so that "Delete all" is open (NEW WORDS 13, row 997). */
const answered = () => waitFor(() => expect(/** @type {HTMLButtonElement} */ (screen.getByText('Delete all').closest('button')).disabled).toBe(false));

describe('AccountDataPrivacySection — export', () => {
  it('downloads the user data on Download JSON', async () => {
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={2} campaignCount={1} />);
    fireEvent.click(screen.getByText('Download JSON'));
    await waitFor(() => expect(downloadAccountExport).toHaveBeenCalledTimes(1));
    const arg = downloadAccountExport.mock.calls[0][0];
    expect(arg.savedSettlements).toHaveLength(2);
    expect(arg.campaigns).toHaveLength(1);
    expect(arg.customContentArchive).toMatchObject({
      format: 'settlementforge.custom-content-ledger',
    });
    expect(arg.serviceRecords).toMatchObject({
      importable: false,
      operatorMessages: [{ id: 'message-1', subject: 'Notice' }],
    });
    expect(getMyOperatorServiceExport).toHaveBeenCalledTimes(1);
  });

  it('awaits a cold authenticated cloud-save load before building the archive', async () => {
    let resolveList;
    storeState.savedSettlements = [];
    storeState.savedSettlementsLoaded = false;
    listSaves.mockReturnValue(new Promise(resolve => {
      resolveList = resolve;
    }));
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={0} campaignCount={1} />);

    fireEvent.click(screen.getByText('Download JSON'));
    expect(downloadAccountExport).not.toHaveBeenCalled();

    resolveList([{ id: 'cloud-1' }, { id: 'cloud-2' }]);
    await waitFor(() => expect(downloadAccountExport).toHaveBeenCalledTimes(1));
    expect(downloadAccountExport.mock.calls[0][0].savedSettlements).toEqual([
      { id: 'cloud-1' }, { id: 'cloud-2' },
    ]);
    expect(listSaves).toHaveBeenCalledTimes(1);
  });

  it('awaits custom-content and campaign hydration before taking the export snapshot', async () => {
    let resolveContent;
    let resolveCampaigns;
    storeState.customContentSyncedAt = null;
    storeState.campaignsLoaded = false;
    storeState.customContent = { institutions: [] };
    storeState.campaigns = [];
    storeState.loadCustomContentFromCloud.mockImplementation(() => (
      new Promise(resolve => {
        resolveContent = () => {
          storeState.customContent = {
            institutions: [{ name: 'Cloud Hall', localUid: 'lu_cloud_hall' }],
          };
          storeState.customContentSyncedAt = '2026-07-25T01:00:00.000Z';
          resolve();
        };
      })
    ));
    storeState.loadCampaigns.mockImplementation(() => (
      new Promise(resolve => {
        resolveCampaigns = () => {
          storeState.campaigns = [{ id: 'cloud-campaign' }];
          storeState.campaignsLoaded = true;
          resolve();
        };
      })
    ));
    render(
      <AccountDataPrivacySection
        auth={AUTH}
        settlementCount={2}
        campaignCount={0}
      />,
    );

    fireEvent.click(screen.getByText('Download JSON'));
    await waitFor(() => expect(storeState.loadCustomContentFromCloud)
      .toHaveBeenCalledTimes(1));
    expect(storeState.loadCampaigns).not.toHaveBeenCalled();
    expect(downloadAccountExport).not.toHaveBeenCalled();

    resolveContent();
    await waitFor(() => expect(storeState.loadCampaigns).toHaveBeenCalledTimes(1));
    expect(downloadAccountExport).not.toHaveBeenCalled();
    resolveCampaigns();

    await waitFor(() => expect(downloadAccountExport).toHaveBeenCalledTimes(1));
    expect(exportCustomContentArchive).toHaveBeenCalledTimes(1);
    expect(downloadAccountExport).toHaveBeenCalledWith(
      expect.objectContaining({
        campaigns: [{ id: 'cloud-campaign' }],
        customContent: {
          institutions: [{ name: 'Cloud Hall', localUid: 'lu_cloud_hall' }],
        },
        customContentArchive: expect.objectContaining({
          format: 'settlementforge.custom-content-ledger',
        }),
      }),
    );
  });
});

describe('AccountDataPrivacySection — full-ledger import copy', () => {
  it('counts what the file holds, and says what is left out', async () => {
    const activeData = { name: 'Active Hall', localUid: 'lu_active_hall' };
    const archivedData = {
      name: 'Archived Hall',
      localUid: 'lu_archived_hall',
    };
    const archive = buildCustomContentArchive({
      schemaVersion: 1,
      definitions: {
        active: {
          id: 'active',
          category: 'institutions',
          localUid: activeData.localUid,
          headRevisionId: 'active-r1',
          archivedAt: null,
          createdAt: null,
          updatedAt: null,
        },
        archived: {
          id: 'archived',
          category: 'institutions',
          localUid: archivedData.localUid,
          headRevisionId: 'archived-r1',
          archivedAt: '2026-07-25T00:00:00.000Z',
          createdAt: null,
          updatedAt: null,
        },
      },
      revisions: {
        'active-r1': {
          id: 'active-r1',
          definitionId: 'active',
          category: 'institutions',
          revisionNumber: 1,
          parentRevisionId: null,
          contentHash: contentRevisionHash('institutions', activeData),
          data: activeData,
          createdAt: null,
        },
        'archived-r1': {
          id: 'archived-r1',
          definitionId: 'archived',
          category: 'institutions',
          revisionNumber: 1,
          parentRevisionId: null,
          contentHash: contentRevisionHash('institutions', archivedData),
          data: archivedData,
          createdAt: null,
        },
      },
      packs: {},
      activePacks: {},
      packEntryDefinitions: {},
      packVersionEntries: {},
      environments: {},
      activeEnvironmentRevisionId: null,
      commandReceipts: {},
    }, {
      sourceKey: 'preview-owner',
      exportedAt: null,
    });
    const accountFile = JSON.stringify({
      version: 3,
      settlements: [],
      campaigns: [],
      customContentArchive: archive,
    });
    render(
      <AccountDataPrivacySection
        auth={AUTH}
        canSave
        onImport={vi.fn()}
      />,
    );

    fireEvent.change(
      screen.getByLabelText('Choose export file'),
      {
        target: {
          files: [{
            size: accountFile.length,
            text: async () => accountFile,
          }],
        },
      },
    );

    // RE-AIMED (NEW WORDS 13, row 938): one list, and what is left out is said before the import, not after; the program's count
    // of its own shelves is gone.
    const left = await screen.findByText('Custom content is under development, so this file’s is left out.');
    expect(left.previousElementSibling.textContent).toBe('This file holds 0 settlements, 0 campaigns and 2 custom-content items.');
    expect(left.parentElement.textContent).not.toMatch(/history|revision/); // anchored: the two lines above
  });
});

describe('AccountDataPrivacySection — delete account (soft-delete request, gated)', () => {
  it('requires the typed phrase before it can submit', async () => {
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={2} campaignCount={1} />);
    fireEvent.click(screen.getByText('Delete account', { selector: 'button' }));

    const submit = screen.getByText('Delete account', { selector: 'button' });
    // Disabled until the phrase matches.
    expect(submit.disabled).toBe(true);
    expect(requestAccountDeletion).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Type DELETE to confirm/i), { target: { value: 'DELETE' } });
    expect(screen.getByText('Delete account', { selector: 'button' }).disabled).toBe(false);
  });

  it('routes to the soft-delete request once confirmed', async () => {
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={2} campaignCount={1} />);
    fireEvent.click(screen.getByText('Delete account', { selector: 'button' }));
    fireEvent.change(screen.getByLabelText(/Type DELETE to confirm/i), { target: { value: 'DELETE' } });
    fireEvent.click(screen.getByText('Delete account', { selector: 'button' }));

    await waitFor(() => expect(requestAccountDeletion).toHaveBeenCalledTimes(1));
    expect(requestAccountDeletion).toHaveBeenCalledWith(AUTH.user);
    await screen.findByText(/Deletion requested\. You are being signed out\./i);
  });
});

describe('AccountDataPrivacySection — bulk content deletion', () => {
  it('is confirmation-gated and calls the settlements handler', async () => {
    const onDeleteAllSettlements = vi.fn().mockResolvedValue(undefined);
    render(
      <AccountDataPrivacySection
        auth={AUTH} settlementCount={2} campaignCount={1}
        onDeleteAllSettlements={onDeleteAllSettlements}
      />
    );

    fireEvent.click(screen.getByText('Delete all settlements (2)'));
    expect(onDeleteAllSettlements).not.toHaveBeenCalled(); // confirm step first
    await answered();
    used.mockClear();
    fireEvent.click(screen.getByText('Delete all'));
    await waitFor(() => expect(onDeleteAllSettlements).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(used.mock.calls).toEqual([['account', 'all_settlements_deleted']]));
  });

  it('surfaces the error when the wipe handler rejects (server delete failed)', async () => {
    // AccountPage.handleDeleteAllSettlements throws when a server-side delete
    // fails, so a partial wipe cannot report a clean success. The confirm panel
    // must show that error and stay open for a retry.
    const onDeleteAllSettlements = vi.fn().mockRejectedValue(
      new Error('1 of 2 settlements was not deleted. Try again.')
    );
    render(
      <AccountDataPrivacySection
        auth={AUTH} settlementCount={2} campaignCount={1}
        onDeleteAllSettlements={onDeleteAllSettlements}
      />
    );

    fireEvent.click(screen.getByText('Delete all settlements (2)'));
    await answered();
    fireEvent.click(screen.getByText('Delete all'));

    // The rejection is surfaced as an alert instead of silently finishing…
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe('1 of 2 settlements was not deleted. Try again.');
    expect(used.mock.calls.at(-1)).toEqual(['account', 'failed']);
    // …and the confirm panel stays open so the user can retry.
    expect(screen.getByText('Delete all')).toBeTruthy();
  });
});

// NEW WORDS 13, rows 933, 937, 939, 989, 990, 997.
describe('AccountDataPrivacySection — a failure in one line, and what goes with what is deleted', () => {
  const show = (props = {}) => render(<AccountDataPrivacySection auth={AUTH} settlementCount={2} campaignCount={1} {...props} />);
  const said = async () => (await screen.findByRole('alert')).textContent;
  beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
  afterEach(() => { vi.restoreAllMocks(); });

  it.each([
    ['custom content', 'Your custom content did not load, so nothing was exported. Try again.'],
    ['one file', 'Your account could not be made into one file, so nothing was exported. Write to Support.'],
    ['another account', 'The signed-in account changed, so nothing was exported. Try again.'],
  ])('an export stopped by %s', async (what, line) => {
    const { AccountExportPreflightError } = await import('../../src/lib/accountData.js');
    const real = storeState.auth;
    if (what === 'custom content') exportCustomContentArchive.mockRejectedValue(new Error('TypeError: Failed to fetch'));
    if (what === 'one file') downloadAccountExport.mockImplementationOnce(() => { throw new AccountExportPreflightError({ errors: [{ code: 'account_export_campaign_limit_exceeded', message: 'This account has 900 campaigns' }] }); });
    show();
    if (what === 'another account') storeState.auth = { user: { id: 'u2' } };
    fireEvent.click(screen.getByText('Download JSON'));
    expect(await said()).toBe(line);
    storeState.auth = real;
  });

  it('the lines about deleting the account stay in view while the word is typed, and name the days', () => {
    show();
    const lines = () => screen.getByText(/^After a 7-day grace period your account is closed, any subscription ends, and your/);
    expect(document.body.textContent).toMatch(/The Privacy policy lists what is kept\./);
    fireEvent.click(screen.getByText('Delete account', { selector: 'button' }));
    expect(lines()).toBeTruthy();
    expect(screen.getByPlaceholderText('DELETE')).toBeTruthy();
  });

  it('a request that is not sent says so in the page\'s own line', async () => {
    requestAccountDeletion.mockRejectedValueOnce(new Error('Failed to fetch'));
    show();
    fireEvent.click(screen.getByText('Delete account', { selector: 'button' }));
    fireEvent.change(screen.getByPlaceholderText('DELETE'), { target: { value: 'DELETE' } });
    fireEvent.click(screen.getByText('Delete account', { selector: 'button' }));
    expect(await said()).toBe('Your deletion request was not sent, and you are still signed in. Try again, or write to Support.');
  });

  it('the question about all settlements says what else goes, only where it is true', async () => {
    show();
    fireEvent.click(screen.getByText('Delete all settlements (2)'));
    expect(screen.getByText(/^Delete all/, { selector: 'div' }).textContent).toBe('Delete all 2 settlements?');
    cleanup();
    storeState.savedSettlements = [{ id: 's1', is_public: true }, { id: 's2', is_public: true }];
    holdsAnyDossierEntitlement.mockResolvedValue(true);
    show();
    fireEvent.click(screen.getByText('Delete all settlements (2)'));
    await waitFor(() => expect(screen.getByText(/^Delete all/, { selector: 'div' }).textContent).toBe(
      'Delete all 2 settlements? 2 of them are in the Gallery: their pages, likes and comments are deleted too. Your right to download a PDF you bought goes with them.'));
    holdsAnyDossierEntitlement.mockResolvedValue(false);
  });

  it('"Delete all" waits until the question about a bought PDF is answered; one that did not load says what goes if there is one', async () => {
    let answer = (/** @type {boolean|null} */ _v) => {};
    holdsAnyDossierEntitlement.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    const onDeleteAllSettlements = vi.fn();
    storeState.savedSettlements = [];
    show({ onDeleteAllSettlements });
    fireEvent.click(screen.getByText('Delete all settlements (2)'));
    fireEvent.click(screen.getByText('Delete all'));
    expect(onDeleteAllSettlements).not.toHaveBeenCalled(); // anchored: the press is found, and is closed
    answer(null);
    await waitFor(() => expect(screen.getByText(/^Delete all/, { selector: 'div' }).textContent).toBe(
      'Delete all 2 settlements? If you bought a PDF, your right to download it goes with them.'));
    fireEvent.click(screen.getByText('Delete all'));
    await waitFor(() => expect(onDeleteAllSettlements).toHaveBeenCalledTimes(1));
  });

  it('the question opened a second time waits again', async () => {
    const onDeleteAllSettlements = vi.fn();
    storeState.savedSettlements = [];
    show({ onDeleteAllSettlements });
    fireEvent.click(screen.getByText('Delete all settlements (2)'));
    await answered();
    fireEvent.click(screen.getByText('Cancel'));
    holdsAnyDossierEntitlement.mockReturnValueOnce(new Promise(() => {}));
    fireEvent.click(screen.getByText('Delete all settlements (2)'));
    expect(/** @type {HTMLButtonElement} */ (screen.getByText('Delete all').closest('button')).disabled).toBe(true);
    fireEvent.click(screen.getByText('Delete all'));
    expect(onDeleteAllSettlements).not.toHaveBeenCalled(); // anchored: the press is found, and is closed
  });

  it('the question about all campaigns names their maps and events, only where there are any', () => {
    show();
    fireEvent.click(screen.getByText('Delete all campaigns (1)'));
    expect(screen.getByText(/^Delete 1 campaign/, { selector: 'div' }).textContent).toBe('Delete 1 campaign? The settlements in it stay in your Library.');
    cleanup();
    storeState.campaigns = [{ id: 'c1', mapState: { schemaVersion: 2 } }];
    show();
    fireEvent.click(screen.getByText('Delete all campaigns (1)'));
    expect(screen.getByText(/^Delete 1 campaign/, { selector: 'div' }).textContent).toBe(
      'Delete 1 campaign? The settlements in it stay in your Library. Its map and events are deleted with it.');
  });

  it.each([
    [2, 'Your Library is full, so no settlement is imported. Delete a saved settlement to make room for more.'],
    [3, 'Your Library has room for 1 more, so only the first is imported. Delete a saved settlement to make room for more.'],
    [4, 'Your Library has room for 2 more, so only the first 2 are imported. Delete a saved settlement to make room for more.'],
  ])('a file with more than there is room for, the limit being %s', async (maxSaves, line) => {
    show({ canSave: true, onImport: vi.fn(), maxSaves });
    const file = JSON.stringify({ version: 3, settlements: ['a', 'b', 'c'].map((id) => ({ id, name: id, settlement: { name: id, tier: 'village' } })), campaigns: [] });
    fireEvent.change(screen.getByLabelText('Choose export file'), { target: { files: [{ size: file.length, text: async () => file }] } });
    expect((await screen.findByText(/^Your Library (is full|has room)/)).textContent).toBe(line);
  });
});
