# The Account page, fourth part: the two traces, and the rest of the page

SITE-WORDS 8, 2026-12-06. The product read on the release's join, commit 582b51b569 (`git show 582b51b569:<path>`).
Nothing here is applied. Every changed line is the owner's to veto. CONFIRMED means read in the code at the file and
line named; the rest is PLAUSIBLE and says so. A row marked "ruled by message" has its new line and its particulars
in the seat's final message, not here (rule 13). Lines are of 582b51b569. Every line this seat looked for at the line
number SITE-WORDS 6 gave (209acefc40) was found at the same number on the join, except where a row says it moved.

The form is `PAGE-account-3.md`'s. Marks: kept, changed, cut, NEW, by message, door, defect, listed. A changed line
carries its kind: (a) printed by this page today; (b) printed by another page today, named; (c) new words.

## 0. Where this seat stopped

DONE: part 1 (both traces); part 2, the whole rest of the page in page order; part 3 for every row tabled.
Found beyond the brief's list and tabled: the Security section's first component (`AccountSecuritySection.jsx`) and
the product-defaults block of Preferences (`AccountPreferencesSection.jsx`). Not re-tabled, with where they are:
the Account FAQ (`PAGE-guide-2.md`, section 3); `FounderTile` on the Subscription section (Pricing's component,
`PLEDGES.md` rows HC9, HC10); the error `Profile update failed` (`PAGE-account-2.md`, row E1); the export error
(`PAGE-account-2.md`, row D9); the recovery copy keys (`PAGE-account-3.md`, rows SQ1 to SQ10); the security
question texts (the register's, `PAGE-account.md`, PLAUSIBLE).

## 1. The traces owed

| Trace | Result | Proof |
|---|---|---|
| ID7, `src/components/account/AccountIdentitySection.jsx:322-325` (not moved) | ruled by message | ruled by message. The doors' census leaves the line (its row 55, cure L) |
| `errors.prefSave`, `src/copy/en.js:1172`: "That preference didn’t save. Try once more." | CONFIRMED, THE LINE HOLDS, kept | it prints only when a switch's write fails, and the code then sets that switch back to its earlier state (`src/components/account/AccountEmailPreferencesSection.jsx:131-142`, `prefs: { ..., [category]: !next }`). The switch on the screen shows what happened; the line says what to do |

## 2. The rest of the page, in page order

### 2.1 Profile (`src/components/account/AccountProfileSection.jsx`; the name's errors, `src/components/AccountPage.jsx:165-206`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| PS1 | `:71` | Profile | 1 | the same | 1 | kept | |
| PS2 | `:98`, `:113`, `:121`, `:134`; `en.js:1018` | Display name; Save name; Cancel editing; Edit name; Set display name | 11 | the same | 11 | kept | |
| PS3 | `:177` | AI model preference | 3 | the same | 3 | kept | names AI (rule B.3). The model list is the config's (`src/config/pricing.js:151`), not tabled |
| PS4 | `:205` | Saving...; Saved; Save profile | 4 | the same | 4 | kept | |
| PS5 | `en.js:1245` (`errors.civilityName`, shown at `AccountPage.jsx:173-174`) | That name can’t be used here. Think this is wrong? Feedback & support. | 12 | That name can’t be used here. If you think this is wrong, write to Customer Support. | 15 | changed (b) | the desk's printed name is "Customer Support" (`AccountSupportSection.jsx:26`; RULED-3, FQ14); the question form is W6. The name is not saved and nothing else happens (`AccountPage.jsx:172-176`, CONFIRMED) |
| PS6 | `en.js:1238` (`errors.namingFail`, `AccountPage.jsx:202`) | That name could not be saved. Try again in a moment. | 11 | the same | 11 | kept | says what happened and what to do. CONFIRMED: the editor stays open with the name in it (`:180-203`) |

The founder's two blocks:

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| FC1 | `FounderCreditToggle.jsx:67`, `:69` | List my name in the founders credits | 7 | the same | 7 | kept | |
| FC2 | `FounderCreditToggle.jsx:72` | Your public gallery name appears in the credits on the About page. | 12 | the same | 12 | kept | CONFIRMED: the roll returns the public name of founders who chose this switch (`supabase/migrations/170_founders_roll.sql:92-114`), printed on About (`src/components/howto/AboutManifesto.jsx:393`). Where it sits after About's fold (`RULED-4.md`, section 2): PLAUSIBLE |
| FB1 | `FounderChairBio.jsx:108`, `:115` | Your line in the Founders’ Hall | 6 | the same | 6 | kept | |
| FB2 | `FounderChairBio.jsx:110-111` | Optional. It appears on your chair’s plate, under the same display consent as your name. Leave it empty and the chair speaks for itself. | 24 | Optional. It appears on your chair’s plate, under the same display consent as your name. | 15 | changed (a) | a figure of speech (rule 6). UNPROVEN: the Hall's reader is not in the tree, so where the line appears and under which consent is not read |
| FB3 | `FounderChairBio.jsx:39-40` | A little more, please: at least {20} characters.; A plate is not a blog: keep this under {600} characters. | 19 | Write at least {20} characters.; Keep this under {600} characters. | 10 | changed (c) | W8; W1 and a figure. The figures CONFIRMED (`src/lib/foundersHall.js:342-343`) |
| FB4 | `FounderChairBio.jsx:41` | That wording can’t be used here. Think this is wrong? Feedback & support. | 12 | That wording can’t be used here. If you think this is wrong, write to Customer Support. | 15 | changed (b) | as PS5. PLAUSIBLE that it never prints: the guard passed in is null (`foundersHall.js:392`) |
| FB5 | `FounderChairBio.jsx:135` | Save your line; Saved | 4 | the same | 4 | kept | |

THE WHOLE BIO BLOCK IS DORMANT: its column and its server function (`founder_bio`, `set_founder_chair_bio`) are
not under `supabase/` on the join (searched), and the block hides itself when its read fails. Rows FB1 to FB5 print
only when the chair schema ships. CONFIRMED by search; that it is hidden on the live site: PLAUSIBLE.

### 2.2 Security (`src/components/account/AccountSecuritySection.jsx`, then `AccountRecoveryQuestionsSection.jsx`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| SE1 | `:226` | Login and security | 3 | the same | 3 | kept | |
| SE2 | `:239-242` | Password; Change password; Reset via email instead; Reset email sent | 11 | the same | 11 | kept | |
| SE3 | `:249-259` | Current password; New password (8+ characters); Confirm new password | 9 | the same | 9 | kept | CONFIRMED: the eight (`:140`) |
| SE4 | `:265-268`; `:234` | Update password; Cancel; Your password has been updated. | 8 | the same | 8 | kept | |
| SE5 | `:272` | For your security we re-check your current password before changing it. | 12 | Your current password is checked before it is changed. | 9 | changed (c) | W3 ("for your security"). CONFIRMED: `src/lib/authSecurity.js:86-87` |
| SE6 | `:158`, `:175` | Could not update your password. Please try again.; Could not send the reset email. Please try again. | 17 | the same | 17 | kept | each says what happened and what to do |
| SE7 | `:192`, `:206` | Could not link this provider.; Could not unlink this provider. | 10 | the same | 10 | kept | |
| SE8 | `:281`, `:284`, `:306` | Linked accounts; Sign in with any connected provider. You must keep at least one method connected.; (the title on a disabled Unlink) You must keep at least one method connected | 25 | the same | 25 | kept | CONFIRMED: Unlink is disabled when one method is left (`:221`, `:303-306`) |
| SE9 | `:31-34`, `:297-316` | Google; Discord; Email & password; Connected; Unlink; Link | 8 | the same | 8 | kept | |
| SE10 | `:322` | Email & password is connected. You can also sign in with a one-time magic link from the sign-in screen. | 19 | Email & password is connected. You can also ask the sign-in screen to email you a sign-in link. | 19 | changed (b) | the sign-in panel's own name is "Email me a sign-in link" (`PAGE-account.md`, `AuthPanel.jsx`); two names for one thing |
| SE11 | `:333-342` | Two-factor authentication; Coming soon; Add an authenticator-app code on top of your password. We will let you know when it is ready.; Set up (disabled; its accessible name: Two-factor authentication coming soon) | 31 | ~~the block~~ | 0 | cut, the owner's | rule C: "Coming soon", "We will let you know". The button is disabled and does nothing (`:341`). Removing the block is a builder's change |
| SE12 | `:353` | This device | 2 | the same | 2 | kept | |
| SE13 | `:359-360` | Your account allows one active session at a time. Signing in on another device signs this one out. Lost a device? Sign out everywhere to revoke every session. | 27 | Your account allows one active session at a time. Signing in on another device signs this one out. If you lose a device, press Sign out everywhere. | 27 | changed (c) | the question form; "revoke" is the trade's word. CONFIRMED: the last sign-in claims the account (`src/lib/sessionClient.js:13-25`) |
| SE14 | `:364` | Sign out all | 3 | Sign out everywhere | 3 | changed (a) | the line above names the button "Sign out everywhere"; the code calls it so (`:211-214`) |
| RQ1 | `AccountRecoveryQuestionsSection.jsx:149` | Loading… | 1 | the same | 1 | kept | |
| RQ2 | `:66-70` with `en.js` `statusNotSet` | (when the read fails) You have not set any recovery questions yet. | 9 | (when the read fails) Your recovery questions did not load. Reload the page to try again. | 12 | NEW (c), defect | a failed read sets the list to empty, and the page then says no questions are set, which it does not know (`:67-69`, CONFIRMED). Printing the new line in that case is a builder's condition. SQ8's own line stays for the true case |

### 2.3 Subscription (`src/components/account/AccountSubscriptionSection.jsx`; `src/copy/en.js:1019-1025`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| SB1 | `en.js:1019` | Subscription & Credits | 3 | Subscription and credits | 3 | changed (a) | W11. Three names lead here (roadmap 4.H2): the owner's to weigh |
| SB2 | `en.js:1021-1024` | Current Tier; Narrative Credits; Saved Settlements; Full Access | 8 | Current tier; Narrative credits; Saved settlements; Full access | 8 | changed (a) | W11 |
| SB3 | `:90-91` | Cartographer unlocks: unlimited saves, neighbours, custom content, and unlimited PDF/JSON export. | 12 | door | | door, not in the census | custom content (the custom content page, "Under development"), `AccountSubscriptionSection.jsx:91`. No new wording. The rest CONFIRMED (`src/config/pricing.js:271`, `:274-276`) |
| SB4 | `:118-120` | Try Narrate. Turn this town's data into table-ready prose. First credit free. | 13 | Try Narrate. Turn this town's data into table-ready prose. Your first narration is free. | 15 | changed (b) | the term as the Terms say it (`src/components/legal/TermsPage.jsx:166-167`; RULED-5, R2, CONFIRMED). PLAUSIBLE: the footer prints at a balance of 0 (`:110`) without asking whether the free narration was used (RULED-5, section 7) |
| SB5 | `:136-138` | {n} inactive retained | 3 | the same | 3 | kept | |
| SB6 | `:155-157` | Saves full. / One save left. Cartographer = unlimited saves. | 7 | Saves full. / One save left. Cartographer has unlimited saves. | 7 | changed (a) | "=" in a sentence (A8). CONFIRMED: `pricing.js:271` |
| SB7 | `:176`; `AvailableAtLaunchPill.jsx:17` | See Cartographer; Available at launch | 5 | the same | 5 | kept, listed | the pill is the launch gate's, site-wide; a future (rule C) the owner has seen named (`SIGNS-landing.md`, row 8). Not reworded here |
| SB8 | `:186` | Opening portal...; Manage subscription | 4 | the same | 4 | kept | |
| SB9 | `en.js:1025` | Purchase Credits (Volume Discounts) | 4 | Buy credits | 2 | changed (c) | W11; W3 sales jargon. Each pack shows its own discount (`:243-246`) |
| SB10 | `:249-251` | {n} credits {price} | 2 | the same | 2 | kept | |

Past purchases (`AccountPurchaseHistoryPanel.jsx`; `src/lib/purchaseHistory.js`):

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| PH1 | `:76`, `:78`, `:81` | Past purchases; Loading your purchases…; No purchases yet. | 8 | the same | 8 | kept | |
| PH2 | `:81` | Couldn't load your purchases just now. | 6 | Your purchases did not load. Reload the page to try again. | 11 | changed (c) | an error says what to do; the panel has no retry (`:39-55`, CONFIRMED) |
| PH3 | `:94-97`; status words | Date; Item; Amount; Receipt; refunded; disputed; reversed | 7 | the same | 7 | kept | |
| PH4 | `purchaseHistory.js:26-41` | AI credits; Founder Lifetime seat; Dossier export; Cartographer subscription; Cartographer renewal; Surveyor subscription; Surveyor renewal; AI credit auto-reload; Founder seat transfer; Seat transfer payout; Refund; Purchase | 24 | the same | 24 | kept, listed | a record of what was bought keeps its name (rule C.7). FOR THE OWNER: "AI credits" here and "Narrative credits" on the card (SB2); "Dossier export" here, "export bundle" in PR1, "PDF" in the config (RULED-5, section 7) |
| PH5 | `:153` | Loading…; Show earlier | 3 | the same | 3 | kept | DEFECT, no words: a failed "Show earlier" sets the error flag, which prints nothing while rows are shown (`:63-64`, `:79-81`) |

Automatic credit reload (`AccountAutoReloadPanel.jsx`):

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| AR1 | `:115`, `:127` | Automatic credit reload; Enable auto-reload | 5 | the same | 5 | kept | |
| AR2 | `:121-123` | When your balance falls below the threshold we top it back up to your target and charge your saved card. Off by default. To save or change a card, buy a credit pack with the “save my card” box checked, or use the billing portal above. | 43 | When your balance falls below the threshold, it is topped up to your target and your saved card is charged. Off by default. To save or change a card, buy a credit pack with “Save my card” checked. | 37 | changed (a) | "the billing portal above" prints only for a Cartographer subscriber (`AccountSubscriptionSection.jsx:183-189`), so for others it points at nothing. The money line CONFIRMED: `supabase/functions/_shared/autoReload.ts:1-28` (after a spend, below the threshold, the saved card, the monthly cap); off by default (`src/lib/autoReloadClient.js:21`); the box (`src/components/PurchaseModal.jsx:295`) |
| AR3 | `:140`, `:146`, `:152`, `:160` | When balance falls below (credits); Top up to (credits); Monthly spending cap ($); This month so far: ${x} of ${cap}.00 | 23 | the same | 23 | kept | |
| AR4 | `:164` | A reload of {n} credits needs card verification. Buy that pack on-session to complete it. | 15 | the same | 15 | kept, PLAUSIBLE | the next step it names was not traced. "on-session" is the payment processor's word: for the owner |
| AR5 | `:165`, `:106`, `:179` | A reload of {n} credits is in progress.; Could not save auto-reload settings.; Saving…; Save auto-reload | 17 | the same | 17 | kept | |
| AR6 | `:79-81` | (a failed load prints nothing and shows the defaults as if stored) | 0 | Your auto-reload settings did not load. Reload the page to try again. | 12 | NEW (c), defect | CONFIRMED: the catch fills the form with the defaults (`:79-81`). A builder's condition |

The founder's transfer panel (`AccountSeatTransferPanel.jsx:275`, `:282-284`, and its offer and payout lines, which
print only while their switches are on): LISTED, not reworded. The owner abolished transfers on 2026-08-02; a later
server lane retires the panel (`RULED-4.md`, row G9). Nothing a founder was given is taken back here (rule C.7).

