/**
 * PricingPage.jsx — Public pricing page.
 *
 * Reads the catalog from `src/config/pricing.js` and the strings from
 * `src/copy/`. Hard-coding nothing here means a price/copy/tier change
 * is a one-file edit (in pricing.js or en.js), and the page reflects
 * it the next reload.
 *
 * Sections (UI Redesign §13):
 *   1. Three subscription tiers (Wanderer / Cartographer / Founder Lifetime)
 *   2. Credit packs (volume-discount table)
 *
 * The single dossier is deliberately NOT on this
 * subscription-focused page — it lives in-context on a freshly generated
 * dossier (BuyThisDossier).
 *
 * SEO note: this is one of the public surfaces. Eventually the route
 * needs a proper crawlable URL (currently it's a state-driven view).
 * Until the SPA gets split into per-page routes, the canonical link
 * is /?view=pricing — set by the footer + header CTA.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useStore } from '../store/index.js';
import { startCheckout, startCustomerPortal } from '../lib/stripe.js';
import { isConfigured } from '../lib/supabase.js';
import { getPendingRedeemCode, setPendingRedeemCode, clearPendingRedeemCode } from '../lib/referralRedeem.js';
import { useReferralIntent } from '../hooks/useReferralIntent.js';
import usePageShownAgain from '../hooks/usePageShownAgain.js';
import {
  getVisibleTiers, getActivePacks, isInvitationOnly, SINGLE_DOSSIER, SINGLE_DOSSIER_ON_SALE, TIERS,
} from '../config/pricing.js';
import { tp } from '../copy/pricingPage.js';
import { t } from '../copy/index.js';
import { swatch } from './theme.js';
import { useCopy } from '../hooks/useCopy.js';
import { useFlag } from '../lib/flags.js';
import { SIGNIN_ADDRESS_MODE, viewToPath } from '../lib/routes.js';
import { creditsOpen, purchasesOpen } from '../lib/launchGate.js';
import { balanceBand, sawCredits } from '../lib/enhanceEvents.js';
import { SCRIBES_IN_WORDS } from '../config/enhanceChoices.js';
// The site grammar and the wash (SITE-PAGE PRICING): imported here, so they arrive with this
// page's chunk and never with the landing's first paint.
import '../styles/siteGrammar.css';
import '../styles/siteWash.css';
import '../styles/wash/wash-pricing.css';
import '../styles/pricingPage.css';

// THE DOORS (lib/underDevelopment.js, the owner's order of 2026-12-06): the service line
// ("…your realm keeps living…", in PricingBands) says the Realm runs, so it wears the two words
// at its end while the Realm's door is closed. The page's subtitle is gone (the owner, 2026-12-16).

import Button from './primitives/Button.jsx';
import RedeemCodeField from './purchase/RedeemCodeField.jsx';
import ReferralIntentField from './purchase/ReferralIntentField.jsx';
import AvailableAtLaunchMark from './pricing/AvailableAtLaunchMark.jsx';
import { PackRow } from './pricing/PricingTierCards.jsx';
import {
  SurveyorBand, FounderCharterBand, ComparisonTable, PricingFaq,
} from './pricing/PricingBands.jsx';



export default function PricingPage({ onNavigate }) {
  const isElevated = useStore(s => s.isElevated());
  const authTier   = useStore(s => s.auth.tier);
  const isFounder  = useStore(s => s.auth.isFounder);
  const signedIn   = authTier !== 'anon';
  // ⛔ THE HYDRATION GATE (LD-6 item 2, second half). Every subscribe-vs-manage
  // decision on this page derives from the LOCAL store tier, which reads 'anon'
  // /'free' until the session resolves. Without this, an already-paying
  // Cartographer who lands here mid-hydration — or whose upgrade webhook has not
  // landed yet — is shown the raw Subscribe CTA and can buy a SECOND
  // subscription. The same selector App.jsx already uses; nothing about the
  // hydrated state changes.
  const authLoading = useStore(s => s.auth.loading);
  // The plan did not load: none is marked as the reader's and none can be subscribed to (NEW WORDS 13, row 950).
  const planUnread = useStore(s => Boolean(s.auth.planUnread)) && !isElevated;
  const [loading, setLoading] = useState(null); // product key in flight
  usePageShownAgain(useCallback(() => setLoading(null), []));
  const [checkoutError, setCheckoutError] = useState(null);
  // The pack whose checkout did not open: its line stands beside its own button, far down the page (row 723).
  const [packError, setPackError] = useState(null);
  // The server answered that the account is not active: no retry can cure it, so none is offered.
  const [inactive, setInactive] = useState(false);
  const sayInactive = () => { setInactive(true); setCheckoutError(t('errors.accountInactive')); setLastAttempt(null); setLoading(null); };
  const setAuthModalOpen = useStore(s => s.setAuthModalOpen);
  const initAuth = useStore(s => s.initAuth);
  // Remember the last attempted checkout action so the error banner can offer a
  // real "try again" path instead of being a terminal dead-end (P10).
  const [lastAttempt, setLastAttempt] = useState(null);
  // Redeem code (107): seeded from the Account-page handoff, editable inline.
  // Advisory input only — create-checkout re-validates and reserves it.
  const [redeemCode, setRedeemCode]     = useState(() => getPendingRedeemCode());
  const [redeemNotice, setRedeemNotice] = useState(null);
  // Referral intent (107): self-gates to signed-in, unpaid, never-referred.
  // The surface label is WEB-3's only funnel prop beyond the outcome; the hook
  // owns the emit because it is the only place the outcome is observable.
  const referral = useReferralIntent('pricing');

  // Keep the cross-surface stash in sync with the field so the code survives
  // leaving for the credit-pack modal (and vice versa).
  const handleRedeemChange = (v) => {
    setRedeemCode(v);
    if (v.trim()) setPendingRedeemCode(v.trim());
    else clearPendingRedeemCode();
  };

  const monthly = tp(purchasesOpen() ? 'band3.packs.monthly' : 'band3.packs.monthlyLater', { credits: TIERS.cartographer.monthlyCredits });

  const tiers = getVisibleTiers();
  const packs = Object.values(getActivePacks());
  // The packs were seen here: counted once, when the account and its credits have been read.
  const packsSeen = useRef(false);
  const balance = useStore(s => s.creditBalance ?? null);
  const balanceKnown = useStore(s => !s.auth.loading && (s.auth.tier === 'anon' || s.creditBalance != null || !!s.creditReadFailed));
  useEffect(() => {
    if (packsSeen.current || !balanceKnown || !creditsOpen()) return;
    packsSeen.current = true;
    sawCredits('pricing', balanceBand(balance, isElevated));
  }, [balanceKnown, balance, isElevated]);

  // P8 (W-DOC): ONE dominant primary across band 2 + the charter band. The
  // emphasised Cartographer wins while purchasable; an already-premium reader's
  // primary falls through to the Founder upgrade on the charter band.
  const pricingPrimaryKey = (() => {
    if (ctaFor(TIERS.cartographer).kind === 'purchase') return 'cartographer';
    if (ctaFor(TIERS.founder).kind === 'purchase') return 'founder';
    return null;
  })();

  // P9 / decision 4 — simulation-led pricing copy A/B. When ON, the
  // tier taglines + feature lists lead with the living simulation
  // (and name NO size as premium); when OFF, the current "unlimited saves /
  // full size" copy stands. The storage/saves line stays a secondary bullet
  // either way.
  const simulationVariant = useFlag('pricingSimulationCopy');

  // Audience-led pricing pitch. The same tier gets a
  // different lead line depending on the current reader's archetype.
  const copy = useCopy();
  const audienceLineFor = (tierKey) => {
    // P2 coherence — the audience line is OPT-IN, only when there is a genuine
    // audience signal. copy.audience() always returns a non-empty string (it
    // falls back to the "…New" line), so returning it unconditionally made it
    // ALWAYS win in TierCard and silently buried both the simulation-variant
    // tagline and the base tagline as dead code. For the default 'new' reader
    // (incl. every anonymous visitor) return null so those layers can render.
    if (copy.currentAudience === 'new') return null;
    // tier.key in pricing config is one of: wanderer / cartographer / founder
    const prefix = `pricingPitch.${tierKey}.line`;
    return copy.audience(prefix);
  };

  // Live founder seat counter. Null until the RPC resolves
  // OR on any failure — TierCard falls back to "Limited to N seats"
  // when null, so a transient backend hiccup doesn't break the page.
  const [founderSeatsRemaining, setFounderSeatsRemaining] = useState(null);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { fetchFounderSeatsRemaining } = await import('../lib/founderSeats.js');
        const remaining = await fetchFounderSeatsRemaining();
        if (!cancelled) setFounderSeatsRemaining(remaining);
      } catch {
        // Lazy-import or fetch failure — leave null and show the
        // safe fallback copy.
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function buy(product) {
    setCheckoutError(null);
    setPackError(null);
    setInactive(false);
    // A plan and a pack belong to an account (lib/stripe.js startCheckout), so a visitor meets the sign-in, over this page.
    if (!signedIn) { setAuthModalOpen(true, SIGNIN_ADDRESS_MODE.register); return; }
    setLastAttempt({ kind: 'buy', product });
    setLoading(product);
    try {
      // Referral intent rides AHEAD of checkout so the pending row exists
      // before the first payment lands. recordIntent never throws and a
      // rejection surfaces as a note — it must never block the purchase.
      await referral.recordIntent();
      const { redeemNotice: notice } = await startCheckout(product, { redeemCode });
      // The typed code stands until its purchase is confirmed (App.jsx, the paid return) or its person signs out
      // (store/authSlice.js): a buyer who turns back buys with it at the next press (PAGES 1, A5).
      if (notice) setRedeemNotice(notice);
    } catch (e) {
      // A PLAN STANDS ALREADY (PAGES 1, A2): the page says so, offers the billing page alone, and reads the account again.
      if (e?.message === 'already_subscribed') {
        setCheckoutError(tp('band1.planStands'));
        setLastAttempt({ kind: 'planStands' });
        setLoading(null);
        initAuth?.();
        return;
      }
      // P11 — keep the raw Stripe/network text out of the UI (console only);
      // surface a domain-language message the reader can act on (P10).
      console.error('Checkout failed:', e);
      if (e?.message === 'account_inactive') {
        // A pack's words stand beside its own button (row 723).
        if (product === TIERS.cartographer.stripeProduct) sayInactive();
        else { setInactive(true); setPackError(product); setLastAttempt(null); setLoading(null); }
        return;
      }
      if (product === TIERS.cartographer.stripeProduct) setCheckoutError(tp('band1.checkoutFailed'));
      else setPackError(product);
      setLoading(null);
    }
  }

  async function manageBilling() {
    setCheckoutError(null);
    setPackError(null);
    setInactive(false);
    setLastAttempt({ kind: 'portal' });
    setLoading('portal');
    try {
      await startCustomerPortal();
    } catch (e) {
      console.error('Billing portal failed:', e);
      if (e?.message === 'account_inactive') { sayInactive(); return; }
      setCheckoutError(tp('band1.portalFailed'));
      setLoading(null);
    }
  }

  // Re-run the last attempted checkout action from the error banner's retry CTA.
  function retryLastAttempt() {
    if (!lastAttempt) return;
    if (lastAttempt.kind === 'portal' || lastAttempt.kind === 'planStands') manageBilling();
    else buy(lastAttempt.product);
  }

  // ctaFor() also returns the task `kind` so the Button emphasis can be derived
  // structurally (P8): only a 'purchase' kind may render as the loud primary; a
  // billing 'manage' action or a 'current'/self-state stays secondary.
  function ctaFor(tier) {
    if (tier.key === 'wanderer') {
      // 'Current plan' only for the actual free-tier user — a paying/founder/
      // elevated user is NOT on Wanderer, so they get the normal CTA.
      const onWanderer = authTier === 'free' && !isElevated && !isFounder && !planUnread;
      // The Wanderer CTA only ever NAVIGATES (to the generator) — it is never a
      // Stripe checkout. Labelling it kind:'purchase' let the primary-selection
      // fallback (below) pick the free tier as the page's single loud primary
      // for a paying user, burying the intended Founder upgrade. 'current' when
      // this reader is actually on the free tier; otherwise 'navigate' — neither
      // of which the fallback's kind==='purchase' filter nor the primary Button
      // variant will treat as the loud conversion action.
      return {
        label: onWanderer ? tp('band4.currentPlan') : t('pricing.tiers.wanderer.cta'),
        onCta: () => onNavigate?.('generate'),
        kind: onWanderer ? 'current' : 'navigate',
      };
    }
    if (tier.key === 'founder') {
      // ⛔ NEVER kind:'purchase' (DESIGN_FOUNDERS_HALL §1/§5, OWNER_DECISION_QUEUE §118). A chair
      // is asked for by letter in the Hall, so this CTA NAVIGATES. Two things
      // follow from the kind alone and neither is decoration: pricingPrimaryKey
      // can no longer elect Founder as the page's loud conversion action, and
      // FounderCharterBand's supabase-configured disable no longer applies to a
      // link. The letterbox is not rendered inline here on purpose — that would
      // drag components/founders/ and lib/foundersHall.js into the pricing
      // chunk, and the Hall is deliberately lazy (J-TC22-4).
      // A Founder's button names where it goes (the strict pass, unit B, row 98): a state on a live control named no
      // act. Its kind is unchanged: the charter's button draws the same for 'current' and 'navigate'.
      return {
        label: isFounder ? 'Go to the Founders’ Hall' : t('pricing.tiers.founder.cta'),
        onCta: () => onNavigate?.('founders'),
        kind: isFounder ? 'current' : 'navigate',
      };
    }
    // Cartographer (premium). A Founder pays for no subscription, so the billing page would open empty: a state, not a
    // button. One who still has a subscription to end finds the button in Account.
    if (isFounder) return { label: tp('band4.founderPlan'), onCta: () => {}, kind: 'current' };
    const currentPaid = authTier === 'premium' || isElevated;
    return {
      label: currentPaid ? 'Manage subscription' : t('pricing.tiers.cartographer.cta'),
      onCta: currentPaid ? manageBilling : () => buy('premium'),
      kind: currentPaid ? 'manage' : 'purchase',
      state: currentPaid ? tp('band4.currentPlan') : null,
    };
  }

  // THE ONE GOLD ACTION (the chair's 7(a)): while purchases are open it is Subscribe (the
  // Cartographer's 'purchase' CTA); while they are closed it is Start free. Every other button
  // takes the plain face. What each button DOES is unchanged.
  const purchasesAreOpen = purchasesOpen();
  const rowTiers = tiers.filter(tier => !isInvitationOnly(tier));
  const plans = rowTiers.map((tier) => {
    const cta = ctaFor(tier);
    return {
      tier,
      cta,
      gold: purchasesAreOpen
        ? (tier.key === pricingPrimaryKey && cta.kind === 'purchase')
        : cta.kind === 'navigate' && tier.key === 'wanderer',
      // Wanderer has no in-flight checkout product (its CTA only navigates): a sentinel that
      // buy()/manageBilling() never pass to setLoading.
      loading: loading === (tier.key !== 'cartographer' ? 'wanderer' : cta.kind === 'manage' ? 'portal' : 'premium'),
      // THE HYDRATION GATE, narrowed to the CHECKOUT action only.
      ctaDisabled: (Boolean(authLoading) || planUnread) && cta.kind === 'purchase',
      // A paid plan while payments are not configured (PlanButton in pricing/PricingBands.jsx).
      notConfigured: !isConfigured && tier.priceCents > 0,
      audienceLine: audienceLineFor(tier.key),
    };
  });

  return (
    <div className="sg">
      <div className="sg-sheet pr">
        <header className="sg-head">
          <h1>{t('pricing.pageTitle')}</h1>
        </header>


        {checkoutError && (
          // One state, one way onward: the failure in the notice, its retry beneath (P10).
          <div className="sg-notice" role="alert">
            <p>{checkoutError}</p>
            {lastAttempt && (
              <p className="sg-actions">
                <Button type="button" variant="secondary" size="lg" onClick={retryLastAttempt} disabled={!!loading}>
                  {lastAttempt.kind === 'planStands' ? 'Manage subscription' : 'Try again'}
                </Button>
              </p>
            )}
          </div>
        )}

        {/* THE PLAN TABLE: the plans, their prices and buttons, and the ladder's rows. */}
        <section className="sg-block" aria-labelledby="comparison-heading">
          <h2 id="comparison-heading">{tp('band4.heading')}</h2>
          <div className="sg-prose"><p>{tp('band4.engineNote')}</p></div>
          {planUnread && <p role="alert" className="pr-terms" style={{ color: swatch.danger }}>{t('account.planUnread')}</p>}
          <ComparisonTable plans={plans} simulationVariant={simulationVariant} />
          {/* The no-hidden-fees sentence, directly under the prices it speaks of. */}
          <div className="sg-prose pr-after"><p>{tp('band1.noHiddenFees')} <a href={viewToPath('refunds')}>{tp('band1.refunds')}</a></p></div>

          {/* ── Checkout riders (107): redeem code + referral intent ── Both attach to
              whichever purchase follows; neither ever blocks checkout. Under the price
              paragraph, never above the table (on a phone they would push the prices off
              the first screen). */}
          {isConfigured && (
            <div className="pr-riders pr-after">
              {/* A code is used at a checkout and nowhere else, so its field opens with the purchases (row 748). */}
              {purchasesAreOpen && (
                <div className="sg-field">
                  <RedeemCodeField code={redeemCode} onChange={handleRedeemChange} signedIn={signedIn} idPrefix="pricing" />
                </div>
              )}
              {redeemNotice && <p role="status" className="pr-terms">{redeemNotice}</p>}
              <div className="sg-field pr-after">
                <ReferralIntentField referral={referral} idPrefix="pricing" />
              </div>
            </div>
          )}
        </section>

        {/* THE FOUNDER CHARTER: a chair is given, not sold; the Hall is the proof. */}
        <FounderCharterBand
          founderSeatsRemaining={founderSeatsRemaining}
          cta={ctaFor(TIERS.founder)}
          isPrimaryCta={pricingPrimaryKey === 'founder'}
        />

        {/* THE CREDITS: what they pay for, the packs, what holds of them. While credits are closed no word of it stands. */}
        {creditsOpen() && <section className="sg-block" aria-labelledby="one-time-heading">
          <hr className="sg-rule" />
          <h2 id="one-time-heading">{tp('band3.heading')}</h2>
          {SINGLE_DOSSIER_ON_SALE && <><h3>{tp('band3.bundle.name')}</h3>
          <div className="sg-prose">
            <p>{tp('band3.bundle.lead', { price: SINGLE_DOSSIER.priceLabel })}</p>
            <p>{tp('band3.bundle.body')}</p>
            <p>{tp('band3.bundle.where')}</p>
          </div>
          <p className="sg-actions pr-gap">
            <Button variant="secondary" size="lg" style={{ minHeight: 44 }} onClick={() => onNavigate?.(signedIn ? 'settlements' : 'generate')}>
              {tp(signedIn ? 'band3.bundle.ctaSignedIn' : 'band3.bundle.cta')}
            </Button>
          </p></>}
          <div className="sg-prose">
            <p>{tp('band3.packs.lead')}</p>
            <p>{tp('band3.packs.scribes', { scribes: SCRIBES_IN_WORDS })} {tp('band3.packs.pdfs')}</p>
          </div>
          <h3 className="pr-h3-gap">{tp('band3.packs.heading')}</h3>
          <div className="sg-table-wrap">
            <table className="sg-table pr-packs">
              <thead>
                <tr>
                  <th scope="col">{tp('band3.packs.heads.pack')}</th>
                  <th scope="col" className="sg-num">{tp('band3.packs.heads.price')}</th>
                  <th scope="col" className="sg-num">{tp('band3.packs.heads.each')}</th>
                  <th scope="col"><span className="sg-vh">{tp('band3.packs.heads.buy')}</span></th>
                </tr>
              </thead>
              <tbody>
                {packs.map(pack => (
                  <PackRow key={pack.key} pack={pack} onBuy={() => buy(pack.key)} loading={loading === pack.key} disabled={Boolean(authLoading)} failed={packError === pack.key} failedWords={inactive ? t('errors.accountInactive') : undefined} />
                ))}
              </tbody>
            </table>
          </div>
          {/* Expiry honesty, beside the prices (never a help-article footnote). */}
          <p className="pr-terms">{tp('band3.packs.note')} {monthly}</p>
          <p className="pr-terms">{tp('band3.packs.back')}</p>
          {!isConfigured && (
            <div className="sg-notice pr-after">
              <p>Payments are unavailable in local mode: Supabase and Stripe are not configured.</p>
            </div>
          )}
        </section>}

        {/* THE SURVEYOR, with the task menu directly under it. */}
        <SurveyorBand />

        {/* The objection-first FAQ. */}
        <PricingFaq />
      </div>
    </div>
  );
}
