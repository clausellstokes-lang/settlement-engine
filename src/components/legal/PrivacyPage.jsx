/**
 * legal/PrivacyPage.jsx — /privacy. Describes the ACTUAL data model: usage events
 * without cookies, the two kinds of research (consent model v4, each on until it is
 * turned off, and neither without an account), what is never collected, and how to control or delete your data. Not
 * yet reviewed legal text (see the note under the head).
 */
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-privacy.css';
import '../../styles/legalPages.css';
import LegalPage, { LegalSection, LegalP, LegalList, LegalLink } from './LegalPage.jsx';
import { supportMailto } from '../../copy/support.js';
import { FREE_SAVE_LIMIT } from '../../config/tierFacts.js';
import { RETENTION_MONTHS } from '../../config/entitlementLadder.js';
import { humanCheckOn } from '../../lib/humanCheck.js';
import { engineRemoteOpen } from '../../lib/engineRemote.js';

/** The days before a deletion asked for is carried out: the default of the server's own setting of this name
 *  (supabase/functions/account-actions), held to it by tests/components/privacyPolicyParity.test.js. */
const DELETION_GRACE_DAYS = 7;

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy policy"
      subtitle="What SettlementForge keeps about you and why, what it leaves out, and how you change or end it."
    >
      <LegalSection heading="Your account and your work" short="Account and work" id="privacy-collect">
        <LegalP>
          We deliberately collect little. If you create an account, we keep:
        </LegalP>
        <LegalList items={[
          'Your email address and your account settings.',
          'The names and picture you enter, or that your sign-in provider passes on.',
          'A public name, which other people see.',
          'An account ID.',
          'Your recovery answers, as one-way codes, so that you can get back in.',
        ]} />
        <LegalP>
          Your public name is seen by everyone: on what you share, on your comments, and on a page of your own
          in the Gallery. Every account has that page, even with nothing shared. A picture you upload stands
          beside your name on the settlements you share in the Gallery. You can change both under “Profile” in
          your account.
        </LegalP>
        <LegalP>
          The first hundred accounts are also shown to every visitor, by public name and picture, on the page
          called “The First Hundred”.
        </LegalP>
        {/* Only where the server forges (lib/engineRemote.js); its record of each forging stands with the crash reports below. */}
        {engineRemoteOpen() && (
          <LegalP>
            Settlements are forged on our server. When you forge, your choices go there, with the seed and any name
            you typed. When you regenerate the people or the history of a draft, the whole draft goes there. When
            you change what a settlement is, such as its size, terrain, resources, institutions, trade goods,
            crises or ruler, the whole settlement goes there, with the names, people and rumours you have written
            into it. The server sends the result back and keeps no copy.
          </LegalP>
        )}
        <LegalP>
          What you save to your account is stored so that you can open it again. What you share leaves out a
          settlement’s seed, the code it was forged from, and its private settings.
        </LegalP>
        <LegalP>
          We also keep versions of each settlement you save, and its Chronicle. A version is a copy. One is made every
          day at 9 a.m. Eastern if the settlement has changed since the last one, one each time you take a
          snapshot, and two with each enhancement, from before and from after. Each is deleted after 30 days. The
          Chronicle lists every change you make, with what stood there before, for as long as the settlement does.
          So what you remove from a settlement stays in them. On the site, only you can open them.
        </LegalP>
        <LegalP>
          Pictures you send to Support are kept with your ticket until your account is deleted. Only you and Support
          can open them. If a message fails to send, its pictures are deleted after about a day.
        </LegalP>
      </LegalSection>

      <LegalSection heading="How you use the site" short="Usage" id="privacy-usage">
        <LegalP>
          We record which features are used and where people get stuck. That includes which pages you open and
          for how many seconds each is in sight, how long a step takes, and whether it works. Each such record is a usage event;
          together they keep the site working and let us find and fix problems.
        </LegalP>
        <LegalP>
          Each event is tied to a random code kept in your browser. When you are signed in, it may also be tied
          to an ID that is linked to your account without naming you.
        </LegalP>
        <LegalP>
          An event carries its time, an ID for the visit and a country code. It also says whether you are signed in and on
          which plan, whether you use a phone, a tablet or a computer, and which browser. At the start of a
          visit, an event also says how many days ago your last visit was, and on which kind of page you came in.
        </LegalP>
        <LegalP>
          When you forge, change, save, enhance or export a settlement, the event also carries a summary of it, or
          a part of one: its size, age, culture, terrain, trade route, magic, regional threat, crises and
          prosperity, how its main measures, its prices and its powers stand, what its priorities lean towards, and
          counts, such as the number of its people. The summary names no place and no person, and holds nothing you
          wrote. Some events also carry the settlement’s ID, or a code made from its seed, so that we can tell which
          of them belong together.
        </LegalP>
        <LegalP>
          When you forge, an event also says which settings you chose yourself and which you left to the forge.
          When you change a settlement, it says what you changed, which of our suggested lines you were shown,
          which you tried and which you kept, and which names from our own lists, such as an institution or a
          trade good, you added or removed. Each is sent as a short code. If you used words of your own, the event
          says only that you did.
        </LegalP>
        <LegalP>
          An event can also say that you commented, liked, reported or shared something, or sent a private
          message. It can say that you blocked or unblocked someone, wrote to Support, or changed something in your
          account. It never holds the words or the names.
        </LegalP>
        <LegalP>
          Usage events are deleted after 90 days. The totals made from them are kept: they count actions and
          point to nobody.
        </LegalP>
        <LegalP>
          Your IP address is used to limit abuse. It is kept for that for about a month at most, and is not
          stored with the events.
        </LegalP>
        <LegalP>
          Separately, we count the views of each shared settlement, one a day for each visitor. To tell a second
          look from a new visitor, we keep a note for that day: your account or, without one, a one-way code made
          from your IP address. It is deleted the next day.
        </LegalP>
      </LegalSection>

      <LegalSection heading="What you can turn on and off" short="Your choices" id="privacy-consent">
        <LegalP>
          Three switches on your <LegalLink href="/account">Account page</LegalLink>, under “Data and privacy”,
          control these events and our research. You can change them whenever you like, once you are signed in.
          Without an account, your browser’s Do Not Track signal turns the events off, and neither research runs.
        </LegalP>
        <LegalList items={[
          '“Product analytics” is on until you turn it off. It records the usage events above.',
          '“Forge research” is on until you turn it off. It records the structure of settlements you forge, each with its seed, to help us improve the simulator. These records are kept under the same ID as the events, and never hold your own names, prose or secrets.',
          '“Market research” is on until you turn it off. Combined, anonymous statistics on which kinds of settlement people make, and which settings they choose, may be shared with the worldbuilding market or licensed to it. They never hold your names, prose, seeds or campaign content, or anything tied to you.',
        ]} />
        <LegalP>
          On an account older than version 3 of this policy, both kinds of research are off until you turn them on.
        </LegalP>
        <LegalP>
          If your browser sends a Do Not Track signal, we honour it in full: no usage events and no research,
          whatever the switches say.
        </LegalP>
        <LegalP>
          Your choices are remembered. When you are signed in, your account keeps them too, so that an opt-out
          follows you to your other devices.
        </LegalP>
        <LegalP>
          Your account also keeps each change you make to these switches, as your consent history: which switch,
          its old and new setting, and the time. It is a lasting record, kept with your account, so that what
          you chose can be shown and checked without relying on analytics.
        </LegalP>
        <LegalP>
          Crash reports are separate, and neither the switches nor Do Not Track stops them. When the site fails,
          it sends the error, the page’s address, your browser and system with their versions, and the settlement’s seed. While “Product
          analytics” is on, it also sends the ID of your visit. A one-way code made from your IP address is kept
          with the report for 30 days.
        </LegalP>
        {engineRemoteOpen() && (
          <LegalP>
            Our server’s own record of each forging, regeneration and change worked out there is separate as well,
            and nothing here stops it. It holds the time, which of these it was, the version of the forge, how long
            the server took, whether it worked, and a one-way code made from your account or, without one, from
            your IP address. We use it to see what the forge costs and to look into abuse. It holds nothing of the
            settlement, and is deleted after 90 days.
          </LegalP>
        )}
      </LegalSection>

      <LegalSection heading="What usage and research leave out, and what we do not sell" short="What stays out" id="privacy-never">
        <LegalP>
          Usage events and research never include your private campaign text, your NPCs’ secrets, your personal
          notes or your private messages. We do not sell your personal data.
        </LegalP>
      </LegalSection>

      <LegalSection heading="What goes to an AI" short="AI" id="privacy-ai">
        <LegalP>
          When you use an AI feature, such as enhancement, the content it works on goes to Anthropic, whose AI
          writes the result.
        </LegalP>
        <LegalP>
          What you write under “Enhancement”, in a settlement’s “GM’s Tab”, goes with every enhancement of it. Your GM
          notes are never sent.
        </LegalP>
        <LegalP>
          Each enhancement keeps a copy of the settlement as it was sent and as it came back, for its two PDFs,
          until the settlement or the account is deleted. It also keeps two versions of the settlement, from before
          and from after, for 30 days like every other version.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Who else handles your data" short="Other companies" id="privacy-services">
        <LegalP>
          Other companies do some of the work:
        </LegalP>
        <LegalList items={[
          'Our hosting and database providers run the site and store your account.',
          'Stripe processes purchases and subscriptions.',
          // Only where the check is on (lib/humanCheck.js). It stands in these forms and nowhere else.
          ...(humanCheckOn() ? ['Cloudflare checks that a person, not a program, is signing up, signing in, asking for a sign-in or reset link, or confirming a password. When such a form opens, your browser contacts Cloudflare, which receives your IP address and technical details about your browser.'] : []),
          'Our email provider sends our email.',
        ]} />
      </LegalSection>

      <LegalSection heading="Messages and email" id="privacy-messages">
        <LegalP>
          “Messages”, in your account, holds what SettlementForge writes to you, your private messages, the
          replies to your comments and the comments that name you. From us come service messages, such as notices
          about security, policy, your account or moderation, and every announcement. A few emails do not appear
          there, such as the welcome and the one that tells you Support has answered.
        </LegalP>
        <LegalP>
          Announcements are emailed only after you have turned on “Product updates” yourself, and every such
          email has a link to unsubscribe. Service messages may be emailed to you whether that setting is on or
          off.
        </LegalP>
        <LegalP>
          We put no tracking pixels in the notices and announcements we email you, and we do not measure whether
          you open them. Emails about signing in (confirming your address, a sign-in link, a password reset) may
          record whether they were opened.
        </LegalP>
        <LegalP>
          We keep each message we send you, even after you delete it there, and whether you opened, archived or
          deleted it. It counts as read when you open it there, mark it read or delete it. We may also note when
          a message reaches your account or our email provider: that note is its receipt.
        </LegalP>
        <LegalP>
          A notice to you alone is kept with your account; one to everyone is kept once, as a shared record. All
          of these are service records, not product analytics, and what a message says never enters analytics.
        </LegalP>
        <LegalP>
          Our messages go one way. If you reply to one, your reply opens a ticket with Support, linked to the
          message.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Private messages" id="privacy-private-messages">
        <LegalP>
          With an account you can write to other people here, and they can write to you, under “Messages” in
          your account. “Who can write to you”, on the same page, is set to “Anyone” until you change it.
        </LegalP>
        <LegalP>
          While it is set to “Anyone”, people can find you by your public name or your account ID, and your page
          in the Gallery shows “Write a message”. Someone who finds you by your public name can send you one
          message, and no other until you answer. While it is set to “People with my account ID”, only someone
          who has that ID can find you. Whoever finds you sees your public name. While it is set to “No one”,
          nobody can find you or write to you there, and you cannot write to anyone. SettlementForge can still
          write to you.
        </LegalP>
        <LegalP>
          We keep each private message, who wrote it, who received it, and when. We also note which ones you have
          read, and do not tell the other person. If you delete a conversation, your copy goes and the other
          person keeps theirs. Once you have both deleted it, its words are removed, and only who wrote to whom,
          and when, is kept.
        </LegalP>
        <LegalP>
          Whoever receives a message can forward it, with the public name of the person who wrote it. That copy
          stays when the first one is deleted.
        </LegalP>
        <LegalP>
          Staff read a private message in two cases only. The first is when someone reports it: staff can then
          read it, with any message forwarded in it, and the report keeps a copy until your account or the
          writer’s is deleted.
        </LegalP>
        <LegalP>
          The second is when someone sends the same message three times to one person, or to five people who have
          not answered, within a day. An automatic check then opens a ticket with Support in the sender’s name,
          with a copy of the message in it and of any message forwarded in it, and the sender cannot send
          private messages until the ticket is resolved. The copy is deleted when the ticket ends, or when the
          account of the person who wrote the words is deleted.
        </LegalP>
        <LegalP>
          None of your private messages goes to an AI. They are stored on our server and are not end-to-end
          encrypted. Another automatic check refuses a message with certain abusive words before it is sent.
        </LegalP>
        <LegalP>
          You can block a person. Neither of you can then write to the other, and they are not told that you
          blocked them.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Payments" id="privacy-payments">
        <LegalP>
          Your card details go to Stripe, not to us. We keep a record of what you bought, what it entitles you
          to, and the IDs that link your account to Stripe’s records, so that we can honour it.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Cookies and your browser" short="Cookies" id="privacy-cookies">
        <LegalP>
          Our analytics use no cookies. The site keeps these in your browser:
        </LegalP>
        <LegalList items={[
          'Your sign-in, so that you stay signed in.',
          'Your settings, such as your choices on usage and research, and the notices you have already seen.',
          'The time of your last visit and, without an account, how often you forged that day.',
          'Without an account, also a note that you have forged here before.',
          'Without an account, a settlement you have not saved, until you leave its page or close the tab.',
          'A settlement whose saving was interrupted, for up to 24 hours.',
          'Changes to your saved work that have not reached our server yet, until they do, even after you sign out.',
          'Your campaigns, which stay there after you sign out, until you clear this site’s data in your browser.',
          'A dossier you are buying without an account: for up to 24 hours before you pay, and once paid until you move on from the page you return to. The proof of purchase stays for 14 days.',
          'The random code, and the usage events waiting to be sent.',
          'Until you close the tab, the ID of your visit, and what you were about to do when you were asked to sign in or pay.',
        ]} />
      </LegalSection>

      <LegalSection heading="A copy of your data, and deleting it" short="Copying and deleting" id="privacy-export">
        <LegalP>
          If you want a copy of the data we keep about you,{' '}
          <LegalLink href={supportMailto('Privacy question')}>email Support</LegalLink> from your account’s address. You
          get it within a month, at no charge.
        </LegalP>
        <LegalP>
          At any time you can delete a settlement in your Library, or take a shared one down with “Stop sharing”
          on its own page. A shared map or campaign comes down on your Account page. What you delete or take
          down closes at once. The versions and the Chronicle of a settlement are deleted with it.
        </LegalP>
        <LegalP>
          The preview that other sites and apps show under its link, with its name, your public name, its picture
          and a few words about it, may stay for up to two days more, and longer where an app keeps a copy of its
          own. A copy you let others import stays theirs. The file of a picture you uploaded for a map stays in our
          storage until you ask Support to remove it.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Deleting your account" id="privacy-deletion">
        <LegalP>
          Your saved settlements, maps and campaigns are not deleted with your account, and what you have shared
          stays shared under your public name. Delete them, and stop the sharing, first. If you do not want your
          public name and picture to stay as they are, change them too, under “Profile”.
        </LegalP>
        <LegalP>
          Then ask for the deletion on your Account page, under “Data and privacy”, or write to Support. Private
          messages stop, both ways, as soon as you ask on your Account page or Support has recorded your
          request.
        </LegalP>
        <LegalP>
          After {DELETION_GRACE_DAYS} days, billing stops, and your sign-in, email address and display name are
          removed. The notices sent to you alone, your message receipts, your consent history, the versions and
          Chronicles of your settlements, the pictures you sent to Support, and the usage events tied to your
          account go too. The totals made from
          those events stay. The profile is locked, and can never be signed in to or changed again.
        </LegalP>
        <LegalP>
          Every private conversation you had is deleted as well, for the other person too, and so is each copy of
          your messages that someone forwarded.
        </LegalP>
        <LegalP>
          Some things stay, among them:
        </LegalP>
        <LegalList items={[
          'On the locked profile, the other names and the picture you entered or your sign-in provider passed on, and your account ID.',
          'Your comments, under your public name, your likes and reactions, and your reports of what others shared or commented.',
          'Your tickets to Support, with the email address they came from.',
          'The record of your purchases and credits, and the codes made from your recovery answers.',
          'The notices sent to everyone, as shared records with no receipt tied to you.',
          'Some records needed to meet legal or tax obligations, such as payment receipts, which may be kept for the period the law requires.',
        ]} />
      </LegalSection>

      <LegalSection heading="If a paid plan ends" short="When plans end" id="privacy-lapse">
        <LegalP>
          Every settlement you have saved is then frozen, and you can reactivate up to {FREE_SAVE_LIMIT} of
          them. The rest are kept for {RETENTION_MONTHS} months: export each as a PDF in that time, or subscribe
          again to keep them. After that they are permanently deleted, except a settlement whose PDF you bought, which is
          kept. Your campaigns are frozen as well, and are deleted after the same {RETENTION_MONTHS} months
          unless you subscribe again.
        </LegalP>
      </LegalSection>

      <LegalSection heading="What may change" id="privacy-changes">
        <LegalP>
          We may update this policy as the site changes. A change of substance raises the version number at the
          top of this page.
        </LegalP>
      </LegalSection>

      <LegalSection heading="Questions" id="privacy-contact">
        <LegalP>
          If you have a question about your privacy, or want your account deleted,{' '}
          <LegalLink href={supportMailto('Privacy question')}>email Support</LegalLink>.
        </LegalP>
      </LegalSection>
    </LegalPage>
  );
}