The referral and redeem blocks (`ReferralRedeemBlocks.jsx`; `src/copy/en.js:1029-1047`):

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| RF1 | `en.js:1029` | Refer a Friend | 3 | Refer a friend | 3 | changed (a) | W11 |
| RF2 | `en.js:1030` | Share your account ID. When someone subscribes for the first time and names it, you both get a month on us. | 21 | Share your account ID. When someone subscribes for the first time and names it, you each get your next month of Cartographer free. | 23 | changed (c) | "on us" is a sales idiom (W3). The term as the code does it: the referee's first paid invoice qualifies (`supabase/functions/stripe-webhook/index.ts:521-532`), and each party's reward is a 100%-off coupon on one invoice (`:548`, `:551`, `:558-560`) |
| RF3 | `en.js:1031` | Share your account ID. When someone subscribes for the first time and names it, you get 10 credits. | 19 | the same | 19 | kept | CONFIRMED: `stripe-webhook/index.ts:552` |
| RF4 | `en.js:1032-1034` | Copy account ID; Copied; Your account ID is assigned shortly after sign-up. Check back in a moment. | 17 | the same | 17 | kept | |
| RD1 | `en.js:1037` | Redeem a Code | 3 | Redeem a code | 3 | changed (a) | W11 |
| RD2 | `en.js:1038` | Enter a code and we will check it before you pick a purchase. | 12 | Enter a code to check it before you choose a purchase. | 10 | changed (a) | rule C (what we will do); "choose" is the button's word (RD7) |
| RD3 | `en.js:1039-1041` | SFC-XXXXXXXXXXXX; Apply; Checking... | 3 | the same | 3 | kept | |
| RD4 | `en.js:1042` | Code accepted. It will be applied at checkout. | 8 | Code accepted. Choose a purchase to use it. | 8 | changed (c) | rule C. The code travels with the next checkout (`AccountPage.jsx:262`) and a code that fails there gives a notice (`supabase/functions/create-checkout/index.ts:16-23`), so "will be applied" says more |
| RD5 | `en.js:1043`, `:1045` | That code has already been redeemed on this account.; The code could not be checked. Try once more. | 18 | the same | 18 | kept | |
| RD6 | `en.js:1044` | That code is not live. | 5 | That code is not valid. | 5 | changed (c) | "live" is the shop's word; the reply covers unknown, inactive, expired and spent codes alike (`ReferralRedeemBlocks.jsx:172-176`, CONFIRMED) |
| RD7 | `en.js:1046`, `:1047` | Codes cannot be checked in this environment.; Choose a purchase | 10 | the same | 10 | kept | the first PLAUSIBLY never prints on the live site: only where the backend is not set up (`:150-153`) |

