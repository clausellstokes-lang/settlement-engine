# The Account page, second part: old beside new

SITE-WORDS 4, 2026-12-06. Read on the release's join, 209acefc40, by `git show` and `git grep`. Nothing was built
or run. Every changed line is the owner's to veto: name its row. The table follows `PAGE-account.md`.

## 0. Where this seat stopped

TABLED: the page's head and its section list; the page's own errors (`src/components/AccountPage.jsx`); the
"Data and privacy" section (`src/components/account/AccountDataPrivacySection.jsx`, its printed lines, read
from line 330 to its end); the deletion dialog (`src/components/DeleteConfirmation.jsx`); the four mails
`save_confirmation`, `export_confirmation`, `credit_low`, `ops_error_alert`; the two traces the seat before
left; the Account pledges of the census (rows AC).

NOT TABLED, for the next seat, in page order: Profile (`AccountProfileSection.jsx`, `AccountIdentitySection.jsx`),
Security (`AccountRecoveryQuestionsSection.jsx`, with the recovery prose of `src/copy/en.js:329-360`),
Subscription (`AccountSubscriptionSection.jsx`: its labels are mostly computed; two printed lines read,
"Saves full." and "One save left.", `:153`), Messages (`OperatorMessagesProvider.jsx` and its panel), Support,
Preferences (`AccountEmailPreferencesSection.jsx`), AI and keys (`AccountAiKeysSection.jsx`), and the sign-out
button's label (`AccountPage.jsx`, after `:560`, not read). The six questions are tabled in `PAGE-guide-2.md`,
section 3, as `RULED-3.md` rules them.

I stopped at my context line. Page order was not kept: the Data section was read first because the census
needed its deletion lines.

## 1. The head and the section list

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| A1 | `AccountPage.jsx:504` (eyebrow) | Your account | 2 | ~~Your account~~ | 0 | cut | A1 an eyebrow over the heading, and it says the heading again (A10). As RULED-2 for About's small lines |
| A2 | `:504` (title, subtitle) | Account; the account's email | 1 | the same | 1 | kept | |
| A3 | `src/components/account/AccountNav.jsx:45-52` | Profile; Security; Subscription; Messages; Support; Data; Preferences; AI & keys | 10 | the same | 10 | kept | sentence case, one word each. "Data" heads a section titled "Data and privacy": the builder may make the two match |

## 2. The page's own errors (`AccountPage.jsx`)

An error says what happened and what to do next. Each was checked against the code that shows it.

| Row | Line | Today | New | Mark | What the code does |
|---|---|---|---|---|---|
| E1 | `:238` | Profile update failed | Your profile was not saved. Try again. | changed (c) | the fallback when the service sends no message; the service's message prints first (`e.message ||`), as S34 in RULED-3 |
| E2 | `:250` | Billing portal failed | The billing page did not open. Try again, or write to Customer Support. | changed (c) | as E1, for the portal call |
| E3 | `:283` | Your account changed before deletion could start. Review the current library and try again. | the same | kept | |
| E4 | `:286`, `:365` | Settlement deletion is temporarily unavailable. Reload and try again. (and the same for campaigns) | the same | kept | |
| E5 | `:343-344`, `:373-374` | {n} of {m} settlements could not be deleted from the server. They remain in your library. Try again. | the same | kept | says what happened and what remains |
| E6 | `:349` | Your account changed while deletion was running. Review the current library before trying again. | the same | kept | |
| E7 | `:353-354` | Resume or undo the paused campaign advance before deleting its settlements. / Wait for the campaign update to finish before deleting its settlements. | the same | kept | |

## 3. Data and privacy (`AccountDataPrivacySection.jsx`)

