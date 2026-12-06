# The Account page, third part: the privacy panel, the traces, the deletion lines, and the page's rest begun

SITE-WORDS 6, started 2026-12-06T19:10Z. The product read on the release's join, commit 209acefc40 (`git show 209acefc40:<path>`).
Nothing here is applied. Every changed line is the owner's to veto. CONFIRMED means read in the code at the file and
line named; the rest is PLAUSIBLE and says so. A row marked "ruled by message" has its new line and its particulars in
the seat's final message to the chair, not here (rule 13).

## 0. Where this seat stopped

DONE: part 1 (the privacy panel, every printed line); part 2 (the five traces); part 4 (every deletion line); part 3 in
page order as far as Profile's image block, Security (the recovery prose of `src/copy/en.js:327-360`) and Preferences
(`AccountEmailPreferencesSection.jsx` with `src/lib/emailPreferences.js`); part 5 for what is tabled.
NOT TABLED, for the next seat, in page order: the rest of Profile (`AccountProfileSection.jsx`, the founder's two
blocks); the Security section's component (`AccountRecoveryQuestionsSection.jsx`, beyond the copy keys tabled here);
Subscription (with purchase history and auto-reload; the transfer panel is listed, row G9); Messages; Support with
tickets; the rest of Data (before `AccountDataPrivacySection.jsx:330`: the import's preview and result lines, the
fallback errors at `:327`, `:363`, `:386`, and `:464`'s tier name); "AI & keys" beyond AC4, with the usage panel;
the referral and redeem blocks; the sign-out label; the identity block's consent sentence (row ID7, a trace owed);
the preference save error `errors.prefSave` (not read). I stopped at my context line.

## 1. The privacy panel (`src/components/PrivacySettings.jsx`, read whole)

The code that keeps these lines, read: `src/lib/consent.js` (whole), `src/lib/researchCapture.js` (whole),
`src/lib/structuralFingerprint.js` (its header and the full fingerprint's seed, `:1-60`, `:214-230`),
`src/lib/analytics.js` (`:65-135`), `src/lib/analyticsProvider.js` (its header and the Plausible bridge),
`src/lib/errorReporter.js` (its header and the payload, `:150-225`), `supabase/functions/ingest-events/index.ts`
(`:215-300`), `supabase/migrations/133_analytics_v2_rollups.sql` (the k-anonymity floors).

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| P1 | `:151` (the section's label) | Privacy & data | 2 | the same | 2 | kept | |
| P2 | `:158` (title, embedded on the Account page) | Privacy & analytics | 2 | the same | 2 | kept | |
| P3 | `:162` (title, standalone) | Privacy & data | 2 | the same | 2 | kept | |
| P4 | `:166` | Usage and settlement *structure* help improve the generator. | 8 | the same | 8 | kept | |
| P5 (AC7) | `:166-167` | Your private campaign text, NPC secrets, and notes are never collected. | 11 | ruled by message | | by message | ruled by message |
| P6 | `:167-168` | Research is on by default and anonymous; you can change this anytime, and deleting your account erases your data. | 19 | ruled by message | | by message | ruled by message. The default's cure is `RULED-5.md`, section 3 |
| P7 | `:173` (shown when the browser sends Do Not Track) | Your browser sends “Do Not Track”, so all telemetry is off regardless of these toggles. | 14 | ruled by message | | by message | ruled by message |
| P8 | `:178` | Product analytics | 2 | the same | 2 | kept | |
| P9 | `:179` | Cookieless, pseudonymous usage events that show us which features land and where new users get stuck. | 16 | the same | 16 | kept | CONFIRMED: events pass the consent and Do Not Track gates (`analytics.js:106-120`); the outside mirror is Plausible, which sets no cookie (`analyticsProvider.js:20-22`); rows carry a pseudonymous actor (`ingest-events/index.ts:221-233`) |
| P10 | `:184` (the research switch's title, also its accessible name, `:76`) | You're helping improve the generator | 5 | Generator research | 2 | changed (c) | the switch is off by default (`consent.js:94-104`), so the title tells most readers they are helping when they are not. W8 |
| P11 | `:185` | SettlementForge studies the anonymous structure of settlements (tiers, counts, conditions) to make generation better. Never your names, prose, or secrets. It's on by default; you can turn it off here at any time. | 35 | ruled by message | | by message | ruled by message. The default's cure is `RULED-5.md`, section 5 |
| P12 | `:190` | Anonymous market research | 3 | ruled by message | | by message | ruled by message |
| P13 | `:191` | Include your usage in anonymous, aggregate market research (which systems and settlement shapes players build) that may be shared or licensed to the worldbuilding market. Aggregate-only and never tied to you: no names, prose, seeds, or campaign content. Off by default. | 41 | ruled by message | | by message | ruled by message. "Off by default" CONFIRMED (`consent.js:80`) |
| P14 | `:196` | AI-prose research (coming later) | 4 | AI-prose research | 2 | changed (a) | rule C: "coming later" tells what we will do |
| P15 | `:197` | Reserved for future prose-quality research. Off, and gates nothing today. | 11 | This switch is off and controls nothing. | 7 | changed (c) | rule C: "future". CONFIRMED: the switch is disabled (`:198`); no file of `src` or `supabase/functions` reads the flag beyond the consent plumbing (searched: only `src/lib/operatorMessageExport.js:17` names it, for the export) |
| P16 | `:199` (the note) | Not used yet. | 3 | ~~the line~~ | 0 | cut | P15 says it; "yet" tells what we will do |
| P17 | `:205-206` (a failed mirror to the account) | Saved on this device, but we could not reach your account just now, so your other devices still have the old setting. It will save next time you change it here. | 31 | the same | 31 | kept | says what happened and what to do. CONFIRMED: the next change sends the whole record (`:117-127`) |

## 2. The traces owed

| Trace | Result | Proof |
|---|---|---|
| AC5, `AccountIdentitySection.jsx:287` | CONFIRMED, the line holds; "never" goes by rule C (row ID3) | the original file is opened only as a local object address and decoded to measure it (`AccountIdentitySection.jsx:113-135`); the cropper redraws the crop on a canvas (`src/components/gallery/ImageCropper.jsx:158-159`, "No upload here", `:10`); each of the three sizes is drawn again and encoded as WebP (`src/lib/avatarUpload.js:159-182`: `drawImage` reads pixels, not metadata); only those sizes are uploaded (`avatarUpload.js:249-263`; `AccountIdentitySection.jsx:160-166`) |
| AC6, `AccountEmailPreferencesSection.jsx:192-193` | the result goes by message (rows EP7, EP9) | ruled by message |
| AC7, `PrivacySettings.jsx:167`, `:185` | the result goes by message (rows P5, P11) | ruled by message |
| AC8, `src/copy/en.js:329`, `:347` | CONFIRMED: one of the two questions, chosen at random (rows SQ2, SQ7) | `supabase/migrations/066_security_questions_and_recovery.sql:215-222` (`order by random() limit 1`), called by `supabase/functions/auth-recovery/index.ts:320`, which returns that one question (`:325-337`) |
| The campaign delete path (D11) | CONFIRMED. Deleting a campaign deletes the campaign's own record; the settlements in it stay | one campaign: `src/store/campaignSlice.js:691-718` (the campaign and its undo snapshots leave the store) and `src/lib/campaigns.js:665-676` (its row is deleted, owner-checked); "Delete all campaigns" runs the same delete for each campaign and reports a partial failure (`src/components/AccountPage.jsx:362-377`). A campaign holds its settlements by id (`campaignSlice.js`, `addToCampaign`); no line of the path deletes a settlement, and the campaign row's only cascades are to two report tables (`supabase/migrations/106_dedupe_map_import_bumps.sql:40`, `173_gallery_map_reports_and_queue.sql:39`) |
| C6, About (`src/components/howto/AboutManifesto.jsx:261`) | CONFIRMED FOR THE TOWN MAP. The line prints "renders", not "is drawn" as `RULED-4.md` quoted it. "Every map" is not proven: the realm map was not read (PLAUSIBLE) | `src/domain/townMap/townMapModel.js:4-11`, `:336`: `buildTownMapModel(settlement, mapEdits)` is a projection of the dossier's own settlement, with the reader's map edits. The form that holds: "The town map is drawn from the same settlement as the dossier." (12 words; today 12) |

## 3. The rest of the page, in page order (begun)

### 3.1 Profile: the image block (`src/components/account/AccountIdentitySection.jsx`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| ID1 | `:234`, `:255` | Profile image | 2 | the same | 2 | kept | |
| ID2 | `:285-286` | PNG, JPEG, or WebP, at least {n} pixels square. You’ll crop it to a circle. | 14 | the same | 14 | kept | |
| ID3 (AC5) | `:286-287` | Cropping happens on your device. The original file, and anything your camera recorded in it, never leaves this browser. | 20 | Cropping happens on your device. The original file, and anything your camera recorded in it, stays in this browser. | 20 | changed (a) | rule C: "never". The fact CONFIRMED (section 2, AC5) |
| ID4 | `:292` (shown with no image) | Without an image you keep your initial, which is a perfectly good way to appear. | 15 | Without an image you keep your initial. | 7 | changed (a) | W8: the clause reassures and adds no fact |
| ID5 | buttons | Upload an image; Replace; Remove; Use this image | 7 | the same | 7 | kept | |
| ID6 | `:316`, `:319` (the switch's name and its label) | Show my name and image publicly | 6 | the same | 6 | kept | |
| ID7 | `:322-325` (PLAUSIBLE end line) | Your name and image appear on your published settlements, maps, and campaigns, and (if you hold a chair) the Founders’ Hall. Turn this off and both disappear from every public page at once; your image stays in your account. | 38 | HELD | | kept, trace owed | a privacy line not traced by this seat: the next seat reads every public reader of the name and the image. PLAUSIBLE: the component's note says the public avatar renders nothing without consent (`:223-228`) |

### 3.2 Security: the recovery prose (`src/copy/en.js:327-360`)

| Row | Line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| SQ1 | `:328` | Security questions | 2 | the same | 2 | kept | the sign-up's name; the Account page says "Account recovery questions" (`:346`). Two names for one thing: the owner's to weigh, not changed |
| SQ2 (AC8) | `:329` | Pick two questions and answer them. We will ask one of them at random if you ever need to recover your account. | 22 | Pick two questions and answer them. When you recover your account, you are asked one of them, chosen at random. | 20 | changed (a) | rule C: present tense. CONFIRMED (section 2, AC8) |
| SQ3 | `:330-334` | First question; Second question; Answer to the first question; Answer to the second question; Choose a question | 18 | the same | 18 | kept | |
| SQ4 | `:336-337` | Choose both questions and answer each one.; Choose two different questions. | 11 | the same | 11 | kept | each says what to do |
| SQ5 | `:342` | Your account is ready. You can set your security questions later in the Account recovery questions section of your account page. | 21 | the same | 21 | kept | says what happened and what next |
| SQ6 | `:346` | Account recovery questions | 3 | the same | 3 | kept | |
| SQ7 (AC8) | `:347` | Set two questions and answers. If you ever forget your password, we will ask one of them at random to confirm the account is yours. | 25 | Set two questions and answers. If you forget your password, you are asked one of them, chosen at random, to confirm the account is yours. | 25 | changed (a) | as SQ2 |
| SQ8 | `:348-356` | Your recovery questions are set.; You have not set any recovery questions yet.; Current questions; Set recovery questions; Replace recovery questions; Cancel; Save recovery questions; Saving; Your recovery questions are saved. | 33 | the same | 33 | kept | |
| SQ9 | `:357` | We could not save your recovery questions. Please try again. | 10 | the same | 10 | kept | says what happened and what to do |
| SQ10 | `:360` | Set up account recovery questions so you can reset your password if you ever forget it. | 16 | the same | 16 | kept | |

### 3.3 Preferences (`src/components/account/AccountEmailPreferencesSection.jsx`, read whole; the rows of `src/lib/emailPreferences.js:26-38`)

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| EP1 | `:150` | Email preferences | 2 | the same | 2 | kept | |
| EP2 | `:153-154` (PLAUSIBLE end line) | Choose which non-essential emails you receive. Changes save as you make them. | 12 | the same | 12 | kept | CONFIRMED: each switch writes at once (`:113-118`) |
| EP3 | `:67`, `:87` (the load failed) | Email preferences could not be loaded. No consent setting was assumed. | 11 | Email preferences did not load. Nothing was changed; press Retry. | 10 | changed (c) | an error says what happened and what to do; "No consent setting was assumed" is the code's word. CONFIRMED: on a failed load no switch is shown and nothing is written (`:60-90`, `:164-170`) |
| EP4 | `:168`, `:161` | Loading…; Retry | 2 | the same | 2 | kept | |
| EP5 | `emailPreferences.js:27` | Product updates | 2 | the same | 2 | kept | |
| EP6 | `emailPreferences.js:28` | Occasional notes when a meaningful new feature ships. Rare, never a newsletter. | 12 | Notes when a new feature ships. | 6 | changed (a) | rule C: "never", and "Rare" pledges a frequency; W3 "meaningful". CONFIRMED: such a mail is sent only to an account whose switch is on (`supabase/functions/admin-actions/index.ts:513-516`; `supabase/migrations/194_operator_messages.sql:397-401`) |
| EP7 | `emailPreferences.js:32-33` | Referral rewards; When a friend you referred subscribes and a reward lands on your account. | 15 | ruled by message | | by message | ruled by message |
| EP8 | `emailPreferences.js:37-38` | Realm activity; Nudges when a saved realm has stirred and there is something new to review. | 16 | ~~the row~~ | 0 | cut, the owner's | no function of `supabase/functions` sends a mail of this category (searched for the category and for its sender): the switch controls nothing. Cutting it is a builder's change to the list. If the owner keeps it, the line says what is sent when a sender exists |
| EP9 (AC6) | `:192-193` | Account and payment emails (receipts, password resets, and email confirmations) are always sent and are not affected by these settings. | 20 | ruled by message | | by message | ruled by message |

## 4. Every line of the page that speaks of deletion

Read against the facts the chair confirmed in the code (given to this seat by message) and against the code this seat read.

| Row | File and line | The line (as `RULED-4.md` left it, where it ruled) | What it says is removed | Holds? |
|---|---|---|---|---|
| X1 (D11) | `AccountDataPrivacySection.jsx:582` | Remove all your saved settlements or all your campaigns. This cannot be undone. | settlements; campaigns | HOLDS. Settlements: `src/lib/saves.js:858-865` (`RULED-4.md`). Campaigns: section 2. "Cannot be undone": PLAUSIBLE, no undo found on the wipe path, not traced |
| X2 (D12) | `:588-589` | Delete all {settlements or campaigns}? This removes {n} …. | the counted items | HOLDS. FOR CAMPAIGNS A READER NEEDS ONE FACT NO LINE SAYS: NEW (c), after the campaign count: "The settlements in them stay in your Library." (8 words), CONFIRMED (section 2). Not added to the settlements' form |
| X3 (D13) | `:592`, `:599`, `:602` | Yes, delete all; Delete all settlements ({n}); Delete all campaigns ({n}) | as X2 | HOLDS |
| X4 (D14) | `:611`, `:624` | Delete my account; Request account deletion | a request | HOLDS: the press files a request (`RULED-5.md`, L1) |
| X5 (D15) | `:620-621` | This requests permanent deletion of your account and all associated data. There is a short grace window during which you can contact support to cancel. | the account and all its data | ruled by message (the chair's ruling again; `RULED-5.md`, section 1 withdraws `RULED-4.md`'s D15) |
| X6 (D16) | `:647` | Delete my account (today: Permanently delete) | a request | HOLDS in `RULED-4.md`'s form |
| X7 (D17) | `:615` | Your deletion request has been received. Your account is scheduled for removal and we are signing you out now. Contact support if this was a mistake. | the account | ruled by message |
| X8 (D18) | `:660` | Deleting your account erases your data per our privacy policy. | the account's data | ruled by message (cut in `RULED-4.md` already) |
| X9 | `PrivacySettings.jsx:168` | ... and deleting your account erases your data. | the account's data | ruled by message (row P6) |
| X10 (D19) | `src/components/DeleteConfirmation.jsx:36` | Yes, delete permanently | one saved settlement | HOLDS (`RULED-4.md`, D19, kept) |
| X11 | `:631` | Type DELETE to confirm | | HOLDS |
| X12 | the mail sent after the request (`supabase/functions/account-actions/index.ts:498-503`, not on the page) | We received your request to delete your account. Your account will be anonymised and locked after a {n}-day grace period. ... | the account's identity | ruled by message |

Counts: 12 rows; HOLDS 7; by message 5. One NEW sentence (X2).

## 5. The measure

The study holds no peer account page: no comparison of this page with a peer's is made, and any is PLAUSIBLE.

### 5.1 Rows by section and by mark (sections 1 and 3; section 4 is counted above)

| Section | Rows | kept | changed | cut | NEW | by message | Words today | Words after (rows not by message) |
|---|---|---|---|---|---|---|---|---|
| Privacy panel | 17 | 7 | 3 | 1 | 0 | 6 | 86 in the 11 rows not by message | 74 |
| Profile, image block | 7 | 5 | 2 | 0 | 0 | 0 | 102 | 94 |
| Security prose | 10 | 8 | 2 | 0 | 0 | 0 | 161 | 159 |
| Preferences | 9 | 4 | 2 | 1 | 0 | 2 | 57 in the 7 rows not by message | 34 |
| Deletion (section 4) | 12 | 7 hold | 0 new here | 0 | 1 | 5 | | +8 |
| About, C6 (another page's row, traced here) | 1 | | 1 (narrowed, "every map" to "the town map") | | | | 12 | 12 |

### 5.2 Signs before and after, by letter (the rows tabled, not by message)

| Sign | Before | After | Where |
|---|---|---|---|
| W8 the cheerful line | 2 | 0 | P10, ID4 |
| W3 stock word | 1 | 0 | EP6 ("meaningful") |
| Rule C, a pledge or a future | 8 | 0 | ID3 ("never"), EP6 ("never", "Rare"), P14 ("coming later"), P15 ("future"), P16 ("yet"), SQ2 and SQ7 ("we will ask"): 8 in 7 rows |
| W10 long dash | 0 | 0 | |
| Rule B | 0 | 0 | none on these rows |

The rows by message carry rule C words too (P5, P11, P13); they are counted in the final message.

### 5.3 The pins that hold a changed line (listed, never changed)

| Row | Test and line |
|---|---|
| P10 (the research switch's name) | `tests/ui/privacySettings.test.jsx:9`, `:75`, `:86` |
| P11 (by message) | `tests/ui/privacySettings.test.jsx:76` |
| P12 (by message) | `tests/ui/privacySettings.test.jsx:133`; `tests/lint/presumedThings.widened.register.json:132` |
| P5 (by message) | `tests/lint/presumedThings.widened.register.json:744` |
| X6 (D16) | `tests/ui/accountDataPrivacySection.test.jsx:319`, `:325`, `:332` |
| X7 (D17, by message) | `tests/ui/accountDataPrivacySection.test.jsx:336` |
| X12 (by message) | `tests/components/privacyPolicyParity.test.js:62` holds "anonymised and locked" |
| EP8 (Realm activity) | `tests/ui/accountW4d.test.jsx:55`, `:176`; `tests/ui/accountEmailPreferences.test.jsx:21` (PLAUSIBLE: the first and the last are the tests' own stand-in rows) |
| ID3, ID4, P14 to P16, SQ2, SQ7, EP3, EP6, X2 | no test names their words (searched `tests` for each line's distinctive words) |