### 2.4 Messages (`AccountMessagesSection.jsx`; `OperatorMessagesProvider.jsx`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| MS1 | `:51`, `:63`, `:23`, `:16-18` | Messages; Back to messages; Announcement; Service; Date unavailable | 7 | the same | 7 | kept | |
| MS2 | Provider `:131`, `:141` | Messages could not be loaded. | 5 | Your messages did not load. Press Retry. | 7 | changed (c) | the Retry button sits beside it (`:56`). Prints only when the service sends no message |
| MS3 | Provider `:213`, `:255` | Messages returned an invalid pagination cursor.; More messages could not be loaded. | 12 | Earlier messages did not load. Press Retry. (for both) | 7 | changed (c) | the first is the code's word |
| MS4 | Provider `:310` | This message could not be marked read. | 7 | the same | 7 | kept | |
| MS5 | `:27-29`, `:76` | SettlementForge · Developer team (or Administration, or System notice) | 4 | SettlementForge, Developer team | 3 | changed (a) | A8, the mid dot between two items of meta |
| MS6 | `:84` | Reply via Feedback & support | 4 | Reply in Customer Support | 4 | changed (b) | the section's name (`AccountSupportSection.jsx:26`); the button opens it (`AccountPage.jsx:454-458`) |
| MS7 | `:92` | You have no messages from SettlementForge. | 6 | the same | 6 | kept | |
| MS8 | `:131` | Bringing in earlier messages…; Load more messages | 7 | Loading…; Load more messages | 4 | changed (b) | W8; the page's own word for a load |

