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
      title="Terms of service"
      subtitle="The agreement between you and SettlementForge when you use the service: what each owes the other."
    >
      <LegalSection heading="The service" id="terms-service">
        <LegalP>
          SettlementForge is a tool for game masters. It forges settlements for tabletop role-playing games,
          each simulated from conditions such as its size and terrain.
        </LegalP>
        <LegalP>
          Two parts are optional. One is enhancement: AI writes it from what the simulator made. The other is the
          Realm, where time passes and your settlements change with it; it is under development.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Your account" id="terms-account">
        <LegalP>
          You can forge settlements without an account. Saving them takes one, and so do some other features.
          When you create an account with an email address, you confirm that address. You may set recovery questions later, in
          your account, in case you forget your password.
        </LegalP>
        <LegalP>
          You are responsible for keeping your sign-in details and recovery answers secure, and for what is done
          under your account. If you believe someone has got into it without your permission, tell us promptly.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Messages from us" id="terms-communications">
        <LegalP>
          We may write to you about security, changes of policy, moderation, billing or the running of your
          account. We may do so under “Messages” in your account and at its email address. These are not
          marketing messages.
        </LegalP>
        <LegalP>
          Product announcements always appear under “Messages” as well. They are emailed only if you have turned
          on “Product updates” yourself, and every such email has a link to unsubscribe.
        </LegalP>
        <LegalP>
          We do not track whether you open either kind of email. Emails about signing in are a third kind, and
          the <LegalLink href="/privacy#privacy-messages">Privacy policy</LegalLink> says what they may record.
        </LegalP>
      </LegalSection>

      <LegalSection heading="What you make" id="terms-content">
        <LegalP>
          The settlements, campaigns and dossiers you make are yours to use at your table and in your own
          projects.
        </LegalP>
        <LegalP>
          You can delete your saved work, in your Library or on your{' '}
          <LegalLink href="/account">Account page</LegalLink> under “Data and privacy”.
        </LegalP>
      </LegalSection>

      <LegalSection heading="What you share" id="terms-sharing">
        <LegalP>
          When you choose to share a settlement or a map to the Gallery, others can see the shared version. You
          also give us permission to display it within the service.
        </LegalP>
        <LegalP>
          What you share leaves out a settlement’s seed, the code it was forged from, and its private settings.
          The <LegalLink href="/about/guide#share-a-settlement">Guide</LegalLink> says how you choose what else
          readers see.
        </LegalP>
        <LegalP>
          You can take a settlement down with “Stop sharing”, on its own page under “Community”, “Sharing”. A
          shared map or campaign is taken down on your Account page.
        </LegalP>
      </LegalSection>

      <LegalSection heading="What is not allowed" short="Not allowed" id="terms-use">
        <LegalP>
          You may not:
        </LegalP>
        <LegalList items={[
          'Put anything in the Gallery, or in a message to another person, that is illegal or hateful, or that you do not have the right to share.',
          'Harass other people here, send them advertising, or send or post the same words in bulk.',
          'Use the service to break the law or infringe someone else’s rights.',
          'Attempt to scrape, overload, reverse-engineer or bypass the service’s access controls or rate limits.',
          'Resell or redistribute access to the service as your own.',
        ]} />
        <LegalP>
          If someone sends you a message like that, you can block them and report it, under “Messages” in your
          account.
        </LegalP>
        <LegalP>
          If the same private message or the same comment is sent several times within a day, an automatic check
          pauses that person’s messages or comments and hides those comments. It opens a ticket with Support in
          their name, where they can answer, and our staff decide.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Plans and purchases" id="terms-billing">
        <LegalP>
          The <LegalLink href="/pricing">Pricing page</LegalLink> describes the paid plans and the packs of
          credits. For what each of them includes and costs, that page is the one that counts. Payments are
          processed by Stripe.
        </LegalP>
        <LegalP>
          Credits are sold in packs, each a single payment, and those you buy never expire. The monthly plan is
          not open yet; it will bring credits each month. No PDF is sold on its own.
        </LegalP>
        <LegalP>
          If you turn on “Auto-reload” in your account, the card of your Cartographer subscription is charged
          for more credits whenever an AI task leaves your balance below the amount you set, within your
          monthly cap, until you turn it off.
        </LegalP>
      </LegalSection>

      {/* The refund policy, once the page at /refunds, which still opens here. Its three parts stand under h3 heads
          inside this one section. Prices stay on the Pricing page, never here (F22). */}
      <LegalSection heading="Refunds and cancellation" id="terms-refunds">
        <LegalP>
          If you are charged for something you never received, we correct the charge. To ask about billing, or
          for a refund, <LegalLink href={supportMailto('Refund request')}>email Support</LegalLink>. For a
          refund, write from your account’s email address, include your Stripe receipt, and tell us what
          happened.
        </LegalP>
        <LegalP>
          When a payment is refunded, or your bank takes it back, the credits that came with it go back too. If
          you have already spent them, they come out of the next credits you get.
        </LegalP>
        <LegalP>
          A pack with none of its credits spent can be returned within 14 days of buying it, for its full price:
          press “Return this pack” in your account, under “Past purchases”. Where the law of your country gives
          you more, it holds.
        </LegalP>
        <h3 id="terms-cancel">Cancelling your plan</h3>
        <LegalP>
          The Cartographer plan is billed monthly, and you can cancel it at any time from your account, under
          “Subscription”. Your access then continues to the end of the billing period you have already paid for,
          and you are not charged again. We do not generally refund part of a month, except where consumer law
          in your jurisdiction requires it.
        </LegalP>
        <LegalP>
          The <LegalLink href="/privacy#privacy-lapse">Privacy policy</LegalLink> says what becomes of your
          saved work after that.
        </LegalP>
        <h3 id="terms-narration">Enhancement</h3>
        <LegalP>
          An enhancement is paid in credits, and each is paid in full. The price depends on the length of the
          settlement and on the scribe you choose, and you see it before you order. The credits are taken when
          you press “Enhance”, and given back if the enhancement fails. If a part of it could not be finished, its
          share of the credits comes back.
        </LegalP>
        <LegalP>
          The work starts at once, so a finished enhancement cannot be returned. It goes on if you leave the
          page, and the text is kept when it is done. When you change what a text tells of, that text goes back to
          plain words. If credits that should come back do not, write to Support and we will correct the charge.
        </LegalP>
        <LegalP>
          Each enhancement comes with two PDFs, a full one and one for your players, kept under “Exports” for as
          long as the settlement. Two versions of the settlement, from before and from after, are kept for 30 days.
        </LegalP>
        <h3 id="terms-pdf">Dossier PDF</h3>
        <LegalP>
          We no longer sell one settlement’s dossier as a PDF on its own. If you bought one, you downloaded it from
          the page you returned to after payment. If you were charged and the PDF never arrived, write to Support and we will
          make it right.
        </LegalP>
        <LegalP>
          The PDF stays yours to download again for as long as that settlement is saved. If you delete the
          settlement, your right to download its PDF goes with it.
        </LegalP>
      </LegalSection>

      {/* FOUNDER CHAIRS: THE CODE IS THE SOURCE. A chair is given, never sold: config/pricing.js gives the founder
          tier `stripeProduct: null`, create-checkout refuses `founder_lifetime` through ABOLISHED_PRODUCTS, and
          the Hall's covenant (components/founders/HallCovenant.jsx) says the same. No price stands here (F22);
          the count comes from the catalog. */}
      <LegalSection heading="Founder chairs" id="terms-founder">
        <LegalP>
          A founder holds a chair in the <LegalLink href="/founders">Founders’ Hall</LegalLink>, and has all the
          Cartographer plan’s features for as long as SettlementForge runs. The plan’s monthly credits do not
          come with a chair. There is nothing to renew or keep paying for, and no plan that can lapse.
        </LegalP>
        <LegalP>
          There are {FOUNDER_SEATS} chairs, and there will never be more. They are offered by invitation, to
          people who carried SettlementForge before it could carry itself. You can ask for one by letter in the
          Hall.
        </LegalP>
        <LegalP>
          A chair is given, never sold. It has no price and no checkout, so there is nothing to refund. If you
          believe you were charged for one, send Support your Stripe receipt and we will review it.
        </LegalP>
        <LegalP>
          A chair is held by one person, permanently. It cannot be bought, traded, inherited or transferred, and
          it does not move with a sale, an account or an estate.
        </LegalP>
        <LegalP>
          Each chair is a place in the Founders’ credits, the roll of their names. It is not property and not an
          investment, and we neither describe nor price it as one.
        </LegalP>
        <LegalP>
          A chair is an entitlement held by a person, and not the same thing as your account. Your saved work,
          your credits and your personal data remain yours, as set out in these terms.
        </LegalP>
      </LegalSection>

      <LegalSection heading="What may change" id="terms-availability">
        <LegalP>
          We may add, change or remove features, and we may update these terms as the service changes. A change
          of substance, to how chairs work or to anything else here, raises the version number at the top of
          this page. If you go on using the service after a change, you accept the updated terms.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Our liability and your rights" short="Liability and rights" id="terms-liability">
        <LegalP>
          SettlementForge is an independently run project, provided on a best-effort basis. The service is
          provided as is, without warranties of any kind.
        </LegalP>
        <LegalP>
          As far as the law allows, SettlementForge is not liable for indirect or consequential losses arising
          from your use of the service. Nothing here limits the rights you have under mandatory consumer law in
          your jurisdiction.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Questions and leaving" id="terms-contact">
        <LegalP>
          If you have a question about these terms,{' '}
          <LegalLink href={supportMailto('Terms of Service question')}>email Support</LegalLink>.
        </LegalP>
        <LegalP>
          If you want to leave, ask on your <LegalLink href="/account">Account page</LegalLink>, under “Data and
          privacy”, for your account to be deleted. The{' '}
          <LegalLink href="/privacy#privacy-deletion">Privacy policy</LegalLink> says what that removes and what
          is kept.
        </LegalP>
      </LegalSection>
    </LegalPage>
  );
}
