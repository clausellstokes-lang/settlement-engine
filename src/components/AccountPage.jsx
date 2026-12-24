/**
 * AccountPage.jsx — Full-page account management, organized as a left-sidebar
 * ("bracket") settings layout: a rail of sections on the left (AccountNav), the
 * active section's panel on the right. Loads to Profile first.
 *
 * Sections (rail order): Profile · Security · Subscription · Messages · Support
 * · Data · Preferences. AccountPage stays the state owner — profile/name/billing/
 * purchase useState + handler lives here and is passed to the same section
 * components; the rail only switches which panel is mounted. Security groups the
 * sign-in/security panel with the account-recovery questions. Preferences hosts
 * OUR per-category email opt-out (migration 126). A single normal Sign Out stays
 * at the page foot (OUR header chip has no sign-out row).
 */
import { useCallback, useEffect, useRef, useState } from 'react'; import { usedTool } from '../lib/usage.js';
import { useStore } from '../store/index.js';
import { isSupportRole } from '../lib/staffEntitlements.js';
import {
  captureSavedSettlementsHydration,
  isCurrentSavedSettlementsHydration,
} from '../store/savedSettlementsHydration.js';
import { navigate } from '../hooks/useRoute.js';
import { auth as authService } from '../lib/auth.js';
import { checkCivility } from '../lib/civility.js';
import { t } from '../copy/index.js';
import { setViewStateTitle } from '../lib/seo.js';
import { saves as savesService } from '../lib/saves.js';
import { startCustomerPortal } from '../lib/stripe.js';
import usePageShownAgain from '../hooks/usePageShownAgain.js';
import { DEFAULT_MODEL_PREFERENCE } from '../config/pricing.js';
import { activeSaveCount, inactiveRetentionCount } from '../lib/saveAccess.js';
import { MUTED, sans, FS } from './theme.js';
import { space } from '../design/tokens.js';
import useIsMobile from '../hooks/useIsMobile.js';
// The site grammar, the wash and the Account's own sheet (ACCOUNT SHEET 1): imported here, so they arrive with this
// page's chunk and never with the landing's first paint.
import '../styles/siteGrammar.css';
import '../styles/siteWash.css';
import '../styles/wash/wash-account.css';
import '../styles/accountSheet.css';
import AccountNav, { ACCOUNT_SECTIONS } from './account/AccountNav.jsx';
import { useAccountKeysShown } from './account/useAccountSurveyorGate.js';
import AccountProfileSection from './account/AccountProfileSection.jsx';
import AccountSecuritySection from './account/AccountSecuritySection.jsx';
import AccountRecoveryQuestionsSection from './account/AccountRecoveryQuestionsSection.jsx';
import AccountSubscriptionSection from './account/AccountSubscriptionSection.jsx';
import AccountPurchaseHistoryPanel from './account/AccountPurchaseHistoryPanel.jsx';
import AccountAutoReloadPanel from './account/AccountAutoReloadPanel.jsx';
import AccountSeatTransferPanel from './account/AccountSeatTransferPanel.jsx';
import { ReferralCard, RedeemBlock } from './account/ReferralRedeemBlocks.jsx';
import AccountSupportSection from './account/AccountSupportSection.jsx';
import AccountDataPrivacySection from './account/AccountDataPrivacySection.jsx';
import AccountEmailPreferencesSection from './account/AccountEmailPreferencesSection.jsx';
import AccountBookmarksSideSection from './account/AccountBookmarksSideSection.jsx'; // FIRST SCREEN 2, T-26 point 2 (j)
import AccountAiKeysSection from './account/AccountAiKeysSection.jsx';
import AccountMessagesSection from './account/AccountMessagesSection.jsx';
import { useOperatorMessages } from './account/OperatorMessagesProvider.jsx';
import { purchasesOpen } from '../lib/launchGate.js';

