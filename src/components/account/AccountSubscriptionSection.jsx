/**
 * AccountSubscriptionSection.jsx — Subscription, credits, saves, billing
 * portal, the way to the credit packs, and the Founder tile for the Account
 * page.
 *
 * Extracted verbatim from AccountPage.jsx during decomposition. Purely
 * presentational: all state and handlers stay in AccountPage and arrive via
 * props, but for the two readings the section owes itself: whether a Founder's
 * subscription still runs, and the settlements it counts.
 */
import { Suspense as _Suspense, useEffect, useState } from 'react';
import { lazyAgain as _lazy } from '../../lib/lazyAgain.js';
import { getTierDisplayName } from '../../config/pricing.js';
import { isConfigured, supabase } from '../../lib/supabase.js';
import { CREDITS_UNREAD } from '../../store/creditsSlice.js';
import { t } from '../../copy/index.js';
import { BODY, MUTED, serif_, SP, swatch, AMBER } from '../theme.js'; import { FS } from './accountTheme.js';
import Section from './AccountSection.jsx';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { useStore } from '../../store/index.js';
import { useEnsureSavedSettlementsLoaded } from '../../hooks/useOwnerScopedSaves.js';
import { useFounderTileEligible } from '../../hooks/useFounderTileEligible.js';
// P116 / X-8 — Founder Lifetime tile, audience-gated to worldbuilder
// behavior. Self-gates inside; renders null for non-worldbuilder users.
const FounderTile = _lazy(() => import('../pricing/FounderTile.jsx'));

