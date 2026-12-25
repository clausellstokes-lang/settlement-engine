/**
 * AccountDataPrivacySection.jsx — "Data & Privacy" section of the Account page.
 *
 * Completes the data-rights gaps alongside the existing PrivacySettings consent
 * toggles (which it embeds):
 *   • Shared maps and campaigns — each of the person's maps and campaigns that is
 *     listed in the gallery or has a party link, by its title, kind and state, with
 *     one control per share: remove it from the gallery, or end the link, each
 *     behind a confirm step (AccountShareTakeDown.jsx).
 *   • Delete settlements / campaigns (bulk) — confirmation-gated wipe of saved
 *     content, routed through the handlers AccountPage passes (which persist).
 *   • Delete my account — a guarded, confirmation-gated SOFT-DELETE *request*
 *     (lib/accountData.requestAccountDeletion). Never a client hard-delete: the
 *     button files a request a server job processes after a grace window.
 *   • Privacy & analytics consent — the existing PrivacySettings, embedded here
 *     so all data controls live in one section.
 *
 * THE FILE OF A PERSON'S DATA IS GONE ("Import data" and "Export data"; the owner's word of 2026-12-25): a copy of what we keep comes from
 * Support, as the Privacy policy says.
 *
 * NOTE: THEIRS also carries "sharing & visibility defaults" here, backed by a
 * durable productPrefs store bag (setProductPref). OURS has no productPrefs
 * store slice, so that block is intentionally omitted (reported as an absent
 * back-end, not stubbed).
 */
