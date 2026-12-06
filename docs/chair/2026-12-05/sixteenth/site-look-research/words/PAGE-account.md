# Account and the sign-in pages: old beside new

SITE-WORDS 3, written 2026-12-06T16:39Z. Read on the release's join, commit 209acefc40, by `git show` and `git grep`. Nothing was built or run. Every changed line is the owner's to veto: name its row.

## 0. Where this seat stopped

TABLED: the sign-in family (the sign-in, register, reset, new-password, verify and confirmed pages and the panel they share, with their errors) and the mails of `src/lib/emailTemplates.js` that bear on the account (welcome, the cap without an account, the Founder's mail, the retention notice). NOT TABLED, by the context limit: the Account page (`src/components/AccountPage.jsx` and its sections in `src/components/account/`, AccountFAQ apart, which is tabled in `PAGE-guide-2.md` section 3); signing out; deleting an account (`src/components/DeleteConfirmation.jsx`, `AccountDataPrivacySection.jsx`); the mails `save_confirmation`, `export_confirmation`, `credit_low` and `ops_error_alert` line by line. The next seat starts at `AccountPage.jsx`.

## 1. The parts

| Part | Whose page | Where it is mounted |
|---|---|---|
| Sign in | its own page, `/signin` | `src/lib/routes.js:153`; `src/components/auth/SignInPage.jsx` around `AuthPanel.jsx` |
| Register | `/register` | `routes.js:154`; `RegisterPage.jsx` around `AuthPanel.jsx`, with `SecurityQuestionsFields.jsx` |
| The sign-in dialog | any page | `src/components/AuthModal.jsx` around `AuthPanel.jsx` |
| Reset a password | `/reset-password` | `routes.js:155`; `ResetPasswordPage.jsx` around `ForgotPasswordFlow.jsx` (an email, then a security question, then a link) |
| Set a new password | reached from the reset mail | `SetNewPasswordPage.jsx` |
| A link sent by mail | the panel's state after "Email me a sign-in link" | `AuthPanel.jsx:188-199` |
| Verify an address | `/verify-email` | `routes.js:160`; `VerifyEmailPage.jsx` |
| Address confirmed | `/confirm-email` | `routes.js:161`; `ConfirmEmailPage.jsx` |
| Account | `/account`, signed in only | `routes.js:92`; `src/components/AccountPage.jsx` with `src/components/account/` (not tabled) |
| Sign out, delete an account | the Account page | not tabled |
| The mails | sent by the server | written twice: `src/lib/emailTemplates.js` and, as sent, inlined in `supabase/functions/send-email/index.ts` ("kept in sync", its line 51). Every changed mail line changes in both. They have drifted once already: the Founder's mail has a colon in one and a long dash in the other (`emailTemplates.js:128`, `send-email/index.ts:134`) |

Words the copy holds that no component prints (CONFIRMED by a search for each key, plain and built from a template): `auth.title`, `auth.subtitle`, `auth.discord.placeholder` ("Coming soon. We're finishing the OAuth review."), `auth.email.*`, `auth.password.label`, `auth.reset.*`, `auth.verify.sent`, `auth.verify.polling`, `auth.verify.pollingTimedOut`, `auth.legal` ("By continuing you agree to the Terms and Privacy Policy."), the error lines `auth.error.generic`, `invalid`, `rateLimit`, `network`, `signInFailed`, `resetFailed`, `magicLinkFailed`, `oauthFailed`, and the whole `authBlurb` (`en.js:1757-1762`). Not tabled as page words. A line about the terms under the register button is the roadmap's Add 1 and is his and his legal review's; `auth.legal` is not proposed.

## 2. The sign-in family

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| S1 | `src/lib/routes.js:153` (tab title) | Sign In | 2 | Sign in | 2 | changed (a) | W11 Title Case (roadmap 4.H1, take out 2) |
| S2 | `routes.js:154` | Create Your Account | 3 | Create your account | 3 | changed (b): the page's heading (`src/components/auth/RegisterPage.jsx:37`) | W11 |
| S3 | `routes.js:155` | Reset Password | 2 | Reset your password | 3 | changed (b): `ResetPasswordPage.jsx:21` | W11 |
| S4 | `routes.js:160` | Verify Your Email | 3 | Verify your email | 3 | changed (b): `en.js:311` | W11 |
| S5 | `routes.js:161` | Email Confirmed | 2 | Email confirmed | 2 | changed (b): `en.js:367` | W11 |
| S6 | `en.js:214` (the sign-in heading, `SignInPage.jsx:85`, and the modal) | Welcome back | 2 | the same | 2 | kept | pinned in five places (section 5) |
| S7 | `en.js:222` (`AuthPanel.jsx:263`) | Sign in to keep your work: saves and every settlement size. | 11 | Sign in to save your work and forge every settlement size. | 11 | changed (a) | W5 a colon that reveals. "every settlement size" holds for a free account (`src/config/pricing.js:249`), CONFIRMED |
| S8 | `en.js:223` (register, `AuthPanel.jsx:262`) | Create a free {tier} account to save your work and reach every settlement size. | 14 | the same | 14 | kept | the tier's name is a name |
| S9 | `en.js:378-380` used as placeholder AND label (`AuthPanel.jsx:271-274`) | Email address. Password. Confirm password. (as placeholders) | 5 | ~~Email address. Password. Confirm password. (as placeholders)~~ | 0 | cut | the placeholder says the label again on every field (roadmap 4.H1, Words). The labels stay |
| S10 | `en.js:382` | Remember me on this device | 5 | the same | 5 | kept | PLAUSIBLE what it stores; not traced |
| S11 | `en.js:254-255` (buttons) | Create account. Sign in. | 4 | the same | 4 | kept |  |
| S12 | `en.js:248` (`AuthPanel.jsx:296`) | Forgot password? | 2 | the same | 2 | kept | the control's own name |
| S13 | `SignInPage.jsx:105` (footer link) | Forgot your password? | 3 | ~~Forgot your password?~~ | 0 | cut | the panel above prints "Forgot password?" on the same page (`AuthPanel.jsx:292-296`, "no longer buried"), so said twice. PLAUSIBLE that both show at once |
| S14 | `SignInPage.jsx:93-98` (footer) | New here? Create an account | 5 | the same | 5 | kept | says who the link is for in two words |
| S15 | `en.js:233` (`AuthPanel.jsx:307`, `:334`) | or continue with | 3 | or | 1 | changed (a) | the buttons under it begin "Continue with" (`src/components/auth/authUI.jsx:68`); roadmap 4.H1, Words. Pin: `tests/copy/copy.test.js` |
| S16 | `authUI.jsx:68` (two buttons) | Continue with Discord. Continue with Google. | 6 | the same | 6 | kept |  |
| S17 | `en.js:253` | Email me a sign-in link | 5 | the same | 5 | kept | the one name for the link this table keeps: "link" |
| S18 | `en.js:302` (after the link is sent) | Check {email} for a sign-in link. The link works for 1 hour. | 12 | the same | 12 | kept | the hour holds in the repository's settings (`supabase/config.toml:224`, `otp_expiry = 3600`), CONFIRMED; the hosted settings are PLAUSIBLE |
| S19 | `en.js:256-257` | Resend link. Use a different email. | 6 | the same | 6 | kept |  |
| S20 | `AuthPanel.jsx:210`, typed in the component | We sent a confirmation link to {email}. Check your inbox and click the link to activate your account. | 18 | the same | 18 | kept | an exact instruction |
| S21 | `AuthPanel.jsx:213` (button) | Back to Sign In | 4 | Back to sign in | 4 | changed (b): `en.js:258` | W11; the same page prints both spellings (roadmap plain defects) |
| S22 | `RegisterPage.jsx:45-50` (footer) | Already have an account? Sign in | 6 | the same | 6 | kept |  |
| S23 | `ResetPasswordPage.jsx:25-30` (footer) | Remembered it? Back to Sign In | 6 | ~~Remembered it? Back to Sign In~~ | 0 | cut | a second link back beside the panel's "Back to sign in" (roadmap 4.H1, take out 1); W11 |
| S24 | `en.js:224` (`ResetPasswordPage.jsx:22`) | We will email you a secure link to set a new password. | 12 | We will email you a link to set a new password. | 11 | changed (a) | one name for the link: the pages call it a sign-in, secure, confirmation, fresh and recovery link (roadmap plain defects) |
| S25 | `en.js:272-276` (the recovery path's first lines) | Enter your email address. If it has an account with a security question set, we will ask you that question to confirm it is you. (and the lines for no account, no question) | 24 | the same | 24 | kept: FOR THE OWNER | a question of privacy on this path, sent to the chair in the seat's report; how an account is recovered is his alone (roadmap 4.H1). Not reworded |
| S26 | `en.js:276-283` (the recovery path's other lines) | Answer your security question to confirm this account is yours. Your answer. Verify answer. That matched. Check your email for a link to set a new password. That answer did not match. Check it and try again. Too many attempts. Wait a few minutes, then try again. Account recovery is unavailable right now. Please try again shortly. Start over with a different email. | 63 | the same | 63 | kept | each error says what happened and what to do (W8) |
| S27 | `en.js:289-297` (set a new password) | Set a new password. Choose a new password for your account. You are signed in through your recovery link. ... We could not set your password. The recovery link may have expired. Request a fresh one. | 51 | the same, with "Request a new one." | 51 | changed (a) | one name for the link; the rest an exact instruction |
| S28 | `en.js:314` (verify, the link failed) | This confirmation link is invalid or has expired. Try signing in. If your account is not active yet, request a fresh link. | 22 | This confirmation link is invalid or has expired. Try signing in. If your account is not active yet, request a new link. | 22 | changed (a) | as S27 |
| S29 | `en.js:316` (button) | Go to Sign In | 4 | Go to sign in | 4 | changed (b): `en.js:375` | W11; two spellings of one button (roadmap 4.H1, old beside new) |
| S30 | `en.js:374` (confirm, the link failed) | We could not confirm this link. It may have expired. Return to sign in and request a fresh one. | 19 | We could not confirm this link. It may have expired. Return to sign in and request a new one. | 19 | changed (a) | as S27 |
| S31 | `en.js:312-313`, `:367-373` (the other verify and confirm lines) | Confirming your email… Your email is confirmed. Taking you to your settlements… Email confirmed. Your email is confirmed. You can close this tab. Your original window is signing you in. Close this tab. If this tab does not close, you can close it yourself. | 44 | the same | 44 | kept |  |
| S32 | `en.js:328-361` (the security questions, at register and on Account) | Pick two questions and answer them. We will ask one of them at random if you ever need to recover your account. ... (the Account section's lines) | 21 | the same | 21 | kept | exact; their place on Account is the part of this unit not tabled |
| S33 | `en.js:393-399` (the errors the form prints) | Your password must be at least six characters. That email may already have an account. Try signing in, or reset your password. Those passwords do not match. Enter a new password to continue. Enter your email address to continue. We could not create your account. Please try again. | 48 | the same | 48 | kept | each says what happened and what to do (W8). Six holds: `AuthPanel.jsx:140`, `supabase/config.toml:175`, CONFIRMED. The roadmap weighs saying the rule before the mistake (4.H1); not proposed here |
| S34 | `AuthPanel.jsx:116`, `:132`, `:173` (the error when sign-in fails) | the provider's own message, else "OAuth sign-in failed", "Sign-in failed" or "Could not send sign-in link" | 6 | We could not sign you in. Please try again. (and the matching written lines) | 9 | changed (b): `en.js:398`, `:401`, `:402` | W8. CONFIRMED: the form prints the sign-in service's raw message first (`e.message`, thrown unchanged by `src/lib/auth.js:122` and the like), and the written lines for a wrong password, too many attempts and no network (`en.js:385-392`) are read by no component. A wiring for the builder; the words already exist |

Totals: today 443, after 430 (the six pages together, the recovery and security lines counted about).

## 3. The mails

| Row | File and line | Today | Words | New | Words | Mark | Why |
|---|---|---|---|---|---|---|---|
| M1 | `src/lib/emailTemplates.js:40` (the welcome mail's subject) | Welcome to SettlementForge | 3 | the same | 3 | kept |  |
| M2 | `emailTemplates.js:44` | Your SettlementForge account is live. A few orientation notes: | 9 | Your SettlementForge account is live. | 5 | changed (a) | W4 a signpost |
| M3 | `emailTemplates.js:46` | Every settlement is simulated from constraints. Not AI-generated. | 8 | Every settlement is simulated from constraints. | 6 | RULED (B6) | RULE B, as the chair gave it |
| M4 | `emailTemplates.js:47-48` | Each town is the only coherent settlement that satisfies the constraints you set: sliders, terrain, trade, stress. | 17 | Each town satisfies the constraints you set: sliders, terrain, trade and stress. | 12 | changed (a) | A13 "the only coherent settlement": the seed is an input apart from the constraints (RULED-2, B1-1) |
| M5 | `emailTemplates.js:50-51` | Your first three saves are free. After that, sign up for a Cartographer subscription. | 14 | the same | 14 | kept: a promise | three holds (`pricing.js:248`, `saveLimit: 3`), CONFIRMED; whether a deleted save frees its place, so that "first three" reads as "three at a time", PLAUSIBLE |
| M6 | `emailTemplates.js:53-55` | Narrative refinement (the optional prose layer) costs credits per pass. Cartographer subscriptions include a monthly allowance; credit packs top you up. | 21 | the same | 21 | kept | a monthly allowance holds (`pricing.js:269`), CONFIRMED |
| M7 | `emailTemplates.js:57` | Forge well. | 2 | the same | 2 | kept | the product's verb; the mail's one device |
| M8 | `emailTemplates.js:126-133` (the Founder's mail) | You are one of the first {N} supporters. Thank you. Your Founder Lifetime seat is permanent: Cartographer-tier access, unlimited saves, all current and future expansion packs. You also get the Founder badge on every dossier you publish. A direct line to the dev lives in Discord. The invite is on your account page. | 53 | the same | 53 | kept: FOR THE OWNER | promises about money and a line on who made the site (section 3). PLAUSIBLE whether the mail is still sent |
| M9 | `emailTemplates.js:151-154` (the mail at the daily cap without an account) | Sign up for a free account to unlock: Up to Town size (Capital with a Cartographer subscription). Saved settlements (3 free). PDF export of any saved dossier. | 27 | the same | 27 | kept: FOR THE OWNER | a promise about money the config does not keep (section 3) |
| M10 | `emailTemplates.js:158`, `:185` (sign-off, two mails) | — SettlementForge | 1 | SettlementForge | 1 | changed (a) | W10 a long dash in words we write |
| M11 | `emailTemplates.js:172-174` (the retention mail) | Your account has returned to the free tier, so settlements beyond your free slots are held in read-only retention. They will be permanently removed after {retentionUntil} unless you act. | 29 | the same | 29 | kept: a promise, not checked | a line about deletion; the code that removes them was not read: PLAUSIBLE. Not reworded |

### 3.1 For the owner: promises the code does not keep as worded

| Row | The promise | What the code does | A form that would hold, for his choice only |
|---|---|---|---|
| M9 | "Sign up for a free account to unlock: Up to Town size (Capital with a Cartographer subscription) ... PDF export of any saved dossier" | A free account forges every size; only no account stops at a town (`src/config/pricing.js:249`). A free account does not export freely: a dossier's PDF is $2.99 (`pricing.js:252-257`, `:318-319`), CONFIRMED | "Sign up for a free account to forge every size, from thorpe to metropolis, save 3 settlements, and keep any dossier's PDF for $2.99." |
| M8 | "You are one of the first {N} supporters" and "Your Founder Lifetime seat is permanent: Cartographer-tier access, unlimited saves, all current and future expansion packs." | Chairs are given by invitation and have no price (`pricing.js:284-294`); the Founder tier holds 30 credits once against Cartographer's 30 a month (`:269`, `:300`). "all current and future expansion packs" names nothing the config holds. The same tier is the subject of `PAGE-guide-2.md` FQ9 | his: the mail is rewritten from the Founders' Hall's own lines, or retired if it is no longer sent (PLAUSIBLE) |
| M8 | "A direct line to the dev lives in Discord." | a line that says who made the site | LISTED, not changed |
| S25 | the recovery path's first lines | a question of privacy, sent to the chair in the seat's report, not written here | his |
| M11, M5 | removal after a date; "first three saves" | not checked to the end (PLAUSIBLE) | none proposed |

## 4. The measure

The peers' nearest class is "signup" (`tables/cross/words-by-page/signup.md`; README section c): words for each point 24.5, 15 and 12, ours 15; devices 0, 0 and 0, ours 1 (the plan's name). No peer account page was read (account: "no peer page"), so the Account page has no peer figure, and no peer's mail was read: PLAUSIBLE that none exists in the study.

| Measure | Peers (class 1; weighted; all alike) | Sign-in family today | after |
|---|---|---|---|
| Words, the six pages together (this table's rows) | 114 for one page (readers' count) | 443 | 430 |
| Words for a point (register) | 24.5; 15; 12 | 15 | about 14 |
| Devices | 0; 0; 0 | 1 ("a free {tier} account") | 1, a name, kept |

The pages were already the plainest on the site. The changes here are mostly of case, one name for the link, and the error wiring (S34). The mails: 184 words today, 173 after, with one device ("Forge well.").

## 5. Signs, before and after

| Sign | Before | After | Rows |
|---|---|---|---|
| RULE B | 1 | 0 | M3 (B6) |
| W4 | 1 | 0 | M2 |
| W5 | 1 | 0 | S7 |
| W8 an error that does not say what happened | 1 place (three paths) | 0 | S34 (a wiring, the words exist) |
| W10 | 2 | 0 | M10 |
| W11 | 8 | 0 | S1 to S5, S21, S23, S29 |
| A13 | 1 | 0 | M4 |
| Said twice | 4 | 0 | S9, S13, S15, S23 |
| Five names for one link | 5 | 3 (sign-in, confirmation, recovery: each says which link) | S24, S27, S28, S30 |
| A promise the code does not keep as worded | 2 | 2, held for the owner (3.1) | M8, M9 |

Pins that hold a changed line (listed, none changed): S15 "or continue with", `tests/copy/copy.test.js`; M3, `tests/lib/emailTemplates.test.js:118-122` (RULED-1 section 6). "Welcome back" (S6, kept) is pinned in `tests/copy/copy.test.js`, `tests/store/appNavSsot.test.js`, `tests/ui/homeHeroInstantOrigin.test.jsx`, `e2e/flow-b-auth-credits-ai.spec.js`, `e2e/flow-c-save-journey.spec.js`. Every other changed line was searched by a distinctive phrase in `tests`, `e2e` and `scripts`; no pin was found. The roadmap's guards for these pages: `tests/lint/uiA11yContract.walker.test.js`, `tests/copy/signInUnlocks.test.js`, `tests/lint/errorCopyBaseline.test.js` (not opened; PLAUSIBLE that S34's wiring moves the last).

PLAUSIBLE, not read to the end: what "Remember me" stores (S10); both reset links showing at once (S13); the hosted link lifetime (S18); whether the Founder's and the cap mails are still sent (M8, M9); "first three saves" (M5); the removal after retention (M11).
