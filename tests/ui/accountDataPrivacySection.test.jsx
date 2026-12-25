/**
 * @vitest-environment jsdom
 *
 * tests/ui/accountDataPrivacySection.test.jsx — Phase A2 Data & Privacy UI.
 *
 * Pins:
 *   • No file of the account goes out or comes in here (the owner's word of 2026-12-25), and what "Delete content" counts is
 *     still read when the page is opened straight.
 *   • Delete account is confirmation-gated (typed phrase) and routes to the
 *     SOFT-DELETE request (requestAccountDeletion) — never a client hard delete.
 *   • Bulk content deletion is confirmation-gated and calls the passed handler.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, cleanup, fireEvent, waitFor, screen } from '@testing-library/react';
const used = vi.hoisted(() => vi.fn()); // one press, one count
vi.mock('../../src/lib/usage.js', async (orig) => ({ ...(await orig()), usedTool: used }));

afterEach(cleanup);

const requestAccountDeletion = vi.fn().mockResolvedValue({ status: 'queued', requestedAt: 'now' });
vi.mock('../../src/lib/accountData.js', async (importOriginal) => ({
  ...(await importOriginal()),
  requestAccountDeletion,
}));
const listSaves = vi.fn();
const holdsAnyDossierEntitlement = vi.fn(async () => false);
vi.mock('../../src/lib/dossierEntitlements.js', () => ({ holdsAnyDossierEntitlement: () => holdsAnyDossierEntitlement() }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { list: (...args) => listSaves(...args) } }));

// PrivacySettings pulls analytics + consent on mount; stub both to stay quiet.
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/lib/consent.js', () => ({
  consentShown: () => ({ essential: true, research: false, ai_prose: false }),
  heldOff: () => [],
  setConsent: (p) => ({ essential: true, research: false, ai_prose: false, ...p }),
  dntEnabled: () => false,
  onConsentChange: () => () => {},
}));

// Store mock — a mutable bag drives the selectors the section reads.
const setProductPref = vi.fn();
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
  ({ default: AccountDataPrivacySection } = await import('../../src/components/account/AccountDataPrivacySection.jsx'));
});

// LINEAGE NOTE (master merge W6): the two setProductPref persistence tests were
// removed — master's productPrefs store bag is a fenced system; this lineage
// has no productPrefs (the section's other behaviors are pinned below).
/** The question about a bought PDF is answered, so that "Delete all" is open (NEW WORDS 13, row 997). */
const answered = () => waitFor(() => expect(/** @type {HTMLButtonElement} */ (screen.getByText('Delete all').closest('button')).disabled).toBe(false));

describe('AccountDataPrivacySection — no file of the account', () => {
  it('has no part "Import data" or "Export data", no press of theirs and no field for a file', () => {
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={2} campaignCount={1} />);
    const words = document.body.textContent;
    expect(words).toContain('Privacy and analytics');
    expect(words).toContain('Delete content');
    expect(words).not.toMatch(/import|export|download|JSON/i); // anchored: the section's other parts are read just above
    expect(document.querySelectorAll('input[type="file"]')).toHaveLength(0);
  });

  // RE-AIMED from the export's two cases of a cold load: "Delete content" counts what is loaded, and nothing else on this page loads it.
  it('opened straight, it reads the saved settlements once', async () => {
    storeState.savedSettlements = [];
    storeState.savedSettlementsLoaded = false;
    listSaves.mockResolvedValue([{ id: 'cloud-1' }, { id: 'cloud-2' }]);
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={0} campaignCount={1} />);
    await waitFor(() => expect(storeState.setSavedSettlements).toHaveBeenCalledTimes(1));
    expect(storeState.setSavedSettlements.mock.calls[0]).toEqual([[{ id: 'cloud-1' }, { id: 'cloud-2' }], { ownerId: 'u1', generation: 0 }]);
    expect(listSaves).toHaveBeenCalledTimes(1);
  });

  it('opened straight, it reads the campaigns, the custom content before them', async () => {
    let contentLoaded = () => {};
    storeState.customContentSyncedAt = null;
    storeState.campaignsLoaded = false;
    storeState.loadCustomContentFromCloud.mockImplementation(() => new Promise((resolve) => { contentLoaded = resolve; }));
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={2} campaignCount={0} />);
    await waitFor(() => expect(storeState.loadCustomContentFromCloud).toHaveBeenCalledTimes(1));
    expect(storeState.loadCampaigns).not.toHaveBeenCalled();
    contentLoaded();
    await waitFor(() => expect(storeState.loadCampaigns).toHaveBeenCalledTimes(1));
  });

  it('a read that fails leaves the page as it is', async () => {
    storeState.savedSettlementsLoaded = false;
    listSaves.mockRejectedValue(new Error('offline'));
    render(<AccountDataPrivacySection auth={AUTH} settlementCount={2} campaignCount={1} />);
    await waitFor(() => expect(listSaves).toHaveBeenCalled());
    expect(storeState.setSavedSettlements).not.toHaveBeenCalled();
    expect(screen.getByText('Delete all settlements (2)')).toBeTruthy();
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
});
