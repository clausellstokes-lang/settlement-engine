/**
 * legal/PrivacyPage.jsx — /privacy. Describes the ACTUAL data model: cookieless
 * essential telemetry, the anonymous research-structure tier (consent model v2,
 * opt-out and silent), what is never collected, and how to control or delete
 * your data. Not yet reviewed legal text (see the under-review banner).
 */
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-privacy.css';
import '../../styles/legalPages.css';
import LegalPage, { LegalSection, LegalP, LegalList, LegalLink } from './LegalPage.jsx';
import { supportMailto } from '../../copy/support.js';
import { FREE_SAVE_LIMIT } from '../../config/tierFacts.js';

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      subtitle="What SettlementForge collects, what it never collects, and how you stay in control."
    >
      <LegalSection heading="What we collect" id="privacy-collect">
        <LegalP>
          We keep data collection deliberately small and honest:
        </LegalP>
        <LegalList items={[
          'Account data: if you register, your email address and account settings; the names and picture you enter or your sign-in provider passes on; a public author name, shown on what you share; and an account number. Recovery answers are stored so you can regain access.',
          'Operator communications: service notices and announcements sent to your Account, plus whether you opened or dismissed them in the product. Direct notices are addressed to your account; broadcasts are one shared operator record.',
          'Consent history: when you change a privacy setting, we keep the setting changed, its prior and new values, and the time of the change as a compliance record.',
          'Essential product telemetry: cookieless usage events that keep the app working and let us find and fix problems. They are tied to a random token kept in your browser and, when you are signed in, to a pseudonymous id linked to your account. Each carries a session id and a country code, and a short summary of a settlement you generate or save (its size, prosperity and counts). Your IP address is used to limit abuse and is not stored with the events. This is on by default and turns off if your browser sends Do Not Track, or if you opt out.',
          'Research structure: structural snapshots of generated settlements, with the seed that generates them, stored under the same pseudonymous id, that help improve the generator. This tier is off by default (opt-in) and reversible at any time.',
        ]} />
      </LegalSection>

      <LegalSection heading="What we never collect" id="privacy-never">
        <LegalP>
          Telemetry never includes your private campaign text, NPC secrets, or
          personal notes. What you save to your account is stored so that you can
          open it again. When you use an AI feature, the content it works on is
          sent to the AI provider that writes the result. The research tier captures a settlement’s structure and its
          seed, never your own names, prose, or secrets. Generation seeds and private configuration are
          not shown on shared or gallery pages. We do not sell your
          personal data; if you opt in to anonymous market research, aggregate
          structural statistics may be shared or licensed to the worldbuilding
          market: never your names, prose, seeds, or campaign content, and never
          anything tied to you.
        </LegalP>
        <LegalP>
          We do not place tracking pixels in the notices and announcements we
          email you, and we do not measure whether you open them. Emails about
          signing in (confirming your address, a sign-in link, a password reset)
          may record whether they were opened. Message receipts may be created when a notice reaches Account Messages or its
          email courier. An in-product read is recorded only when you open that
          message’s detail. These are service records, not product analytics.
          Message bodies never enter analytics.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Your consent and control" id="privacy-consent">
        <LegalP>
          Telemetry consent has four plain-language settings in Account then
          Privacy and data: essential product telemetry, the research
          contribution, an opt-in anonymous market-research tier, and a reserved
          AI-prose research tier that is off and collects nothing today. The
          research contribution is off by default. The market-research tier is off by
          default and covers aggregate, anonymous structure only. You can change
          any of these there whenever you like, and your choice is remembered.
          Each signed-in change also creates a durable consent-history record so
          the basis for the setting can be audited without relying on analytics.
        </LegalP>
        <LegalP>
          If your browser sends a Do Not Track signal, we honor it as a full
          opt-out of all telemetry, including the essential tier, regardless of
          these toggles. Every research snapshot is stamped with the version of
          the consent model it was captured under, so its basis is auditable.
        </LegalP>
        <LegalP>
          Crash reports are separate: when the app fails it sends the error, the
          page’s address, your browser’s name and the settlement’s seed, and a
          hashed IP address is kept with it for 30 days.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Messages and email" id="privacy-messages">
        <LegalP>
          Account Messages is the source of truth for communications from
          SettlementForge. Service messages, such as security, policy, account, or
          moderation notices, appear there and may also be sent to your account
          email even if you turn off marketing email. Announcements always appear
          in Account Messages, but are emailed only after you explicitly opt in to
          Product updates. Every announcement email includes an unsubscribe link.
        </LegalP>
        <LegalP>
          Messages are one-way. If you reply, SettlementForge opens the existing
          support-ticket flow and links it to the message; it does not create a
          second private-messaging system.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Payments" id="privacy-payments">
        <LegalP>
          Purchases and subscriptions are processed by Stripe. Your card details
          go to Stripe, not to us. We store the record of what you bought, the
          entitlement it granted, and the ids that link your account to Stripe’s
          records, so we can honor it.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Cookies and local storage" id="privacy-cookies">
        <LegalP>
          Our analytics are cookieless. We use your browser’s local storage to
          keep you signed in, to remember settings such as your telemetry
          choices, to hold work you have not saved to an account, and to keep a
          random device token with the usage events waiting to be sent. When you are signed in, your consent settings are also mirrored
          to your account so an opt-out follows you across devices.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Deleting your data" id="privacy-deletion">
        <LegalP>
          You can delete settlements and unpublish shared content from your
          account at any time; that removes them immediately. Your Account data
          export includes messages received, their in-product receipts, and your
          consent-change history. To request deletion of your account, use Account
          then Data and privacy (or contact support). After a
          short grace window your sign-in is removed, billing stops, your email
          address and display name are removed, and the profile is locked. Your
          other profile details (the names and picture you entered or your
          sign-in provider passed on, and your account number) stay on the
          locked profile. Deleting your account does not delete your saved
          settlements, maps and campaigns, and does not unpublish what you have
          shared: delete and unpublish those first. The locked profile can never
          be signed into or written to again. Some records required to
          meet legal or tax obligations, such as payment receipts, may be
          retained for the period the law requires. Deletion removes your direct
          notices, message receipts, and consent history; shared broadcast records
          remain as operator records without a receipt tied to you.
        </LegalP>
        <LegalP>
          If a paid plan lapses, every save is frozen and you can reactivate up to {FREE_SAVE_LIMIT} of
          them; the rest enter a three-month retention window. Export or delete them during
          that window, or resubscribe to keep them; when the window ends they are
          permanently cleared. A settlement whose PDF you bought is kept.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Services we use" id="privacy-services">
        <LegalP>
          Stripe takes payments. Our hosting and database providers run the site
          and store your account. When you use an AI feature, the content it
          works on goes to the provider that writes the result (Anthropic or
          OpenAI). Our email provider sends our email. Cloudflare checks sign-ups
          for automated abuse.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Changes" id="privacy-changes">
        <LegalP>
          We may update this policy as the product changes. Substantive changes
          bump the version stamped at the top of this page.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Contact" id="privacy-contact">
        <LegalP>
          Questions about your privacy or a deletion request? Reach us at{' '}
          <LegalLink href={supportMailto('Privacy question')}>our support inbox</LegalLink>.
        </LegalP>
      </LegalSection>
    </LegalPage>
  );
}