### 2.5 Support, with tickets (`AccountSupportSection.jsx`; `AccountTickets.jsx`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| SU1 | `:26`, `:31` | Customer Support; Frequently asked questions | 5 | the same | 5 | kept | a name |
| SU2 | `:34-35` | Most questions are answered below. If none of these solve it, open a ticket and we will follow up here and by email. You can also email us directly at {email}. | 30 | Most questions are answered below. If yours is not, open a ticket. Replies appear here and are sent to you by email. You can also write to {email}. | 28 | changed (a) | rule C ("we will follow up"). CONFIRMED: a reply meant for the user mails its owner (`supabase/functions/admin-actions/index.ts:1806-1828`) and shows in the thread (`AccountTickets.jsx:320-330`) |
| TK1 | `:191-211` | My tickets; Refresh; New ticket; Back to tickets | 8 | the same | 8 | kept | |
| TK2 | `:101` | Failed to load tickets | 4 | Your tickets did not load. Press Refresh. | 7 | changed (c) | an error says what to do |
| TK3 | `:131` | Failed to load thread | 4 | This ticket did not load. Go back to tickets and open it again. | 12 | changed (c) | as TK2. The step PLAUSIBLE |
| TK4 | `:160` | Failed to create ticket | 4 | Your ticket was not created. Try again. | 7 | changed (c) | CONFIRMED: the fields are cleared only on success (`:155`) |
| TK5 | `:175` | Failed to send reply | 4 | Your reply was not sent. Try again. | 7 | changed (c) | that the reply's text stays: PLAUSIBLE |
| TK6 | `:231` | No tickets yet. If the FAQ above did not answer your question, open a new ticket. | 16 | the same | 16 | kept | |
| TK7 | `:260` | Replying to a direct message from SettlementForge. This support ticket will stay linked to that notice. | 16 | You are replying to a direct message from SettlementForge. This ticket is linked to it. | 15 | changed (a) | rule C ("will stay"); one thing called "message" and "notice". CONFIRMED: the link is sent with the ticket (`:142-145`) |
| TK8 | `:265-275` | Category; Priority; and the raw option values (general, billing, bug, account, gallery, feature, other; low, normal, high, urgent) | 13 | the same | 13 | kept | |
| TK9 | `:279-290` | Subject; Describe your issue or question…; Related settlement id (optional); Creating…; Create ticket | 13 | ruled by message | | by message | ruled by message |
| TK10 | `:32-34` | New; Triage; Assigned; In progress; Awaiting your reply; Resolved; Closed; Reopened | 11 | the same | 11 | kept | "Triage" is the desk's word: for the owner |
| TK11 | `:118`, `:308`, `:328`, `:338`, `:343` | Re: {subject}; Support linked a help article that may answer this: {title}; Support; You; Write a reply…; Reply | 18 | the same | 18 | kept | |