/**
 * The rows THE DELETE'S EDGE SCRUB moved, by OBJECT IDENTITY against the snapshot this act
 * took before the chokepoint ran (EM-F3d-c; the Library door's twin is `scrubbedRowIds` in
 * settlements/libraryDeleteHandlers.js, held separately here so the account page keeps no
 * import edge into the Library module). `scrubDeletedCounterparty` replaces a row it
 * withdraws on and leaves every other one the same object, so identity is an exact reading
 * of what moved; a deep compare would be a second, weaker one. A row this act DELETED is
 * absent from `afterRows` and is therefore never offered back to the batch.
 */
function rowsTheScrubMoved(beforeRows, afterRows) {
  const before = new Map((beforeRows || []).map(row => [String(row?.id), row]));
  return (afterRows || []).filter(row => (
    before.has(String(row?.id)) && before.get(String(row?.id)) !== row
  ));
}

// ⛔ THE TAB NAMES THE SECTION (P30, the sixteenth chair's site-defects lane A,
// 2026-12-06). Every section left the tab reading "Account", so two open sections
// could not be told apart. Each section's own heading, as its panel prints it, leads
// the title through lib/seo.js setViewStateTitle;
// tests/ui/accountSectionTitleContract.test.jsx holds each one to its printed heading.
const SECTION_HEADINGS = {
  profile: 'Profile',
  security: 'Security',
  subscription: t('account.subscriptionHeading'),
  messages: 'Messages',
  support: 'Support',
  data: 'Data and privacy',
  preferences: 'Preferences',
  ai: 'AI provider and keys',
};

