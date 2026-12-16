# THE STRICT PASS, UNIT G: THE ACCOUNT AND THE SIGN-IN'S FAMILY. THE TABLE

Seat: STRICT G 1, of the twenty-first chair, on `lane/strict-g-2026-12-16`, made at THE FIFTH MERGE's tip
`e2410d99dbb0910b61603e7bc9a3ba617e631f51`. Bound by `prompts/STRICT-G-ACCOUNT.txt` and `prompts/START-STRICT-PASS.txt`
on the chair's record at `21f15ce1bb9473fe5aa5e211bd7ea819586d283b`, read with the seating message's overrides (i) to
(xi). SECURITY CLASS, BY POINTER AND BY GUARANTEE: words alone; no condition, call, order of steps, element, attribute,
style or test id changes, and nothing a reader is or is not shown.

THE SURFACE: the Account (`/account`) in each of its seven sections and the AI section where a plan opens it; the
sign-in pop-up at `/signin`, `/register`, `/reset-password` and wherever it opens (its words alone: its form and its
guard are the chair's); the sign-in's sheet at `/set-new-password`, `/verify-email`, `/confirm-email`. NOT THIS UNIT'S:
the header's menu of the account and the footer (unit J); the Account's Support address (stays as it is).

HOW IT WAS READ: every file that prints a line of the surface read in source, its strings' keys read in
`src/copy/en.js`; the base served (`vite --mode e2e`, local data) and walked in the container's browser at 1,440 and
390, the Account seated signed in on the Wanderer plan through the development store (no real account, no backend).
The Account's larger sections (Subscription and what stands under it, Data, AI provider and keys, Support, Email
preferences, the Founder's lines) were drafted by a read-only helper of this seat from their source and checked by
the seat; every REWRITTEN row was read by the seat against its file. Kinds: COMMON point 15 with T-48 point 2 (b):
LABEL, ACTION, STATE, ERROR, PROMISE, REASON, or NONE. Reasons cite START-STRICT-PASS by section (C 7 the first test,
C 8 the second, C 9, D, E 12) and the chair's files (T-48 3 (a) to (l); T-49 3 to 5; one list = T-49 4). A row may
hold several lines of one place and one verdict; "unreached (source)" marks a line no page reaches.

THE COUNT (part one), AS BUILT: 339 rows. KEPT 140; REWRITTEN 70; GONE 0; HELD 127 (each drafted; built only on the chair's
ruling of that row by name); POINTERS 2 (AS PUSHED FIRST at `46c494cd`: KEPT 152, REWRITTEN 58, HELD 127; the moves since are the second pen's, part three). THE APP'S OWN WORDS on the surface, walked at 1,440 (every visible text node
of the pop-up, the sheet and the Account's sheet, with every spoken name, hover note and placeholder; the Account's
seven sections each counted with its menu; signed in on the Wanderer plan): BEFORE 1,128; AFTER 1,099.

ROWS THAT ARE ANOTHER'S, for the chair: 7 (`common.close`, unit J's key); 31 (`lib/refusalReasons.js`, unit J's
errors); 39 (the captcha's own widget); 68 (the same names stand in the header's menu, unit J's `AccountMenu.jsx`);
72 and 171 (the Guide, `HowToUse.jsx`, unit I's, prints "Login and security", "Customer Support" and "Redeem a code" as the Account prints them on the base: at the build they read "Security", "Support" and "Redeem code"; the Guide's rows follow, unit I's);
126 and 299 (`config/pricing.js`, the model names, override (x)); 268 (`lib/surveyorByok.js`); 328
(`lib/emailPreferences.js`). FOR THE CHAIR BY (vi): row 92 ("Save profile" saves nothing Profile prints since (31));
a find, not a word: a new account's password must be 6 characters at sign-up and 8 at a change (rows 30, 103).
THE HELPER'S FIND, for the chair: two held rows of money disagree with each other (rows 206 and 305).

THE CHAIR'S RULING OF 07:04 UTC ON THE HELD ROWS (by message, after the build's push): recorded in each held row's verdict and reason as "RULED". NOT YET BUILT: see STATE's RESUME PLAN. Row 30, 103 (n): no change; each message stays true to its own check.

## PART ONE: EVERY LINE

### The sign-in pop-up (`AuthModal.jsx`, `auth/AuthPanel.jsx`, `auth/sheetControls.jsx`, `auth/ForgotPasswordFlow.jsx`): `/signin`, `/register`, `/reset-password` and the pop-up wherever it opens. ITS FORM IS THE CHAIR'S; ITS WORDS ARE THIS UNIT'S; every pin of its words that moves is listed for the chair's signature (part three)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 1 | Tab title, `/signin` (`routes.js`, this view's entry) | LABEL | "Sign in" | KEPT | (the same) | Tested: the one list (d); the heading now says it too |
| 2 | Tab title, `/register` (`routes.js`) | LABEL | "Create your account" | REWRITTEN | "Create account" | One list (d); C 7: "your" adds nothing; T-49 3 (i) the tab and the heading one word |
| 3 | Tab title, `/reset-password` (`routes.js`) | LABEL | "Reset your password" | REWRITTEN | "Reset password" | One list (d); C 7 |
| 4 | Pop-up heading, sign in (`auth.modalTitle`) | LABEL | "Welcome back" | REWRITTEN | "Sign in" | T-48 3 (g): a heading names the sheet; a greeting is no name (the route file's own note says so); C 8 the same word everywhere; also wrong for a first visit |
| 5 | Pop-up heading, create (from the route's title) | LABEL | "Create your account" | REWRITTEN | "Create account" | Follows the route's title (one source); one list (d) |
| 6 | Pop-up heading, reset (from the route's title) | LABEL | "Reset your password" | REWRITTEN | "Reset password" | As above |
| 7 | Pop-up close, printed and spoken (`common.close`, another's key) | ACTION | "Close" / "Close" | KEPT | (the same) | Tested; T-46 point 7 |
| 8 | The two tabs (`AuthPanel.jsx`) | ACTION | "Sign in" / "Create account" | KEPT | (the same) | Tested: one list (d); sentence case (LOOK SITE 4 (d)) |
| 9 | Create tab, the line under the tabs (`auth.signupSubtitle`) | PROMISE / REASON | "A free {tier} account saves your work and opens every size." | HELD, RULED: BUILT (G 2) | DRAFT: "A free account saves your settlements and opens every size." | D: says what is kept. One list (c): "a free account", the plan's name not needed; "work" is near, "settlements" exact (C 8); RULED 07:04 (a): the draft stands; built with the other rows |
| 10 | Field label, email (`auth.placeholder.email`; also the reset form's spoken name) | LABEL | "Email address" | REWRITTEN | "Email" | C 7: "address" adds nothing a reader needs beside a field of type email |
| 11 | Field label, password (`auth.placeholder.password`) | LABEL | "Password" | KEPT | (the same) | Tested |
| 12 | Field label, confirm (`auth.placeholder.confirmPassword`) | LABEL | "Confirm password" | KEPT | (the same) | Tested |
| 13 | Reveal toggle, printed (`sheetControls.jsx`) | ACTION | "Show" / "Hide" | KEPT | (the same) | Tested; the spoken name carries the object |
| 14 | Reveal toggle, spoken (`auth.password.show`/`hide`) | ACTION | "Show password" / "Hide password" | KEPT | (the same) | Tested: two toggles could not otherwise be told apart by ear |
| 15 | Checkbox (`auth.rememberMe`) | LABEL (a choice) | "Remember me on this device" | KEPT | (the same) | Tested: "on this device" says the scope the reader trusts by (C 7 keeps it) |
| 16 | Submit, sign in / create (`auth.button.signIn`, `createAcct`) | ACTION | "Sign in" / "Create account" | KEPT | (the same) | One list (d) |
| 17 | Submit's wait (`auth.button.working`; also the reset steps and the resend) | STATE (a wait) | "Working..." | HELD, RULED: BUILT (G 2) | DRAFT: "Signing in…" / "Creating account…" / "Sending…" by the step (one key per step) | D: a message on the sign-in's family. T-48 2 (c): a wait names the step under way; "Working" names none. The draft needs keys split, a words-only change of which key a line reads; RULED 07:04 (b): a step's own word only where that place's own call reads its own key with no new condition; where one call serves two steps "Working…" stays; the builder lists which places took a step's word |
| 18 | Below the submit (`auth.password.forgot`) | ACTION | "Forgot password?" | REWRITTEN | "Reset password" | One list (d) names it out by name |
| 19 | Divider (`auth.oauth.divider`) | LABEL | "or" | KEPT | (the same) | Tested |
| 20 | Divider's default, never passed (`sheetControls.jsx`) | LABEL | "or with email" | KEPT | (the same) | Unreached (source): every caller passes "or" |
| 21 | A provider's button, printed and its hover note (`sheetControls.jsx`) | ACTION | "Continue with Google" / "Continue with Discord" | REWRITTEN | "Sign in with Google" / "Sign in with Discord" | T-48 3 (a): "Continue" only between the steps of one flow; the act is signing in (one list (d)); shown only in sign-in mode |
| 22 | Email link button (`auth.button.emailLink`) | ACTION | "Email me a sign-in link" | KEPT | (the same) | Tested: verb, object; "me" tells it from a link sent elsewhere |
| 23 | Local mode line (`auth.localMode`; unreached where the service is configured) | STATE | "Running in local mode. No backend configured." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Sign-in is off here." | D: a message. C 8: "backend" is the machinery's; RULED 07:04 (a): the draft stands; built with the other rows |
| 24 | Local mode OAuth line (`AuthPanel.jsx`, unreached where configured) | STATE | "OAuth ({provider}) is mocked in local mode. No real sign-in occurred." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Sign-in with {provider} is off here." | D; C 8: "OAuth", "mocked" are the machinery's; RULED 07:04 (a): the draft stands; built with the other rows |
| 25 | After a sign-up that needs a confirmation (`AuthPanel.jsx`) | STATE | "Check {email} for a confirmation link." | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as it stands | D. Both tests pass; RULED 07:04 (a): the draft stands; built with the other rows |
| 26 | Its way back (`auth.button.backToSignIn`; also the reset flow's and `/set-new-password`'s foot) | ACTION | "Back to sign in" | REWRITTEN | "Sign in" | C 7: "Back to" adds nothing; one list (d); a link's words say where it goes. `authLinkBackSpellingContract` holds the family to the one key, unchanged |
| 27 | After an email link is sent (`auth.magic.sent`) | STATE / PROMISE | "Check {email} for a sign-in link. It works for one hour." | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as it stands | D. Both tests pass; "one hour" cannot be proven from the client and is the service's setting: the chair's to confirm; RULED 07:04 (a): the draft stands; built with the other rows |
| 28 | Resend (`auth.button.resend`) | ACTION | "Resend link" | KEPT | (the same) | Tested |
| 29 | Use another (`auth.button.differentEmail`; `auth.recovery.startOver`) | ACTION | "Use a different email" | KEPT | (the same) | Tested |
| 30 | Every error of the pop-up (`auth.error.invalid`, `emailNotConfirmed`, `rateLimit`, `network`, `passwordTooShort`, `emailMayExist`, `passwordMismatch`, `emailRequired`, `signInFailed`, `signUpFailed`, `magicLinkFailed`, `oauthFailed`) | ERROR | (twelve lines, as `en.js` prints them) | HELD, RULED: BUILT (G 2) | DRAFT: each KEPT but three: `signInFailed` "Sign-in did not complete. Try again."; `signUpFailed` "The account was not created. Try again."; `magicLinkFailed` "The sign-in link was not sent. Try again." | D: every message. T-48 3 (j): what happened, then one act; the three drafts say what happened in plain words, not the act's noun; RULED 07:04 (a): the draft stands; built with the other rows |
| 31 | A refusal above the form (`SheetRefusal`, words from `lib/refusalReasons.js`) | ERROR / REASON | (the refusal's rubric and body) | HELD, RULED: BUILD | ANOTHER'S FILE (`lib/refusalReasons.js`, unit J's errors): listed, not drafted here | D; E 17; RULED 07:04 (a): the draft stands; built with the other rows |
| 32 | After a new password is set (`auth.setNew.signInNotice`) | STATE | "Your password is set. Sign in with your new password." | HELD, RULED: BUILT (G 2) | DRAFT: "Password set. Sign in with the new one." | D. C 7: "Your" and "password" said twice; RULED 07:04 (a): the draft stands; built with the other rows |
| 33 | Reset step 1, field (`auth.placeholder.email`) | LABEL | "Email address" | REWRITTEN | "Email" | As the row above (one key) |
| 34 | Reset step 1, submit (`auth.recovery.lookupCta`) | ACTION | "Continue" | KEPT | (the same) | T-48 3 (a): between the steps of one flow, as allowed |
| 35 | Reset step 2, the question (from the question's own text, else `auth.recovery.questionProse`) | REASON | "Answer your security question to confirm this account is yours." | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as it stands | D (security); RULED 07:04 (a): the draft stands; built with the other rows |
| 36 | Reset step 2, field (`auth.recovery.answerLabel`) | LABEL | "Your answer" | REWRITTEN | "Answer" | C 7: T-48 3 (a) "Library, not Your library" |
| 37 | Reset step 2, submit (`auth.recovery.verifyCta`) | ACTION | "Verify answer" | REWRITTEN | "Check answer" | C 8: the short common word |
| 38 | Reset messages (`auth.recovery.noAccount`, `noQuestion`, `sent`, `wrongAnswer`, `tooMany`, `unavailable`) | ERROR / STATE | (six lines, as `en.js` prints them) | HELD, RULED: BUILT (G 2) | DRAFT AS RULED: `noAccount` "No account was found for that email. Check the spelling, or create an account."; `noQuestion` as drafted; the other four KEPT | D. T-48 3 (a): the app is never "we"; one list (d); RULED 07:04 (c) |
| 39 | Captcha (`CaptchaGate`, another's part) | (none of this unit's) | (the provider's own widget) | KEPT | (the same) | Not the app's words |

### The sign-in's sheet (`auth/SignInSheet.jsx`): `/set-new-password`, `/verify-email`, `/confirm-email`

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 40 | The sheet's name link, printed | LABEL | "SettlementForge" | KEPT | (the same) | The site's name; the theme stays (C 10) |
| 41 | The sheet's name link, spoken | ACTION | "SettlementForge home" | REWRITTEN | "SettlementForge" | T-48 2 (a): a spoken name is written as its printed word; it goes to Create, not home, so "home" was untrue |
| 42 | `/set-new-password`, tab title and heading (`routes.js`, `auth.setNew.title`) | LABEL | "Set a new password" | KEPT | (the same) | Tested |
| 43 | `/set-new-password`, the check's wait (`auth.confirm.confirming`) | STATE (a wait) | "Confirming…" | HELD, RULED: BUILT (G 2) | DRAFT: "Checking the reset link…" | D. T-48 2 (c): names the step; "Confirming" names the email page's step, not this one; RULED 07:04 (a): the draft stands; built with the other rows |
| 44 | `/set-new-password`, fields (`auth.setNew.newLabel`, `confirmLabel`) | LABEL | "New password" / "Confirm new password" | KEPT | (the same) | Tested |
| 45 | `/set-new-password`, submit (`auth.setNew.submit`) | ACTION | "Set new password" | REWRITTEN | "Set password" | C 7: the heading says "new" |
| 46 | `/set-new-password`, messages (`auth.setNew.success`, `failed`, `requestProse`; the field errors `passwordRequired`, `passwordTooShort`, `passwordMismatch`) | STATE / ERROR | "Password set." / "We could not set your password. The reset link may have expired. Request a new one." / "This reset link is missing or expired." / (three errors) | HELD, RULED: BUILT (G 2) | DRAFT: `failed` "Your password was not set. The reset link may have expired: send a new one."; the rest KEPT | D. T-48 3 (a): no "we"; RULED 07:04 (a): the draft stands; built with the other rows |
| 47 | `/set-new-password`, its act (`auth.setNew.requestLink`) | ACTION | "Send a reset link" | KEPT | (the same) | Tested |
| 48 | `/verify-email`, tab title and heading (`routes.js`, `auth.verify.title`) | LABEL | "Verify your email" | REWRITTEN | "Confirm your email" | One list (d) |
| 49 | `/confirm-email`, tab title as it opens (`routes.js`) and heading until confirmed (`auth.verify.title`) | LABEL | "Verify your email" | REWRITTEN | "Confirm your email" | One list (d); one key with the row above |
| 50 | `/confirm-email`, heading once confirmed (`auth.confirm.title`) | LABEL | "Email confirmed" | KEPT | (the same) | Tested |
| 51 | `/verify-email` and `/confirm-email`, waits (`auth.verify.confirming`, `auth.confirm.confirming`) | STATE (a wait) | "Confirming your email…" / "Confirming…" | HELD, RULED: BUILT (G 2) | DRAFT: both "Confirming your email…" | D. One step, one line; RULED 07:04 (a): the draft stands; built with the other rows |
| 52 | `/verify-email` and `/confirm-email`, outcomes (`auth.verify.confirmed`, `expired`; `auth.confirm.confirmed`, `failed`) | STATE / ERROR | (four lines, as `en.js` prints them) | HELD, RULED: BUILT (G 2) | DRAFT: `confirm.failed` "This link did not confirm your email. It may have expired: sign in and send a new one."; the rest KEPT | D. T-48 3 (a): no "we"; RULED 07:04 (a): the draft stands; built with the other rows |
| 53 | `/verify-email`, continue (`auth.verify.continue`) | ACTION | "Continue" | REWRITTEN | "Go to Create" | T-48 3 (a): "Continue" only between steps of one flow; the press opens Create (one list (g): "Go to" with the name) |
| 54 | `/confirm-email`, close (`auth.confirm.closeTab`) | ACTION | "Close this tab" | KEPT | (the same) | Tested |
| 55 | Both, the way to sign in (`auth.verify.goSignIn`, `auth.confirm.goSignIn`) | ACTION | "Go to sign in" | REWRITTEN | "Sign in" | One list (d); C 7 |

### Lines of the family's source that no page reaches

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 56 | `auth/authUI.jsx`: the panel's own controls and `AuthPageShell` (every caller passes the sheet; the shell has no caller) | (labels, actions) | "Continue with {label}", "Show", "Hide", "SettlementForge home", the role marks | KEPT | (the same) | Unreached (source). Words of dead parts are not tuned; their removal is code, named as a follow-up |
| 57 | `en.js` keys read by nothing: `auth.discord.label`, `auth.google.label`, `auth.oauth.failed`, `auth.email.*`, `auth.password.label`, `auth.password.register`, `auth.legal`, `auth.security.heading`, `auth.security.saveDeferred`, `auth.error.generic` | (various) | (as `en.js` prints them) | KEPT | (the same) | Unreached (source). Deleting a key is not a word's change; named as a follow-up |

### The Account's frame (`AccountPage.jsx`, `account/AccountNav.jsx`, `account/UnreadMessageBadge.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 58 | Tab title (`routes.js`) and, per section, "<section's heading> · Account" | LABEL | "Account" | KEPT | (the same) | Tested; the section's part follows the rows below |
| 59 | Heading | LABEL | "Account" | KEPT | (the same) | Tested |
| 60 | The deck under it | STATE | the reader's own email | KEPT | (the same) | The reader's data, not the app's words |
| 61 | Signed out, the page's one line (the address is guarded, so rarely reached) | REASON | "Sign in to access your account settings." | HELD, RULED: BUILT (G 2) | DRAFT: "Sign in to see your account." | D: a message on the Account. C 8: "see" over "access"; "settings" adds nothing; RULED 07:04 (a): the draft stands; built with the other rows |
| 62 | The menu's spoken name | LABEL | "Account settings" | KEPT | (the same) | Tested: names the landmark apart from the page's heading |
| 63 | Menu entries | LABEL | "Profile", "Security", "Subscription", "Messages", "Support", "Preferences" | KEPT | (the same) | Tested: short names of things; one list (d) "Security", "Support" |
| 64 | Menu entry, Data | LABEL | "Data" | REWRITTEN | "Data and privacy" | T-49 3 (i): the tab's word and the heading's one; the heading stays, since the Terms and the Privacy page (held text) send a reader to "Data and privacy" |
| 65 | Menu entry, AI | LABEL | "AI & keys" | REWRITTEN | "AI provider and keys" | T-49 3 (i): the tab takes the heading's words, which the Guide (unit I) prints |
| 66 | Messages entry's spoken count (`AccountNav.jsx`, `UnreadMessageBadge.jsx`) | STATE | "Messages, {n} unread message(s)" / the badge "{n}" and "9+" | KEPT | (the same) | Tested |
| 67 | Staff door, phone | ACTION | "Admin" | KEPT | (the same) | Tested (staff alone see it) |
| 68 | Staff door, desk: names | ACTION | "Support console" / "Developer Admin Panel" | REWRITTEN | "Support console" / "Developer admin panel" | T-48 2 (a): sentence case on a control. The header's menu says the same words; that row is unit J's, listed |
| 69 | Staff door, desk: lines | LABEL | "Work the support queue, look up accounts, and read the usage dashboards" / "Manage users, credits, roles, and system configuration" | KEPT | (the same) | Tested: staff's own words for their tools |
| 70 | Menu foot | ACTION | "Sign out" | KEPT | (the same) | One list (d) |
| 71 | The panel's spoken names (`PANEL_LABELS`) | LABEL | "Profile", "Security", "Subscription", "Messages", "Customer Support", "Data and privacy", "Preferences", "AI provider and keys" | REWRITTEN | "Customer Support" to "Support"; the rest KEPT | One list (d); T-49 3 (i): the tab, the heading and the spoken name one word |
| 72 | Section headings the tab title reads (`SECTION_HEADINGS`) | LABEL | "Login and security", "Customer Support" (and six that agree with their headings) | REWRITTEN | "Security", "Support" | One list (d) by name; `accountSectionTitleContract` holds each title to its printed heading. THE GUIDE prints both old names (`HowToUse.jsx`, unit I's): listed for it |
| 73 | Preferences: the tab title's heading | LABEL | "Email preferences" | KEPT | (the same) | The panel holds two sections, each named by its thing; the tab names both |

### Profile (`account/AccountProfileSection.jsx`, `account/AccountIdentitySection.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 74 | Heading | LABEL | "Profile" | KEPT | (the same) | Tested |
| 75 | The name, or where none is set (`account.setDisplayName`) | LABEL | "Set display name" | KEPT | (the same) | Tested: says what is absent and what to do |
| 76 | Edit, printed and spoken | ACTION | "Edit" / "Edit name" | KEPT | (the same) | Tested: the spoken name names its object |
| 77 | Name field, spoken | LABEL | "Display name" | KEPT | (the same) | Tested |
| 78 | Save, printed and spoken | ACTION | "Save" / "Save name" | KEPT | (the same) | Tested |
| 79 | Cancel, printed and spoken | ACTION | "Cancel" / "Cancel editing" | KEPT | (the same) | Tested |
| 80 | Name errors (`errors.civilityName`, `errors.namingFail`, the service's own message) | ERROR | "That name can’t be used here. If you think this is wrong, write to Customer Support." / "That name could not be saved. Try again." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "That name cannot be used. If this is wrong, write to Support." | D. One list (d) "Support"; one register, no contraction; RULED 07:04 (a): the draft stands; built with the other rows |
| 81 | Role marks | LABEL | "Developer", "Admin", "Support" | KEPT | (the same) | Tested (staff alone) |
| 82 | Profile image, label (twice: picking, and set) | LABEL | "Profile image" | KEPT | (the same) | Tested |
| 83 | Crop's apply | ACTION | "Use this image" | KEPT | (the same) | Tested |
| 84 | Upload / replace | ACTION | "Upload an image" / "Replace" | REWRITTEN | "Upload image" / "Replace" | C 7: "an" adds nothing |
| 85 | Remove | ACTION | "Remove" | KEPT | (the same) | One list (f): takes out |
| 86 | File input, spoken | ACTION | "Choose a profile image file" | REWRITTEN | "Choose profile image" | C 7: "a", "file" add nothing |
| 87 | The image's hint | PROMISE | "PNG, JPEG, or WebP, at least {n} pixels square. Cropping happens on your device. The original file, and anything your camera recorded in it, stays in this browser." | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as it stands | D: says what is kept. Both tests pass; RULED 07:04 (a): the draft stands; built with the other rows |
| 88 | Without an image | PROMISE | "Without an image you keep your initial." | HELD, RULED: BUILT (G 2) | DRAFT: "Without an image, your initial shows." | D: what is shown. C 8: says the state; RULED 07:04 (a): the draft stands; built with the other rows |
| 89 | Who sees the name and image | PROMISE | "Your public name appears on what you publish to the Gallery. Your image is shown only on this page." | LEFT THIS UNIT | DRAFT (with the second pen): "Your display name appears on what you publish to the Gallery. Your image is shown only on this page." | D: what is shown; RULED 07:04 (a): the draft stands; built with the other rows; by the chair's word of 07:34 UTC the line goes to GALLERY VISITOR 1's unit (52): this unit leaves it exactly as it stands |
| 90 | Image errors (`errors.avatarReadFail`, `avatarUploadSignIn`, `avatarSaveFail`, `avatarUploadFail`, `avatarRemoveSignIn`, `avatarRemoveFail`) | ERROR | (six lines, as `en.js` prints them) | HELD, RULED: BUILT (G 2) | DRAFT: `avatarUploadFail` "The image did not upload. Try again."; the rest KEPT | D. T-48 3 (j): what happened, then one act; RULED 07:04 (a): the draft stands; built with the other rows |
| 91 | Founder's toggle, line and bio (`FounderCreditToggle.jsx`, `FounderChairBio.jsx`) | (pointer) | (their rows stand in the Founder's part below) | POINTER | (none) | A pointer, not a line |
| 92 | Save button | ACTION | "Save profile" | KEPT | (the same) | A ROW FOR THE CHAIR (A 9): the press saves the email setting and the AI model choice, neither printed on Profile since (31) moved the model to Data. No word can make it true without a change of what is shown, which is not this unit's; RULED 07:04 (m): KEPT; the button goes to a look builder |
| 93 | Save button, states | STATE | "Saving..." / "Saved" | REWRITTEN | "Saving…" / "Saved" | Tested: names the step; the control's own states; second pen: one ellipsis character |
| 94 | Save error (`AccountPage.jsx` fallback, else the service's message) | ERROR | "Your profile was not saved. Try again." | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as it stands | D; RULED 07:04 (a): the draft stands; built with the other rows |

### Security (`account/AccountSecuritySection.jsx`, `account/AccountRecoveryQuestionsSection.jsx`, `auth/SecurityQuestionsFields.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 95 | Heading | LABEL | "Login and security" | REWRITTEN | "Security" | One list (d) by name: "the Account's section is 'Security' as its tab says" |
| 96 | Password, label | LABEL | "Password" | KEPT | (the same) | Tested |
| 97 | Open the change | ACTION | "Change password" | KEPT | (the same) | Tested |
| 98 | Reset by email | ACTION | "Reset via email instead" | REWRITTEN | "Email me a reset link" | C 7: "instead" adds nothing; C 8: verb with its object, as "Email me a sign-in link" |
| 99 | Reset by email, sent | STATE | "Reset email sent" | HELD, RULED: BUILT (G 2) | DRAFT: "Reset link sent" | D: a message. One word for one thing (a link, as everywhere else); RULED 07:04 (a): the draft stands; built with the other rows |
| 100 | Fields, printed and spoken | LABEL | "Current password" / "New password (8+ characters)" and spoken "New password" / "Confirm new password" | KEPT | (the same) | Tested: T-48 3 (d) a limit said before it is broken |
| 101 | Submit | ACTION | "Update password" | REWRITTEN | "Save password" | C 8: one act, one word: the opener says "Change", the submit saves |
| 102 | Cancel | ACTION | "Cancel" | KEPT | (the same) | Tested |
| 103 | Messages (`errors.pwEnterBoth`, `pwTooShort`, `pwMismatch`; the fallbacks "Could not update your password. Please try again.", "Could not send the reset email. Please try again."; done "Your password has been updated.") | ERROR / STATE | (as printed) | HELD, RULED: BUILT (G 2) | DRAFT: "Your password was not changed. Try again."; "The reset link was not sent. Try again."; "Password changed."; the three field errors KEPT | D. T-48 3 (a): no "please"; (j) what happened; RULED 07:04 (a): the draft stands; built with the other rows |
| 104 | Linked accounts, label | LABEL | "Linked accounts" | REWRITTEN | "Sign-in methods" | C 8: one thing one name: the line under it says "method"; a reader signs in by these (one list (d)) |
| 105 | Linked accounts, its rule | STATE (a limit) | "You must keep at least one method connected." | REWRITTEN | "Keep at least one sign-in method linked." | Tested: T-48 3 (d) a limit said before it is broken; every word carries it; second pen: one word with the acts "Link" and "Unlink" and the label |
| 106 | Providers | LABEL | "Google", "Discord", "Email & password" | REWRITTEN | "Google", "Discord", "Email and password" | Names of things; second pen: one way of joining |
| 107 | A provider's state and acts | STATE / ACTION | "Connected" / "Unlink" / "Link" | REWRITTEN | "Linked" / "Unlink" / "Link" | Tested; second pen: the state matches its acts |
| 108 | Email's state | STATE | "Email & password is connected." | REWRITTEN | "Email and password is linked." | Tested; second pen: as rows 106 and 107 |
| 109 | Provider errors | ERROR | "Could not link this provider." / "Could not unlink this provider." | HELD, RULED: BUILT (G 2) | DRAFT: "This sign-in method was not linked. Try again." / "This sign-in method was not unlinked. Try again." | D. T-48 3 (j): one act after what happened; RULED 07:04 (a): the draft stands; built with the other rows |
| 110 | Active session, label | LABEL | "Active session" | KEPT | (the same) | Tested |
| 111 | The device | LABEL | the device's label, else "This device" | KEPT | (the same) | Tested |
| 112 | The session's rule | PROMISE | "Your account allows one active session at a time. Signing in on another device signs this one out." | HELD, RULED: BUILT (G 2) | DRAFT: "One device at a time: signing in on another signs this one out." | D: what is protected. C 7; RULED 07:04 (a): the draft stands; built with the other rows |
| 113 | Sign out everywhere | ACTION | "Sign out everywhere" | KEPT | (the same) | One list (d) |
| 114 | Recovery, heading (`auth.security.account.heading`) | LABEL | "Account recovery questions" | REWRITTEN | "Recovery questions" | C 7: "Account" is the page |
| 115 | Recovery, its line (`…account.prose`) | PROMISE | "Set two questions and answers. If you forget your password, you are asked one of them, chosen at random, to confirm the account is yours." | HELD, RULED: BUILT (G 2) | DRAFT AS RULED: "If you forget your password, you answer one of these two, chosen at random, to show the account is yours." | D (security). C 7: "Set two questions" repeats the button; RULED 07:04 (d) |
| 116 | Recovery, states (`statusSet`, `statusNotSet`, `statusLoadFailed`, `saved`, `saveError`) | STATE / ERROR | (five lines, as `en.js` prints them) | HELD, RULED: BUILT (G 2) | DRAFT: `statusNotSet` "No recovery questions set."; `saveError` "Your recovery questions were not saved. Try again."; the rest KEPT | D. T-48 3 (a): no "we", no "please"; RULED 07:04 (a): the draft stands; built with the other rows |
| 117 | Recovery, current list label (`currentLabel`) | LABEL | "Current questions" | KEPT | (the same) | Tested |
| 118 | Recovery, acts (`edit`, `replace`, `save`, `cancel`) | ACTION | "Set recovery questions" / "Replace recovery questions" / "Save recovery questions" / "Cancel" | REWRITTEN | "Set questions" / "Replace questions" / "Save questions" / "Cancel" | C 7: the heading says "recovery" |
| 119 | Recovery, save's wait (`saving`) | STATE | "Saving" | KEPT | (the same) | The control's own state |
| 120 | Recovery, wait for the questions | STATE (a wait) | "Loading…" | HELD, RULED: BUILT (G 2) | DRAFT: "Loading your questions…" | D. T-48 2 (c) names the step; RULED 07:04 (a): the draft stands; built with the other rows |
| 121 | Question fields: the line (`auth.security.prose`) | PROMISE | "One of these is asked if you lose your password." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "One of these is asked if you forget your password." (strike where row 115 shows above it) | D (security); RULED 07:04 (a): the draft stands; built with the other rows |
| 122 | Question fields: labels (`question1`, `question2`, `answer1`, `answer2`, `choosePrompt`) | LABEL | "First question" / "Second question" / "First answer" / "Second answer" / "Choose a question" | KEPT | (the same) | Tested |
| 123 | Question fields: the questions (`lib` list) | LABEL | (the questions' own text) | KEPT | (the same) | Data a reader picks; not tuned by this pass |
| 124 | Question fields: errors (`auth.security.error.bothRequired`, `distinct`) | ERROR | "Choose both questions and answer each one." / "Choose two different questions." | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as they stand | D; RULED 07:04 (a): the draft stands; built with the other rows |

### Data: the AI model choice (`account/AccountModelPreferenceField.jsx`; moved to Data by CURES LOOK 2's (31))

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 125 | Field label | LABEL | "AI model preference" | REWRITTEN | "AI model" | C 7: "preference" is what a choice is; the label names the thing |
| 126 | The options (`AI_MODEL_OPTIONS`, `config/pricing.js`) | LABEL | (the model names) | HELD, RULED: BUILD | (the helper's row under AI provider and keys: override (x)) | Pointer; RULED 07:04 (a): the draft stands; built with the other rows |
| 127 | Save, and its states | ACTION / STATE | "Save" / "Saving..." / "Saved" | REWRITTEN | "Save" / "Saving…" / "Saved" | Tested; second pen: one ellipsis character |
| 128 | Save's error (the parent's) | ERROR | "Your profile was not saved. Try again." | HELD, RULED: BUILT (G 2) AS RE-RULED | DRAFT: "The AI model was not saved. Try again." | D. Here the press saves the model, not a profile; RULED 07:04 (a): the draft stands; built with the other rows; RE-RULED 08:23: one wording true of both saves, "Your changes could not be saved. Try again." (row 94 reads it too) |

### Messages (`account/AccountMessagesSection.jsx`, `account/OperatorMessagesProvider.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 129 | Heading | LABEL | "Messages" | KEPT | (the same) | Tested |
| 130 | Error's act | ACTION | "Retry" | REWRITTEN | "Try again" | One list (g): "Try again" and no other form |
| 131 | Errors (`OperatorMessagesProvider.jsx`) | ERROR | "Your messages did not load. Press Retry." / "Earlier messages did not load. Press Retry." / "This message could not be marked read." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): third line: "This message was not marked read." | D. C 7: the line says the control's name again (T-48 3 (h)); the control beside it is the act; RULED 07:04 (a): the draft stands; built with the other rows |
| 132 | Back | ACTION | "Back to messages" | KEPT | (the same) | Tested: says where it goes |
| 133 | Kinds and senders | LABEL | "Announcement", "Service", "Developer team", "Administration", "System notice" | KEPT | (the same) | Names of things |
| 134 | A message's date, none | STATE | "Date unavailable" | HELD, RULED: BUILT (G 2) | DRAFT: "No date" | D. C 7; RULED 07:04 (a): the draft stands; built with the other rows |
| 135 | Reply | ACTION | "Reply in Customer Support" | REWRITTEN | "Reply in Support" | One list (d) |
| 136 | Wait | STATE (a wait) | "Opening your messages…" | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as it stands | D; names the step; RULED 07:04 (a): the draft stands; built with the other rows |
| 137 | Empty | STATE | "You have no messages from SettlementForge." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "No messages." | D. T-48 3 (f): an empty page's title names what is absent; RULED 07:04 (a): the draft stands; built with the other rows |
| 138 | The list's spoken name | LABEL | "Messages from SettlementForge" | KEPT | (the same) | Tested: names the list apart from the heading |
| 139 | A row's spoken name / its mark | LABEL / STATE | "{subject}, unread" / "Unread" | KEPT | (the same) | Tested |
| 140 | More | ACTION | "Load more messages" / "Loading…" | REWRITTEN | "Show earlier messages" / "Loading…" | C 8: one act one word: the purchases' list says "Show earlier" for the same act; "earlier" is exact |

### Preferences: the bookmarks' side (`account/AccountBookmarksSideSection.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 141 | Heading | LABEL | "Dossier bookmarks" | KEPT | (the same) | Tested: the one list's "dossier" (T-49 4 (b)) |
| 142 | The choice's legend | LABEL | "The list of sections, and your actions, beside a settlement's page." | REWRITTEN | "Side" | C 7: the legend names the choice, not the thing again; the heading names the thing. Every word carries the question the two choices answer; second pen: a legend is a label, the name of a thing |
| 143 | The two choices, printed and spoken | LABEL | "Left side" / "Right side" | KEPT | (the same) | Tested |
| 144 | Where it is kept | PROMISE | "Kept on this device." | HELD, RULED: BUILT (G 2) | DRAFT: KEPT as it stands | D: says what is kept; RULED 07:04 (a): the draft stands; built with the other rows |



### Subscription (`AccountSubscriptionSection.jsx`, keys `account.*` in `src/copy/en.js`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 145 | Section heading (`account.subscriptionHeading`) | LABEL | "Subscription" | KEPT | (the same) | Tested: the tab's word (T-49 3 (i)) |
| 146 | Row label (`account.cardCurrentTier`) | LABEL | "Current tier" | REWRITTEN | "Plan" | One list (c): "plan", never "tier"; C 7 "Current" adds nothing on one's own account. Pins: `tests/copy/copy.test.js`, `tests/copy/wordsBuildC.pins.test.js` |
| 147 | Row value, elevated (`account.fullAccess`) | STATE | "Full access" | KEPT | (the same) | Tested: staff state, exact |
| 148 | Row value | STATE | the plan's name (`getTierDisplayName`) | KEPT | (the same) | Theme names (C 10) |
| 149 | Upgrade note, free plan | NONE (selling) | "Cartographer unlocks: unlimited saves and unlimited PDF/JSON export. It also unlocks neighbours and custom content." + closed mark | HELD, RULED: GONE, BUILT (G 2) | DRAFT: GONE | D: a plan's money line. Selling outside the landing and the plans' page (COMMON 15; E 12); "saves" out (one list (b)); British "neighbours" (one list (h)); both doors marked closed; RULED 07:04 (e): gone as drafted; the section's own button goes to the plans; 08:23: the element, its condition, its mark and the census row SB3 taken out (part four) |
| 150 | Row label (`account.cardCredits`) | LABEL | "Narrative credits" | REWRITTEN | "Credits" | One list (c): out "narrative credits". Pins: `tests/copy/copy.test.js`, `tests/copy/wordsBuildC.pins.test.js`, `tests/components/accountRuled8Reads.test.jsx` (check: it may read the Terms' line, `termsRefundsSection.test.jsx` and `pins/legal-terms.txt` are the Terms' own text, not this key) |
| 151 | Credits value, elevated | STATE | "∞" | KEPT | (the same) | Tested |
| 152 | Note, balance 0 and free narration unused | PROMISE | "Your first narration is free." | HELD, RULED: BUILT (G 2) | DRAFT: "Your first narration is free." (kept) | D: money promise; RULED 07:04 (a): the draft stands; built with the other rows |
| 153 | Row label (`account.cardSaves`) | LABEL | "Saved settlements" | KEPT | (the same) | One list (b) |
| 154 | Note at the limit | STATE | "Saves full." / "One save left." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Library full." / "Room for one more." | D (a message on the Account); one list (b): "save" not a thing's name; RULED 07:04 (a): the draft stands; built with the other rows |
| 155 | Note beside it | NONE (selling) | "Cartographer has unlimited saves." | HELD, RULED: KEPT | (the same) | D; selling (E 12); RULED 07:04 (f): at a full Library it is the way past the limit |
| 156 | Link to the plans | ACTION | "See Cartographer" | KEPT | (the same) | Tested: names its destination |
| 157 | Billing button | ACTION | "Manage subscription" | KEPT | (the same) | Tested; named so by the FAQ |
| 158 | Billing button, wait | STATE | "Opening portal..." | REWRITTEN | "Opening billing…" | T-48 2 (c): name the step; "portal" is the machinery's (C 8); one ellipsis character |
| 159 | Packs' label (`account.purchaseCreditsLabel`) | LABEL | "Buy credits" | KEPT | (the same) | Tested |
| 160 | Pack tile | PROMISE (money) | discount, credits figure, price, "{perCredit}/ea" | HELD, RULED: BUILT (G 2) | DRAFT: "{perCredit} each" in place of "/ea" | D: money; "/ea" is an abbreviation (C 8); RULED 07:04 (a): the draft stands; built with the other rows |
| 161 | Pack tile unit | LABEL | "credits" | KEPT | (the same) | Tested |
| 162 | Pack tile, wait | STATE | "Redirecting..." | REWRITTEN | "Opening checkout…" | T-48 2 (c); the word STRICT B 1 built for the same wait |
| 163 | Pack tile, closed | STATE | "Available at launch" pill | KEPT | (the same) | Another's file: the shared pill (`AvailableAtLaunchPill`) |
| 164 | `account.purchaseErrorTitle` | ERROR | "Purchase could not start. Try again or refresh the page." | KEPT | (the same) | UNREACHED: no file reads the key (src). Listed only |
| 165 | `account.profileHeading` | LABEL | "Profile" | KEPT | (the same) | UNREACHED: read by no file (src) |

### Referral and code (`ReferralRedeemBlocks.jsx`, `account.*`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 166 | Block label | LABEL | "Refer a friend" | KEPT | (the same) | Tested |
| 167 | Body, member / Founder | PROMISE (money) | "Share your account ID. When someone subscribes for the first time and names it, you each get a reward: a free month of Cartographer, or 10 credits for a founder." / "Share your account ID. When someone subscribes for the first time and names it, you get 10 credits." | HELD, RULED: BUILT (G 2) | DRAFT: "Give your account ID to a friend. When they first subscribe and name it, you each get a free month of Cartographer; a Founder gets 10 credits." / "Give your account ID to a friend. When they first subscribe and name it, you get 10 credits." | D: a reward is money. "Share" is the owner's word for the share act ((x)): "Give" here; C 7 "a reward:" says the list twice; RULED 07:04 (a): the draft stands; built with the other rows |
| 168 | Copy button + its spoken name | ACTION | "Copy account ID" | KEPT | (the same) | Tested; spoken name equals printed word |
| 169 | Copy button, done | STATE | "Copied" | KEPT | (the same) | Tested |
| 170 | No id (`referralNoId`) | ERROR | "Your account ID did not load. Reload the page." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D: a message; RULED 07:04 (a): the draft stands; built with the other rows |
| 171 | Block label + field's spoken name | LABEL | "Redeem a code" | REWRITTEN | "Redeem code" | Tested; second pen: C 7, as row 84 |
| 172 | Field placeholder | LABEL | "SFC-XXXXXXXXXXXX" | KEPT | (the same) | The code's form, exact |
| 173 | Button | ACTION | "Apply" | KEPT | (the same) | Tested |
| 174 | Button, wait | STATE | "Checking..." | REWRITTEN | "Checking the code…" | T-48 2 (c): names the step; one ellipsis character |
| 175 | Notes (`redeemValid`, `redeemAlreadyUsed`, `redeemInvalid`, `redeemCheckFailed`, `redeemUnavailable`) | STATE / ERROR | "Code accepted. Choose a purchase to use it." / "That code has already been redeemed on this account." / "That code is not valid." / "The code could not be checked. Try once more." / "Codes cannot be checked in this environment." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) / "This account has used that code." / (kept) / "The code was not checked. Try again." / "Codes cannot be checked here." | D: messages. One list (g) "Try again"; "environment" is the machinery's (C 8); RULED 07:04 (a): the draft stands; built with the other rows |
| 176 | Control after a valid code | ACTION | "Choose a purchase" | KEPT | (the same) | Tested |

### Past purchases (`AccountPurchaseHistoryPanel.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 177 | Heading + table's spoken name | LABEL | "Past purchases" | KEPT | (the same) | Tested |
| 178 | Wait | STATE | "Loading your purchases…" | KEPT | (the same) | Names what loads |
| 179 | Failure / empty | ERROR / STATE | "Your purchases did not load. Reload the page to try again." / "No purchases yet." | HELD, RULED: BUILT (G 2) | DRAFT: "Your purchases did not load. Reload the page." / "No purchases." | D: messages, money's record. C 7 "to try again" says Reload again; "yet" forecasts; RULED 07:04 (a): the draft stands; built with the other rows |
| 180 | Column heads | LABEL | "Date", "Item", "Amount", "Receipt" | KEPT | (the same) | Tested |
| 181 | Row link | ACTION | "Receipt" | KEPT | (the same) | Tested |
| 182 | More | ACTION / STATE | "Show earlier" / "Loading…" | KEPT | (the same) | Tested |

### Auto-reload (`AccountAutoReloadPanel.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 183 | Heading | LABEL | "Automatic credit reload" | REWRITTEN | "Auto-reload" | Tested; second pen: one word for one thing, as every other line of the panel |
| 184 | Load failure | ERROR | "Your auto-reload settings did not load. Reload the page to try again." | HELD, RULED: BUILT (G 2) | DRAFT: "Your auto-reload settings did not load. Reload the page." | D; C 7; RULED 07:04 (a): the draft stands; built with the other rows |
| 185 | Wait | STATE | "Loading…" | KEPT | (the same) | Tested |
| 186 | Prose | PROMISE (money) | "When your balance falls below the threshold, it is topped up to your target and your saved card is charged. Off by default. To save or change a card, buy a credit pack with “Save my card” checked." | HELD, RULED: KEPT | (the same) | D: a charge. C 7: "Off by default" is shown by the switch; RULED 07:04 (g): "Off by default." stays beside a charge to a saved card |
| 187 | Switch + spoken name | LABEL | "Enable auto-reload" | KEPT | (the same) | Tested |
| 188 | Field labels + spoken names | LABEL (money) | "When balance falls below (credits)", "Top up to (credits)", "Monthly spending cap ($)" / spoken "Monthly spending cap in dollars" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D: money lines; RULED 07:04 (a): the draft stands; built with the other rows |
| 189 | Month's spend | PROMISE (money) | "This month so far: ${spent} of ${cap}.00" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 190 | Open attempt | STATE (money) | "A reload of {n} credits needs card verification. Buy that pack on-session to complete it." / "A reload of {n} credits is in progress." | HELD, RULED: BUILT (G 2) | DRAFT: "A reload of {n} credits needs your card confirmed. Buy that pack yourself to finish it." / (kept) | D; "on-session" is the machinery's (C 8); RULED 07:04 (a): the draft stands; built with the other rows |
| 191 | Save error | ERROR | "Could not save auto-reload settings." | HELD, RULED: BUILT (G 2) | DRAFT: "Your auto-reload settings were not saved. Try again." | D; T-48 3 (j): one act; RULED 07:04 (a): the draft stands; built with the other rows |
| 192 | Save / wait / done | ACTION / STATE | "Save auto-reload" / "Saving…" / "Saved." | KEPT | (the same) | Tested |

### Chair transfer (`AccountSeatTransferPanel.jsx`; errors' keys in `en.js`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 193 | Section heading | LABEL | "Founder seat transfer" | REWRITTEN | "Chair transfer" | One list (c): a Founder holds a "chair"; "Founder" is said by the page. Pin: `tests/components/accountSeatTransferPanelSilent.test.jsx` |
| 194 | Offer to a nominee | PROMISE (money) | "You have been offered Founder seat #{id} for $99, through the official transfer process." | HELD, RULED: BUILT (G 2) | DRAFT: "You have been offered Founder chair #{id} for $99." | D; one list (c); C 7 "through the official transfer process"; RULED 07:04 (a): the draft stands; built with the other rows |
| 195 | Nominee's buttons | ACTION (money) | "Accept: email me a code" / "Verify & pay $99" / "Working…" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) / "Verify and pay $99" / (kept) | D: the price sits on the control; RULED 07:04 (a): the draft stands; built with the other rows |
| 196 | Row labels | LABEL | "Verification code", "Confirmation code", "Status", "Nominee", "Review ends", "Payout", "Your payout", "Nominee’s email" | KEPT | (the same) | Tested |
| 197 | Row label | LABEL | "Seat" | REWRITTEN | "Chair" | One list (c) |
| 198 | Field spoken names | LABEL | "Buyback payout form" / "Your payout form" / "Buyback confirmation code" | REWRITTEN | "Buyback payout" / "Your payout" / "Buyback confirmation code" | T-48 2 (a): the spoken name is the printed word ("Your payout", "Confirmation code"); second pen: two fields spoken alike cannot be told apart by ear; the printed words with "form" struck |
| 199 | Spoken names | LABEL | "Verification code", "Confirmation code", "Nominee’s email" | KEPT | (the same) | Equal to their printed labels |
| 200 | Placeholder | LABEL | "them@example.com" | KEPT | (the same) | Tested |
| 201 | States (`STATE_LABEL`) | STATE | "Awaiting the outgoing holder’s confirmation" / "Verified: awaiting payment" / "In the 72-hour review period" | REWRITTEN | "Waiting for the outgoing holder’s confirmation" / "Verified: waiting for payment" / "In the 72-hour review" | Tested: each says what is so; second pen: C 8 the common word; "review" as row 206 |
| 202 | State | STATE (money) | "Awaiting the $99 payment" | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Waiting for the $99 payment" | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 203 | State | STATE | "Completed: the seat has transferred" | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Chair transferred." | D: a message on a money panel. One list (c); C 7 "Completed:" says it twice; RULED 07:04 (a): the draft stands; built with the other rows |
| 204 | Payout states (`PAYOUT_LABEL`) | STATE (money) | "Your $49.50 payout is scheduled" / "Your payout is being released" / "Your payout has been released" / "Your payout is on hold" / "Your payout could not be completed. Contact support" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) / (kept) / (kept) / (kept) / "Your payout was not completed. Write to Support." | D; one list (d) "Support"; RULED 07:04 (a): the draft stands; built with the other rows |
| 205 | Outgoing buttons | ACTION (money) | "Stop this transfer" / "Set up cash payout (Stripe)" / "Take $49.50 as account credits instead" | HELD, RULED: BUILT (G 2) | DRAFT AS RULED: "Set up cash payout with Stripe" | D; (x): no other company named; RULED 07:04 (h): the press hands the reader to it |
| 206 | Outgoing prose | PROMISE (money) | "Transfer your Founder seat to another person through the official process: a fixed $99 price ($49.50 to you), a 72-hour review period, and verification of both parties. This does not move your account, credits, or worlds." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "...Your account, credits, and everything you have made stay with you." | D; one list (b) "world" out, (c) chair. NOTE FOR THE CHAIR: the FAQ's chair answer says chairs "are not for sale"; this panel prices one at $99; RULED 07:04 (k): the draft stands; shown to the owner with 305 |
| 207 | Payout options | PROMISE (money) | "Cash via Stripe (requires onboarding)" / "Account credits ($49.50)" / "Account credits" | HELD, RULED: BUILT (G 2) | DRAFT AS RULED: "Cash through Stripe (needs a payout account)"; the other options KEPT | D; (x); RULED 07:04 (h) |
| 208 | Buttons | ACTION | "Begin transfer: email me a code" / "Confirm" / "Confirm sale" / "Sell seat back: email me a code" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) / (kept) / (kept) / "Sell chair back: email me a code" | D: the sale's controls; one list (c); RULED 07:04 (a): the draft stands; built with the other rows |
| 209 | Note | REASON | "You’ll confirm with an emailed code. Re-enter your password first if prompted." | HELD, RULED: BUILT (G 2) | DRAFT: "You confirm with a code sent by email. Enter your password again if asked." | D: a message; RULED 07:04 (a): the draft stands; built with the other rows |
| 210 | Buyback heading | LABEL (money) | "Sell your seat back" | HELD, RULED: BUILT (G 2) | DRAFT: "Sell your chair back" | D; one list (c); RULED 07:04 (a): the draft stands; built with the other rows |
| 211 | Buyback prose | PROMISE (money) | "You can sell your Founder seat back to SettlementForge at any time. The seat returns to the pool and you receive the standing buyback amount at the payout form you elect." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Sell your chair back to SettlementForge at any time, and receive the buyback amount in the payout you choose." | D; C 7 "You can"; "pool" the machinery's; RULED 07:04 (a): the draft stands; built with the other rows |
| 212 | Notices | STATE | "A verification code was sent to your email." / "A confirmation code was sent to your email." (and `errors.seatCodeSent`) / "Confirmed. An invitation was emailed to your nominee." / "The transfer has been stopped." / "Your payout will be delivered as account credits." / `errors.seatSoldBack` "Your seat has been sold back. Your payout will follow." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) / (kept) / (kept) / (kept) / (kept) / "Your chair has been sold back. Your payout follows." | D; one list (c); RULED 07:04 (a): the draft stands; built with the other rows |
| 213 | Errors | ERROR | "The request could not be completed." / `errors.buybackStartFail` "The buyback could not be started." / `errors.buybackFail` "The buyback could not be completed." | HELD, RULED: BUILT (G 2) | DRAFT: "The request did not finish. Try again." / "The buyback did not start. Try again." / "The buyback did not finish. Try again." | D; T-48 3 (j): one act; RULED 07:04 (a): the draft stands; built with the other rows |

### Data and privacy (`AccountDataPrivacySection.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 214 | Section heading | LABEL | "Data and privacy" | KEPT | (the same) | Tested; the tab prints "Data" (T-49 3 (i)) but the nav and the tab's title are the parent's rows (`AccountNav.jsx`, `AccountPage.jsx` SECTION_HEADINGS); pinned by `tests/ui/accountSectionTitleContract.test.jsx`. Kept until the two move together |
| 215 | Model choice | (pointer) | `AccountModelPreferenceField.jsx` | POINTER | (none) | Its rows stand under "Data: the AI model choice" above |
| 216 | Import heading | LABEL | "Import my data" | REWRITTEN | "Import data" | C 7: "my" adds nothing on one's own Account. Pins: `tests/components/doorsCuresImportIntro.test.jsx`, `tests/store/accountImportSlice.test.js` (check: may be a comment) |
| 217 | Import intro (custom content open / closed) | LABEL | "Bring settlements, campaigns, and private custom content in from an export file." / "Bring settlements and campaigns in from an export file." | REWRITTEN | "Add settlements, campaigns, and private custom content from an export file." / "Add settlements and campaigns from an export file." | C 8: the verb over the phrasal "bring … in". Pin: `tests/components/doorsCuresImportIntro.test.jsx` |
| 218 | Import promise | PROMISE (what is kept) | "Imported records are added to this account. Nothing you have is overwritten." | HELD, RULED: BUILT (G 2) | DRAFT: "Nothing you have is overwritten." | D: what is kept. C 7: the intro says "Add"; RULED 07:04 (a): the draft stands; built with the other rows |
| 219 | File control | ACTION | "Choose export file" | KEPT | (the same) | Tested |
| 220 | File control's spoken name | ACTION | "Choose an export file to import" | REWRITTEN | "Choose export file" | T-48 2 (a): the spoken name is the printed word. Pins: `tests/ui/accountW4d.test.jsx`, `tests/ui/accountDataPrivacySection.test.jsx` |
| 221 | When saving is refused | REASON | "Sign in to import settlements." | HELD, RULED: BUILT (G 2) | DRAFT AS RULED: "This account cannot import settlements." | D; C 9; RULED 07:04 (i): shown only to a signed-in reader whose saving is refused |
| 222 | Preview | STATE | "This file holds {n} settlement(s) and {m} campaign(s)[ and {k} custom-content definition(s)]." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): keep the plural forms: "{n} settlement(s)" handled per count, or "Settlements: {n}. Campaigns: {m}." | D: a message of what is kept; "definition" the machinery's; RULED 07:04 (j): the draft, each count keeping the code's own singular-or-plural choice; nouns that take that ending ("custom-content items", "archived items", not "entries") |
| 223 | Preview, ledger | STATE | "Full ledger: {r} immutable revision(s), {a} archived definition(s), {p} pack(s) ({v} version(s)), and {e} environment revision(s)." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): keep per-count plurals | D; "immutable", "ledger" the machinery's (C 8); RULED 07:04 (j), as row 222 |
| 224 | Over the limit | STATE | "Your library has {n} free slot(s); the first {n} will be imported and the rest skipped. Cartographer has unlimited saves." | HELD, RULED: BUILT (G 2) | DRAFT: "Your Library has room for {n} more; the first {n} are imported and the rest skipped." | D; one list (b) "slot" out; "Library" its name (C 10); selling cut (E 12); RULED 07:04 (f): the draft with "Cartographer has unlimited saves." at its end; (j) a word that goes may take its own ending's choice with it |
| 225 | Campaigns refused | STATE | "Importing campaigns needs Cartographer, so the campaigns in this file are skipped." | HELD, RULED: BUILT (G 2) | DRAFT: "Campaigns need Cartographer, so this file's campaigns are skipped." | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 226 | Preview buttons | ACTION | "Import" / "Cancel" | KEPT | (the same) | Tested |
| 227 | Result | STATE | "Imported {n} settlement(s)[, {m} campaign(s)][, and {k} custom-content definition(s)]." + " The restored ledger includes …" | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): keep per-count plurals | D; RULED 07:04 (j), as row 222 |
| 228 | Result notices' summary + items | STATE | "{n} notices" / "{name}: {reason}" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; the reasons are the store's (another's file); RULED 07:04 (a): the draft stands; built with the other rows |
| 229 | Result button | ACTION | "Try another file" / "Done" | KEPT | (the same) | Tested |
| 230 | Import errors | ERROR | "The import did not finish. Check your Library before you try again." / `errors.importTooLarge` "That file is too large to import." / `errors.importUnreadable` "That file could not be read. Try downloading a fresh export." / "The signed-in account changed while its data was loading." / "The full custom-content archive service is unavailable. Please update the app and try again." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "The signed-in account changed while this loaded. Try again." / "Custom content cannot be imported right now. Reload the page and try again." | D; T-48 3 (a) no "please"; "service" the machinery's; RULED 07:04 (a): the draft stands; built with the other rows |
| 231 | Export heading | LABEL | "Export my data" | REWRITTEN | "Export data" | C 7, as Import. Pin: `tests/copy/wordsBuildC.pins.test.js` (a comment's mention; check) |
| 232 | Export prose | PROMISE (what is kept) | "Download your saved settlements, campaigns, private custom content, received messages, and consent history as JSON. Very large service histories arrive in a second, export-only file so the account file stays safe to import." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "...received messages, and consent history as JSON. A very long history comes in a second file, which cannot be imported." | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 233 | Export error | ERROR | "Your saved settlements did not load, so nothing was exported. Try again." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 234 | Export button | ACTION / STATE | "Download JSON" / "Downloaded" | KEPT | (the same) | Tested |
| 235 | Bulk delete heading | LABEL | "Delete content" | KEPT | (the same) | Tested: names the block's act |
| 236 | Bulk delete prose | PROMISE (what is lost) | "Remove all your saved settlements or all your campaigns. This cannot be undone." | HELD, RULED: BUILT (G 2) | DRAFT: "Delete every saved settlement or every campaign. This cannot be undone." | D; one list (f) "Delete" destroys; RULED 07:04 (a): the draft stands; built with the other rows |
| 237 | Bulk delete buttons | ACTION | "Delete all settlements ({n})" / "Delete all campaigns ({n})" | KEPT | (the same) | Tested: verb and object |
| 238 | Confirm | PROMISE (what is lost) | "Delete all {kind}? This removes {n} {kind}." + " The settlements in them stay in your Library." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Delete all {n} {kind}?" + " The settlements in them stay in your Library." | D; one list (f); RULED 07:04 (a): the draft stands; built with the other rows |
| 239 | Confirm button | ACTION | "Yes, delete all" | REWRITTEN | "Delete all" | T-48 3 (a): never "Yes". Pin: `tests/ui/accountDataPrivacySection.test.jsx` |
| 240 | Confirm cancel | ACTION | "Cancel" | KEPT | (the same) | Tested |
| 241 | Wipe error | ERROR | "Not everything was deleted. Try again." (and the parent's thrown lines) | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 242 | Account deletion heading | LABEL | "Delete my account" | KEPT | (the same) | T-48 3 (g): a control of its own, named so |
| 243 | Request received | STATE | "Your deletion request has been received, and you are being signed out. Write to Customer Support if this was a mistake." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Deletion requested. You are being signed out. Write to Support if this was a mistake." | D; one list (d); RULED 07:04 (a): the draft stands; built with the other rows |
| 244 | Deletion prose + link | PROMISE (what is lost) | "This asks for your account to be closed. After a short grace window your sign-in, email address and display name are removed; you can ask Customer Support to stop it before then. It does not delete your saved work or unpublish what you have shared: do that first. The Privacy page lists what is kept." | HELD, RULED: BUILT (G 2) | DRAFT: "This asks for your account to be closed. After a short grace period your sign-in, email address and display name are removed; Support can stop it before then. Your saved work and what you have shared are not deleted: do that first. The Privacy page lists what is kept." | D; T-48 3 (g); one list (d); RULED 07:04 (a): the draft stands; built with the other rows |
| 245 | Open the confirm | ACTION | "Request account deletion" | KEPT | (the same) | Tested |
| 246 | Confirm field label / placeholder | LABEL | "Type DELETE to confirm" / "DELETE" | KEPT | (the same) | Tested |
| 247 | Confirm buttons | ACTION | "Delete my account" / "Cancel" | KEPT | (the same) | Tested |
| 248 | Deletion errors | ERROR | `errors.deleteConfirmPhrase` "Type {phrase} to confirm." / "Your deletion request was not sent, and you are still signed in. Try again, or write to Customer Support." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) / "…Try again, or write to Support." | D; one list (d); RULED 07:04 (a): the draft stands; built with the other rows |

### Privacy and analytics, inside Data (`src/components/PrivacySettings.jsx`, mounted on the Account alone)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 249 | Sub-heading (bare) | LABEL | "Privacy & analytics" | REWRITTEN | "Privacy and analytics" | One way of joining in a heading ("Data and privacy"); C 8. Pin: `tests/ui/privacySettings.test.jsx`. Not a consent's words |
| 250 | Heading (not bare) | LABEL | "Privacy & data" | KEPT | (the same) | UNREACHED (src): mounted bare alone |
| 251 | Prose | CONSENT | "Usage and settlement structure help improve the generator. Your own campaign text and notes are not collected for this. Research is off by default and pseudonymous; you can change it at any time." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Usage and the structure of settlements improve the generator. Your campaign text and notes are not collected. Research is pseudonymous and off until you turn it on; turn it off at any time." | D: a consent; "generator" the machinery's: chair to rule; RULED 07:04 (a): the draft stands; built with the other rows |
| 252 | Do Not Track | CONSENT | "Your browser sends “Do Not Track”, so these switches are off and no usage or research data is sent." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 253 | Four switches' titles + spoken names | CONSENT | "Product analytics", "Generator research", "Market research", "AI-prose research" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D: a consent's words; RULED 07:04 (a): the draft stands; built with the other rows |
| 254 | Four switches' lines | CONSENT | "Cookieless, pseudonymous usage events that show us which features land and where new users get stuck." / "SettlementForge studies the structure of settlements … It is off by default; you can turn it on here at any time." / "Include your usage in market research … Off by default." / "This switch is off and controls nothing." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Cookieless, pseudonymous usage events: which features are used and where new users get stuck." | D; "us" is the app as "we" (E 12); RULED 07:04 (a): the draft stands; built with the other rows |
| 255 | Sync failure | ERROR | "Saved on this device, but your account could not be reached, so your other devices still have the old setting. It will save next time you change it here." | HELD, RULED: BUILT (G 2) | DRAFT: "Saved on this device only: your account was not reached. It saves to your account the next time you change it." | D; RULED 07:04 (a): the draft stands; built with the other rows |

### Shared maps and campaigns (`AccountShareTakeDown.jsx`, `src/copy/accountShares.js`; READ BY `tests/security/accountShareEnd.pglite.test.js`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 256 | Heading | LABEL | "Shared maps and campaigns" | KEPT | (the same) | Tested |
| 257 | Kinds / states | LABEL / STATE | "Map", "Campaign", "In the gallery", "Party link", "Untitled map" | HELD, RULED: BUILT (G 2) | DRAFT: (kept), (kept), "In the Gallery", (kept), (kept) | D: says what a share shows; the file is read by a security test. "Gallery" is the theme's name (C 10); RULED 07:04 (a): the draft stands; built with the other rows |
| 258 | Controls + spoken names | ACTION | "Remove from the gallery", "End link"; spoken "{control}: {name}" | HELD, RULED: BUILT (G 2) | DRAFT: "Remove from the Gallery", (kept) | D; C 10; RULED 07:04 (a): the draft stands; built with the other rows |
| 259 | Questions | PROMISE | "Remove {name} from the gallery?" / "End the party link to {name}?" + "It cannot be shared again while sharing is under development." | HELD, RULED: BUILT (G 2) | DRAFT: "Remove {name} from the Gallery?" / (kept) + (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 260 | Confirm / cancel / wait | ACTION / STATE | "Remove", "End link", "Cancel", "Working…" | KEPT | (the same) | Tested; "Remove" takes out of a list (one list (f)) |
| 261 | Results / errors | STATE / ERROR | "Removed from the gallery.", "Link ended.", "Could not remove it. Try again.", "Could not end the link. Try again.", "Could not load your shared maps.", "Try again" | HELD, RULED: BUILT (G 2) | DRAFT: "Removed from the Gallery.", (kept), "It was not removed. Try again.", "The link was not ended. Try again.", "Your shared maps did not load.", (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |

### AI provider and keys (`AccountAiKeysSection.jsx`, `lib/surveyorByok.js`, `AiUsageDashboard.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 262 | Heading | LABEL | "AI provider and keys" | KEPT | (the same) | Tested; the tab prints "AI & keys" (the parent's row, T-49 3 (i)) |
| 263 | Intro | PROMISE (protected) | "Add your own provider key, and Surveyor’s AI requests run on your provider account. Your key is stored encrypted and read only on the server. It is not shown again after you save it." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Add your own provider key, and the Surveyor’s tasks run on your provider account. Your key is stored encrypted, read only on the server, and not shown again." | D: what is protected; one list (c) "the Surveyor", "task"; "the server" the machinery's; RULED 07:04 (a): the draft stands; built with the other rows |
| 264 | Field label | LABEL | "Provider" | KEPT | (the same) | Tested |
| 265 | Provider option | LABEL | "Anthropic (Claude)" | HELD, RULED: KEPT | (the same) | (x); the chair rules; RULED 07:04 (l): the reader chooses that provider, so it is named |
| 266 | Key field label | LABEL | "Paste your key" / "Replace key" | KEPT | (the same) | Tested |
| 267 | Key field's spoken name | LABEL | "Provider API key" | REWRITTEN | "Provider key" | C 8: "API" the machinery's; the intro's own word. No pin found |
| 268 | Prefix hint (`keyPrefixHint`, `lib/surveyorByok.js`) | ERROR | "That doesn’t look like an Anthropic key (they start with “sk-ant-”)." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "A provider key starts with “sk-ant-”." | D; (x); RULED 07:04 (a): the draft stands; built with the other rows |
| 269 | Save button / wait | ACTION / STATE | "Save & verify" / "Saving…" | REWRITTEN | "Save and verify" / (the same) | One way of joining words in a control (C 8). Pin: `tests/components/accountAiKeysSection.test.jsx` |
| 270 | Health states | STATE | "Healthy", "Out of credit", "Invalid or expired", "Rate-limited", "Provider unavailable", "Not verified" | REWRITTEN | "Healthy", "Out of credit", "Invalid or expired", "Too many requests", "Provider unavailable", "Not verified" | Tested: each says what is so; second pen: "Rate-limited" is the machinery's |
| 271 | Verified | STATE | "Last verified: {date}" | KEPT | (the same) | Tested |
| 272 | Verify / wait | ACTION / STATE | "Verify" / "Verifying…" | KEPT | (the same) | Tested |
| 273 | Remove | ACTION | "Remove" | KEPT | (the same) | Tested |
| 274 | Server messages | ERROR | `verify.message`, `probe.message` | HELD, RULED: BUILD | DRAFT: another's (the server's words) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 275 | Capability heading | LABEL | "Model capability" | KEPT | (the same) | Tested |
| 276 | Grade | STATE | "Master" / "Journeyman" / "Scout" (`lib/surveyorByok.js`) | KEPT | (the same) | Theme (C 10) |
| 277 | Grade sentences (`probeTierSentence`) | STATE | "This model filed all three sample requests correctly, so Surveyor can hand it the longer, more involved work." / "…two of the three… keep the most involved requests simple." / "…at most one… short and simple." / "This key has not run a capability check yet, so Surveyor treats it cautiously." / "Verify this key first." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "...two of the three..., so the Surveyor keeps its hardest tasks simple." | D: messages; one list (c); RULED 07:04 (a): the draft stands; built with the other rows |
| 278 | Checked | STATE | "Last checked {date} using {model}." | KEPT | (the same) | Tested |
| 279 | Check button | ACTION / STATE | "Run the capability check" / "Check again" / "Checking…" | REWRITTEN | "Run the check" / (the same) / (the same) | C 7: the heading says "capability". Pin: `tests/copy/wordsBuildC.pins.test.js` |
| 280 | Check note | PROMISE (money) | "The check sends three sample requests through your key and grades the answers by the rules the app enforces. It costs no credits. Your provider charges you for the three requests." | HELD, RULED: BUILT (G 2) | DRAFT: "The check sends three sample requests through your key. It costs no credits; your provider charges for the three requests." | D; C 7; RULED 07:04 (a): the draft stands; built with the other rows |
| 281 | Per-task heading | LABEL | "Model per task" | KEPT | (the same) | Tested |
| 282 | Task labels + spoken "Model for {label}" | LABEL | "Analyst answers", "Briefs" | KEPT | (the same) | Tested |
| 283 | Option | LABEL | "Default" / "{id}, retention: {class}" | KEPT | (the same) | Tested |
| 284 | Retention note | PROMISE (kept) | "Retention is your provider’s data-retention class for that model." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 285 | No models | REASON | "Verify your key to choose a model per task." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D: a message; RULED 07:04 (a): the draft stands; built with the other rows |
| 286 | Caps heading | LABEL | "Usage caps" | KEPT | (the same) | Tested |
| 287 | Cap labels + spoken names | LABEL | "Daily tokens", "Weekly tokens", "Warn at %" | KEPT | (the same) | Tested |
| 288 | Cap labels (money) | LABEL (money) | "Daily cost estimate ($)", "Weekly cost estimate ($)" | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 289 | Cap placeholder | LABEL | "uncapped" (and "80") | REWRITTEN | "No cap" | The note's own words ("Blank fields mean no cap"); C 8. Pin: `tests/components/accountAiKeysSection.test.jsx` |
| 290 | Save caps / wait | ACTION / STATE | "Save caps" / "Saving…" | KEPT | (the same) | Tested |
| 291 | Pause switch | ACTION / STATE | "Pause Surveyor" / "Surveyor is paused" | REWRITTEN | "Pause the Surveyor" / "The Surveyor is paused" | One list (c): "THE SURVEYOR". Pin: `tests/copy/wordsBuildC.pins.test.js` |
| 292 | Caps note | PROMISE (money) | "Caps and the pause apply to Surveyor. Over a cap or paused, a Surveyor request is refused before it runs, and nothing is charged. Blank fields mean no cap." | HELD, RULED: BUILT (G 2) | DRAFT: "Over a cap or paused, a Surveyor task is refused before it runs, and nothing is charged. A blank field means no cap." | D; C 7 first sentence says the heading; RULED 07:04 (a): the draft stands; built with the other rows |
| 293 | Usage toggle | ACTION | "Show usage" / "Hide usage" | KEPT | (the same) | Tested |
| 294 | Any error | ERROR | "That did not finish. Try again." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 295 | Usage wait / failure | STATE / ERROR | "Loading usage…" / "Your usage did not load. Reload the page." | HELD, RULED: BUILT (G 2) | (the wait the same) / DRAFT: (kept) | D for the error; RULED 07:04 (a): the draft stands; built with the other rows |
| 296 | Usage stats | LABEL | "Tokens (30 days)", "Requests", "Active days", "Tokens by day", "By task", "By model", bar title "{day}: {n} tokens" | KEPT | (the same) | Tested |
| 297 | Usage stat (money) | LABEL (money) | "Est. cost (30 days)" | HELD, RULED: BUILT (G 2) | DRAFT: "Cost estimate (30 days)" | D; C 8 no abbreviation; RULED 07:04 (a): the draft stands; built with the other rows |
| 298 | Usage note | PROMISE (money) | "Costs are estimates from a price table. Your provider’s console shows what you were charged." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Costs are estimates. Your provider’s account shows what you were charged." | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 299 | Model labels (`AI_MODEL_OPTIONS`, `src/config/pricing.js`, read by the parent's model field) | LABEL | "Claude Opus 4.8", "Claude Sonnet 4.6" | HELD, RULED: KEPT | (the same) | (x); another's file (config); RULED 07:04 (l): the reader chooses those models, so they are named |

### Support (`AccountSupportSection.jsx`, `AccountFAQ.jsx` with `accountFaq.*`, `AccountTickets.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 300 | Section heading | LABEL | "Customer Support" | REWRITTEN | "Support" | One list (d): out "Customer Support"; the tab prints "Support" (T-49 3 (i)). Moves with the parent's SECTION_HEADINGS and PANEL_LABELS (`AccountPage.jsx`) and `tests/ui/accountSectionTitleContract.test.jsx` |
| 301 | FAQ heading | LABEL | "Frequently asked questions" | KEPT | (the same) | Tested |
| 302 | FAQ: free first narration | PROMISE (money) | Q "How does the free first Narrative work?" A "Every account gets one free Narrative, which refines a saved settlement into prose. After that, AI actions spend credits. Each action shows its current price before you run it, and faster models cost less. Buy more from the Subscription panel." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "...After that, each Surveyor task spends credits and shows its price before you run it. Buy credits in Subscription." | D; one list (c) "narrate"; RULED 07:04 (a): the draft stands; built with the other rows |
| 303 | FAQ: cancel | PROMISE (money) | Q "Can I cancel my subscription?" A "Yes. Open Account and use Manage subscription in the Subscription panel; it opens your Stripe portal. Cancellation takes effect at the end of your current billing period; you keep access until then." | HELD, RULED: BUILT (G 2) | DRAFT: A "Yes. Press “Manage subscription” in Subscription. Cancellation takes effect at the end of the billing period; you keep your plan until then." | D; (x) no company named; T-48 3 (h) a control in quotation marks; RULED 07:04 (a): the draft stands; built with the other rows |
| 304 | FAQ: refunds | PROMISE (money) | Q "Do you offer refunds?" A "If you were charged twice, charged in error, or did not receive what you bought, contact Customer Support on your Account page with your Stripe receipt. Other refunds and cancellations follow the Terms and any rights required by applicable law." | HELD, RULED: BUILT (G 2) | DRAFT: Q "Can I get a refund?" A "If you were charged twice, charged in error, or did not receive what you bought, write to Support with your receipt. Other refunds follow the Terms and the law." | D; "you" as the app ("we", E 12); one list (d); RULED 07:04 (a): the draft stands; built with the other rows |
| 305 | FAQ: Founder chair | PROMISE (money) | Q "What is a Founder chair?" A "A place in the credits and the paid Cartographer tier’s features, with no renewal. The Founders’ Hall holds {seats} chairs. They are given by invitation and are not for sale. You can ask for one by letter in the Hall." | HELD, RULED: BUILT (G 2) | DRAFT: A "A place in the credits and Cartographer's features, with no renewal. The Founders' Hall holds {seats} chairs, given by invitation. Ask for one by letter in the Hall." | D; one list (c) "tier" out. NOTE: "not for sale" against the transfer panel's $99; RULED 07:04 (k): the draft stands; shown to the owner with 206 |
| 306 | FAQ: privacy | PROMISE (what a share shows) | Q "Is my settlement private when I save it?" A "Yes. A saved settlement is private until you share it. To share one, use Share in its header, or Export to gallery in a live dossier’s action band." | HELD, RULED: BUILT (G 2) | DRAFT: A "Yes. A saved settlement is private until you share it: press “Share” on its page." | D; names a settlement page's control: must match what it prints (A 2); (x) "Share"; RULED 07:04 (a): the draft stands; built with the other rows |
| 307 | FAQ: AI | PROMISE (AI) | Q "Does SettlementForge use AI to write my settlement?" A "The structural layer (population, powers, supply chains, hooks) is a deterministic simulator. Optional Narrative Refinement spends credits to turn the simulated settlement into prose. You can keep the settlement as simulated and skip the AI entirely." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Not unless you narrate it. A settlement's population, powers, supply chains, and hooks are worked out without AI. Narrating is optional, spends credits, and writes the prose with AI." | D: the AI promise (T-49 6 (a)); "deterministic simulator", "Narrative Refinement" out (one list (c), C 8). The chair checks it against the code; RULED 07:04 (a): the draft stands; built with the other rows |
| 308 | Tickets heading | LABEL | "My tickets" | KEPT | (the same) | Tested |
| 309 | Reload control | ACTION | "Refresh" | REWRITTEN | "Reload" | One list (g). Pin: `tests/ui/accountTickets.test.jsx` (test title only; check) |
| 310 | New ticket / back | ACTION | "New ticket" / "Back to tickets" | KEPT | (the same) | Tested |
| 311 | Empty | STATE | "No tickets yet." | HELD, RULED: BUILT (G 2) | DRAFT: "No tickets." | D: a message; "yet" forecasts; RULED 07:04 (a): the draft stands; built with the other rows |
| 312 | Ticket states | STATE | "New", "Triage", "Assigned", "In progress", "Awaiting your reply", "Resolved", "Closed", "Reopened" | REWRITTEN | "New", "Triage", "Assigned", "In progress", "Waiting for your reply", "Resolved", "Closed", "Reopened" | Tested; "Triage" is the desk's own word: kept, the reader learns nothing less; second pen: C 8, as row 201 |
| 313 | Linked message / article | STATE | "This ticket is linked to a direct message from SettlementForge." / "Support linked a help article: {name}" | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "This ticket is about a message from SettlementForge." | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 314 | Form labels | LABEL | "Category", "Priority" | KEPT | (the same) | Tested |
| 315 | Options | LABEL | "general", "billing", "bug", "account", "gallery", "feature", "other" / "low", "normal", "high", "urgent" | KEPT | (the same) | Printed from the ids; a capital would need code: words alone (seating (iv)). Listed |
| 316 | Fields' spoken names + placeholders | LABEL | "Subject" / "Describe your issue or question" + "Describe your issue or question…" / "Related settlement id (optional)" | REWRITTEN | "Subject" / "Describe your issue or question" + "Describe your issue or question…" / "Related settlement ID (optional)" | Tested; "id" is what the field takes (C 9: shorter is less true); second pen: one spelling of "ID" |
| 317 | Create / wait | ACTION / STATE | "Create ticket" / "Creating…" | KEPT | (the same) | Tested |
| 318 | Recorded note | PROMISE (kept) | "The ticket also records which browser and system you use." | HELD, RULED: BUILT (G 2) | DRAFT: "The ticket records your browser and system." | D; RULED 07:04 (a): the draft stands; built with the other rows |
| 319 | Thread | LABEL | "Support" / "You" | KEPT | (the same) | Tested |
| 320 | Reply field + control | LABEL / ACTION | spoken "Your reply", placeholder "Write a reply…" / "Reply" | KEPT | (the same) | Tested |
| 321 | Prefilled subject | LABEL | "Re: {subject}" / "Message from SettlementForge" | KEPT | (the same) | Tested |
| 322 | Errors | ERROR | "Support tickets are unavailable in this environment." / "Your tickets did not load. Press Refresh." / "This ticket did not load. Go back to tickets and open it again." / "Your ticket was not created. Try again." / "Your reply was not sent. Try again." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Your tickets did not load." | D; one list (g); RULED 07:04 (a): the draft stands; built with the other rows |

### Email preferences (`AccountEmailPreferencesSection.jsx`, `lib/emailPreferences.js`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 323 | Heading | LABEL | "Email preferences" | KEPT | (the same) | Tested; the tab prints "Preferences", which also holds the bookmarks' block: the tab is the parent's row |
| 324 | Promise | PROMISE | "Changes save as you make them." | KEPT | (the same) | T-48 3 (e): a save that happens by itself is said once, as a promise |
| 325 | Retry control | ACTION | "Retry" | REWRITTEN | "Try again" | One list (g). Pins: `tests/ui/accountEmailPreferences.test.jsx` |
| 326 | Load failure | ERROR | "Email preferences did not load. Press Retry." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Email preferences did not load." | D; follows the control; RULED 07:04 (a): the draft stands; built with the other rows |
| 327 | Save failure (`errors.prefSave`) | ERROR | "That preference didn’t save. Try once more." | HELD, RULED: BUILT (G 2) | DRAFT: "That preference was not saved. Try again." | D; one list (g); RULED 07:04 (a): the draft stands; built with the other rows |
| 328 | Not configured (`lib/emailPreferences.js`) | ERROR | "Email preferences are unavailable in this environment." | HELD, RULED: BUILT (G 2) | DRAFT: "Email preferences cannot be changed here." | D; "environment" the machinery's; RULED 07:04 (a): the draft stands; built with the other rows |
| 329 | Wait | STATE | "Loading…" | KEPT | (the same) | Tested |
| 330 | Category + its line + spoken name (`EMAIL_CATEGORIES`) | LABEL | "Product updates" / "Notes when a new feature ships." | KEPT | (the same) | Tested |
| 331 | Foot | PROMISE (consent) | "Other mails about your account are sent whatever these settings say." | HELD, RULED: BUILT (G 2) | DRAFT: "Mail about your account is sent whatever these settings say." | D; RULED 07:04 (a): the draft stands; built with the other rows |

### Founder's lines on Profile (`FounderChairBio.jsx`, `FounderCreditToggle.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 332 | Bio label + spoken name | LABEL | "Your line in the Founders’ Hall" | KEPT | (the same) | Tested |
| 333 | Bio hint | CONSENT | "Optional. It appears on your chair’s plate, under the same display consent as your name." | HELD, RULED: BUILT (G 2) | DRAFT: (kept) | D: a consent; RULED 07:04 (a): the draft stands; built with the other rows |
| 334 | Bio save | ACTION / STATE | "Save your line" / "Saved" | KEPT | (the same) | Tested |
| 335 | Bio errors | ERROR | "Write at least {min} characters." / "Keep this under {max} characters." / "That wording can’t be used here. If you think this is wrong, write to Customer Support." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "That wording cannot be used. If this is wrong, write to Support." | D; one list (d); RULED 07:04 (a): the draft stands; built with the other rows |
| 336 | Credits switch + spoken name | CONSENT | "List my name in the founders credits" | HELD, RULED: BUILT (G 2) | DRAFT: "List my name in the Founders’ credits" | D: a consent; RULED 07:04 (a): the draft stands; built with the other rows |
| 337 | Credits hint | CONSENT | "Your public gallery name appears in the credits on the About page." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Your display name appears in the credits on the About page." | D; RULED 07:04 (a): the draft stands; built with the other rows; RE-RULED 08:48 UTC: "Your public name appears in the credits on the About page." (the Founders' roll prints the account's public name, migration 170), BUILT (G 2) |

### Operator messages' errors (`OperatorMessagesProvider.jsx`)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 338 | Load errors | ERROR | "Your messages did not load. Press Retry." / "Earlier messages did not load. Press Retry." / "This message could not be marked read." | HELD, RULED: BUILT (G 2) | DRAFT (with the second pen): "Your messages did not load." / "Earlier messages did not load." / "This message was not marked read." | D; RULED 07:04 (a): the draft stands; built with the other rows |

### Product preferences (`AccountPreferencesSection.jsx`): UNREACHED, its mount removed (`AccountPage.jsx`, RULED-8)

| # | Where | Kind | As it stands | Verdict | As it will stand | Reason |
|---|---|---|---|---|---|---|
| 339 | Heading, prose, three options' labels and lines, styles, footer (src) | LABEL, REASON | "Product Preferences"; "Defaults for new settlements, campaigns, and exports. These do not change anything you have already made."; "Narrate new settlements by default (uses credits)"; "Default PDF / export style"; "The look applied to new PDF and print exports."; "Classic" / "Compact" / "Parchment"; "Auto-save map edits in campaigns"; "Persist world-map changes automatically while running a campaign."; "Preferences save automatically." | KEPT | (the same) | UNREACHED (src): withheld in this release; no word changes |


## PART TWO: THE LETTERS (section F; the floor is CURES LOOK 1's unit (12)): MEASURED, LISTED, NOTHING CHANGED

HOW: the base served by `vite --mode e2e` (local data) and walked in the container's browser at 1,440 and 390: the
pop-up at `/signin`, `/register`, `/reset-password`; the sheet at `/set-new-password`, `/verify-email`,
`/confirm-email`; the Account in each of its seven sections, seated signed in on the Wanderer plan through the
development store (no real account; no backend). Every visible text node: its size, its case, its ink against the
first ground under it that is at least half opaque. Below, the places of THIS SURFACE under the floor (a pressed or
read word under 14 px, a small-capitals label under 12, anything under 12) or under 4.5 to 1. The header, the footer,
the page behind the pop-up's dim and the development "flags" button are another's and left out. A ground drawn as a
gradient or a picture is read as the nearest flat colour and marked "rough". Per (iii) of the seating message no size
and no ink changes: each place is listed for its owner.

| # | Where | Size, case | Ink to ground | Under | Whose to cure |
|---|---|---|---|---|---|
| L1 | Pop-up, the two tabs "Sign in" / "Create account" (`AuthPanel.jsx`, `FS.sm`) | 12 px | chosen 2.33, unchosen 3.57 (rough: gold and muted on the card) | a pressed word under 14; ink under 4.5 | the pop-up's form is the chair's (its guard) |
| L2 | Pop-up, the heading on its dark band | 18 px | 2.33 by the measure, which reads the card under the band: the band is a gradient, not measured | (none known) | the chair's |
| L3 | Account, Data: the research and analytics switches' notes ("Usage and settlement structure", "This switch is off and controls nothing.", the three research lines) | 11 px | 9.56 | under 12 | Data's privacy part (`PrivacySettings.jsx` or the section's own), this surface's file; a style change, not this pass's |
| L4 | Account, Data: the switches' names ("Product analytics", "Market research", "Generator research", "AI-prose research", "Privacy & analytics") | 12 px | 16.12 | a pressed word under 14 | as L3 |
| L5 | Account, Subscription: "Available at launch" on the packs | 12 px | 6.6 | a read word under 14 | the launch skin, shared (the buttons' lane) |
| L6 | Account, Subscription: the packs' prices, per credit and the saving ("$4.99", "$0.17/ea", "17% off", "credits") | 14 px | 1.72 to 2.4 (the launch skin's faded ink, by design while purchases are closed) | ink under 4.5 | the launch skin, shared |
| L7 | Account, quiet text in the muted ink: Profile's three image lines; Preferences' "Kept on this device." and the email note; Subscription's "No purchases yet." and "This month so far"; Support's "Frequently asked questions" | 14 px (the label in capitals) | 3.25 | ink under 4.5 | `MUTED` from `components/theme.js`, a shared token (unit J's), and `accountSheet.css`'s secondary ink: listed |
| L8 | Account at 390, the floating "↑" | 16 px | 2.12 | ink under 4.5 | the floating scroll control, KEPT by the owner's order (T-49 3 (f)); shared |
| L9 | Account, Messages' unread badge (`UnreadMessageBadge.jsx`, `FS.xxs`) | 10 px | not reached in the walk (no message) | under 12 (source) | this surface's file; a style change, not this pass's |
| L10 | Pop-up, the local mode line (`AuthPanel.jsx`, `chromeFontSize(FS.xxs)`) | 10 px at 390 (source) | not reached (the build is configured) | under 12 (source) | the chair's (the pop-up's form) |

## PART THREE: THE PINS MOVED, AND THE SECOND PEN

### The pins moved with their strings (one commit), old beside new, FOR THE ONE SIGNING. Those of the sign-in pop-up's words (marked P) are listed for the chair's signature before the build's push, by override (iv)

| Test | Old | New |
|---|---|---|
| `tests/copy/copy.test.js` | `auth.modalTitle` "Welcome back" (P); `account.cardCurrentTier` "Current tier"; `account.cardCredits` "Narrative credits"; `auth.placeholder.email` "Email address" (P) | "Sign in"; "Plan"; "Credits"; "Email" |
| `tests/ui/routeTitleContract.test.jsx` (P) | the pop-up's heading "Welcome back"; titles "Create your account", "Reset your password", "Verify your email" | "Sign in"; "Create account", "Reset password", "Confirm your email" |
| `tests/ui/authModalAskedForm.test.jsx` (P) | headings "Welcome back", "Create your account", "Reset your password" | "Sign in", "Create account", "Reset password" |
| `tests/design/signinSheet.test.jsx` (P) | "Welcome back", "Create your account", "Reset your password", "Forgot password?", "Verify answer", "Back to sign in", "Set new password", "Verify your email", the mail pages' "Continue" and "Go to sign in" | "Sign in", "Create account", "Reset password", "Reset password", "Check answer", "Sign in", "Set password", "Confirm your email", "Go to Create" and "Sign in" |
| `tests/ui/authLinkBackSpellingContract.test.jsx` (P) | the ways back read as text ending "to sign in"; the key "Back to sign in"; the mail pages' "Go to sign in" | text that is "Sign in" or ends "to sign in"; "Sign in"; "Sign in". The Title Case guard unchanged |
| `tests/ui/confirmEmailHeadingContract.test.jsx` | "Verify your email" | "Confirm your email" |
| `tests/ui/authLabelPlaceholderContract.test.jsx`, `tests/ui/authPanelOAuth.test.jsx`, `tests/ui/authPanelSignInErrorWords.test.jsx` (P) | the field found by "Email address" | by "Email" |
| `tests/copy/wordsBuildC.pins.test.js` | "{PROVIDER_LABELS.email} is connected"; "Current tier"; "Narrative credits"; "Load more messages"; "Reply in Customer Support"; "Pause Surveyor" / "Surveyor is paused"; "Run the capability check"; "Redeem a code"; "Export my data" | "… is linked"; "Plan"; "Credits"; "Show earlier messages"; "Reply in Support"; "Pause the Surveyor" / "The Surveyor is paused"; "Run the check"; "Redeem code"; "Export data" |
| `tests/components/accountAiKeysSection.test.jsx` | "Save & verify"; "Run the capability check"; placeholder "uncapped" | "Save and verify"; "Run the check"; "No cap" |
| `tests/components/accountNavAiGate.test.jsx` | "AI & keys"; "Developer Admin Panel" | "AI provider and keys"; "Developer admin panel" |
| `tests/components/accountRuled8Reads.test.jsx` | "Narrative credits" | "Credits" |
| `tests/components/accountSeatTransferPanelSilent.test.jsx` | "Founder seat transfer" | "Chair transfer" |
| `tests/components/doorsCuresImportIntro.test.jsx` | "Import my data"; the two "Bring … in from an export file." lines | "Import data"; "Add … from an export file." |
| `tests/ui/accountDataPrivacySection.test.jsx` | "Choose an export file to import"; "Yes, delete all" | "Choose export file"; "Delete all" |
| `tests/ui/accountMessages.test.jsx` | "Reply in Customer Support"; "Load more messages" | "Reply in Support"; "Show earlier messages" |
| `tests/ui/accountRecoveryQuestionsSection.test.jsx` | "Set recovery questions", "Replace recovery questions", "Save recovery questions" | "Set questions", "Replace questions", "Save questions" |
| `tests/ui/accountSecuritySection.test.jsx` | "Update password"; "Reset via email instead"; "Linked accounts" | "Save password"; "Email me a reset link"; "Sign-in methods" |
| `tests/ui/accountW4d.test.jsx` | "Login and security"; "Linked accounts"; "Choose an export file to import"; "update password" | "Security"; "Sign-in methods"; "Choose export file"; "save password" |
| `tests/ui/accountEmailPreferences.test.jsx` | the button "Retry" | "Try again" |
| `tests/ui/accountTickets.test.jsx` | the button found by "refresh" | by "reload" |
| `tests/ui/privacySettings.test.jsx` | "Privacy & analytics" | "Privacy and analytics" |
| `tests/ui/dossierBookmarksSide.test.jsx` | the sheet contains "The list of sections, and your actions, beside a settlement's page." | the legend reads exactly "Side" (stricter) |
| `e2e/signin-one-container.spec.js` (P) | "Welcome back", "Create your account", "Reset your password", "Forgot password?", "Verify answer", "Back to sign in", "Go to sign in", "Set new password", "Continue with Google", and the three titles' patterns | the new words as above; "Sign in with Google". Comments and test titles keep the old words as history |
| `e2e/signin-escape-and-new-password.spec.js` (P) | "Welcome back", "Forgot password?", "Set new password" | "Sign in", "Reset password", "Set password" |
| `e2e/create-first-screen.spec.js` (P) | the pop-up's heading "Welcome back" | "Sign in" |
| `e2e/flow-b-auth-credits-ai.spec.js` (P) | the field "Email address" | "Email" |

### The second pen (G 15): one read-only reader, given this table and START-STRICT-PASS alone; 67 marks, each answered

TAKEN AND BUILT (14 rows of KEPT or REWRITTEN): 93, 105, 106, 107, 108, 127, 142, 171, 183, 198, 201, 270, 312, 316 (each row's reason now names the mark). TAKEN IN A HELD ROW'S DRAFT, for the chair's ruling, the pen's words as the draft: 23, 24 ("Sign-in is off here.", "Sign-in with {provider} is off here."), 38, 80, 89, 115, 121, 131, 137, 154, 202, 203 ("Chair transferred."), 206, 211, 222, 223, 227, 230, 232, 238, 243, 251, 254, 263, 268, 277, 298, 302, 307, 313, 322, 326, 335, 337, 338; 167 only if the code shows the Founder's case is the other line alone (not proven here). REASONS CORRECTED: 214, 262 (the tabs now print the headings' words). KEPT, each with its reason: 21, the provider's names are the press's truth and stay ("Google", "Discord"; override (x) is the chair's to rule on them); 29, "different" is the exact word; 66, the spoken count is plural by code at one; 73, the panel holds two sections and the tab names both; 119, "Saving" is the recovery button's own state; 187, the switch's label beside the heading "Auto-reload" stays "Enable auto-reload", the act; 260, "Working…" is one string for two acts, and naming each step needs a second key, a change of code; 164, unreached, no file reads its key; 242, the deletion's heading and button were ruled by name (RULED-4 D16, `wordsBuildC.pins`) and stay; 266, 271, kept as tested; 315, the options print the stored ids, a change of code, listed.

## PART FOUR: STRICT G 2 BUILDS THE HELD ROWS AS RULED AT 07:04 (written 08:01 UTC on 2026-12-16)

BUILT, words alone, by exact replacements each matched the stated number of times: every row now marked "HELD, RULED:
BUILT (G 2)" (117 rows; where the ruled draft is "KEPT" or "(kept)" nothing changed). Under (a) to (n): row 17 by (b);
38 by (c); 115 by (d); 155 and 186 kept by (f) and (g); 205 and 207 by (h); 221 by (i); 222, 223, 227 by (j), each count
keeping the code's own singular-or-plural choice ("custom-content item", "archived item"), and 224 by (f) and (j), its
"slot" gone with its ending's choice; 206 and 305 by (k); 265 and 299 kept by (l); 92 kept by (m); 30 and 103 by (n),
each password message unchanged. Where a row's draft was written over by the second pen with a leading "...", the pen's
words replace the matching part of the row's first draft (at `46c494cd`) and the rest of that draft stands.

ROW 17, WHICH PLACES TOOK A STEP'S WORD (b): ONE. The resend in the email link's sent state (`AuthPanel.jsx`, its own
call, `handleMagicLink`) reads a new key `auth.button.sending`, "Sending…". "Working..." STAYS at the pop-up's submit
(one call serves sign-in and create), the reset flow's two steps ("Continue" looks up, "Check answer" checks and sends:
no draft word names either), and `/set-new-password`'s submit (no draft word).

ONE KEY, TWO PAGES (rows 43 and 51): `auth.confirm.confirming` was read by both `/set-new-password` and `/confirm-email`.
`/set-new-password` now reads a new key `auth.setNew.checking`, "Checking the reset link…" (which key the line reads,
no condition); `auth.confirm.confirming` reads "Confirming your email…" as row 51 rules.

NOT BUILT, for the chair:
- ROW 149 (RULED GONE): the line is an element under its own condition, carrying the closed doors' mark, and a row of
  the doors' census (`tests/helpers/doorSites/selling.js`, SB3) with its test (`doorsCuresCensusRows.test.jsx`) holds
  it. Taking it out removes an element, a condition and a mark, and lets a file off a census row: past words alone,
  and a kept stop (COMMON 16 (5)). Left as it stands; asked of the chair by message.
- ROW 128: the Data section's model field prints the same `profileError` line as Profile (one call, `AccountPage.jsx`,
  serves both saves). "The AI model was not saved." would be false on Profile; a word for each needs a condition.
  Left as it stands ("Your profile was not saved. Try again."), with row 94.
- ROW 121's parenthesis ("strike where row 115 shows above it"): the line serves the sign-up form too; striking it in one
  place needs a condition. The line's words are built; the strike is not.
- Rows 31 and 274 (another's words: `lib/refusalReasons.js`, the server's messages) and 126 (a pointer): nothing to
  build.

FILES OF ANOTHER LIBRARY THAT ONLY THIS SURFACE PRINTS: `lib/surveyorByok.js` (rows 268, 277) and
`lib/emailPreferences.js` (row 328) are read by the Account alone (`AccountAiKeysSection.jsx`, `AiUsageDashboard.jsx`;
`AccountEmailPreferencesSection.jsx`); their string literals changed, nothing else. `accountFaq.*` (rows 302 to 307) is
also read by the Guide (`HowToUse.jsx`), which prints the same keys by design so the two cannot differ; the Guide's
FAQ follows. `lib/authSecurity.js` keeps its own thrown line (row 103's fallback is the component's alone).

THE APP VOICE REGISTER: 20 rows to 15. Five cured and taken out (the four "We could not" lines, rows 38, 46, 52, 116,
and the usage line's "us", row 254); two re-aimed to the ruled sentences, each count unchanged (row 251's "generator",
row 263's "the server", both kept by the drafts as ruled).

### The pins moved with their strings, old beside new. Those of the sign-in pop-up's words are marked (P), for the chair's signature before the push

| Test | Old | New |
|---|---|---|
| `tests/copy/copy.test.js` (P) | `auth.signupSubtitle` "A free Wanderer account saves your work and opens every size."; `auth.localMode` contains "local mode" | "A free account saves your settlements and opens every size."; is "Sign-in is off here." |
| `e2e/signin-one-container.spec.js` (P) | the notice "Your password is set. Sign in with your new password." | "Password set. Sign in with the new one." |
| `e2e/signin-escape-and-new-password.spec.js` (P for the first) | the notice "Your password is set. Sign in with your new password."; the page's alert "We could not set your password. The reset link may have expired. Request a new one." | "Password set. Sign in with the new one."; "Your password was not set. The reset link may have expired: send a new one." |
| `tests/design/signinSheet.test.jsx` | `/confirm-email`'s anchors "Confirming…", "We could not confirm this link." | "Confirming your email…", "This link did not confirm your email." |
| `tests/lint/appVoice.register.json` | 20 rows | 15 rows, as above |
| `tests/copy/wordsBuildC.pins.test.js` | the ruled lines of rows D4, D11, D12, D15, X7 (two), AC4, AK2, AK6, AK14, AU3, ID4, SQ2, SQ7, EP3 (two), P5, P6, P11, EP9, TK2, TK7 (two), TK9, PS5, FB4, AR6, RF2, MS2, MS3 (two), PH2, DA5, DA10, 46073, each as the source printed it | each the line as built; every OLD still absent |
| `tests/components/doorsCuresImportIntro.test.jsx` | "Imported records are added to this account. Nothing you have is overwritten." | "Nothing you have is overwritten." |
| `tests/components/recoveryQuestionsLoadFailed.test.jsx`, `tests/ui/accountRecoveryQuestionsSection.test.jsx` | "You have not set any recovery questions yet." | "No recovery questions set." |
| `tests/ui/accountSecuritySection.test.jsx` | "Reset email sent" (twice) | "Reset link sent" |
| `tests/components/accountRuled8Reads.test.jsx` | "Your auto-reload settings did not load. Reload the page to try again." | "… Reload the page." |
| `tests/components/accountAutoReload.test.jsx` | /needs card verification/ | /needs your card confirmed/ |
| `tests/components/accountPurchaseHistory.test.jsx` | /no purchases yet/ | "No purchases." |
| `tests/components/accountAiKeysSection.test.jsx` | /Caps and the pause apply to Surveyor/; /has not run a capability check yet/; /filed two of the three sample requests correctly/ | /Over a cap or paused, a Surveyor task is refused/; /This key has not been checked/; /answered two of the three sample requests correctly/ |
| `tests/lib/surveyorByok.test.js` | /has not run a capability check/ | /This key has not been checked/ |
| `tests/components/launchLock.account.test.jsx` | "Verify & pay $99" (title, comment, the button's name) | "Verify and pay $99" |
| `tests/ui/accountTickets.test.jsx`, `tests/ui/accountPage.smoke.test.jsx` | "This ticket is linked to a direct message from SettlementForge."; (smoke) /no messages from SettlementForge/ | "This ticket is about a message from SettlementForge."; "No messages." |
| `tests/ui/accountTicketsUnconfigured.test.jsx` | /unavailable in this environment/ | "Support tickets cannot be opened here." |
| `tests/ui/accountW4d.test.jsx` | "Sign in to import settlements." | "This account cannot import settlements." |
| `tests/ui/accountDataPrivacySection.test.jsx` | /2 custom-content definitions/; /Full ledger: 2 immutable revisions, 1 archived definition/; /your deletion request has been received, and you are being signed out/ | /2 custom-content items/; /With their history: 2 revisions, 1 archived item/; /Deletion requested. You are being signed out./ |
| `tests/ui/accountEmailPreferences.test.jsx` | /Email preferences did not load. Press Retry./ | /Email preferences did not load./ |
| `tests/ui/privacyDefaultWordsContract.test.jsx` | the lead /Research is off by default and pseudonymous; you can change it at any time./; the row /It is off by default; you can turn it on here at any time./ | /Research is pseudonymous and off until you turn it on; turn it off at any time./; /It is off until you turn it on./ (each still says the research is off until chosen) |
| `tests/ui/privacySettings.test.jsx` | /your account could not be reached/ (twice); /you can turn it on here at any time/ | /your account was not reached/; /It is off until you turn it on./ |
| `tests/ui/accountSubscriptionSectionCta.test.jsx` | "One save left. Cartographer has unlimited saves." | "Room for one more. Cartographer has unlimited saves." |

## PART FIVE: THE READ'S ROWS, READ AGAINST THIS LANE (STRICT G 2, by the chair's messages; written 08:10 UTC on 2026-12-16)

Each row of the read for these pages, as the page stands at this lane's tip; the read was made on an older base, and
where the page differs the page here governs. BUILT means words alone, built in this unit; DONE means the line already
reads as the row asks (by unit 2's build or the held rows' build); FORM means a size, an ink, a label tied to its field,
a new line where no element stands, a move, a removed element or a word that needs a condition: not this unit's, listed
in part two below; HELD means a message, a consent, a money line or a line of what is kept or shown, drafted and not
built, for the chair's ruling by message.

| # | Page, the read's test | The line as it stands | Verdict | The line as it will stand | Reason |
|---|---|---|---|---|---|
| R1 | Profile W1 | the address printed under "Account" and under the name | FORM | (part two) | Takes out an element |
| R2 | Profile W5 | "Your public name appears on what you publish to the Gallery…" | NOT THIS UNIT'S | (row 89) | Row 89 left this unit for GALLERY VISITOR 1 (07:34) |
| R3 | Profile W6 | the label "AI model" (now in Data) with the models' names | KEPT | (the same) | "Writing voice" names something the field does not choose (C 9); the names stand by (l); the label is unit 2's row 125 |
| R4 | Profile W9 | "PNG, JPEG, or WebP… Cropping happens on your device. The original file… stays in this browser." | KEPT | (the same) | Row 87, ruled KEPT at 07:04: it says what is kept, and that is the reader's to trust |
| R5 | Profile C1 | "Edit" (spoken "Edit name") | KEPT | (the same) | The look's ruled form beside the name, its word held in the spoken name (`lookSiteIconWords.test.jsx`); one control beside the one name, so it reads alone there |
| R6 | Profile O7, R1, R2; at 390 the idle tabs | (sizes, inks, a boxed control, a move) | FORM | (part two) | |
| R7 | Security W1 | "Signed in as {email}." | FORM | (part two) | Takes out an element |
| R8 | Security W5, C6 | "Login and security"; "Reset via email instead" | DONE | "Security"; "Email me a reset link" | Unit 2's rows |
| R9 | Security C1, O5 | "Link" / "Link"; "Unlink" | BUILT | "Link Google" / "Link Discord"; "Unlink Google" / "Unlink Discord" | C 8: an action with its object where two controls would otherwise read alike; the spoken names were the same two words. The provider's name from the list the row already reads; no condition |
| R10 | Security C4, R1 | (weights, sizes) | FORM | (part two) | |
| R11 | Subscription W1 | "Available at launch" on each closed press | NOT THIS UNIT'S | (the same) | The shared launch pill (row 163) |
| R12 | Subscription W5 | "Current tier"; "Narrative credits" | DONE | "Plan"; "Credits" | Unit 2's rows; "auto-reload" and "account ID" stay (the Privacy page's word is another's) |
| R13 | Subscription W6 | "unlimited PDF/JSON export" | HELD (row 149) | (row 149, ruled GONE, not built: part four) | |
| R14 | Subscription W11 | the referral line of 26 words | DONE | (row 167 as built: no sentence over 21 words) | |
| R15 | Subscription C1 | "Apply" | KEPT | (the same) | The press checks the code ("Checking the code…", "Code accepted. Choose a purchase to use it."); it is spent at a purchase, so "Redeem" would claim more than happens (C 9) |
| R16 | Subscription C3 | the pack's words "17% off · 60 credits · $9.99 · $0.17 each" | HELD | DRAFT: KEPT | A money line: the price beside the control (E 13). The pack's figures are `config/pricing.js`'s |
| R17 | Subscription M6 | "34% off" | HELD, RULED 08:23: BUILT | DRAFT: "33% off" | $19.99 for 150 against $4.99 for 25 is 33.3% off; the label stands in `config/pricing.js` (another's); for the chair |
| R18 | Subscription S1 | "No purchases yet." | DONE | "No purchases." (row 179) | The read's added sentence speaks of the page (COMMON 15): not built |
| R19 | Subscription C4, C5, O7, M1, M3, M5, R1, R2 | (weights, the arrow, a move, sizes, a renewal line, a link where none stands, inks) | FORM | (part two) | M3 and M5 are money lines as well: for the chair |
| R20 | Messages R1 | "Retry" at 11 px | FORM | (part two) | The section's button reads "Try again" on this lane |
| R21 | Support W5, W7 | "Customer Support"; "Narrative" | DONE | "Support"; "narration" (unit 2; row 302) | The footer's words are unit J's |
| R22 | Support S1 | "No tickets yet." | DONE | "No tickets." (row 311) | The read's added sentence names a control and the page: not built |
| R23 | Support C4, O1, O7, R1; the questions in capitals | (weights, order, a move, sizes, a style) | FORM | (part two) | |
| R24 | Data W1 | the intro "Usage and the structure of settlements improve the generator…" and each switch's "off" | HELD | DRAFT: KEPT as ruled (row 251) | A consent: the intro alone says the campaign text and notes are not collected |
| R25 | Data W3 | "…that show us which features land…" | DONE | (row 254 as built) | |
| R26 | Data W5 | "Remove all your saved settlements…"; "asks for your account to be closed" | DONE / HELD | "Delete every saved settlement…" (row 236); DRAFT: "closed" KEPT | Row 244: saved work is not deleted by the request, so "deleted" would widen the claim (C 9) |
| R27 | Data W6 | "Download JSON"; "as JSON"; "seeds", "pseudonymous id" | KEPT / HELD | "Download JSON" KEPT; the research switch's line HELD, DRAFT: KEPT | The button names what is downloaded, and what a game master's tools read; "seeds" and "id" stand in a consent (row 254), ruled at 07:04 |
| R28 | Data W9 | "AI-prose research: This switch is off and controls nothing." | FORM / HELD | (part two) | Takes out an element and a consent's switch |
| R29 | Data W10 | "…where new users get stuck." | HELD, RULED 08:23: BUILT | DRAFT: "Cookieless, pseudonymous usage events: which features are used and where people get stuck." | A consent; "new users" is the maker's word (C 8); the events go to every account that consents: `src/lib/analytics.js` lines 105 to 121 (`track`) gate on Do Not Track and consent alone, no account's age |
| R30 | Data C4, C5, O7, R1 | (weights, words beside switches where none stand, a move, sizes) | FORM | (part two) | |
| R31 | Preferences W1 | "Email preferences did not load. Press Retry." | DONE | "Email preferences did not load." (row 326) | |
| R32 | Preferences W5 | "Other mails about your account…" | DONE | "Mail about your account is sent whatever these settings say." (row 331) | |
| R33 | Preferences O5 | "Dossier bookmarks" | KEPT | (the same) | Row 141: the one list's word; the read's name is not the menu's |
| R34 | Preferences O6, O7 | the tab's title "Email preferences · Account" over two blocks | FORM | (part two) | The title is the section's printed heading by its contract (`accountSectionTitleContract.test.jsx`); "Preferences" needs a heading over both blocks |
| R35 | Signed-out sheet W1, W9 | "Sign in to continue" over "Sign in below, and the {page} page opens." | HELD, RULED 08:23: NOT BUILT | DRAFT: rubric KEPT; body "Sign in, and the {page} page opens." | `refusals.authRequired`, unit J's (row 31); "below" speaks of the screen; the key is unit J's, and J's row 95 stands |
| R36 | Signed-out sheet and the pop-up W2, W5, W7, C6 | "Welcome back"; "Sign In"; "Create Account"; "Forgot password?" | DONE | "Sign in"; "Sign in"; "Create account"; "Reset password" | Unit 2's rows 4, 8, 18 |
| R37 | Register W2, W5, W8 | "A free Wanderer account saves your work and opens every size." | DONE | "A free account saves your settlements and opens every size." (row 9) | W8 fell by the chair's (e): every size opens |
| R38 | Reset C1 | "Continue" | KEPT | (the same) | Row 34: the press looks the email up and the next step asks a question; no link is sent by it, so "Email me a reset link" would be false (C 9) |
| R39 | Verify-email W5, S3 | "This confirmation link is invalid or has expired. Try signing in. If your account is not active yet, request a new link." | HELD, RULED 08:23: STAYS | DRAFT: "This link did not confirm your email. It may have expired: sign in and send a new one." | One wording with `/confirm-email` (row 52 as built), one act; not built: no call in `src/` sends a new confirmation link (no resend of the sign-up mail; `auth/AuthPanel.jsx` line 87 answers an unconfirmed sign-in with the check-your-inbox line), so the draft's remedy is not shown true. The same holds of row 52's line as built: for the chair |
| R40 | Confirm-email W3 | "We could not confirm this link…" | DONE | (row 52 as built) | |
| R41 | Verify-email and confirm-email O5 | the heading "Confirm your email" over the error | FORM | (part two) | The heading serves every state of the page; a word for the error alone needs a condition |
| R42 | Every page: C4, R1, R3; set-new-password W5; reset O2, R3 | (weights, sizes, inks, labels tied to fields, where the name links, a new line) | FORM | (part two) | |

PART TWO'S ADDITIONS (FORM, NOT THIS UNIT'S), by the read: R1, R6, R7, R10, R19, R20, R23, R28, R30, R34, R41, R42 above;
none built. HELD FOR THE CHAIR: R16, R17, R24, R26, R27, R29, R35, R39 (drafts above; nothing built).


## PART SIX: THE CHAIR'S RULINGS OF 08:23 UTC, BUILT (STRICT G 2)

- ROW 149, GONE: the element, its condition (a reader neither elevated nor on Cartographer) and its closed-doors mark
  taken out of `AccountSubscriptionSection.jsx`, with the two imports that only it used; the census row SB3 taken out
  of `tests/helpers/doorSites/selling.js` (11 rows to 10; nothing else in the census moves). `doorsCuresCensusRows`'s
  SB3 cases re-aimed to the line's absence in all four states of the doors, anchored on the plan's row.
- ROW 128: "Your changes could not be saved. Try again." (`AccountPage.jsx`, the one fallback both saves print).
- R17: the 150 pack's label "33% off" (`src/config/pricing.js`, that one label); a pin added, red first:
  `tests/config/pricing.test.js`, the label and the discount it states.
- R29: "…where people get stuck." (`PrivacySettings.jsx`).
- ROW 337, RE-RULED 08:48: "Your public name appears in the credits on the About page." (no pin held the line).
- R35 not built (unit J's key); R39 stays (no remedy shown true); R16, R24, R26, R27 kept.

| Test | Old | New |
|---|---|---|
| `tests/components/doorsCuresCensusRows.test.jsx` | SB3: the line's two sentences and its one mark, in four states of the doors | SB3: no such line and no mark, in the same four states, the plan's row present |
| `tests/helpers/doorSites/selling.js` | 11 rows, SB3 among them | 10 rows |
| `tests/copy/wordsBuildC.pins.test.js` | E1 "Your profile was not saved. Try again." | "Your changes could not be saved. Try again." |
| `tests/config/pricing.test.js` | (no pin of the label) | the 150 pack reads "33% off", and its price per credit against the 25 pack's is 33 percent off, rounded down |


## PART SEVEN: THE CHAIR'S RE-RULING OF 08:59 UTC (STRICT G 2)

ROWS 52 AND R39, ONE WORDING ON BOTH PAGES, no remedy named and no control added: `auth.confirm.failed` and
`auth.verify.expired` both read "This link did not confirm your email. It may have expired or already been used."

PINS THIS UNIT HAD MISSED, FOUND BY A SEARCH OF EVERY OLD STRING'S FIRST THREE WORDS (each red on the lane since the
build that moved its string, now moved with it):

| Test | Old | New |
|---|---|---|
| `tests/design/signinSheet.test.jsx` | `/verify-email` expired "This confirmation link is invalid or has expired."; `/confirm-email` failed "This link did not confirm your email." | the one wording, whole |
| `tests/ui/confirmEmailHeadingContract.test.jsx` (missed) | /We could not confirm this link/ | /This link did not confirm your email. It may have expired or already been used./ |
| `e2e/signin-one-container.spec.js` 879, 886, 889 (missed) | `/set-new-password` checking "Confirming"; `/verify-email` "invalid or has expired"; `/confirm-email` "could not confirm" | "Checking the reset link"; "It may have expired or already been used"; "did not confirm your email" |
| `e2e/signin-escape-and-new-password.spec.js` 200 (missed; the signed line, P) | the line's absence by "Your password is set." | its absence by "Password set. Sign in with the new one." |