### 2.6 The rest of Data (`AccountDataPrivacySection.jsx` and the import's store action)

The three fallback errors stand where `RULED-4.md` put them: `:327` (and its twin `:334`), `:363`, `:386`. Not moved.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| DA1 | `en.js:1210` (`importTooLarge`, `:271`) | That file is too large to import safely. | 8 | That file is too large to import. | 7 | changed (a) | "safely" adds no fact |
| DA2 | `en.js:1211` (`importUnreadable`, `:280`) | That file could not be read. Try downloading a fresh export. | 11 | the same | 11 | kept | |
| DA3 | `:327`, `:334` | Import failed. Please try again. | 5 | The import did not finish. Check your Library before you try again. | 12 | changed (c) | PLAUSIBLE: a failed import may leave some records written, and every imported record gets a fresh id (`src/store/accountImportBody.js:14-15`; `RULED-4.md`, D4), so a second try can add copies. The store action's failure path was not traced |
| DA4 | `:363` | Could not delete your content. Please try again. | 8 | Not everything was deleted. Try again. | 6 | changed (c) | CONFIRMED: the handler throws when a server delete fails and the confirm panel stays open (`:358-362`); the page's handler reports a partial failure (`PAGE-account-3.md`, section 2) |
| DA5 | `:386` | Could not submit your request. Please contact support. | 8 | Your deletion request was not sent, and you are still signed in. Try again, or write to Customer Support. | 19 | changed (c) | CONFIRMED: the sign-out runs only after the request is filed (`:375-381`) |
| DA6 | `en.js:1218` | Type {phrase} to confirm. | 4 | the same | 4 | kept | |
| DA7 | `:432-433` | Sign in or upgrade to import settlements into your library. | 10 | the same | 10 | kept | PLAUSIBLE that it never prints here: `canSave` is true for any signed-in account with saves (`src/store/authSlice.js:802-811`) |
| DA8 | `:440-444` | This file holds {n} settlements and {n} campaigns[ and {n} custom-content definitions]. | 11 | the same, the clause in brackets aside | 8 | kept; door | the clause `:442-443`: door, not in the census, no new wording |
| DA9 | `:446-451` | Full ledger: {n} immutable revisions, {n} archived definitions, {n} packs ({n} versions), and {n} environment revisions. | 13 | door | | door, not in the census | custom content's archive, `:446-451`. No new wording |
| DA10 | `:460-465` | Campaign import needs premium; campaigns in this file will be skipped. | 11 | Importing campaigns needs Cartographer, so the campaigns in this file are skipped. | 12 | changed (c) | the tier's internal name where the product's name is Cartographer; rule C. CONFIRMED: `accountImportBody.js:72-74`, `:769-771` |
| DA11 | `accountImportBody.js:771` (a skipped campaign's reason, printed in the notices) | Campaign import needs premium. | 4 | Importing campaigns needs Cartographer. | 4 | changed (c) | as DA10 |
| DA12 | `accountImportBody.js:209`, `:229` | Custom-content import needs premium. | 4 | door | | door, not in the census | no new wording; the same tier-name fault, for the doors' lane |
| DA13 | `:468-473`, `:551` | Import; Cancel; Try another file; Done | 6 | the same | 6 | kept | |
| DA14 | `:486-488` | Imported {n} settlements, {n} campaigns, and {n} custom-content definitions. | 9 | the same, the custom-content clause aside | 6 | kept; door | the clause `:488`: door, not in the census |
| DA15 | `:490` | The restored ledger includes {n} immutable revisions, … | 7+ | door | | door, not in the census | no new wording |
| DA16 | `:508-534` | {n} notices; {name}: {reason} | 2 | the same | 2 | kept | |

### 2.7 Preferences: the product defaults (`AccountPreferencesSection.jsx`)

A DEFECT UNDER EVERY ROW. The block reads a store slice `productPrefs` and calls `setProductPref`. Neither exists in
`src` on the join (searched; the Data section's own header says "OURS has no productPrefs store slice",
`AccountDataPrivacySection.jsx:21-24`), and no file reads the three keys (`aiPolishDefault`, `pdfStyle`,
`campaignMapAutosave`, searched). Each box shows an empty value, and a change calls a function that is not there:
nothing is saved and nothing reads it. The section's test supplies both by a stand-in
(`tests/ui/accountPreferencesSection.test.jsx:14-21`), so it passes. CONFIRMED by search. No new wording: the
owner's choice is to cut the block or have it built.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| PP1 | `:56` | Product Preferences | 2 | Product preferences | 2 | changed (a) | W11, if the block stays |
| PP2 | `:58` | Defaults for new settlements, campaigns, and exports. These do not change anything you have already made. | 16 | | | defect | says more than the code does |
| PP3 | `:70-76` | Narrate new settlements by default (uses credits); Pre-check the narrated prose pass on the generator. | 15 | | | defect | an AI feature's switch that no code reads. It names the feature (rule B.3) |
| PP4 | `:86-95`, `:15-19` | Default PDF / export style; The look applied to new PDF and print exports.; Classic; Compact; Parchment | 16 | | | defect | |
| PP5 | `:103-104` | Auto-save map edits in campaigns; Persist world-map changes automatically while running a campaign. | 14 | census row 23, cure B | | door; defect | the doors' census, row 23: "Under development" beside it. No new wording |
| PP6 | `:117` | Preferences save automatically. | 3 | | | defect | nothing saves |

Email preferences: tabled by SITE-WORDS 6 (rows EP1 to EP9); its save error is section 1's second trace.

### 2.8 AI & keys (`AccountAiKeysSection.jsx`; `AiUsageDashboard.jsx`)

Every control here calls `surveyor-byok` (`src/lib/surveyorByok.js:132`, `:152`), which is in the tree
(`supabase/functions/surveyor-byok/index.ts`). The caps and the pause are read by the Surveyor functions.

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| AK1 | `:176` | AI provider & keys | 4 | AI provider and keys | 4 | changed (b) | the side list's spelling (`AccountPage.jsx:397`) |
| AK2 | `:182` (the first sentence; the second is AC4) | Bring your own provider key so Surveyor runs inference on your account. | 12 | Add your own provider key, and Surveyor’s AI requests run on your provider account. | 14 | changed (c) | "inference" is the trade's word. The AI disclosure stays (rule B.3) |
| AK3 | `:193-223`, `:37-42` | Provider; Anthropic (Claude); Replace key; Paste your key; Saving…; Save & verify; Last verified: {date}; Verify; Verifying…; Remove; Healthy; Out of credit; Invalid or expired; Rate-limited; Provider unavailable; Not verified | 33 | the same | 33 | kept | |
| AK4 | `:236`, `:242` | Model capability; Checking…; Check again; Run capability probe | 8 | Model capability; Checking…; Check again; Run the capability check | 9 | changed (a) | the paragraph's own word (AK6) |
| AK5 | `:103`, `:105` | Verify this key first, then the capability check can run.; Last checked {date} using {model}. | 15 | the same | 15 | kept | |
| AK6 | `:252-255` | The check files three sample requests through your key and reads the result against the same rules the app itself enforces, so what it reports is what your model did, not what it says about itself. It costs no credits, though your provider does charge you for the three requests. | 50 | The check sends three sample requests through your key and grades the answers by the rules the app enforces. It costs no credits. Your provider charges you for the three requests. | 31 | changed (c) | W1. CONFIRMED: three tasks, graded by the live validator, no credits, the user's own tokens (`surveyor-byok/index.ts:15-23`; `probeCore.ts:60`) |
| AK7 | `:263`, `:30-31`, `:273` | Model per task; Analyst answers; Briefs; Default | 6 | the same | 6 | kept | |
| AK8 | `:275` | {model} · retention: {class} | 2 | {model}, retention: {class} | 2 | changed (a) | A8 |
| AK9 | `:280` | Retention is your provider’s data-retention posture for that model, shown honestly. | 11 | Retention is your provider’s data-retention class for that model. | 9 | changed (a) | A12, the page praising itself ("shown honestly"); W3 "posture" |
| AK10 | `:283` | Verify your key to choose a model per task from the models it can access. | 15 | the same | 15 | kept | |
| AK11 | `:288`, `:291-295` | Usage caps; Daily tokens; Weekly tokens; Daily est-$; Weekly est-$; Warn at %; (placeholders) 80; uncapped | 16 | Usage caps; Daily tokens; Weekly tokens; Daily cost estimate ($); Weekly cost estimate ($); Warn at %; 80; uncapped | 20 | changed (c) | "est-$" is a code's shorthand |
| AK12 | `:311` | Saving…; Save caps | 3 | the same | 3 | kept | |
| AK13 | `:316` (and its accessible name) | AI usage is PAUSED; Pause all AI usage | 8 | Surveyor is paused; Pause Surveyor | 5 | changed (c) | rule B.3: the switch says what it turns off, in the feature's own name. CONFIRMED: the pause is read by the Surveyor functions (`ai-analyst/index.ts:296`, `construct-settlement/index.ts:243`, `construct-realm/index.ts:244`, `custom-content/index.ts:267`, `interpret-session/index.ts:263`, `interview/index.ts:232`, and `parley`, `surveyor-autonomy`) and by neither `generate-narrative` nor `generate-chronicle` (searched: no read of it). "all AI usage" says more than the code does |
| AK14 | `:321-322` | Caps are enforced at the edge before anything runs. Over a cap or paused, a request is refused before it costs you (and nothing is charged). Blank fields mean uncapped. | 29 | Caps and the pause apply to Surveyor. Over a cap or paused, a Surveyor request is refused before it runs, and nothing is charged. Blank fields mean no cap. | 28 | changed (c) | "at the edge" is the trade's word; the scope as AK13. The refusal returns before the provider call (`construct-settlement/index.ts:238-255`, CONFIRMED); "nothing is charged" kept from today's line, PLAUSIBLE: the spend's place was not read |
| AK15 | `:111` | Something went wrong. | 3 | That did not finish. Try again. | 6 | changed (c) | an error says what happened and what to do. Prints only when the service sends no message |
| AK16 | `:329` | Hide usage; Show usage | 4 | the same | 4 | kept | |
| AU1 | `AiUsageDashboard.jsx:92`, `:106-109`, `:114`, `:126`, `:136` | Loading usage…; Tokens (30 days); Est. cost (30 days); estimate; Requests; Active days; Tokens by day; By task; By model | 20 | the same | 20 | kept | |
| AU2 | `:89` | Could not load usage. | 4 | Your usage did not load. The figures below are empty. | 10 | changed (c) | CONFIRMED: on a failure the panel prints zeros under the line (`:89`, `:94-109`) |
| AU3 | `:144-145` | Costs are estimates from a maintained price table. No provider exposes a live balance, so this meter is your trend. Your provider’s console is the source of truth. | 28 | Costs are estimates from a price table. Your provider’s console shows what you were charged. | 15 | changed (c) | A13, a claim about every provider with no source; W3 "source of truth", "maintained" |

### 2.9 The sign-out label (`src/components/AccountPage.jsx:540`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| SO1 | `:540` | Sign Out | 2 | Sign out | 2 | changed (a) | W11; the page's other sign-out buttons are in sentence case |

## 3. The measure

The study holds no peer account page: no comparison of this page with a peer's is made, and any is PLAUSIBLE.

### 3.1 Rows by section and by mark

| Section | Rows | kept | changed | cut | NEW | by message | door | defect (no words) | Words today | Words after |
|---|---|---|---|---|---|---|---|---|---|---|
| Traces | 2 | 1 | 0 | 0 | 0 | 1 | | | 6 (prefSave) | 6 |
| Profile and the founder's blocks | 11 | 6 | 5 | 0 | 0 | 0 | 0 | 0 | 123 | 98 |
| Security | 16 | 10 | 4 | 1 | 1 (RQ2) | 0 | 0 | 0 | 197 | 178 |
| Subscription, history, reload, referral, redeem | 33 | 18 | 14 | 0 | 1 (AR6) | 0 | 1 (SB3) | 0 | 378 | 378 |
| Messages | 8 | 3 | 5 | 0 | 0 | 0 | 0 | 0 | 52 | 45 |
| Support and tickets | 13 | 6 | 6 | 0 | 0 | 1 (TK9) | 0 | 0 | 152 in the 12 rows not by message | 165 |
| Data | 16 | 7 (2 with a door clause) | 5 | 0 | 0 | 0 | 3 wholly, 2 in part | 0 | 112 in the rows with words | 117 |
| Preferences, the defaults | 6 | 0 | 1 | 0 | 0 | 0 | 1 (PP5, also a defect) | 5 | 66 | held |
| AI & keys, usage | 19 | 8 | 11 | 0 | 0 | 0 | 0 | 0 | 293 | 271 |
| Sign-out | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 2 | 2 |
| TOTAL | 125 | 59 | 52 | 1 | 2 | 2 | 6 | 5 | | |

The word columns are this seat's hand count of the printed lines, placeholders counted as one word; PLAUSIBLE
within a few words a section. The two NEW lines are printed only in a failure the page now hides.

### 3.2 Signs before and after, by letter (the rows tabled, not by message, not door)

| Sign | Before | After | Where |
|---|---|---|---|
| W11 Title Case in chrome | 12 | 0 | SB1, SB2 (4), SB9, RF1, RD1, PP1, SO1, AK13's "PAUSED" counted under W8 |
| W8 the cheerful line, shouting | 4 | 0 | FB3 ("A little more, please"), MS8, AK13 ("PAUSED"), AK15 |
| W3 stock or sales words | 7 | 0 | SE5, SB9, RF2 ("on us"), AK9 ("posture"), AU3 ("source of truth", "maintained"), SE13 ("revoke") |
| W1 the negative parallel | 2 | 0 | FB3 ("A plate is not a blog"), AK6 |
| W6 the question form | 3 | 0 | PS5, FB4, SE13 |
| A8 template chrome | 3 | 0 | SB6 ("="), MS5 (·), AK8 (·) |
| A12 the page praising itself | 1 | 0 | AK9 ("shown honestly") |
| A13 a claim with no source | 1 | 0 | AU3 |
| Rule C, a pledge or a future | 6 | 0 | SE11 ("Coming soon", "We will let you know"), SU2, TK7, RD2, RD4; SB7's pill is listed, not counted |
| A figure of speech | 2 | 0 | FB2, FB3 |
| Rule B | 0 | 0 | none on these rows; two lines name AI where it acts and stay (PS3, AK2), and one switch now names its feature (AK13) |
| W10 long dash | 0 | 0 | |

### 3.3 The pins that hold a changed line (listed, never changed)

Searched `tests` on 582b51b569 for each changed line's distinctive words.

| Row | Test and line |
|---|---|
| PS5 | `tests/components/civilityBlockWiring.test.jsx:57` (`/Feedback & support/`; PLAUSIBLE that it reads this key) |
| SE11 | `tests/ui/accountSecuritySection.test.jsx:129` ("Coming soon") |
| SE14 | `tests/ui/accountSecuritySection.test.jsx:122`; `tests/ui/accountW4d.test.jsx:87`, `:92` ("Sign out all") |
| SB1, SB2 | `tests/copy/copy.test.js:180-184` |
| SB6 | `tests/ui/accountSubscriptionSectionCta.test.jsx:192` |
| PP1 | `tests/ui/accountPage.smoke.test.jsx:102`; `tests/ui/accountPreferencesSection.test.jsx` (the title; and `:14-21`, the stand-in that hides the defect) |
| AK14 | `tests/components/accountAiKeysSection.test.jsx:128` (`/enforced at the edge/`) |
| MS3 | `tests/lib/operatorMessages.test.js:67` holds the library's own throw ("complete pagination cursor"), not this line: PLAUSIBLE, not a pin |
| every other changed row | no test names its words |

## 4. For the builder, when the owner has passed the lines

The copy keys in `src/copy/en.js` (PS5, SB1, SB2, SB9, RF1, RF2, RD1, RD2, RD4, RD6, DA1); the string literals in
the components named by row; the two NEW lines are a condition each (RQ2, AR6); the Preferences block and the
two-factor block are the owner's to cut or have built; the pins of 3.3 move in the same commit as their line.