export default function AccountPage({ onNavigateAdmin, routeSection, routeMessageId, routeWriteTo }) {
  const auth = useStore(s => s.auth);
  const creditBalance = useStore(s => s.creditBalance);
  const creditReadFailed = useStore(s => s.creditReadFailed);
  const isElevated = useStore(s => s.isElevated());
  // The support desk (T9) is not staff, but /admin admits it; the nav offers it
  // the door so it is reachable without typing the address.
  const isSupport = useStore(s => isSupportRole(s.auth?.role));
  // The AI & keys (BYOK) surface is Surveyor-gated (owner ruling 2026-07-19):
  // the nav tab and section render only for the Surveyor-entitled/Founders/
  // elevated — Cartographer 'premium' gets no AI keys, clean and without a tease.
  // Beside that gate, the section waits for "Ask the Surveyor", unless a key is saved (NEW WORDS 13, row 944).
  const keysShown = useAccountKeysShown();
  const savedSettlements = useStore(s => s.savedSettlements);
  const campaigns = useStore(s => s.campaigns);
  const maxSaves = useStore(s => s.maxSaves());
  const authSignOut = useStore(s => s.authSignOut);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const handleSignOut = async () => {
    setSignOutFailed(false);
    if ((await authSignOut()) === false) setSignOutFailed(true);
  };
  const removeSavedSettlement = useStore(s => s.removeSavedSettlement);
  const clearSavedSettlements = useStore(s => s.clearSavedSettlements);
  const withSettlementDeletionLock = useStore(s => s.withSettlementDeletionLock);
  const deleteCampaign = useStore(s => s.deleteCampaign);
  const importAccountData = useStore(s => s.importAccountData);
  const canSave = useStore(s => s.canSave());
  const activeSaves = activeSaveCount(savedSettlements);
  const inactiveSaves = inactiveRetentionCount(savedSettlements);
  const isMobile = useIsMobile();
  const { unreadCount: operatorUnreadCount, readSiteMessage, epoch: mailEpoch } = useOperatorMessages();
  // The message a ticket answers ("Reply in Support"), read whole by its own id; a late answer for another person is not kept.
  const [answered, setAnswered] = useState(null);
  useEffect(() => {
    if (routeSection !== 'support' || !routeMessageId) return undefined;
    let live = true;
    readSiteMessage(routeMessageId).then((message) => { if (live) setAnswered({ epoch: mailEpoch, id: routeMessageId, message }); })
      .catch((e) => console.error('The message a ticket answers did not load:', e));
    return () => { live = false; };
  }, [mailEpoch, readSiteMessage, routeMessageId, routeSection]);
  const answeredMessage = answered?.epoch === mailEpoch && answered.id === routeMessageId && answered.message?.kind === 'direct' ? answered.message : null;

  // Left-nav section selection is URL-owned so direct links and Back/Forward
  // remain truthful. Profile is the fail-closed default. Panels mount on
  // demand — switching away resets a section's in-progress form (a self-
  // contained settings task), which is the expected settings-nav behavior; the
  // section loaders (Security/Recovery/Tickets) are idempotent reads, so a
  // re-entry re-runs them harmlessly.
  const requestedSectionAllowed = ACCOUNT_SECTIONS.some(row => row.id === routeSection)
    && (routeSection !== 'ai' || keysShown);
  const section = requestedSectionAllowed ? routeSection : 'profile';
  const setSection = (nextSection) => {
    navigate('account', { search: `?section=${encodeURIComponent(nextSection)}`, scroll: false });
  };
  const panelRef = useRef(null);
  // Move focus into the panel on section change so keyboard/SR users land in
  // the freshly-revealed content rather than being stranded on the rail.
  const firstPanelPaint = useRef(true);
  const sectionAsked = useRef(requestedSectionAllowed);
  useEffect(() => {
    const first = firstPanelPaint.current;
    firstPanelPaint.current = false;
    if (!first) panelRef.current?.focus?.();
    // ON A PHONE THE MENU STANDS ABOVE THE PANEL (NEW WORDS 13, row 1001): a page opened by a link to a section, or by the
    // account menu, opens at that section's heading, once the router's own scroll to the top is done.
    if (!isMobile || (first && !sectionAsked.current) || typeof requestAnimationFrame !== 'function') return undefined;
    const frame = requestAnimationFrame(() => panelRef.current?.scrollIntoView?.({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a window that is resized is not a section that is opened
  }, [section]);

  const signedIn = Boolean(auth.user);
  useEffect(() => {
    setViewStateTitle('account', signedIn ? `${SECTION_HEADINGS[section]} · Account` : null);
  }, [section, signedIn]);
  useEffect(() => () => setViewStateTitle('account', null), []);

  // Display name editing
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(auth.displayName || '');
  const [nameSaving, setNameSaving] = useState(false);
  const [nameError, setNameError] = useState(null);
  // The resync key covers exactly the fields THIS draft owns. auth.avatarUrl is
  // deliberately no longer among them: the profile image is written by
  // AccountIdentitySection, so leaving it in the key meant that uploading an
  // image would resync this draft and silently discard an unsaved AI-model-
  // preference edit sitting beside it.
  const profileSourceKey = [
    auth.emailNotifications !== false ? 'email:on' : 'email:off',
    auth.modelPreference || DEFAULT_MODEL_PREFERENCE,
  ].join('|');
  const [profileDraft, setProfileDraft] = useState(() => ({
    sourceKey: profileSourceKey,
    emailNotifications: auth.emailNotifications !== false,
    modelPreference: auth.modelPreference || DEFAULT_MODEL_PREFERENCE,
  }));
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState(null);

  // The billing page
  const [billingError, setBillingError] = useState(null);
  const [portalBusy, setPortalBusy] = useState(false);
  usePageShownAgain(useCallback(() => setPortalBusy(false), []));

  if (!profileSaving && profileDraft.sourceKey !== profileSourceKey) {
    setProfileDraft({
      sourceKey: profileSourceKey,
      emailNotifications: auth.emailNotifications !== false,
      modelPreference: auth.modelPreference || DEFAULT_MODEL_PREFERENCE,
    });
  }

  const emailNotifications = profileDraft.emailNotifications;
  const modelPreference = profileDraft.modelPreference;
  const setModelPreference = (modelPreference) => setProfileDraft(draft => ({ ...draft, modelPreference }));

  const handleSaveName = async () => {
    if (!nameInput.trim()) return;

    // THE CIVILITY GUARD, BLOCK MODE (DESIGN_PROFILE_IMAGE.md §9). A display
    // name is an AUTHORED-PUBLIC field, so the gate is the entry: the name is
    // not saved and NOTHING ELSE happens to the account — no lockout, no strike,
    // no shadow penalty. The owner's proportionality ruling, and the right one:
    // the guard rejects a string, never a person.
    //
    // Client mirror = courtesy; the server mirror in update_display_name
    // (migration 195) is the law. Both read one shared vector file.
    setNameError(null);
    if (checkCivility(nameInput.trim()).blocked) {
      setNameError(t('errors.civilityName')); usedTool('account', 'refused');
      return;
    }

    let named = false; setNameSaving(true);
    try {
      await authService.updateDisplayName(nameInput.trim()); usedTool('account', 'name_saved'); named = true;
      setEditingName(false);
      // Force refresh auth state
      const result = await authService.getSession();
      if (result) {
        useStore.getState().setAuth(
          result.user,
          result.session,
          result.tier,
          result.role,
          nameInput.trim(),
          result.isFounder,
          result.avatarUrl,
          result.emailNotifications,
          result.modelPreference,
          result.planUnread,
        );
      }
    } catch (e) {
      // Previously console-only: the spinner stopped and the user was told
      // nothing at all. With a refusal line already on this row, there is no
      // reason left for a save failure to be invisible.
      console.error('Failed to update name:', e); if (!named) usedTool('account', 'failed');
      // The server's words are never printed: the page has its own line for each refusal it
      // knows (the civility guard of update_display_name), and one line for any other failure.
      setNameError(t(/can[’']t be used/.test(e?.message || '') ? 'errors.civilityName' : 'errors.namingFail'));
    } finally {
      setNameSaving(false);
    }
  };

  const handleSaveProfilePreferences = async () => {
    setProfileSaving(true);
    setProfileSaved(false);
    setProfileError(null);
    try {
      // NOTE: avatarUrl is deliberately ABSENT from this payload.
      // AccountIdentitySection is the SINGLE WRITER of profiles.avatar_url
      // (DESIGN_PROFILE_IMAGE.md §3/§4). Sending a draft string from here too
      // would let a stale value clobber a freshly uploaded image on the next
      // Save — the classic second-writer bug, and it would have been silent.
      const profile = await authService.updateProfilePreferences({
        emailNotifications,
        modelPreference,
      });
      const result = await authService.getSession();
      const next = result || { ...auth, ...profile };
      useStore.getState().setAuth(
        next.user || auth.user,
        next.session || auth.session,
        next.tier || auth.tier,
        next.role || auth.role,
        next.displayName || auth.displayName,
        next.isFounder ?? auth.isFounder,
        profile?.avatarUrl ?? next.avatarUrl ?? auth.avatarUrl,
        profile?.emailNotifications ?? next.emailNotifications ?? emailNotifications,
        profile?.modelPreference ?? next.modelPreference ?? modelPreference,
        next.planUnread,
      );
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 1800);
    } catch (e) {
      console.error('The AI model was not saved:', e);
      setProfileError(t('errors.aiModelSaveFail'));
    } finally {
      setProfileSaving(false);
    }
  };

  const handleManageBilling = async () => {
    setBillingError(null);
    setPortalBusy(true);
    try {
      await startCustomerPortal();
    } catch (e) {
      console.error('The billing page did not open:', e);
      setBillingError(t(e?.message === 'account_inactive' ? 'errors.accountInactive' : 'errors.billingOpenFail'));
      setPortalBusy(false);
    }
  };

  // Bulk content deletion (Data & Privacy). Delete each saved settlement through
  // the saves service so the server copy goes too. allSettled keeps one bad row
  // from wedging the whole wipe, but the results are INSPECTED: only rows the
  // server actually deleted leave local state. Rows whose server delete failed
  // stay visible (they'd resurrect at next sign-in anyway), and the aggregated
  // failure is thrown so the confirm UI doesn't report a clean wipe that didn't
  // happen — this is a privacy surface; false success is the worst outcome.
  const handleDeleteAllSettlements = async () => {
    const ids = (savedSettlements || []).map(s => s.id);
    const hydration = captureSavedSettlementsHydration(useStore.getState(), auth.user?.id);
    if (!hydration) {
      throw new Error('The signed-in account changed, so nothing was deleted. Try again.');
    }
    if (typeof withSettlementDeletionLock !== 'function') {
      throw new Error('Nothing was deleted. Reload the page, then try again.');
    }
    const result = await withSettlementDeletionLock(ids, async ({ mutationToken }) => {
      const isSessionCurrent = () =>
        isCurrentSavedSettlementsHydration(useStore.getState(), hydration);
      const results = await Promise.allSettled(ids.map(id =>
        savesService.delete?.(id, hydration.ownerId, isSessionCurrent)));
      // A delete request may finish after sign-out/sign-in. The remote requests
      // already belonged to A; never apply their success or failure to B's cache
      // (removeSavedSettlement also prunes campaign membership).
      if (!isCurrentSavedSettlementsHydration(useStore.getState(), hydration)) {
        return { ok: false, reason: 'auth_session_changed' };
      }
      const failedIds = ids.filter((_, i) => results[i].status === 'rejected');
      const failed = new Set(failedIds);
      // ⭐ THE SCRUB'S DURABLE HALF ON THIS DOOR TOO (EM-F3d-c; the verifier's pass 2b FIX-9,
      // U112). removeSavedSettlement withdraws every PENDING decree naming a row this act
      // just deleted (EM-F3d), and EM-F3d-b made the Library's act persist what that scrub
      // moved. This door was declared out on the reason that it deletes EVERY row and then
      // clears — true on the success path, FALSE on the partial-failure path below, where a
      // row whose server delete was REJECTED survives holding a registry the scrub has just
      // withdrawn in the live view. Unpersisted, a reload re-reads a PENDING decree naming an
      // id that no longer exists, and EM-F3b's claim walk hands it to the next counterparty.
      //
      // ⛔ THE RECEIPTS ARE AWAITED RATHER THAN RACED, the Library act's own idiom: the scrub
      // reaches the edit lane by a dynamic import (that lane is kept out of first paint), so
      // awaiting it is what makes the rows read below the finished ones.
      const beforeScrub = useStore.getState().savedSettlements || [];
      await Promise.all(ids.filter(id => !failed.has(id))
        .map(id => removeSavedSettlement?.(id, { mutationToken })?.scrubbed));
      const moved = rowsTheScrubMoved(beforeScrub, useStore.getState().savedSettlements);
      // The scrub's batch and nothing else's, through the same owner/session fence the
      // delete legs ran under — so no persisted shape changes and no key is minted.
      const persistScrub = () => savesService.mutateBatch?.(
        { updates: moved },
        { expectedOwnerId: hydration.ownerId, isSessionCurrent },
      );
      if (failedIds.length === 0) {
        // ⛔ THE WHOLE-LIBRARY BRANCH, MEASURED RATHER THAN ASSUMED: every cached row was
        // named by this act, so nothing survives that could still name a deleted id and
        // `moved` is empty — this path sends exactly the batches it always sent, none.
        if (moved.length > 0) await persistScrub();
        clearSavedSettlements?.();
        return;
      }
      // ⛔ THE PARTIAL-FAILURE BRANCH — the survivors' withdrawn registries must reach the
      // store inside this act. A refused batch is reported and does NOT replace the message
      // below: that message names which rows remain, which is the fact the DM must act on,
      // and the retry re-runs both the delete and the scrub.
      if (moved.length > 0) {
        try {
          await persistScrub();
        } catch (error) {
          console.error('Delete-all: the scrub batch was refused:', error);
        }
      }
      throw new Error(
        `${failedIds.length} of ${ids.length} settlements ${failedIds.length === 1 ? 'was' : 'were'} not deleted. Try again.`
      );
    });
    if (result?.ok === false) {
      if (result.reason === 'auth_session_changed') {
        throw new Error('The signed-in account changed while settlements were being deleted, so some may be left. Check your Library.');
      }
      const paused = result.reason === 'advance_paused';
      throw new Error(paused
        ? 'Resume or undo the paused campaign advance before deleting its settlements.'
        : 'Wait for the campaign update to finish before deleting its settlements.');
    }
  };

  // Campaign wipe uses the canonical action's confirmed-persistence mode. Each
  // campaign stays visible until its actual cloud/local service delete resolves;
  // a failed subset therefore remains retryable, and the confirm UI receives an
  // aggregated rejection instead of claiming that fire-and-forget work succeeded.
  const handleDeleteAllCampaigns = async () => {
    const ids = (campaigns || []).map(c => c.id);
    if (typeof deleteCampaign !== 'function') {
      throw new Error('Nothing was deleted. Reload the page, then try again.');
    }
    const results = await Promise.allSettled(
      ids.map(id => deleteCampaign(id, { awaitPersistence: true })),
    );
    const failedIds = ids.filter((_, index) => results[index].status === 'rejected');
    if (failedIds.length > 0) {
      throw new Error(
        `${failedIds.length} of ${ids.length} campaigns ${failedIds.length === 1 ? 'was' : 'were'} not deleted. Try again.`
      );
    }
  };

  if (!auth.user) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: MUTED, fontFamily: sans }}>
        <p style={{ fontSize: FS.lg }}>Sign in to see your account.</p>
      </div>
    );
  }

  // Accessible name for the content panel, tracking the active section so the
  // <section> landmark announces which settings group is shown.
  const PANEL_LABELS = {
    profile: 'Profile',
    security: 'Security',
    subscription: 'Subscription',
    messages: 'Messages',
    support: 'Support',
    data: 'Data and privacy',
    preferences: 'Preferences',
    ai: 'AI provider and keys',
  };

  // The active section's panel. Each OUR section renders with its exact prior
  // props — the reorg only chooses which one is mounted, never re-threads a wire.
  const panel = (
    <>
      {section === 'profile' && (
        <AccountProfileSection
          auth={auth}
          editingName={editingName} setEditingName={setEditingName}
          nameInput={nameInput} setNameInput={setNameInput}
          nameSaving={nameSaving} handleSaveName={handleSaveName}
          nameError={nameError}
        />
      )}

      {/* Security groups the sign-in/security panel with the account-recovery
          questions (recovery below sign-in/security). */}
      {section === 'security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space['space-7'] }}>
          <AccountSecuritySection auth={auth} onSignOut={authSignOut} />
          <AccountRecoveryQuestionsSection />
        </div>
      )}

      {/* Subscription & Credits (Billing) + the referral card and redeem block. */}
      {section === 'subscription' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space['space-7'] }}>
          <AccountSubscriptionSection
            auth={auth}
            isElevated={isElevated}
            creditBalance={creditBalance}
            creditReadFailed={creditReadFailed}
            activeSaves={activeSaves}
            inactiveSaves={inactiveSaves}
            maxSaves={maxSaves}
            portalBusy={portalBusy}
            handleManageBilling={handleManageBilling}
            billingError={billingError}
            onNavigatePricing={() => navigate('pricing')}
          />
          <AccountPurchaseHistoryPanel auth={auth} />
          <AccountAutoReloadPanel auth={auth} />
          <AccountSeatTransferPanel auth={auth} />
          <div>
            <ReferralCard auth={auth} />
            {/* A code is used at a checkout and nowhere else: its field opens with the purchases (sheet 7, row 748). */}
            {purchasesOpen() && <RedeemBlock onNavigatePricing={() => navigate('pricing')} />}
          </div>
        </div>
      )}

      {section === 'messages' && (
        <AccountMessagesSection
          to={routeWriteTo}
          onTicket={() => navigate('account', { search: '?section=support', scroll: false })}
          onReply={(message) => navigate('account', {
            search: `?section=support&message=${encodeURIComponent(message.id)}`,
            scroll: false,
          })}
        />
      )}

      {/* Customer Support (FAQ-first, then tickets). */}
      {section === 'support' && (
        <AccountSupportSection
          auth={auth}
          operatorMessage={answeredMessage}
        />
      )}

      {/* Data & Privacy (import, export, bulk delete, deletion request, consent). */}
      {section === 'data' && (
        <AccountDataPrivacySection
          auth={auth}
          settlementCount={(savedSettlements || []).length}
          campaignCount={(campaigns || []).length}
          onDeleteAllSettlements={handleDeleteAllSettlements}
          onDeleteAllCampaigns={handleDeleteAllCampaigns}
          onSignOut={handleSignOut}
          onImport={importAccountData}
          canSave={canSave}
          maxSaves={maxSaves}
          modelPreference={modelPreference} setModelPreference={setModelPreference}
          profileError={profileError} profileSaving={profileSaving} profileSaved={profileSaved}
          handleSaveProfilePreferences={handleSaveProfilePreferences}
        />
      )}

      {/* OUR durable per-category email opt-out. RULED-8 PP1 to PP6: the product defaults block
          (AccountPreferencesSection) is withheld in this release; its mount is removed and nothing
          stored changes. */}
      {section === 'preferences' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: space['space-7'] }}>
          <AccountEmailPreferencesSection />
          <AccountBookmarksSideSection />
        </div>
      )}

      {/* AI provider & keys — the BYOK MANAGEMENT SURFACE (#29): provider/key/verify,
          per-task model choice, key-health, usage caps + pause, and the lazy meter. */}
      {section === 'ai' && keysShown && <AccountAiKeysSection />}
    </>
  );

  // THE PAPER SHEET (ACCOUNT SHEET 1): the page stands on the site's own sheet (styles/siteGrammar.css, `.sg` and
  // `.sg-sheet`) over its own wash (config/pageBackgrounds.js VIEW_GROUNDS `account`; styles/wash/wash-account.css),
  // the blotched edge the site's other sheets draw. The head is the grammar's; the menu (AccountNav) stands left of
  // the panel at a desk and above it on a phone; Sign out stands at the menu's foot. Every word is today's.
  return (
    <div className="sg acct">
      <div className="sg-sheet acct-sheet">
        <header className="sg-head">
          <h1>Account</h1>
          <p className="sg-deck">{auth.user.email}</p>
        </header>

        <div className={isMobile ? 'acct-layout acct-layout--phone' : 'acct-layout'}>
          <AccountNav
            section={section}
            setSection={setSection}
            isElevated={isElevated}
            isSupport={isSupport}
            showAiKeys={keysShown}
            unreadCount={operatorUnreadCount}
            onNavigateAdmin={onNavigateAdmin}
            onSignOut={handleSignOut}
            signOutFailed={signOutFailed}
          />
          {/* Content panel. tabIndex={-1} + aria-label make it a focusable, named
              landmark; focus moves here on section change (see effect). */}
          <section
            ref={panelRef}
            tabIndex={-1}
            aria-label={PANEL_LABELS[section] || 'Account'}
            className="acct-panel"
          >
            {panel}
          </section>
        </div>
      </div>
    </div>
  );
}
