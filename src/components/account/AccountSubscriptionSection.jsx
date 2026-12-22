/**
 * AccountSubscriptionSection.jsx — Subscription, credits, saves, billing
 * portal, the way to the credit packs, and the Founder tile for the Account
 * page.
 *
 * Extracted verbatim from AccountPage.jsx during decomposition. Purely
 * presentational: all state, handlers, and store access stay in AccountPage
 * and arrive via props.
 */
import { lazy as _lazy, Suspense as _Suspense, useEffect, useState } from 'react';
import { getTierDisplayName } from '../../config/pricing.js';
import { isConfigured, supabase } from '../../lib/supabase.js';
import { t } from '../../copy/index.js';
import { BODY, MUTED, serif_, SP, FS, swatch, AMBER } from '../theme.js';
import Section from './AccountSection.jsx';
import Button from '../primitives/Button.jsx';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../lib/launchGate.js';
import { useFounderTileEligible } from '../../hooks/useFounderTileEligible.js';
// P116 / X-8 — Founder Lifetime tile, audience-gated to worldbuilder
// behavior. Self-gates inside; renders null for non-worldbuilder users.
const FounderTile = _lazy(() => import('../pricing/FounderTile.jsx'));

export default function AccountSubscriptionSection({
  auth,
  isElevated,
  creditBalance,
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
  // correct-by-default here — it renders only for a KNOWN premium tier, never
  // for an unknown one), and the way to the credit packs (a pack is not a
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
  // RULED-8 SB4: "Your first narration is free." prints only while the account's free narration is unused, read
  // from the profile's own claim column; no read, or a failed one, leaves the clause out.
  const userId = auth?.user?.id || null;
  const [freeNarrationUnused, setFreeNarrationUnused] = useState(false);
  useEffect(() => {
    if (!isConfigured || !userId) return undefined;
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('profiles').select('free_narrative_claimed_at').eq('id', userId).maybeSingle();
        if (alive) setFreeNarrationUnused(!error && Boolean(data) && data.free_narrative_claimed_at === null);
      } catch {
        if (alive) setFreeNarrationUnused(false);
      }
    })();
    return () => { alive = false; };
  }, [userId]);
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
              color: isElevated ? '#7c3aed' : auth.tier === 'premium' ? '#2a7a2a' : swatch['#6B5340'], // FIXES 7, i-4: the plan's name in the house ink (it was the gold, 2.2 to 1)
              textTransform: 'uppercase',
            }}>
              {isElevated ? t('account.fullAccess') : getTierDisplayName(auth.tier)}
            </div>
            )}
          </div>
        </div>

        {/* The credits' row: the free-narration note when the balance is 0 and the free narration is unused.
            PLAIN REST 1 (the owner's point 15): the promise of the free first narration stays, and prints only with it. */}
        <div className="acct-list__row">
          <div className="acct-list__head">
            <div className="acct-list__label">{t('account.cardCredits')}</div>
            <div className="acct-list__value" style={{ color: swatch['#7C3AED'] }}>
              {isElevated ? '\u221E' : creditBalance}
            </div>
          </div>
          {!isElevated && creditBalance === 0 && freeNarrationUnused && (
            <div className="acct-list__note" style={{ color: swatch['#3A2F18'] }}>
              <span style={{ color: swatch['#2A7A2A'], fontWeight: 700 }}>Your first narration is free.</span>
            </div>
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
            <div className="acct-list__value" style={{ color: swatch['#2A7A2A'] }}>
              {activeSaves}{planUnread ? null : ` / ${maxSaves === Infinity ? '\u221E' : maxSaves}`}
            </div>
          </div>
          {inactiveSaves > 0 && (
            <div className="acct-list__note" style={{ color: MUTED }}>
              {inactiveSaves} inactive retained
            </div>
          )}
          {!isElevated && !planUnread && maxSaves !== Infinity && activeSaves >= maxSaves - 1 && (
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
            size="lg"
            onClick={onNavigatePricing}
            disabled={!purchasesAreOpen || authLoading}
            style={purchasesAreOpen ? undefined : { flexWrap: 'wrap' }}
          >
            See Cartographer
            {!purchasesAreOpen && <AvailableAtLaunchPill style={{ marginLeft: 6 }} />}
          </Button>
        </div>
      )}

      {auth.tier === 'premium' && !isElevated && (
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
