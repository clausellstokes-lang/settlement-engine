/**
 * legal/TermsPage.jsx — /terms. Honest, plain-language terms for an indie SaaS,
 * written from how SettlementForge actually works. Carries the "Refunds and
 * cancellation" section (id terms-refunds) — the refund/cancellation policy that
 * used to be the standalone /refunds page. That URL now renders THIS page,
 * scrolled to that section (see the `scrollToId` prop + AppViews), so old links
 * still land on the refund policy. Numbers live on the Pricing page, never here
 * (F22) — and the Founder section carries no figure at all beyond the chair count,
 * because a chair is given, never sold. Not yet reviewed legal text (see the
 * under-review banner).
 */
import { useEffect } from 'react';
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-terms.css';
import '../../styles/legalPages.css';
import LegalPage, { LegalSection, LegalP, LegalList, LegalLink } from './LegalPage.jsx';
import { INK } from '../theme.js';
import { supportMailto } from '../../copy/support.js';
// The chair count comes from the catalog (TIERS.founder.seatLimit via tierFacts,
// a config-only leaf), never typed into legal prose: the Hall's cap and this
// page's cap are one number or they are a contradiction.
import { FOUNDER_SEATS } from '../../config/tierFacts.js';

export default function TermsPage({ scrollToId = null } = {}) {
  // When the retired /refunds URL lands here (AppViews renders
  // <TermsPage scrollToId="terms-refunds" /> for view 'refunds'), bring the
  // reader to the Refunds and cancellation subsection on mount. Smooth unless
  // the reader prefers reduced motion. The short delay lets the section mount
  // first (same idiom as CompendiumPanel's anchor scroll).
  useEffect(() => {
    if (!scrollToId || typeof window === 'undefined') return;
    const reduce = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      const el = document.getElementById(scrollToId);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [scrollToId]);

  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      subtitle="The agreement between you and SettlementForge when you use the service."
    >
      <LegalSection heading="The service" id="terms-service">
        <LegalP>
          SettlementForge is a tool for game masters that generates tabletop-RPG
          settlements from a constraint-based simulation and, optionally, runs
          them forward as a living world. Settlements are simulated from
          constraints. An optional Narrative Layer uses
          language synthesis, and it grounds itself in the simulator output.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Your account" id="terms-account">
        <LegalP>
          You can generate settlements without an account. Saving them requires
          one, and so do some other features. When you register, you confirm your email address and may
          set recovery questions. You are responsible for keeping your login and
          recovery answers secure and for activity under your account. Tell us
          promptly if you believe your account has been accessed without your
          permission.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Communications from SettlementForge" id="terms-communications">
        <LegalP>
          We may place service communications in the Messages section of your
          account and send them to your account email when they concern security,
          policy changes, moderation, billing, or the operation of your account.
          These are not marketing messages. Product announcements always appear in
          Account Messages and are emailed only when you have explicitly opted in
          to Product updates; announcement email includes an unsubscribe path.
          We do not track opens of these emails.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Acceptable use" id="terms-use">
        <LegalP>Please do not:</LegalP>
        <LegalList items={[
          'Use the service to break the law or infringe someone else’s rights.',
          'Attempt to scrape, overload, reverse-engineer, or bypass the service’s access controls or rate limits.',
          'Upload or publish content to the shared gallery that is illegal, hateful, or that you do not have the right to share.',
          'Resell or redistribute access to the service as your own.',
        ]} />
      </LegalSection>

      <LegalSection heading="Your content" id="terms-content">
        <LegalP>
          The settlements, campaigns, and dossiers you create are yours to use at
          your table and in your own projects. When you choose to publish a
          settlement or map to the public gallery, you make that shared version
          visible to others and grant us permission to display it within the
          service. Shared surfaces show a sanitized, public projection: the
          generation seed and private configuration are not shown on them.
          You can unpublish gallery content from your account.
        </LegalP>
        <LegalP>
          From the Data and privacy section of your{' '}
          <LegalLink href="/account">Account page</LegalLink> you can export your saved
          work as one file, import such a file within your plan's limits, and delete
          saved work. You can also ask there for your account to be deleted; the{' '}
          <LegalLink href="/privacy">Privacy page</LegalLink> sets out what that removes
          and what is kept.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Subscriptions and purchases" id="terms-billing">
        <LegalP>
          Paid plans, one-time purchases, and narrative credits are described on
          the Pricing page, which is the source of truth for what each option
          includes and costs. Payments are processed by Stripe. How cancellations
          and refunds work is set out in the Refunds and cancellation section
          below.
        </LegalP>
      </LegalSection>

      {/* ⛔ FOUNDER CHAIRS — THE CODE IS THE SOURCE, AND IT CONTRADICTED THIS PAGE.
          Until 2026-09-18 this section described Founder Lifetime as a TRANSFERABLE
          license with a $99 transfer price and a $49.50 payout to the outgoing
          holder. None of that exists: config/pricing.js gives the founder tier
          `stripeProduct: null` (there is no SKU, and create-checkout refuses
          `founder_lifetime` outright through ABOLISHED_PRODUCTS), and the Hall's own
          covenant — components/founders/HallCovenant.jsx, the surface a founder
          actually reads — says in terms that chairs are given, never sold, and cannot
          be bought, traded, inherited, or transferred. The terms now say what the
          product does. Every price figure is gone with the offer it described; the
          Subscriptions section above already names the Pricing page as the source of
          truth for what things cost (F22), and a chair costs nothing because it is
          not for sale. The count interpolates from the catalog. */}
      <LegalSection heading="Founder chairs" id="terms-founder">
        <LegalP>
          There are {FOUNDER_SEATS} chairs in the Founders’ Hall, and there will never
          be more. A chair is given, never sold: it has no price and no checkout path,
          and it cannot be purchased at any price. Chairs are offered by invitation, to
          people who carried SettlementForge before it could carry itself; you can ask
          for one by letter in the Hall.
        </LegalP>
        <LegalP>
          <strong style={{ color: INK }}>A chair does not change hands.</strong> It
          cannot be bought, traded, inherited, or transferred. It is held by one person,
          permanently, and it does not move with a sale, an account, or an estate. A
          chair is a place in the credits, not property and not an investment, and we
          neither describe nor price it as one.
        </LegalP>
        <LegalP>
          A founder holds everything the Cartographer tier runs, for as long as
          SettlementForge runs. There is no renewal, no tier to climb back up, and
          nothing to keep paying for. The chair is an entitlement held by a person; it
          is not the same thing as your account, and your saved worlds, your narrative
          credits, and your personal data remain yours as set out above. If we ever need
          to change how chairs work, substantive changes bump the version stamped at the
          top of this page.
        </LegalP>
      </LegalSection>

      {/* Refunds and cancellation — the real billing semantics, moved here from
          the retired standalone /refunds page. The former section headings
          survive as bold lead-in labels. Numbers stay on the Pricing page,
          never here (F22). */}
      <LegalSection heading="Refunds and cancellation" id="terms-refunds">
        <LegalP>
          <strong style={{ color: INK }}>Narrative credits.</strong> The optional
          Narrative Layer spends credits per generation. If a narration fails, its
          credit is returned automatically. You are only charged for narrations
          you actually receive. Your first narration is free: the server grants it
          without spending a credit.
        </LegalP>
        <LegalP>
          <strong style={{ color: INK }}>The single dossier PDF.</strong> A single
          dossier is a one-time purchase of a settlement’s PDF. After purchase the
          PDF is delivered on the success page, and it stays yours to re-download
          for as long as that settlement is saved. If you delete the settlement,
          the download right for it is forfeited. If a purchase is charged but the
          PDF never delivers, contact support and we will make it right.
        </LegalP>
        <LegalP>
          <strong style={{ color: INK }}>Cartographer subscription.</strong> The
          Cartographer plan is billed monthly through Stripe. You can cancel at
          any time from your account. When you cancel, your access continues to
          the end of the billing period you have already paid for, and you are not
          charged again. We do not generally refund partial months, except where
          consumer law in your jurisdiction requires it.
        </LegalP>
        <LegalP>
          <strong style={{ color: INK }}>Founder Lifetime.</strong> There is nothing
          to refund: a Founder chair is given and is not for sale (see Founder chairs
          above). If you believe you were charged for one,
          contact support with your Stripe receipt and we will review it.
        </LegalP>
        <LegalP>
          <strong style={{ color: INK }}>How to request a refund.</strong> Reaching us:
        </LegalP>
        <LegalList items={[
          'Contact support from the email associated with your account.',
          'Include your Stripe receipt or the reference shown on the checkout confirmation.',
          'Tell us what happened. Charges for something you never received, such as an undelivered PDF or a failed narration that did not auto-refund, are corrected.',
        ]} />
        <LegalP>
          Billing or refund question? Reach us at{' '}
          <LegalLink href={supportMailto('Refund request')}>our support inbox</LegalLink>.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Availability and changes" id="terms-availability">
        <LegalP>
          SettlementForge is an independently run project provided on a
          best-effort basis. We may add, change, or remove features, and we may
          update these terms as the product evolves. Substantive changes bump the
          version stamped at the top of this page. Continued use after a change
          means you accept the updated terms.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Disclaimer and liability" id="terms-liability">
        <LegalP>
          The service is provided as is, without warranties of any kind. To the
          extent permitted by law, SettlementForge is not liable for indirect or
          consequential losses arising from your use of the service. Nothing here
          limits rights you have under mandatory consumer law in your
          jurisdiction.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Contact" id="terms-contact">
        <LegalP>
          Questions about these terms? Reach us at{' '}
          <LegalLink href={supportMailto('Terms of Service question')}>our support inbox</LegalLink>.
        </LegalP>
      </LegalSection>
    </LegalPage>
  );
}
