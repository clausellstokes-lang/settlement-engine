# WORDS-BUILD B: the sign-in family, row by row

Built on `wb/signin` from the base e5ce0621e7 (the fourth join). Rows: RULED-3 section 3 (the table is
`PAGE-account.md` section 2) and section 1.3; RULED-9 AQ1, AQ2 (`PAGE-frame.md`). Line numbers are the base's.
Every changed line is the owner's to veto: name its row.

## RULED-3 (34 rows: built 4, standing 5, moved 3, not built 5, kept 17)

| Row | File:line | Old | New | Status | Pins moved |
|---|---|---|---|---|---|
| S1 | `src/lib/routes.js:153` | Sign In | Sign in | NOT BUILT here: the tab titles are built in the main lane (routes.js is not this family's file) | |
| S2 | `routes.js:154` | Create Your Account | Create your account | NOT BUILT here: as S1 | |
| S3 | `routes.js:155` | Reset Password | Reset your password | NOT BUILT here: as S1 | |
| S4 | `routes.js:160` | Verify Your Email | Verify your email | NOT BUILT here: as S1 | |
| S5 | `routes.js:161` | Email Confirmed | Email confirmed | NOT BUILT here: as S1 | |
| S6 | `en.js:214` | Welcome back | the same | kept | |
| S7 | `en.js:222` (`auth.signinSubtitle`) | Sign in to keep your work: saves and every settlement size. | Sign in to save your work and forge every settlement size. | BUILT | `tests/copy/copy.test.js:232`; `e2e/flow-b-auth-credits-ai.spec.js` (7 places, comments included) |
| S8 | `en.js:223` | Create a free {tier} account to save your work and reach every settlement size. | the same | kept | |
| S9 | `en.js:378-380` as placeholders | the placeholders | cut | STANDING: wave 0 already cut them (e083f16187, site-defects A, G); the fields carry the label only | |
| S10 | `en.js:382` | Remember me on this device | the same | kept | |
| S11 | `en.js:254-255` | Create account. Sign in. | the same | kept | |
| S12 | `en.js:248` | Forgot password? | the same | kept | |
| S13 | `SignInPage.jsx:105` | Forgot your password? (the footer link) | cut | BUILT: the `FooterLink` element alone removed; the footer keeps "New here? Create an account" in its wrapper | none found (searched tests/, e2e/, scripts/) |
| S14 | `SignInPage.jsx:93-98` | New here? Create an account | the same | kept | |
| S15 | `en.js:233` (`auth.oauth.divider`) | or continue with | or | BUILT | `tests/copy/copy.test.js:226` |
| S16 | `authUI.jsx:68` | Continue with Discord. Continue with Google. | the same | kept | |
| S17 | `en.js:253` | Email me a sign-in link | the same | kept | |
| S18 | `en.js:302` | Check {email} for a sign-in link. The link works for 1 hour. | the same | kept | |
| S19 | `en.js:256-257` | Resend link. Use a different email. | the same | kept | |
| S20 | `AuthPanel.jsx:210` | We sent a confirmation link to {email}. ... | the same | kept | |
| S21 | `AuthPanel.jsx:213` | Back to Sign In | Back to sign in | STANDING: wave 0 (5dab4333a5, site-defects A, P23) reads `auth.button.backToSignIn` | |
| S22 | `RegisterPage.jsx:45-50` | Already have an account? Sign in | the same | kept | |
| S23 | `ResetPasswordPage.jsx:25-30` | Remembered it? Back to Sign In | cut | MOVED: today "Remembered it? Back to sign in" (5dab4333a5, site-defects A, P23, re-spelled it and pinned it in `tests/ui/authLinkBackSpellingContract.test.jsx`); neither old nor new, not guessed | |
| S24 | `en.js:224` (`auth.resetPageSubtitle`) | We will email you a secure link to set a new password. | We will email you a link to set a new password. | MOVED: today "We will email you a reset link to set a new password." (a8a6996cd3, site-defects A, G, which named the link "reset link"; pinned by `tests/copy/authMailedLinkNames.test.js`) | |
| S25 | `en.js:272-276` | the recovery path's first lines | the same | kept (RULED-3 1.4: no change) | |
| S26 | `en.js:276-283` | the recovery path's other lines | the same | kept | |
| S27 | `en.js:289-297` (`auth.setNew.*`) | ... The recovery link may have expired. Request a fresh one. | the same, with "Request a new one." | MOVED: today "We could not set your password. The reset link may have expired. Request a new one." and the prose says "reset link" (a8a6996cd3, site-defects A, G). The ruled change ("a new one") stands; the rest is neither old nor new | |
| S28 | `en.js:314` (`auth.verify.expired`) | ... request a fresh link. | ... request a new link. | STANDING (a8a6996cd3) | |
| S29 | `en.js:316` (`auth.verify.goSignIn`) | Go to Sign In | Go to sign in | STANDING (5dab4333a5) | |
| S30 | `en.js:374` (`auth.confirm.failed`) | ... request a fresh one. | ... request a new one. | STANDING (a8a6996cd3) | |
| S31 | `en.js:312-313`, `:367-373` | the other verify and confirm lines | the same | kept | |
| S32 | `en.js:328-361` | the security questions | the same | kept (no change, by the brief) | |
| S33 | `en.js:393-399` | the form's errors | the same | kept | |
| S34 | `AuthPanel.jsx:116`, `:132`, `:173` | the service's own message, else "OAuth sign-in failed", "Sign-in failed", "Could not send sign-in link" | the site's lines: a wrong password "That email or password did not work."; too many attempts "Too many attempts. Try again in a minute."; no network "No network. Check your connection."; else "We could not sign you in. Please try again." / "We could not send the sign-in link. Please try again." / "We could not complete the sign-in. Please try again." (OAuth keeps lib/auth.js's own `userMessage` first) | BUILT (wiring, no new words) | new test `tests/ui/authPanelSignInErrorWords.test.jsx`; `tests/lint/errorCopyBaseline.test.js` unmoved, 0 before and 0 after |

S34, NAMED FOR THE CHAIR, not cured: a sign-in refused because the address is not yet confirmed now reads "We could
not sign you in. Please try again." where the service said so in its own words; the copy file holds no line for that
case and the ruling allows no new words.

## RULED-9 (2 rows: built 1, kept 1)

| Row | File:line | Old | New | Status | Pins moved |
|---|---|---|---|---|---|
| AQ1 | `src/copy/en.js:545` (`refusals.authRequired.rubric`) | Sign in to continue | the same | kept | |
| AQ2 | `src/copy/en.js:546` (`refusals.authRequired.body`) | {page} belongs to an account. Sign in below and you land there. | Sign in below, and the {page} page opens. | BUILT | none: `tests/components/signInNextReason.test.jsx` reads the sentence through `refusalCopy` and asserts the rubric and the page's label, which hold |

## Not this family's, and not touched

The 23 keys that print nowhere (`PAGE-account.md` section 1: `auth.title`, `auth.subtitle`, `auth.discord.placeholder`,
`auth.email.*`, `auth.password.label`, `auth.reset.*`, `auth.verify.sent`, `auth.verify.polling`,
`auth.verify.pollingTimedOut`, `auth.legal`, the error lines `auth.error.generic` and, before S34, `invalid`, `rateLimit`,
`network`, `signInFailed`, `resetFailed`, `magicLinkFailed`, `oauthFailed`, and `authBlurb`): no row rules them, none
deleted. S34 now reads `invalid`, `rateLimit`, `network`, `signInFailed`, `magicLinkFailed` and `oauthFailed`. The
mails, the tab titles, the Account page, the legal pages: other lanes. No door table (`tests/helpers/doorSites/*.js`)
names a file changed here (searched), so no door test was owed; `tests/components/doorSites.walker.test.js` was run
anyway: green.

## Words, before and after (counted by hand from the rows: words of the changed lines only)

| Page | Before | After | Rows |
|---|---|---|---|
| /signin | the page's own lines | -5 | S13 (-3), S15 (-2); S7 11 to 11 |
| the sign-in modal | | -2 | S15; S7 11 to 11 |
| /signin reached from /account | | -3 | AQ2, 11 to 8 |
| any sign-in failure | 1 to 6 words of the service | 6 to 10 words of the site's own | S34 |

The proof tool (REBUILD-GUARD 1) had not joined; these counts are the rows' own word counts, not a page capture.

## Gates (logs in /tmp/claude-0/s/383622627563/scratchpad/signin/; each line's figure from gate-tail's own exit)

| Gate | Exit | Result |
|---|---|---|
| S34 test on the base tree before the cure (`s34-red.log`) | 1 | 6 failed of 6, each "Unable to find" the site's line |
| S34 test after the cure (`s34-green.log`) | 0 | 6 passed |
| S34 plant (`signInErrorLine` returns `e.message` first) (`s34-plant.log`) | 1 | 6 failed; restored, sha256 cc0a71e6... equal |
| `tests/copy` whole, after RULED-3 (`copy.log`) and after RULED-9 (`aq-copy.log`) | 1 | 183 passed, 2 failed: `voiceMechanics.test.js`, RED ON THE BASE (the parent's base run, 2 failed, the same names; T-23 sends it to WORDS-BUILD C) |
| lint: copyKeyResolution, samenessCensus, errorCopyBaseline, uiA11yContract, rawButtonBaseline, dialogExit, refusalNoticeCoverage, sourceCitationIntegrity, styleLaw, settlementMapSurfaceAllowlist (`lint.log`) | 0 | 119 passed |
| readers of the changed files, 22 files (auth ui tests, signInNextReason, refusalNotice, copyRawKeyRender, routeTitleContract, doorSites walker, docCounts and others) (`readers.log`) | 1 | 209 passed, 1 failed: `tests/docs/docCounts.test.js` (215 against 217), RED ON THE BASE (`base-docCounts.log`, exit 1 at e5ce0621e7; the joiner's at the final tree) |
| after AQ2: signInNextReason, refusalNotice, refusalNoticeCoverage, copyKeyResolution, samenessCensus, errorCopyBaseline, uiA11yContract (`aq-rest.log`) | 0 | 92 passed |

2026-12-11 (SITE-PAGE SIGNIN 14, sign-in lane, P6): the pages /signin, /register and /reset-password left the tree on this day by the owner's pick of 2026-12-09 (the three addresses open the sign-in pop-up over the landing). Rows S13 and S14 cite `SignInPage.jsx` as it stood at 53ffe4efb. S14's line "New here? Create an account", kept by the words lane, left with the page; it stands with the owner old beside new in the sign-in lane's STATE (`site-pages/signin/STATE.md`, SIGNIN 12's table of the words that move).
