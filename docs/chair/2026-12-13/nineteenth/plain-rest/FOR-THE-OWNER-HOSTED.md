# For the owner: the hosted words, listed and not built

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

This is the owner's list of the words that stand under `supabase/` (the e-mails and the server's replies), each with its old text beside a proposed new one.
The seat PLAIN REST 1 changed nothing under `supabase/`; nothing in this list is built.
Every change here is the owner's to apply by hand; where `src/lib/emailTemplates.js` mirrors a `send-email` template, change both in one step.

Notes that hold for every e-mail below:

- Every product e-mail ends with the signature `{long-dash} SettlementForge`. New, everywhere: `SettlementForge` (no dash).
- Old text is quoted as the code holds it; a long dash in it is written `{long-dash}`, and a placeholder keeps its braces.
- "Sent today" was read from the callers in the tree on 2026-12-14. An e-mail marked NOT SENT has a template and no caller that reaches a person; its words are listed for the day it is wired.

## E-mails, in the order a person receives them

### 1. The daily limit, to a visitor without an account (`cap_warning`): NOT SENT

`notifyCapWarning` has no caller. The words also disagree with the code (see the last table row).

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Anonymous generation cap reached | Daily limit reached | at a limit: the state (b); "generation" is the machinery's word | send-email/index.ts:147 (not a row) |
| First sentence | You have hit the daily cap for anonymous settlement generation on SettlementForge ({capUsed} of {capTotal} used). | You have reached today's limit without an account ({capUsed} of {capTotal}). | the state, short (b) | send-email/index.ts:151-152 (#48321, #48322) |
| Body | The cap resets at midnight UTC. | The limit resets at midnight. | the code resets it at the browser's local midnight (`anonGenCounter.js` `todayKey`), never UTC | send-email/index.ts:152-153 (in #48322) |
| Body | Sign up for a free account to unlock: | A free account has no daily limit. | one plain sentence naming what lifts it (b); read against `settlementGenerateAction.js:409-415`: the cap applies only to `tier === 'anon'` | send-email/index.ts:155 (#48324) |
| Body | • Up to Town size (Capital with a Cartographer subscription) | (goes) | what a plan holds beyond the limit met goes (b); "Town" here is the size, so no one-word change | send-email/index.ts:156 (#48325) |
| Body | • Saved settlements (3 free) | (goes) | same (b) | send-email/index.ts:157 (not a row) |
| Body | • Keep any saved dossier's PDF for $2.99, yours to re-download | (goes) | same (b); a price, so the owner may keep it, but at a limit it is a painted feature | send-email/index.ts:158 (not a row) |
| Body | Sign up: https://settlementforge.com/?view=signin | Sign in: https://settlementforge.com/?view=signin | the one action, its label saying where it leads | send-email/index.ts:160 (#48328) |

The mirror in `src/lib/emailTemplates.js` has already drifted: its third bullet reads "PDF export of any saved dossier" and its link is `/signin`.

### 2. Sign-up confirmation, sign-in link, password reset by link, e-mail change: not in the repo

These go out from Supabase Auth (`auth.signUp`, `signInWithOtp`, `resetPasswordForEmail` in `src/lib/auth.js`). `supabase/config.toml` holds no custom template for them (its template lines are commented out), so their subjects and first sentences are the hosted defaults set in the Supabase dashboard (Authentication, Email Templates). The seat cannot read them; the owner reads them there.

### 3. Welcome (`welcome`): SENT on a first sign-in in each browser

`authSlice.js:530-538` sends it once per browser (a localStorage flag), so a person who signs in on a second device gets a second welcome.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Welcome to SettlementForge | Welcome to SettlementForge | stays | send-email/index.ts:54 |
| First sentence | Your SettlementForge account is live. A few orientation notes: | Your SettlementForge account is live. | a state; the signpost goes | send-email/index.ts:58 (#48281) |
| Body | • Every settlement is simulated from constraints. Not AI-generated. | (goes) | selling and the machinery's name | send-email/index.ts:60 (#48282) |
| Body | Each town is the only coherent settlement that satisfies the | (goes) | selling; "town" of every settlement (i) | send-email/index.ts:61 (#48283) |
| Body | constraints you set {long-dash} sliders, terrain, trade, stress. | (goes) | same sentence | send-email/index.ts:62 (#48284) |
| Body | • Your first three saves are free. After that, sign up for a Cartographer subscription. | The free plan holds three saves. Cartographer has unlimited saves. | a promise, in plain words; "sign up" is wrong for a person already signed up; read against `pricing.js` (free `saveLimit: 3`, cartographer `Infinity`) | send-email/index.ts:64-65 (#48285) |
| Body | • Narrative refinement (the optional prose layer) costs credits per pass. Cartographer subscriptions include a monthly allowance; credit packs top you up. | UNTOUCHED (e) | a charge; read against the code: the first narrative of a settlement is free (`claim_free_narrative`, generate-narrative/index.ts:989), which this sentence does not say | send-email/index.ts:67-69 (#48288) |
| Sign-off | Forge well. | (goes) | ornament | send-email/index.ts:71 (not a row) |

### 4. Saved (`save_confirmation`): NOT SENT

`notifySaved` has no caller.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Saved: {settlementName} | Saved: {settlementName} | stays | send-email/index.ts:78 |
| First sentence | Your settlement {settlementName} ({tier}) has been saved to your campaign library. You can find it any time at: | {settlementName} ({tier}) is saved in your Library: | the state; the nav calls the list "Library" | send-email/index.ts:82-83 (#48292, #48293) |
| Body | The save preserves the simulator state, your edits, and any | (goes) | the machinery's name; an explanation of no kind | send-email/index.ts:87 (#48294) |
| Body | narrative refinement passes you have run. Future regenerations | (goes) | same sentence | send-email/index.ts:88 (#48295) |
| Body | will not overwrite locked entities. | (goes) | an instruction about another screen | send-email/index.ts:89 (#48296) |

### 5. Dossier exported (`export_confirmation`): NOT SENT

`notifyExported` has no caller.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Dossier exported: {settlementName} | Dossier exported: {settlementName} | stays | send-email/index.ts:95 |
| First sentence | Your {settlementName} ({tier}) dossier export is ready. | Your {settlementName} ({tier}) dossier export is ready. | a state | send-email/index.ts:99 (#48298) |
| Body | The PDF includes the simulator output, your saved canon, and any | (goes) | the machinery's name | send-email/index.ts:101 (#48299) |
| Body | narrative refinement you have layered on. If anything looks off, | (goes) | same sentence; a reassurance | send-email/index.ts:102 (#48300) |
| Body | you can re-export from the settlement detail view at any time. | (goes) | an instruction naming a part of the screen | send-email/index.ts:103 (#48301) |

### 6. Credits running low (`credit_low`): NOT SENT

`notifyCreditLow` has no caller.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Narrative credits running low | Narrative credits running low | a state | send-email/index.ts:109 |
| First sentence | Your narrative credit balance has dropped to {balance}. Each narrative refinement pass costs {narrativeCost} credits; each daily-life pass costs {dailyLifeCost}. | UNTOUCHED (e) | a charge | send-email/index.ts:113-115 (not a row) |
| Body | Reminder: settlements themselves never use credits {long-dash} only the optional narrative refinement layer does. Your simulator output | Reminder: settlements themselves never use credits; only the optional narrative refinement layer does. | the charge sentence stands (e), its dash made a semicolon; the tail goes | send-email/index.ts:120-121 (#48308) |
| Body | continues to work as normal. | (goes) | a reassurance with the machinery's name | send-email/index.ts:122 (#48309) |

### 7. New-device sign-in (`new_device_signin`): NOT SENT

`sessionClient.js:33` asks `send-email` for the template `new_device_signin`, which `send-email` does not hold, so the call ends in `unknown_template` and no mail leaves. There are no words to list.

### 8. Founder thank-you (`founder_thank_you`): NOT SENT

`notifyFounderThankYou` has no caller, and `stripe-webhook` sends no thank-you.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Welcome, Founder | Welcome, Founder | stays | send-email/index.ts:128 |
| First sentence | You are one of the first 30 supporters. Thank you. | You are one of the first 30 supporters. | the thanks for a purchase goes | send-email/index.ts:132 (#48312) |
| Body | Your Founder Lifetime seat is permanent {long-dash} Cartographer-tier | UNTOUCHED (e) | what was bought | send-email/index.ts:134 (#48313) |
| Body | access, unlimited saves, all current and future expansion packs. | UNTOUCHED (e) | same | send-email/index.ts:135 (#48314) |
| Body | You also get the Founder badge on every dossier you publish. | UNTOUCHED (e) | same | send-email/index.ts:136 (#48315) |
| Body | A direct line to the dev lives in Discord. The invite is on your account page. | UNTOUCHED (e), and a STOP: the code does not keep it | no account section holds a Discord invite (Discord appears only as a sign-in provider in `AccountSecuritySection.jsx`); the pricing page promises the same ("Direct line to the dev (Discord)", `en.js:652`) | send-email/index.ts:138-139 (#48316) |
| Sign-off | Forge well. | (goes) | ornament | send-email/index.ts:141 (not a row) |

### 9. Referral reward: SENT by `stripe-webhook` after a referred first purchase

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject (free month) | Your next month of Cartographer is on us | UNTOUCHED (e) | a discount; read against `stripe-webhook/index.ts:561-569` (100% off, once, on the customer): kept | referralEmails.ts:50 (#47628) |
| Subject (Founder) | 10 credits, on the house | UNTOUCHED (e) | credits granted; "house" is the idiom, another sense, so no one-word change (i) | referralEmails.ts:59 (one-word #47633) |
| First sentence (referrer) | Someone you referred has made their first purchase. Thank you for the introduction. | Someone you referred has made their first purchase. | the state; the thanks goes | referralEmails.ts:44 (#47626) |
| First sentence (referee) | You arrived through a referral, and your first purchase has confirmed it. | You arrived through a referral, and your first purchase has confirmed it. | a state | referralEmails.ts:45 (#47627) |
| Body (free month) | Your next month of Cartographer is on us. A one-time 100% discount has been placed on your account and will cover your next subscription invoice automatically. If you are not subscribed yet, it will cover your first month when you are. | UNTOUCHED (e) | a discount and when it applies; kept by `ensureStripeCustomerForUser` (a free referrer gets a customer so the coupon waits) | referralEmails.ts:52-55 (#47630, #47631, #47632) |
| Body (Founder) | You hold a Founder seat, so your reward arrives as credits: 10 credits, on the house. They are already on your balance, ready for narrative work. | UNTOUCHED (e) | credits granted | referralEmails.ts:61-63 (one-word #47635) |
| Sign-off | Forge well. | (goes) | ornament | referralEmails.ts:83 (not a row) |

### 10. Retained settlements expire soon (`retention_warning`): NOT DELIVERED

The nightly sweep `retention-warning-cron` asks `send-email` for the retention warning, and `send-email` refuses that request. The cron's own header says so ("inert by construction"). No warning reaches a person before the purge.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Your retained settlements expire soon | UNTOUCHED (e) | a deletion | send-email/index.ts:169 |
| First sentence | Your account has returned to the free tier, so settlements beyond your free slots are held in read-only retention. They will be permanently removed after {retentionUntil} unless you act. | UNTOUCHED (e) | a deletion | send-email/index.ts:173-175 (#48331, #48332, #48333) |
| Body | To keep them, you can: | To keep them, you can: | stays (a person must act) | send-email/index.ts:177 (#48334) |
| Body | • Reactivate or export a retained settlement from your library: | • Reactivate or export a retained settlement from your library: | an action | send-email/index.ts:178 (#48335) |
| Body | • Resubscribe to restore full access to every retained settlement: | UNTOUCHED (e) | a renewal | send-email/index.ts:180 (#48336) |
| Body | Your simulator output is untouched {long-dash} retention only limits how many | (goes) | a reassurance with the machinery's name | send-email/index.ts:183 (#48337) |
| Body | settlements stay in your live library. | (goes) | same sentence | send-email/index.ts:184 (#48338) |

### 11. Support request received: SENT when a person files a ticket

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | We received your support request ({ticket_number}) | Support request {ticket_number} received | the state, without the app's "we" | account-actions/index.ts:299 (#47671) |
| First sentence | Thanks for reaching out. Your ticket {ticket_number} is open. | Your ticket {ticket_number} is open. | the state; the thanks goes | account-actions/index.ts:300 (#47672) |
| Body | We'll get back to you here and by email. You can also follow it from the Support section of your account. | Replies come by email and in Account > Support. | a promise, short, without "we"; kept by `post_ticket_reply` (admin-actions/index.ts:1827) | account-actions/index.ts:302-303 (#47673, #47674) |

### 12. Update on a support ticket: SENT when support changes a ticket's state

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Update on your support ticket {ticket_number} | Update on your support ticket {ticket_number} | stays | admin-actions/index.ts:1797 (#47812) |
| First sentence (assigned) | An agent is now looking at your ticket. | An agent is now looking at your ticket. | a state | admin-actions/index.ts:1784 (#47807) |
| First sentence (waiting) | We need a bit more information to continue. | Support needs more information from you. | the state a person must act on, without "we" | admin-actions/index.ts:1785 (#47808) |
| First sentence (resolved) | We've marked your ticket as resolved. | Your ticket is resolved. | the state, without "we" | admin-actions/index.ts:1786 (#47809) |
| First sentence (closed) | Your ticket has been closed. | Your ticket has been closed. | a state | admin-actions/index.ts:1787 (#47810) |
| First sentence (reopened) | Your ticket has been reopened. | Your ticket has been reopened. | a state | admin-actions/index.ts:1788 (#47811) |
| Body | You can view and reply from the Support section of your account. | View and reply in Account > Support. | the action, short | admin-actions/index.ts:1799 (#47813) |

### 13. New reply on a support ticket: SENT when support replies

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | New reply on your support ticket {ticket_number} | New reply on your support ticket {ticket_number} | stays | admin-actions/index.ts:1829 (#47816) |
| First sentence | Support has replied to your ticket. View and reply from the Support section of your account. | Support replied to your ticket. View and reply in Account > Support. | state and action, short | admin-actions/index.ts:1830-1831 (#47817) |

### 14. Service message and announcement: SENT by the operator from the admin panel

The subject and the message are the operator's own words, typed per message; the frame around them is fixed.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | (the operator's subject) | (the operator's subject) | not fixed text | operatorMessageEmail.ts:40 |
| Frame, service | This notice is also available in Account > Messages: | This notice is also available in Account > Messages: | a state with its place (pinned by `operatorMessageEmail.test.ts:13`) | operatorMessageEmail.ts:50 (#47599) |
| Frame, service | Reply through Feedback & support from your account if you need help. | For help, open Feedback & support. | the action by its own label; "from your account" is wrong, Feedback & support is the footer's control | operatorMessageEmail.ts:53 (#47600) |
| Frame, announcement | This announcement is also available in Account > Messages: | This announcement is also available in Account > Messages: | a state with its place | operatorMessageEmail.ts:74 (#47604) |
| Frame, announcement | Manage email preferences from your account, or unsubscribe from product updates: | UNTOUCHED (e) | a consent | operatorMessageEmail.ts:77 (#47605) |

### 15. The unsubscribe page (where an announcement's link lands)

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Button | Unsubscribe | Unsubscribe | an action's label | unsubscribe/index.ts:40 (#48425) |
| Bad link | This unsubscribe link is not valid. | This unsubscribe link is not valid. | a state; there is no remedy to name | unsubscribe/index.ts:69 (#48427) |
| Done | Your email preference was updated. Messages already saved in your account remain available. | UNTOUCHED (e) | a consent and what is kept | unsubscribe/index.ts:100 (#48437) |
| Response header | default-src 'none'; style-src 'unsafe-inline'; ... (Content-Security-Policy) | NOT BUILT: operator's | a header for the browser; no person reads it | unsubscribe/index.ts:31 (#48424) |

The page's other lines (the confirm prompt "Confirm that you no longer want this category of optional email. ...", the 503 "We could not update your preference. Please try again from Account settings.", the 404 "This link no longer matches an account. No preference was changed.") are a consent and stand (e); none is a row.

### 16. Password reset after a security question: SENT by `auth-recovery`

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Reset your SettlementForge password | Reset your SettlementForge password | stays | auth-recovery/index.ts:471 |
| First sentence | You (or someone who answered your security question) asked to reset your SettlementForge password. | You (or someone who answered your security question) asked to reset your SettlementForge password. | a state the person must judge | auth-recovery/index.ts:473-474 (#47884) |
| Body | Open this link to choose a new password. It expires shortly: | Open this link to choose a new password: | the action; the forecast goes. If the hosted link lifetime is the `otp_expiry = 3600` of `config.toml`, "It works for one hour:" would be a true state instead | auth-recovery/index.ts:476 (#47886) |
| Body | If this wasn't you, ignore this email {long-dash} your password is unchanged. | If this wasn't you, ignore this email. Your password is unchanged. | stays; the dash becomes a full stop | auth-recovery/index.ts:480 (#47887) |

### 17. Founder seat transfer and buyback (eleven e-mails): the feature is switched off

`system_config.founder_transfers.enabled` is seeded `false` (migration 160), so none of these goes out today. Each is a seat sold for money, a payout or a consent to that sale: UNTOUCHED (e), all nineteen rows. Read against the code, three promises are not held by it:

- "to you for $99" (row #48000's body, founder-transfer/index.ts:233) is typed into the mail, while the charge is whatever Stripe price `STRIPE_PRICE_SEAT_TRANSFER` holds (index.ts:283). The code does not tie the two.
- "(72 hours)" and "72-hour review period" (#48017, #48018, #48019) are typed, while the window is the dial `cooling_hours` (default 72, migration 160:139).
- "within 14-30 days" (#48026) matches the dial `payout_floor_days` 14 only while the dial stays at its default.

| Where a person reads it | Old (subject; first sentence) | New | File:line (id) |
|---|---|---|---|
| Start a transfer: code | Confirm your SettlementForge seat transfer; "Your code to confirm starting a Founder seat transfer is: {code}" | UNTOUCHED (e) | founder-transfer/index.ts:210-211 (#47997, #47998) |
| The nominee's offer | You have been offered a SettlementForge Founder seat; "A SettlementForge Founder has offered to transfer their seat (#{seat}) to you for $99, through the official transfer process." | UNTOUCHED (e) | index.ts:232-233 (#48000) |
| The nominee's code | Your SettlementForge seat-transfer verification code; "Your code to verify accepting a Founder seat transfer is: {code}" | UNTOUCHED (e) | index.ts:254-255 (#48002, #48003) |
| Sell back: code | Confirm selling your SettlementForge Founder seat; "Your code to confirm selling your Founder seat back to SettlementForge is: {code}" | UNTOUCHED (e) | index.ts:419-420 (#48010, #48011) |
| Sell back: done | Your SettlementForge Founder seat buyback is confirmed; "Your Founder seat has been sold back to SettlementForge and returns to the pool." | UNTOUCHED (e) | index.ts:442-443 (#48013, #48014) |
| Review period (both parties) | Your SettlementForge seat transfer is under review (72 hours); "A Founder seat transfer (#{seat}) is now in its 72-hour review period." | UNTOUCHED (e) | index.ts:613-615 (#48017, #48018, #48019) |
| Transfer complete (seller) | Your Founder seat transfer is complete; "Your SettlementForge Founder seat transfer has completed." | UNTOUCHED (e) | index.ts:686-687 (#48025, #48026) |
| Transfer complete (buyer) | You are now a SettlementForge Founder; "Your SettlementForge Founder seat transfer has completed and the seat is now yours." | UNTOUCHED (e) | index.ts:688-689 (#48027, #48028) |
| Dormant seat | Your SettlementForge Founder seat has been quiet; "Your Founder seat (#{seat}) has been inactive for a while." | UNTOUCHED (e) | index.ts:869-870 (#48036) |
| Abandonment notice | Action needed: your SettlementForge Founder seat; "We have not seen activity on the account holding Founder seat #{seat} for a long time." | UNTOUCHED (e) | index.ts:882-883 (#48038) |
| Seat returned | Your SettlementForge Founder seat has returned to the pool; "After an extended period of inactivity and repeated notices, your Founder seat has returned to SettlementForge." | UNTOUCHED (e) | index.ts:889-890 (#48040) |

### 18. Account deletion requested: SENT when a person asks to delete the account

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Subject | Your account deletion request | UNTOUCHED (e) | a deletion | account-actions/index.ts:498 |
| First sentence | We received your request to delete your account. | UNTOUCHED (e) | a deletion | account-actions/index.ts:500 (#47696) |
| Body | Your account will be anonymised and locked after a {graceDays}-day grace period. If this wasn't you, or you change your mind, contact support before then to cancel. | UNTOUCHED (e), and a STOP: the cancel is not held by the code | no function cancels a deletion: `deletion_requests.status` allows `'cancelled'` (migration 052) but nothing writes it, and admin-actions has no deletion action, so support can cancel only by editing the database by hand | account-actions/index.ts:501-503 (#47697, #47698, #47699) |

### 19. Client error alert (`ops_error_alert`): the operator's, and NOT SENT

It goes to the operator's own address, and nothing calls it (admin-actions reads `report_client_error_alert` for the panel only). NOT BUILT: operator's, four rows: #48339 (subject), #48341, #48342, #48344 (send-email/index.ts:196-205).

Stripe's own receipts and invoices are Stripe's words, with one exception listed under paying (#48351).

## The server's replies, by what a person was doing

### Signing in (recovery by security question)

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Forgot password, after the e-mail is entered | Recovery is paused during an account transfer {long-dash} contact support. | (propose nothing) | the client replaces it: `auth.js` maps every non-rate-limit error to `RECOVERY_UNAVAILABLE` and shows its own words, so "contact support" never reaches the person | auth-recovery/index.ts:317 (#47879) |
| Forgot password, after the answer | Recovery is paused during an account transfer {long-dash} contact support. | (propose nothing) | same | auth-recovery/index.ts:396 (#47882) |

### Paying

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Buy this dossier, without an account (`BuyThisDossier.jsx` shows `e.message`) | Too many checkout attempts. Please wait a moment and try again. | Too many checkout attempts. Try again later. | an error and its remedy; the forecast goes (the window is an hour per IP) | create-checkout/index.ts:378 (#47929) |
| Pricing page, under the plans, when a code is typed while signed out | Redeem codes need a signed-in account, so this purchase continues without one. | Redeem codes need a signed-in account, so this purchase continues without one. | a state | create-checkout/index.ts:559 (#47939) |
| Account, Manage billing | Too many billing portal requests. Please wait a minute and try again. | (propose nothing) | the client replaces it (`stripe.js:242` throws the library's own message) | create-customer-portal/index.ts:99 (#47948) |
| Return from Stripe, signed in | Too many verification attempts. Please wait a moment and try again. | (propose nothing) | the client replaces it (`checkoutReconcile.js:84-87` keeps only `transient`) | verify-checkout-session/index.ts:166 (#48444) |
| Return from Stripe, signed in | Could not reach the payment processor. Please try again in a moment. | (propose nothing) | same | verify-checkout-session/index.ts:174 (#48445) |
| "Still confirming your purchase" page, above Try again | Too many verification attempts. Please wait a moment and try again. | Too many verification attempts. Wait, then press Try again. | the remedy names the button by its label; the forecast goes | verify-single-dossier/index.ts:219 (#48453) |
| The Stripe invoice line for a referral discount | Referral: one month on us | UNTOUCHED (e) | a discount's name on an invoice | stripe-webhook/index.ts:569 (#48351) |

On the same "Still confirming" page the client adds its own "Your dossier is safe. This usually clears in a few seconds." (`SingleDossierSuccessPage.jsx:300`): a reassurance and a forecast, in `src/`, not the owner's hand.

### Asking the AI (the analyst, the interview, the Surveyor's panels, the narrative)

These texts print as the server wrote them: `AiAnalystPanel.jsx:110`, `RefusalNote` in `surveyorPanelKit.jsx`, the interview panel, and the dossier's error notice (`DossierSessionNotices.jsx`). "Nothing was charged" and "No credits were charged" are statements of a charge: kept word for word (e) in every new text below.

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| Any AI panel, over the network limit | Too many AI requests from your network right now. Please wait a moment and try again. | Too many AI requests from your network. Try again later. | error and remedy; the forecast goes | _shared/rateLimit.ts:222 (#47624) |
| Any AI panel, limiter down | The AI service is briefly unavailable. Please try again in a moment. No credits were charged. | AI answers are unavailable. Try again later. No credits were charged. | the machinery's "service" and the forecasts go; the charge stands | _shared/rateLimit.ts:223 (#47625) |
| A Surveyor panel whose stage is paused | This Surveyor capability ({stage}) is paused right now, so nothing was charged. It will be back shortly {long-dash} in the meantime you can still ask the analyst, which reads the same world. | This is paused, so nothing was charged. Ask the analyst instead. | `{stage}` prints a code name ("constructSettlement", "autonomy"); the forecast and the reassurance go; the charge stands. `RefusalNote` already prints "This stage is paused. Nothing was charged." under it, so a person reads the charge twice; the owner may keep one | _shared/surveyorStage.ts:46 (#47657) |
| Any AI answer with the person's own key, vault unreadable | Your own provider key could not be read just now, so this request was not sent and nothing was charged. Your key is never swapped for ours. Try again in a moment. | Your own provider key could not be read, so this request was not sent and nothing was charged. Your key is never swapped for ours. Try again. | the forecasts go; "never swapped for ours" is a promise about money and stands (e); read against `byok.ts` (a vault failure refuses, never falls back): kept | ai-analyst/byok.ts:96 (#47843) |
| Any AI answer with the person's own key, provider limiting | Your provider is rate-limiting requests right now, so nothing was charged. Wait a moment and retry, or switch to SettlementForge managed credits. | Your provider is limiting requests, so nothing was charged. Try again later, or switch to SettlementForge managed credits. | error and two remedies; the forecast goes | ai-analyst/providerErrors.ts:110 (#47867) |
| Any AI answer with the person's own key, provider down | The provider is temporarily unavailable, so nothing was charged. Please try again shortly, or switch to SettlementForge managed credits. | Your provider is unavailable, so nothing was charged. Try again later, or switch to SettlementForge managed credits. | same | ai-analyst/providerErrors.ts:116 (#47868) |
| AI & keys, Verify key, limiter down | Key checks are briefly unavailable. Please try again in a moment. No credits were charged. | Key checks are unavailable. Try again later. No credits were charged. | the forecasts go; the charge stands | surveyor-byok/index.ts:205 (#48412) |
| The dossier's error notice, when a late narrative stage times out (mostly it reaches only the log) | provider fetch timed out after {ms}ms | The narrative did not finish. Try again. | the machinery's words and a number in milliseconds; an error and its remedy | generate-narrative/index.ts:562 (#48065) |
| The analyst's answer, after a claim no record supports | the engine does not record this | not on record | the machinery has no word (i) | ai-analyst/analystCore.ts:17 (#47828) |
| The interview's answer, when nothing answers it | the engine does not record this | Nothing on record answers this. | same (i); here it is the whole answer | interview/interviewCore.ts:69 (#48197) |
| (the model's prompt, which tells it what the person will see) | ... set its source to null and it will be shown as "the engine does not record this". ... | ... set its source to null and it will be shown as "not on record". ... | changes in step with #47828 so the model does not echo the old words | ai-analyst/analystCore.ts:308 (#47830) |
| (the model's prompt) | (no slices {long-dash} answer that the engine does not record this) | (no slices: answer that nothing on record answers this) | in step with #47828; the model may say it to the person | ai-analyst/analystCore.ts:351 (#47838) |
| (the model's prompt) | (no slices {long-dash} answer that the engine does not record this) | (no slices: answer that nothing on record answers this) | in step with #48197 | interview/interviewCore.ts:338 (#48204) |

The client holds its own copies of "the engine does not record this" (`AiAnalystPanel.jsx:129`, `src/lib/aiAnalyst.js:80`, `src/domain/briefs/citations.js:79`); they are in `src/` and must move with these or the two will disagree.

Found beside the rows, not a row: generate-narrative/index.ts:1815 sends "Thesis generation failed." to the dossier's error notice when the first narrative stage fails. Proposed: "The narrative could not be written. Try again." ("thesis" and "generation" are the machinery's words.)

### Sharing

| Where a person reads it | Old | New | Why | File:line (id) |
|---|---|---|---|---|
| The link preview card of a shared settlement (stat chips) | the chip's label and value, drawn in SVG | UNTOUCHED (d) | what a share shows | og-image/index.ts:170 (#48219) |
| The link preview card, its whole frame and screen-reader label | aria-label "{name} {long-dash} a settlement on SettlementForge", "A SHARED SETTLEMENT", "Forged with SettlementForge · settlementforge.com" | UNTOUCHED (d) | what a share shows | og-image/index.ts:179 (#48220) |

### Read by no person: NOT BUILT, the operator's

The model's prompts: read by the model, never shown. Their one-word rows ("engine", "generator", "town", "Dungeon Master", "simulation") stay for the same reason: a prompt is no working surface, and what the model writes of a town is the town's voice. 102 rows:

| What it is | Ids | File |
|---|---|---|
| Cache filler lines | #47561, #47562 | _shared/anthropicCache.ts:58-59 |
| The settlement and realm constructor's prompt | #47564, #47565, #47566, #47567, #47568, #47571, #47573 | _shared/constructCore.ts:187-258 |
| Notes to a model from its last capability check | #47582, #47583, #47584, #47585, #47586, #47587, #47589, #47590, #47591, #47592, #47594 | _shared/modelCoaching.ts:74-130 |
| A prompt's "slices omitted" line | #47623 | _shared/promptEfficiency.ts:88 |
| The repair pass prompt | #47640 | _shared/repairLoop.ts:215 |
| The analyst's prompt | #47831, #47832, #47835, #47837 | ai-analyst/analystCore.ts:310-344 |
| Tool descriptions for the constructor | #47890, #47908 | construct-realm/index.ts:111, construct-settlement/index.ts:110 |
| The custom content prompt (also behind the closed door CUSTOM_CONTENT) | #47952, #47953, #47954, #47955, #47956, #47957, #47958, #47960, #47961, #47963 | custom-content/customContentCore.ts:516-621 |
| The chronicle's voice prompt | #48042 | generate-chronicle/index.ts:39 |
| The narrative prompts (voice, passes, daily life, cache filler) | #48105, #48106, #48107, #48108, #48109, #48112, #48113, #48117, #48118, #48119, #48120, #48121, #48122, #48123, #48124, #48126, #48128, #48130, #48131, #48132, #48134, #48135, #48137, #48138, #48139, #48140, #48141, #48142, #48143, #48144 | generate-narrative/prompts.ts:37-1618 |
| The session interpreter's tool description and prompt | #48151, #48168, #48169, #48170, #48172, #48173, #48174, #48177 | interpret-session/index.ts:115, interpretCore.ts:369-454 |
| The interview's prompt | #48198, #48199, #48200, #48203, #48205 | interview/interviewCore.ts:301-346 |
| The parley prompt | #48256, #48257, #48259, #48260, #48261, #48263, #48264 | parley/parleyCore.ts:210-247 |
| The autonomy prompt and tool description | #48367, #48368, #48369, #48370, #48371, #48372, #48374, #48387 | surveyor-autonomy/autonomyCore.ts:123-213, index.ts:101 |
| The capability probe's prompts | #48415, #48417, #48418, #48422, #48423 | surveyor-byok/probeCore.ts:189-241 |

Logs, the admin's pages and code-only text. 14 rows (the four of the error alert and the header are among them):

| What it is | Where it prints | Ids | File:line |
|---|---|---|---|
| A queue error in the deletion worker | the worker's log | #47559 | _shared/accountDeletionCleanup.ts:832 |
| Price resync warnings | the admin's pricing panel | #47619, #47620, #47621 | _shared/pricingResync.ts:382, 801, 802 |
| A dossier claim failure | `logError` only; the person reads "This purchase could not be verified." | #47688 | account-actions/index.ts:414 |
| Deletion processing errors | `process_deletions`, run by a developer, admin or the owner only | #47703, #47704 | account-actions/index.ts:581, 589 |
| The parley grounding manifest's source names | developer manifest, never printed | #48250, #48254 | parley/parleyCore.ts:84, 93 |
| The client error alert e-mail | the operator's inbox (and not sent) | #48339, #48341, #48342, #48344 | send-email/index.ts:196-205 |
| The unsubscribe page's security header | the browser | #48424 | unsubscribe/index.ts:31 |

## The one-word rows (ruling (i)), 33

| Id | Word | Where | Decision |
|---|---|---|---|
| #48283 | town | welcome e-mail | goes with its sentence (e-mail 3) |
| #48325 | town | cap e-mail, "Up to Town size" | the size, another sense: no change; the line goes under (b) |
| #48282 | generated | welcome e-mail, "Not AI-generated" | goes with its sentence |
| #48294, #48299, #48308, #48337 | simulator | saved, exported, credits low, retention e-mails | go with their sentences |
| #47828, #48197 | engine | the analyst's and the interview's answers | "not on record" / "Nothing on record answers this." |
| #47838, #48204 | engine | the prompts that tell the model that phrase | in step with the two above |
| #47633, #47635 | house | referral e-mail, "on the house" | the idiom, another sense: no change; (e) |
| #48123, #48418 (town, generate, generator, engine), #48422, #47586 (generator, engine), #47890, #47908, #47565, #47571, #48151, #48170, #48172, #48174, #48369, #48387, #47955 (simulation), #48423 (Dungeon Master) | as named | the model's prompts | stay: no person reads a prompt; 21 entries |

Moved: 10. Left: 23 (2 for another sense, 21 in prompts).

## Count

| | Rows |
|---|---|
| Rows listed (unit 9) | 227 |
| Proposed to change (shortened, cut or goes) | 49 (46 a person reads, 3 prompts in step with them) |
| Stays as written | 16 |
| Replaced by the app's own client, nothing proposed | 5 |
| UNTOUCHED (d), what a share shows | 2 |
| UNTOUCHED (e), consent, charge, discount, renewal, deletion, seat sale | 39 |
| NOT BUILT, the operator's (102 model prompts, 14 logs, admin and code-only) | 116 |
| One-word rows | 33 (moved 10, left 23); they overlap the rows above and are not added to 227 |
| E-mails found | 19 kinds (counting the eleven founder mails as one and the hosted auth mails as one); sent today: welcome, referral, support received, ticket update, ticket reply, operator messages, security-question reset, deletion request, and the hosted auth mails. Not sent or not delivered: cap warning, saved, exported, credits low, new device, founder thank-you, retention warning, client error alert; the founder transfer mails wait on a switch that is off |

## THE PROMISES THE CODE DOES NOT KEEP: WHERE, AND THE SMALLEST CHANGE

Read on 2026-12-14. Paths under `supabase/` are written from `functions/` or `migrations/`; the rest are under `src/`. Nothing in this table is built by this seat. "The words follow the code" means the sentence changes and the code stays; "the code follows the words" means the sentence stays and the code changes.

| The promise | Where it is made (file:line) | Where the code breaks it (file:line, what it does instead) | The smallest change | Whose |
|---|---|---|---|---|
| A person whose retained settlements near their purge is e-mailed a warning with the date first ("They will be permanently removed after {retentionUntil} unless you act.", e-mail 10) | `send-email/index.ts:168-176` (the mail); sent by the nightly sweep `retention-warning-cron/index.ts:1-9`, `:89-96` | `send-email` refuses the sweep's request for this template (the particulars went to the chair by message), and the sweep releases its claim. The purge runs all the same (`024_billing_retention_and_atomic_mutations.sql:410-426`, scheduled at `:447-452`). No warning mail is guaranteed today; the date is guaranteed only on the library card (next table) | The code follows the words: `send-email` admits `retention_warning` from the nightly sweep's own server call, with the recipient the sweep resolved | the hosted builder |
| "If this wasn't you, or you change your mind, contact support before then to cancel." (e-mail 18, sent today) | `account-actions/index.ts:501-503` | No code cancels a deletion request: `account-actions` offers only `request_deletion` and `process_deletions` (`:448`, `:515`), `admin-actions` has no deletion action, and nothing writes the `'cancelled'` status that `052_deletion_requests.sql:27` allows. The processor takes every `'requested'` row whose grace has run (`175_account_deletion_cleanup_queue.sql:133`). Support can stop a request only by a hand edit of the database | Either the code follows the words: one support action in `admin-actions` that sets a `'requested'` row to `'cancelled'` before its grace ends (the processor already passes such a row by); or the words follow the code: the sentence goes from the mail and from the two account sentences in the next table | the owner chooses the way; the hosted builder builds it |
| The Founder seat mails' "$99" and "72 hours" (and "within 14-30 days") (e-mail 17; none goes out while the transfer switch is off, `160_founder_transfer_cases.sql:138`) | `founder-transfer/index.ts:233` ("to you for $99"), `:613-615` ("72-hour review period", "(72 hours)"), `:687` ("within 14-30 days") | The numbers are typed. The charge is the Stripe price the checkout names (`founder-transfer/index.ts:283`), kept as the case's `price_cents` (`160_founder_transfer_cases.sql:475-476`); the review window is the dial `cooling_hours` (`:139`, read at `:471`); the payout floor is the dial `payout_floor_days` (`:140`, read at `:607`). The mails are true only while the price is $99 and the dials stand at their defaults | The words follow the code: each mail prints the price, the review's end and the payout days that the case and the dials hold, in place of typed numbers | the hosted builder |
| "The cap resets at midnight UTC." (e-mail 1, not sent: `notifyCapWarning` has no caller) | `send-email/index.ts:151-153`; its mirror `lib/emailTemplates.js:149` | The daily limit is counted in the browser and resets at the browser's local midnight (`lib/anonGenCounter.js:45-51`, `:92`), never at UTC | The words follow the code: "The limit resets at midnight, your local time.", in the mail and its mirror in one step | the hosted builder |
| "A direct line to the dev lives in Discord. The invite is on your account page." (e-mail 8, not sent: `notifyFounderThankYou` has no caller) | `send-email/index.ts:138-139`; its mirror `lib/emailTemplates.js:132-133`; the pricing bullet "Direct line to the dev (Discord)" (`copy/en.js:651`, `:711`) | No section of the account page holds a Discord invite; Discord appears there only as a sign-in provider (`components/account/AccountSecuritySection.jsx:28-31`) | The words follow the code: the sentence goes from the mail, and the pricing bullet with it, until the owner has an invite to place on the account page (then the code follows the words) | the owner (whether there is an invite); the hosted builder (the mail); PLAIN BUILD 4 (the pricing bullet) |
| "One-time payment. We'll generate, export, and email you a full PDF. No account needed." | `copy/en.js:659` (`pricing.singleDossier.description`) | No code e-mails a PDF. The PDF is made in the browser and downloads on the page after checkout (`components/SingleDossierSuccessPage.jsx:179-187`), as the Terms say (`components/legal/TermsPage.jsx:175-178`). The key has no reader in `src/` | The words follow the code: the key goes as dead copy (ruling (o)); if it is ever wired, it reads "One-time payment. The PDF downloads after checkout. No account needed." | the app: PLAIN BUILD 4 (the pricing page's words) |

## THE APP'S OWN SENTENCES THAT MAKE THE SAME PROMISES

Searched in `src/` (components, the copy files, `lib/`), not `supabase/`. None of them is made false by the app's own code, so none was changed: two promises of the account hang on the hosted side and stand, three are true today, and the pricing page's are PLAIN BUILD 4's.

| Where a person reads it | The sentence | The promise it shares | True today? | What was done |
|---|---|---|---|---|
| Account, Data and privacy, under "Delete my account", before the request | "This asks for your account to be closed. After a short grace window your sign-in, email address and display name are removed; you can ask Customer Support to stop it before then." (`components/account/AccountDataPrivacySection.jsx:642-643`) | a deletion support can cancel | No: no code stops a request; support could stop one only by a hand edit of the database (first table, row 2) | STANDS: hangs on the hosted side (a deletion promise, ruling (e)); true once a cancel action exists, or it goes with the mail's sentence if the owner takes the other way |
| Account, Data and privacy, after the request is sent | "Your deletion request has been received, and you are being signed out. Write to Customer Support if this was a mistake." (`components/account/AccountDataPrivacySection.jsx:637`) | a deletion support can undo | No: the same cause | STANDS: hangs on the hosted side, as the row above |
| Library, a frozen settlement's card; a frozen campaign's folder | "Frozen until {date}. Reactivate or export." (`components/settlements/SettlementCard.jsx:346`); "Frozen until {date}" (`components/settlements/CampaignFolder.jsx:205`) | notice, before the purge, of the day retained settlements are cleared | Yes: the date is `retention_expires_at` (`SettlementCard.jsx:99`, `CampaignFolder.jsx:192-194`), the column the purge reads (`024_billing_retention_and_atomic_mutations.sql:420-426`). It is the one notice of the purge a person is guaranteed today | STANDS: true today; nothing owed |
| Account, Founder seat transfer (prints only while the transfer switch is on, `components/account/AccountSeatTransferPanel.jsx:278-279`; off today) | "Transfer your Founder seat to another person through the official process: a fixed $99 price ($49.50 to you), a 72-hour review period, and verification of both parties." (`:384-386`); "You have been offered Founder seat #{seat} for $99, through the official transfer process." (`:288-289`); "Verify & pay $99" (`:317`); "Awaiting the $99 payment" (`:95`); "In the 72-hour review period" (`:96`); "Your $49.50 payout is scheduled" (`:101`) | the seat's typed price, payout and review window | Prints nowhere today. When the switch is on, true only while the Stripe price is $99 and the dial `cooling_hours` is 72; the payout is half the price charged (`160_founder_transfer_cases.sql:476`). The app sets none of them. The panel's "Review ends" row already prints the case's own end (`:333`) | STANDS: hangs on the hosted side (a price and a payout, ruling (e)) |
| Pricing page, the Founder tier's bullets | "Direct line to the dev (Discord)" (`copy/en.js:651`, `:711`) | the Discord invite | No: no invite is in the account (first table, row 5). No reader prints it that the seat could find: the Founder leaves the tier row (`components/PricingPage.jsx:366`) and the Create page's teaser reads the public tiers only (`components/AnonTierTeaser.jsx:39`) | ANOTHER SEAT'S: PLAIN BUILD 4 (the pricing page) |
| Pricing page copy (no reader found) | "One-time payment. We'll generate, export, and email you a full PDF. No account needed." (`copy/en.js:659`) | a PDF e-mailed | No: first table, row 6 | ANOTHER SEAT'S: PLAIN BUILD 4 (the pricing page) |
| The Create page and the landing page, at the visitor's daily limit | "You've forged today's free towns." (`copy/en.js:119`, `:130`); "Today's free settlements are spent. Sign in, free, to keep forging and to reach {sizes}." (`copy/en.js:430`); "{full} free {settlements} today, plus {rerolls} {rerollWord}" (`copy/en.js:100-102`) | a daily reset | Yes: they name no hour, and the count resets at the reader's own midnight (`lib/anonGenCounter.js:45-51`), which is their "today" | ANOTHER SEAT'S: the Create page and the landing page (ruling (k)); true, nothing owed |
| No person (the mail's mirror in `src/`; `renderTemplate` has no caller, and the mail a person would read is the hosted copy) | the cap mail's "resets at midnight UTC." (`lib/emailTemplates.js:149`); the founder mail's Discord invite (`:132-133`); the retention warning (`:167-185`) | midnight UTC; the Discord invite; the retention warning | No, for the reasons of the first table | STANDS: hangs on the hosted side; it moves with `send-email` in one step (the hosted builder) |

Read beside the rows, and not rows: "Receipt sent to the email you entered at checkout." (`components/SingleDossierSuccessPage.jsx:412`) promises a Stripe receipt, not the PDF; Stripe sends it by its own setting, which no file in the repository holds. "Other mails about your account are sent whatever these settings say." (`components/account/AccountEmailPreferencesSection.jsx:192`) promises only that no setting stops them, and names none. The admin's "Runs at midnight {timezone}" (`components/admin/AiPricingResyncPanel.jsx:193`) is the operator's. The organic sample's "A direct line to the maker" (`components/organic/samples/fixtures.js:73`) is a test fixture no person reads.