export default function AccountSubscriptionSection({
  auth,
  isElevated,
  creditBalance,
  creditReadFailed = false,
  activeSaves,
  inactiveSaves,
  maxSaves,
  portalBusy,
  handleManageBilling,
  billingError,
  onNavigatePricing,
}) {
  // The account's record did not load, and no earlier reading of it stands: which plan this is, is not known (row 950).
  const planUnread = Boolean(auth?.planUnread) && !isElevated;
  const isFree = !isElevated && !planUnread && auth.tier !== 'premium';
  // ⛔ THE HYDRATION GATE (LD-6 item 2, second half). `auth.tier` reads 'anon'/
  // 'free' until the session resolves, so mid-hydration a paying Cartographer is
  // shown the free-user surface. The conversion CTA below is this region's entry
  // to the purchase path, so it is BLOCKED under its own label until the tier is
  // known. Two things are deliberately NOT gated: the 'Manage subscription'
  // button (a subscriber must always be able to reach billing, and it is already
  // correct-by-default here — it renders only for a KNOWN premium tier or a
  // subscription the profile names), and the way to the credit packs (a pack is not a
  // subscription).
  const authLoading = Boolean(auth?.loading);
  // P8 — one primary per region. When the audience-earned Founder tile is
  // eligible it renders its OWN solid-gold "Claim seat" primary lower in this
  // section; the generic upgrade CTA below then drops to secondary so exactly
  // one focal click survives (Founder is the higher-intent action).
  const founderTileShowing = useFounderTileEligible();
  // THE LAUNCH GATE (lib/launchGate.js). Until launch the upgrade CTA renders disabled and wears the "Available at launch"
  // pill, and the way to the credit packs is not drawn.
  // 'Manage subscription' is not gated: billing stays reachable.
  const purchasesAreOpen = purchasesOpen();
  // "Manage subscription" stands wherever the profile names a subscription, whatever the plan is (PAGES 1, A1). A Founder pays
  // nothing, so without one nothing is offered to manage (row 915); there a reading that failed keeps the press: it is the one
  // road to cancelling.
  const userId = auth?.user?.id || null;
  const isFounder = Boolean(auth?.isFounder);
  const [subscription, setSubscription] = useState(/** @type {'none'|'named'|'unread'} */ ('none'));
  useEffect(() => {
    if (!isConfigured || !userId) return undefined;
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles').select('stripe_subscription_id').eq('id', userId).maybeSingle();
        if (alive) setSubscription(error || !data ? 'unread' : data.stripe_subscription_id ? 'named' : 'none');
      } catch {
        if (alive) setSubscription('unread');
      }
    })();
    return () => { alive = false; };
  }, [userId]);
  // The settlements are asked for here too (row 926): a person who came straight to this section read that all their work was
  // gone. Until they are read no count is printed.
  const savesFailed = useEnsureSavedSettlementsLoaded(userId);
  const savesRead = useStore((s) => s.savedSettlementsLoaded) || !userId;
  return (
    <Section title={t('account.subscriptionHeading')} tone="feature">
      {/* THE THREE TILES AS ONE LIST ON THE PAPER (ACCOUNT SHEET 1): a row each for the plan, the credits and the
          saves, a hairline between rows (styles/accountSheet.css); no ground, no frame. Every word, figure and state is
          today's, in today's order and inks; a row's note stands under it where the tile's footer stood. */}
      <div className="acct-list">
        {/* The plan's row. P125 / AC-1: the "unlock" note for free users. */}
        <div className="acct-list__row">
          <div className="acct-list__head">
            <div className="acct-list__label">{t('account.cardCurrentTier')}</div>
            {planUnread ? (
              <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>{t('account.planUnread')}</div>
            ) : (
            <div className="acct-list__value" style={{
              fontFamily: serif_,
              color: swatch['#6B5340'], // the three values in one brown, in sentence case (NEW WORDS 13, row 1007)
            }}>
              {isElevated ? t('account.fullAccess') : getTierDisplayName(isFounder ? 'founder' : auth.tier)}
            </div>
            )}
          </div>
        </div>

        {/* The credits' row. The free first narration is promised in the Terms alone (row 962). */}
        <div className="acct-list__row">
          <div className="acct-list__head">
            <div className="acct-list__label">{t('account.cardCredits')}</div>
            <div className="acct-list__value" style={{ color: swatch['#6B5340'] }}>
              {isElevated ? '\u221E' : creditBalance}
            </div>
          </div>
          {!isElevated && creditBalance == null && creditReadFailed && (
            <div role="alert" className="acct-list__note" style={{ color: swatch['#3A2F18'] }}>{CREDITS_UNREAD}</div>
          )}
          {/* Packs are sold on the Pricing page and nowhere else: one press leads there, once purchases open (row 968). */}
          {!isElevated && purchasesAreOpen && (
            <div className="acct-list__note">
              <Button variant="secondary" size="md" onClick={onNavigatePricing}>{t('account.seeCreditPacks')}</Button>
            </div>
          )}
        </div>

        {/* The saves' row: the "one save left" / "saves full" note. */}
        <div className="acct-list__row">
          <div className="acct-list__head">
            <div className="acct-list__label">{t('account.cardSaves')}</div>
            <div className="acct-list__value" style={{ color: swatch['#6B5340'] }}>
              {!savesRead ? (savesFailed ? null : 'Loading…') : <>{activeSaves}{planUnread ? null : ` / ${maxSaves === Infinity ? '\u221E' : maxSaves}`}</>}
            </div>
          </div>
          {savesFailed && !savesRead && (
            <div role="alert" className="acct-list__note" style={{ color: swatch.danger }}>Your saved settlements did not load. Reload the page.</div>
          )}
          {savesRead && inactiveSaves > 0 && (
            <div className="acct-list__note" style={{ color: MUTED }}>
              {inactiveSaves} frozen
            </div>
          )}
          {savesRead && !isElevated && !planUnread && maxSaves !== Infinity && activeSaves >= maxSaves - 1 && (
            <div className="acct-list__note" style={{ color: swatch['#3A2F18'] }}>
              <b style={{ color: AMBER }}>
                {activeSaves >= maxSaves ? 'Library full.' : 'Room for one more.'}
              </b>{' '}
              {/* "cloud sync" struck (TIER-PARITY-FIX V6's rule, routed to SW-9): free saves are server
                  rows too (migrations 014/024/033), so sync is no Cartographer difference. */}
              Cartographer has unlimited saved settlements.
            </div>
          )}
        </div>
      </div>

      {/* Conversion CTA — the one high-emphasis primary action of this region.
          Free users get an obvious first click to Pricing; the per-tile upsell
          footers above all point here. Navigation-only — never a purchase. */}
      {isFree && (
        <div style={{ marginTop: SP.lg }}>
          <Button
            variant={founderTileShowing ? 'secondary' : 'primary'}
            size="md"
            onClick={onNavigatePricing}
            disabled={!purchasesAreOpen || authLoading}
            style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }}
          >
            See Cartographer
            {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>
        </div>
      )}

      {(subscription === 'named' || (auth.tier === 'premium' && !isElevated && (!isFounder || subscription === 'unread'))) && (
        <div style={{ marginTop: SP.lg }}>
          <Button
            variant="secondary"
            size="md"
            onClick={handleManageBilling}
            disabled={portalBusy || !isConfigured}
          >
            {portalBusy ? 'Opening billing…' : 'Manage subscription'}
          </Button>
          {billingError && (
            <div role="alert" style={{ marginTop: SP.sm, fontSize: FS['14'], color: swatch.danger }}>{billingError}</div>
          )}
          <div style={{ marginTop: SP.sm, fontSize: FS['14'], color: BODY, lineHeight: 1.5 }}>
            On the billing page you can see your next charge, change your card or cancel.
          </div>
        </div>
      )}

      {/* P116 / X-8 — Founder Lifetime tile. Self-gates on
          audience='worldbuilder' + flag + seats-remaining > 0.
          Renders null for everyone else, so this is safe to mount
          unconditionally here. */}
      <_Suspense fallback={null}>
        <FounderTile />
      </_Suspense>
    </Section>
  );
}