import { useEffect, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { holdsAnyDossierEntitlement } from '../../lib/dossierEntitlements.js';
import { saves as savesService } from '../../lib/saves.js';
import { useStore } from '../../store/index.js';
import PrivacySettings from '../PrivacySettings.jsx';
import Button from '../primitives/Button.jsx';
import AccountModelPreferenceField from './AccountModelPreferenceField.jsx';
import { captureSavedSettlementsHydration } from '../../store/savedSettlementsHydration.js';
import {
  INK, BODY, SP, FS, swatch,
} from '../theme.js';
import { BLOT_CLEAR } from './accountTheme.js';
import Section from './AccountSection.jsx';
import AccountDeleteAccount from './AccountDeleteAccount.jsx';
import AccountShareTakeDown from './AccountShareTakeDown.jsx';

export default function AccountDataPrivacySection({
  auth,
  settlementCount = 0,
  campaignCount = 0,
  onDeleteAllSettlements,
  onDeleteAllCampaigns,
  onSignOut,
  modelPreference, setModelPreference,
  profileError, profileSaving, profileSaved,
  handleSaveProfilePreferences,
}) {
  const savedSettlements = useStore(s => s.savedSettlements);
  const savedSettlementsLoaded = useStore(s => s.savedSettlementsLoaded);

  // Bulk content deletion (confirmation-gated, one step of disclosure).
  const [confirmWipe, setConfirmWipe] = useState(null); // 'settlements' | 'campaigns' | null
  const [wipeBusy, setWipeBusy] = useState(false);
  const [wipeError, setWipeError] = useState(null);
  // WHAT ELSE GOES (NEW WORDS 13, row 997), each said only where it is true: the pages in the Gallery, a bought PDF's right
  // (asked of the server when the question opens), a campaign's map and events.
  const campaigns = useStore(s => s.campaigns);
  const listed = (savedSettlements || []).filter(save => save?.is_public === true).length;
  const mapsOrEvents = (campaigns || []).some(c => c?.mapState || c?.worldState?.pulseHistory?.length || c?.worldState?.pendingEvents?.length);
  // undefined while it is asked, null when it did not load: "Delete all" waits for the answer.
  const [boughtPdf, setBoughtPdf] = useState(/** @type {boolean|null|undefined} */ (undefined));
  useEffect(() => {
    if (confirmWipe !== 'settlements') return undefined;
    let alive = true;
    holdsAnyDossierEntitlement().then((held) => { if (alive) setBoughtPdf(held); });
    return () => { alive = false; };
  }, [confirmWipe]);

  const authUserId = auth?.user?.id || null;
  // Direct navigation can mount Account before any library surface has read the cloud: "Delete content" counts and names what this
  // reads. What answers after another account has signed in is refused by the store (savedSettlementsHydration.js).
  useEffect(() => {
    if (!authUserId || savedSettlementsLoaded) return;
    const hydration = captureSavedSettlementsHydration(useStore.getState(), authUserId);
    if (!hydration) return;
    void Promise.resolve()
      .then(() => savesService.list())
      .then((loaded) => useStore.getState().setSavedSettlements?.(Array.isArray(loaded) ? loaded : [], hydration))
      .catch(() => { /* the Library says why; the counts here stay as they are */ });
  }, [authUserId, savedSettlementsLoaded]);

  useEffect(() => {
    if (!authUserId) return;
    const state = useStore.getState();
    if (typeof state.loadCampaigns !== 'function' || state.campaignsLoaded === true) return;
    // Campaign migration may infer one legacy content cutoff, so custom content must settle before this read.
    const contentFirst = typeof state.loadCustomContentFromCloud === 'function' && state.canUseCustomContent?.() && state.customContentSyncedAt == null;
    void Promise.resolve(contentFirst ? state.loadCustomContentFromCloud() : null)
      .then(() => {
        const latest = useStore.getState();
        return String(latest.auth?.user?.id || '') === String(authUserId) && latest.campaignsLoaded !== true ? latest.loadCampaigns() : null;
      })
      .catch(() => { /* the Library says why; the counts here stay as they are */ });
  }, [authUserId]);

  // One settlement, or one campaign, is asked about in the Library's own words for one.
  const wipeOne = (confirmWipe === 'settlements' ? settlementCount : campaignCount) === 1;

  const runWipe = async () => {
    setWipeBusy(true);
    setWipeError(null);
    try {
      if (confirmWipe === 'settlements' && typeof onDeleteAllSettlements === 'function') {
        await onDeleteAllSettlements(); usedTool('account', 'all_settlements_deleted');
      } else if (confirmWipe === 'campaigns' && typeof onDeleteAllCampaigns === 'function') {
        await onDeleteAllCampaigns();
      }
      setConfirmWipe(null);
    } catch (e) {
      // The handler throws when a server-side delete fails (a partial wipe must
      // not report a clean success on a privacy surface). Surface the message and
      // keep the confirm panel open so the user can retry.
      if (confirmWipe === 'settlements') usedTool('account', 'failed'); setWipeError(e?.message || 'Not everything was deleted. Try again.');
    } finally {
      setWipeBusy(false);
    }
  };

  return (
    <Section title="Data and privacy">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.xl }}>

        {/* The AI model preference (CURES LOOK 2, unit (31)): its own file, AccountModelPreferenceField.jsx,
            which draws nothing until purchases open. */}
        {setModelPreference && (
          <AccountModelPreferenceField modelPreference={modelPreference} setModelPreference={setModelPreference}
            profileError={profileError} profileSaving={profileSaving} profileSaved={profileSaved}
            handleSaveProfilePreferences={handleSaveProfilePreferences} />
        )}

        {/* ── Privacy & analytics consent (existing component) ──────────────
            Embedded `bare` so it flattens to a borderless sub-group: the
            parent Section border is the only boundary, and PrivacySettings'
            inline title sits level with the sibling sub-group headers instead
            of drawing a second concentric card (P5). */}
        <div>
          <PrivacySettings bare />
        </div>

        {/* ── Shared maps and campaigns (the owner's word of 2026-12-06: a share is
            taken down here; a listing is removed from the gallery, a party link is
            ended). Renders nothing when the person has nothing shared. */}
        <AccountShareTakeDown userId={authUserId} />

        {/* ── Bulk content deletion ─────────────────────────────────────── */}
        <div>
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>
            Delete content
          </div>
          <p style={{ fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 }}>
            Delete every saved settlement or every campaign. This cannot be undone.
          </p>
          {confirmWipe ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, paddingLeft: SP.md + 3 }}>
              {wipeError && <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, fontWeight: 700 }}>{wipeError}</div>}
              <div style={{ fontSize: FS['14'], color: swatch.danger, fontWeight: 700 }}>
                {wipeOne ? (confirmWipe === 'settlements' ? 'Delete 1 settlement?' : 'Delete 1 campaign?') : <>
                Delete all
                {confirmWipe === 'settlements' ? ` ${settlementCount} settlements` : ` ${campaignCount} campaigns`}?
                </>}
                {wipeOne && confirmWipe === 'settlements' && listed > 0 && ' Its page in the Gallery is deleted too, with its likes and comments.'}
                {!wipeOne && confirmWipe === 'settlements' && listed > 0 && (listed === 1
                  ? ' 1 of them is in the Gallery: its page, likes and comments are deleted too.'
                  : ` ${listed} of them are in the Gallery: their pages, likes and comments are deleted too.`)}
                {confirmWipe === 'settlements' && boughtPdf && (wipeOne ? ' Your right to download its PDF goes with it.' : ' Your right to download a PDF you bought goes with them.')}
                {confirmWipe === 'settlements' && boughtPdf === null && (wipeOne ? ' If you bought its PDF, your right to download it goes too.' : ' If you bought a PDF, your right to download it goes with them.')}
                {confirmWipe === 'campaigns' && (wipeOne ? ' The settlements in it stay in your Library.' : ' The settlements in them stay in your Library.')}
                {confirmWipe === 'campaigns' && mapsOrEvents && (wipeOne ? ' Its map and events are deleted with it.' : ' Their maps and events are deleted with them.')}
              </div>
              <div style={{ display: 'flex', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
                <Button variant="danger" size="md" busy={wipeBusy} disabled={confirmWipe === 'settlements' && boughtPdf === undefined} onClick={runWipe}>{wipeOne ? 'Delete' : 'Delete all'}</Button>
                <Button variant="secondary" size="md" disabled={wipeBusy} onClick={() => { setConfirmWipe(null); setWipeError(null); }}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
              <Button variant="danger" size="md" disabled={settlementCount === 0} onClick={() => { setBoughtPdf(undefined); setConfirmWipe('settlements'); }}>
                Delete all settlements ({settlementCount})
              </Button>
              <Button variant="danger" size="md" disabled={campaignCount === 0} onClick={() => setConfirmWipe('campaigns')}>
                Delete all campaigns ({campaignCount})
              </Button>
            </div>
          )}
        </div>

        <AccountDeleteAccount auth={auth} onSignOut={onSignOut} />

      </div>
    </Section>
  );
}