| Row | Today | Words | New | Words | Mark | Why and proof |
|---|---|---|---|---|---|---|
| D1 | Data and privacy (the section's title) | 3 | the same | 3 | kept | |
| D2 | Import my data | 3 | the same | 3 | kept | |
| D3 | Bring settlements, campaigns, and private custom content in from an export file. | 12 | the same | 12 | kept | |
| D4 (AC1) | Imported records are added under this account, never overwriting unrelated work. | 11 | Imported records are added under this account, beside your other work. | 11 | changed (a), census | rule C: "never". The section's own note says the import mints fresh ids and is additive (`:399`). PLAUSIBLE: the store action was not read |
| D5 | Choose export file | 3 | the same | 3 | kept | |
| D6 | Your library has {n} free slots; the first {n} will be imported and the rest skipped. Free up space or upgrade to bring in the rest. | 24 | the same | 24 | kept | a fact and a next step |
| D7 | Export my data | 3 | the same | 3 | kept | |
| D8 | Download your saved settlements, campaigns, private custom content, received messages, and consent history as JSON. Very large service histories arrive in a second, export-only file so the account file stays safe to import. | 33 | the same | 33 | kept | CONFIRMED: no tier check on export (`:220-247`) |
| D9 | (export error) Your saved settlements could not be loaded. Please try again. | 10 | Your saved settlements did not load, so nothing was exported. Try again. | 12 | changed (c) | says what did not happen |
| D10 | Delete content | 2 | the same | 2 | kept | |
| D11 (AC2) | Permanently remove all your saved content. This cannot be undone. | 10 | Remove all your saved settlements or all your campaigns. This cannot be undone. | 13 | changed (a), census | rule C: "permanently". The section deletes settlements or campaigns, not all content (the two buttons). A settlement's row is deleted (`src/lib/saves.js:858-865`). Campaigns: PLAUSIBLE |
| D12 | Delete all {settlements}? This permanently removes … | | Delete all {settlements}? This removes … | | changed (a) | as D11 |
| D13 | Yes, delete all; Delete all settlements ({n}); Delete all campaigns ({n}) | | the same | | kept | |
| D14 | Delete my account | 3 | the same | 3 | kept | |
| D15 (AC3) | This requests permanent deletion of your account and all associated data. There is a short grace window during which you can contact support to cancel. | 24 | This asks for your account and its saved work to be deleted. It is carried out after a short grace window, during which Customer Support can stop it. The Privacy page lists what is kept. | 33 | changed (a), census | the code: a soft deletion that keeps "a hashed identity shell" (`supabase/functions/_shared/accountDeletionCleanup.ts:9-10`), after a grace window, 7 days unless set (`supabase/functions/account-deletion-worker/index.ts:45`). The Privacy page says some records are kept (`src/components/legal/PrivacyPage.jsx:113`). "all associated data" said more than the code does |
| D16 | Request account deletion; (the confirm button) Permanently delete | 5 | Request account deletion; Delete my account | 6 | changed (a) | rule C; the button says what it does |
| D17 | Your deletion request has been received. Your account is scheduled for removal and we are signing you out now. Contact support if this was a mistake. | 27 | Your deletion request has been received. Your account is scheduled for removal, and you are being signed out. Write to Customer Support if this was a mistake. | 27 | changed (a) | the support's printed name is "Customer Support" (RULED-3, FQ14) |
| D18 | Deleting your account erases your data per our privacy policy. | 10 | ~~the line~~ | 0 | cut | D15 says it, and "erases your data" says more than the code does |
| D19 | `DeleteConfirmation.jsx:36`: Yes, delete permanently | 3 | Yes, delete it | 3 | changed (a) | rule C. A settlement's row is deleted (D11) |

The research and analytics switches (`PrivacySettings`, embedded here) carry privacy pledges: "NPC secrets, and
notes are never collected"; "Never your n…" (`src/components/PrivacySettings.jsx:167`, `:185`). They repeat the
Privacy page (PLEDGES.md, L6). Row AC7: their New form is "… are not collected", UNPROVEN until a builder reads
the research capture (`src/lib/researchCapture.js`). Not proven, so not printed: the owner's call.

## 4. The census rows on the Account page (AC)

| Row | File and line | Today | New | Proof |
|---|---|---|---|---|
| AC1 | D4 | | | |
| AC2 | D11, D12, D19 | | | |
| AC3 | D15 to D18 | | | |
| AC4 | `AccountAiKeysSection.jsx:183` | … encrypted, used only server-side, and never shown again after you save it. | … stored encrypted and read only on the server. | the key store is encrypted at rest with server-only decryption by design (`supabase/migrations/139_surveyor_entitlement_and_byok.sql:3`, `:26`). "never shown again": UNPROVEN, so cut |
| AC5 | `AccountIdentitySection.jsx:287` | … file, and anything your camera recorded in it, never leaves this browser. | UNPROVEN: the next seat reads the upload path and proves it or cuts it | |
| AC6 | `AccountEmailPreferencesSection.jsx:193` | … are always sent and are not affected by these settings. | … are sent whatever these settings say. | UNPROVEN |
| AC7 | `PrivacySettings.jsx:167`, `:185` | as section 3 | as section 3 | UNPROVEN |
| AC8 | `src/copy/en.js:329`, `:347` | We will ask one of them at random if you ever need to recover your account. | When you recover your account, you are asked one of them, chosen at random. | UNPROVEN: the recovery path was not read (RULED-3, 1.4, keeps its design) |

PLEDGES.md counts 6 Account rows. This table has 8 (AC1 to AC8): the census total is 104 rows, not 102.

## 5. The mails

FOUND: no code calls the helpers that send three of the four. `notifySaved`, `notifyExported` and
`notifyCreditLow` (`src/lib/emailLifecycle.js:131-158`) have no caller in `src`, and no server function names
`save_confirmation`, `export_confirmation` or `credit_low` except `send-email`, which holds their text.
CONFIRMED by search; PLAUSIBLE only that no other path sends them. The same finding as RULED-3, 1.1, for M8
and M9. If the owner cuts them, they go in both copies with their helpers; if he keeps them, these are the
forms.

| Row | Mail | Today | New | Why |
|---|---|---|---|---|
| ML1 | save_confirmation (`src/lib/emailTemplates.js:64-80`; `send-email/index.ts`, the same key) | Your settlement {name} ({tier}) has been saved to your campaign library. You can find it any time at: … The save preserves the simulator state, your edits, and any narrative refinement passes you have run. Future regenerations will not overwrite locked entities. — SettlementForge | Your settlement {name} ({tier}) is saved to your Library: https://settlementforge.com/settlements / SettlementForge | the place is called the Library on the page; the third sentence is UNPROVEN; the fourth is a pledge (rule C) and UNPROVEN; the long dash (M10) |
| ML2 | export_confirmation (`emailTemplates.js:81-94`) | Your {name} ({tier}) dossier export is ready. The PDF includes the simulator output, your saved canon, and any narrative refinement you have layered on. If anything looks off, you can re-export from the settlement detail view at any time. — SettlementForge | Your {name} ({tier}) dossier export is ready. To export it again, open the settlement's dossier. / SettlementForge | "at any time" is a pledge; the second sentence is UNPROVEN |
| ML3 | credit_low (`emailTemplates.js:95-112`; `send-email/index.ts:120`) | Your narrative credit balance has dropped to {balance}. Each narrative refinement pass costs {narrativeCost} credits; each daily-life pass costs {dailyLifeCost}. Top up here: … Reminder: settlements themselves never use credits, only the optional narrative refinement layer does. Your simulator output continues to work as normal. — SettlementForge | Your credit balance is {balance}. Top up here: https://settlementforge.com/pricing / SettlementForge | the reminder is false: the Surveyor's tasks spend credits too (PLEDGES.md, CL1). The two costs default to 3 and 4 in the helper, not read from the config: UNPROVEN |
| ML4 | ops_error_alert (`supabase/functions/send-email/index.ts:195-208`; one copy only, for the operator) | … {distinctSignatures} distinct crash signature(s) — over the alert threshold of {threshold}. Open the admin panel → Client Errors for the grouped signatures, counts, and sample messages. — SettlementForge ops | In the last {windowMinutes} minutes SettlementForge saw {distinctSignatures} distinct crash signatures, over the alert threshold of {threshold}. Open the admin panel, Client Errors, for the grouped signatures, counts and sample messages. / SettlementForge ops | W10 the long dashes; A8 the arrow. The operator reads it, not a visitor |

## 6. The two traces the seat before left

(a) "Your first three saves are free." (the welcome mail). CONFIRMED: a deleted save frees its place. The server
counts the account's active rows when a save is added (`supabase/migrations/033_security_review_hardening.sql:131-135`),
and deleting a save deletes its row (`src/lib/saves.js:858-865`). The client counts the same way
(`src/lib/saveAccess.js:90`, `activeSaveCount`). The line holds as a fact.

(b) The retention notice, "They will be permanently removed after {retentionUntil} unless you act."
(`emailTemplates.js:173-174`). CONFIRMED in the migrations: a daily job deletes retained settlements whose window
has passed (`supabase/migrations/024_billing_retention_and_atomic_mutations.sql:410`, scheduled at `:449-452`),
and since migration 165 it spares a settlement whose owner holds a bought bundle for it
(`165_purge_spares_paid_entitlements.sql:7-20`). PLAUSIBLE: that the hosted database runs the job (`024:440`
allows for pg_cron being absent). The notice says more than the code for a settlement with a bought bundle: that
one is kept. New, under rule C: "They will be removed after {retentionUntil} unless you act. A settlement whose
export bundle you bought is kept." The second sentence is NEW and CONFIRMED at 165.

## 7. The measure

| Part | Words today | After |
|---|---|---|
| Head and section list | 13 | 11 |
| The page's errors | 98 | 104 |
| Data and privacy (the rows tabled) | about 230 | about 225 |
| The four mails | 186 | 74 |

The study holds no peer account page, so there is no peers' figure: PLAUSIBLE that an account page carries
fewer words to a point than a marketing page. The Data section keeps its words: what it gains is accuracy
(D11, D15), not length.

## 8. Signs, before and after (the rows tabled)

| Sign | Before | After |
|---|---|---|
| W10 long dashes (the mails' sign-offs and ML4) | 4 | 0 |
| A8 an arrow in chrome | 1 | 0 |
| A1 an eyebrow over a heading | 1 | 0 |
| Rule C words ("never", "permanently", "always", "at any time") | 9 | 0 |

## 9. Pins

Listed, none changed: `tests/lib/emailTemplates.test.js` (the mails' text; RULED-3 named `:118-122`); the
second copy in `supabase/functions/send-email/index.ts` changes with the first. The Data section's lines: not
searched in `tests`; the builder searches each old line in `tests`, `e2e` and `scripts` before changing it.
