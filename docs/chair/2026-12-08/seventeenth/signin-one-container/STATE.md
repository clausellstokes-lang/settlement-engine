# SIGNIN ONE CONTAINER 1: the census and the plan (MEASURE seat; no product file changed)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

`git rev-parse HEAD` at seating: **`d19051166703993526e8182352986688af2b4f1e`** (the sign-in lane's tip, as expected). Branch
`lane/signin-one-container-2026-12-09`, made from it. Seat: SIGNIN ONE CONTAINER 1, a MEASURE seat of the seventeenth
chair, from 2026-12-09 03:06 UTC. The pick under measure (the chair's, the owner's to strike): THE POP-UP is the one
container for sign in, create account and forgot password; /signin, /register and /reset-password stay valid and open
the pop-up over the landing page; set a new password, verify email and email confirmed stay pages.

CLOSE: every unit (A to G) measured and written; the plan whole in F. The pushes: `4520da95d` (A), `6d83678ac` (the pictures,
alone), `b4b5f7b4a` (B to E), and this commit (F, G, the plant, the resume plan).

## WHAT COULD OVERTURN THE PICK (plainly, as found)

1. NOTHING FOUND SO FAR OVERTURNS IT. Every flow of the three runs inside the pop-up today (the panel switches state in
   place there), and no return from Google, Discord or a sign-in link lands on /signin or /register: they land on the
   site's root (`src/lib/auth.js:312`, `:365`; `src/lib/authSecurity.js:121`).
2. A PREMISE CORRECTED: CREATE ACCOUNT HAS NO SECURITY QUESTIONS. The form is email, password, confirm password and one
   button (`AuthPanel.jsx` signup mode); `SecurityQuestionsFields.jsx` is imported by the Account page's recovery section
   alone (`src/components/account/AccountRecoveryQuestionsSection.jsx:28`). The "long form on a phone" is the shortest of
   the three. This weakens the strongest argument against the pick.
3. ONE ADDRESS IS A MAIL'S LANDING, AND IT IS BROKEN TODAY EITHER WAY: `/reset-password`. The Account page's "Reset via
   email instead" (a signed-in member, `AccountSecuritySection.jsx:169`) sends the service's reset mail with
   `redirectTo: <origin>/reset-password` (`src/lib/auth.js:171`). The link opens a recovery session, so the reader arrives
   SIGNED IN on /reset-password, where today the page shows the forgot-password email step (it never offers a new
   password: only `/set-new-password` reads the recovery event). Under the pick the address opens the pop-up, which the
   shell shows only to a signed-out visitor (`App.jsx:886`), so the reader would see the landing page alone. Neither
   works; the pick makes it no worse in kind, but the build must not pretend this address is only typed. The cure (for
   the owner's word, not the build's): point that `redirectTo` at `/set-new-password`, the page made for it (its
   allow-listing on the hosted service cannot be read from here).
4. TO BE MEASURED (unit D): the pop-up on a desktop has NO height bound and hides its overflow (`AuthModal.jsx`: `overflow:
   'hidden'`, the `maxHeight: 90dvh` and the body's scroll apply only when `isMobile`). A short desktop window may cut
   its lower controls off with no way to reach them.

## A. EVERY WAY IN, TODAY (a search of `src`, read at `d19051166`)

THE POP-UP is one mount (`App.jsx:886`, `authModalOpen && authTier === 'anon'`), opened by the store's
`setAuthModalOpen(true)`. It always opens on sign in ("Welcome back", tabs Sign In / Create Account), whatever the
control said; a success closes it and leaves the reader where they were (`onAuthed = onClose`): no `?next=`, no move.

| # | control (words) | where the reader is | opens | what a full page would take from their screen |
|---|---|---|---|---|
| P1 | the header's "Sign In" (`App.jsx:646`, ArrowHeader account chip) | any page, signed out | pop-up | the page they are on (a half-made settlement, an article, the map) |
| P2 | the landing's secondary hero button (`HomeLanding.jsx:159`, AppViews `home`) | the landing `/` | pop-up | the landing |
| P3 | "Create free account" in the hero's at-cap note (`HomeHero.jsx:465`) | /create, empty wizard (WizardEmptyState) | pop-up (on sign in, not on create account) | the wizard |
| P4 | the hero note's inline sign-in link (`HomeHero.jsx:541`) | /create, empty wizard | pop-up | the wizard |
| P5 | the anonymous tier teaser's gold button (`AnonTierTeaser.jsx:122`, inside HomeHero) | /create, empty wizard | pop-up | the wizard and the teaser they were reading |
| P6 | "Sign in" on the wizard's refusal notice (`GenerateWizard.jsx:466`) | /create, after a refused roll | pop-up | the refusal and the wizard's state |
| P7 | Save to Library (`SaveToLibraryButton.jsx:106`, stores a pending save first) | /create, a generated settlement | pop-up | THE UNSAVED SETTLEMENT (the pending intent survives a reload by design, the screen does not) |
| P8 | the create-account rung of Buy this dossier (`BuyThisDossier.jsx:131`, `onSignIn` given) | /create, a generated settlement | pop-up | the unsaved settlement |
| P9 | the pricing moment card's sign-up/unlock (`PricingMomentCard.jsx:121`, mounted once at `App.jsx:1023`) | wherever the moment fires | pop-up | the page under the card |
| P10 | "create account" after a single-dossier purchase (`AppViews.jsx:224`, `onSignUp`) | /checkout/success | moves to /create, then pop-up | (it already leaves the page) |

THE PAGES:

| # | control or road | where the reader is | goes to | `?next=` |
|---|---|---|---|---|
| G1 | the auth guard's bounce (`App.jsx:417`, `navigate('signin', {replace})`) | a guarded view signed out: ONLY `/account` is `guard: 'auth'` (`routes.js:93`) | /signin | `?next=%2Faccount`, and the page names the reason above the form (SignInPage's refusal line) |
| G2 | the Compendium's custom-content gate "Sign in" (`CustomContentGate.jsx:68`) | /compendium, custom content, signed out | /signin | none (the reader is not brought back) |
| G3 | the Library's save meter "Sign in" (`SaveQuotaMeter.jsx:133` via `SettlementsPanel.jsx:775`) | /settlements, signed out | /signin | none |
| G4 | the map palette's locked gate (`SettlementPalette.jsx:176` to `RealmLockedGate.jsx:160`) | the world map, signed out | /signin | none |
| G5 | the Realm's locked gate, desk and phone (`useRealmInspector.js:268` `handleSignIn`, through `WorldMap.jsx:774` RealmMobileGate and RealmDashboard) | the world map, signed out | /signin | none |
| G6 | Buy this dossier's create-account rung with no `onSignIn` (`BuyThisDossier.jsx:131`, `window.location.assign`) from `DossierActionBand.jsx:79` and `SettlementDetailActions.jsx:83` | a dossier or a saved settlement's page | /signin, A FULL LOAD | none |
| G7 | "Sign in to write a letter" (`RequestChairLetter.jsx:36`, a plain `<a href>`) | /founders, signed out | /signin, a full load | `?next=%2Ffounders` |
| G14 | the Living World tab's "saves" button (`LivingWorldTab.jsx:53`, `:85`, `navigate('register')`; found in unit E's sweep) | /about/guide (HowToUse), the Living World tab | /register | none |
| G8 | /signin's foot "Create an account" (`SignInPage.jsx:96`) | /signin | /register | dropped |
| G9 | /signin's "Forgot password?" (`AuthPanel` `requestMode('reset')` to `AUTH_MODE_VIEW`) | /signin | /reset-password | dropped |
| G10 | /register's foot "Sign in" (`RegisterPage.jsx:50`) and its verify step's "Back to sign in" | /register | /signin | dropped |
| G11 | /reset-password's foot "Back to sign in" (`ResetPasswordPage.jsx:31`) and the flow's own "Back to sign in" (email step, sent step) | /reset-password | /signin | dropped |
| G12 | New password's foot link to sign in and its "ask again" (`SetNewPasswordPage.jsx:130`, `:176`) | /set-new-password (a mail page) | /signin, /reset-password | none |
| G13 | Verify email's and Email confirmed's "Back to sign in" (`VerifyEmailPage.jsx:64`, `ConfirmEmailPage.jsx:85`) | /verify-email, /confirm-email (mail pages) | /signin | none |

Not a way in, though it reads like one: `HeraldGazetteer.jsx:223` `setView('register')` is the gazetteer's own local
view state ("Register / Table / Compared"), not the route. `ChroniclePanel.jsx` names AuthModal only in a comment (line
125, its focus contract); I found no sign-in control in it, so the chair's "Chronicle panel" is not confirmed by the code.
The page's two refusal lines say where `?next=` is honoured: only G1 and G7 carry one.

OUTSIDE A CLICK ON THE SITE (read only; the hosted project never touched):

| where | names | what |
|---|---|---|
| `src/lib/auth.js:171` | `/reset-password` | the reset mail's `redirectTo` (the Account page's "Reset via email instead", `AccountSecuritySection.jsx:169`). See the top, finding 3 |
| `supabase/functions/auth-recovery/index.ts:78`, `:450` | `/set-new-password` | the forgot-password flow's mail (after the security question) lands on the New password page, not on the three |
| `src/lib/auth.js:312`, `:365`; `src/lib/authSecurity.js:121` | the origin `/` | the sign-in link, Google and Discord, and the email-change mail return to the root, never to the three |
| ConfirmEmailPage header | `/confirm-email` | the sign-up confirmation's landing (`emailRedirectTo`, threaded from the store) |
| `supabase/config.toml:154`, `:156` | `127.0.0.1:3000` | the local service's site URL and redirect list: no path of the three; no custom mail template is enabled (the template sections are comments) |
| `public/robots.txt:17-19` | all three | `Disallow` |
| `src/lib/seo.js:125` | all three | `NOINDEX_VIEWS` (with set-new-password); the sitemap (`scripts/generate-sitemap.mjs:89`) leaves them out, and `public/sitemap.xml` holds none |
| `src/lib/routes.js:153-155` | all three | the route rows (titles "Sign in", "Create your account", "Reset your password") |
| `src/copy` | none | no copy string spells an address of the three |

COUNTS: the pop-up has 10 ways in (P1 to P10); the pages have 8 roads from outside the family (G1 to G7, G14) and 6
inside it (G8 to G13); outside a click, 1 mail lands on one of the three (`/reset-password`).

## B. EACH ADDRESS, TODAY, BY EXECUTION (the stub; `tools/addresses.mjs`, readings `readings/addresses-d19051166.json`)

The configured production build of `d19051166` (built by `rebuild-guard/tools/proofPages.mjs build`), served locally,
every request off the page answered in the browser from fixed data (no real account; `nobody@example.invalid`). A
MEMBER is a made-up session put in the browser's storage before the page loads. 1440 x 900. Exit 0. THE PLANT
(`--plant`, the member's session withheld): every member row then stays on the address it opened, as a visitor's does
(exit 0, 12 of 12 member rows unmoved), so the member rows read a signed-in shell. `next` A = `%2Faccount` (a guarded
page), B = `%2Ffounders` (an open page), C = `https%3A%2F%2Fexample.invalid%2F` (off the site).

| address | visitor sees (title; heading; pop-up?) | visitor, after a password sign-in on the page's form | member ends on |
|---|---|---|---|
| /signin | "Sign in"; h1 "Welcome back"; no pop-up | /create | /create (replace) |
| /signin?next=A | the same, and the refusal line naming Account above the form | **/create, NOT /account** | /account |
| /signin?next=B | the same, no refusal line | **/create, NOT /founders** | /founders |
| /signin?next=C | the same | /create | /create (the unsafe `next` refused) |
| /register (each `next` alike) | "Create your account"; h1 "Create your account" | stays (the stub answers the sign-up with no session: the inline "We sent a confirmation link") | /create, /account, /founders, /create, as /signin |
| /reset-password (each `next` alike) | "Reset your password"; h1 "Reset your password" | (no sign-in here) | **STAYS on /reset-password, the forgot-password form shown to a member** (the page has no signed-in road) |

A FINDING, MEASURED (and the order it rides is the store's own, so I infer it holds against the real service too): A
PASSWORD SIGN-IN ON THE /signin PAGE DROPS ITS `?next=`. Traced by the history calls (`/tmp` probe, its lines in the
next paragraph): the page's effect on the member's tier fires first and replaces the address with `next` (`/founders`);
then the form's own `onAuthed` (`goNext`) runs after the awaited sign-in, reads `next` from an address that no longer
carries it, and replaces it with `/create`. So `/account`'s bounce (G1) and the Founders' letter (G7) bring a person who
signs in with a password to /create, not back. The pop-up opened over `/signin?next=%2Ffounders` (the header's "Sign In")
DOES land on /founders: its `onAuthed` only closes it, and the page's effect does the rest.
`HIST replaceState /founders at SignInPage (the effect)`, then `HIST replaceState /create at SignInPage (goNext) <- AuthPanel`.

WHAT THIS MEANS FOR THE GUARANTEE "a `?next=` is honoured as today": today it is honoured for a MEMBER who opens the
address, and for a sign-in that completes OUTSIDE the page's form (the pop-up over the page); it is NOT honoured for a
password sign-in through the page's own form, and never across Google, Discord or the sign-in link (they return to `/`).
The plan below honours it for every sign-in made in the pop-up opened by an address (one road, the effect's), which is
strictly more than today: the chair's or the owner's to accept as a cure, or to hold the build to today's drop (I
recommend the cure; holding the drop would mean building a race on purpose).

THE SECOND GUARANTEE THAT CANNOT HOLD AS WRITTEN: "a signed-in person who opens one of the three addresses goes where they
go today". For /signin and /register they go to `next` or /create: the pop-up build keeps that exactly. For
/reset-password a member STAYS and is shown the forgot-password form; the pop-up is the shell's for signed-out visitors
only (`App.jsx:886`), so the same address would show a member the landing page and nothing else. To hold it to the letter
the build would show a member the pop-up (against the shell's own rule). I recommend a member at /reset-password be sent
where /signin sends them (`next` or /create), and that the owner's word be asked; it touches top finding 3 (the reset mail
lands there signed in).

THE POP-UP'S OWN SUCCESS ROAD (read the same way, from /about, the header's "Sign In"): it closes and the reader stays
on /about/what-this-is.

## C. THE TWO CONTAINERS SIDE BY SIDE (read by execution, `tools/popup.mjs`, 1440 x 900; the pages' region text beside the dialog's)

The form inside is ONE component (`AuthPanel`, and `ForgotPasswordFlow` for reset) with the same drawing in both (the
sheet's controls, SIGNIN 7). The fields, their names, kinds, order and autocomplete are the same component's (SIGNIN 7's
field table: EQUAL, the modal's controls by kind, name and press). What differs is the FRAME's words and controls:

| flow, step | the page has, the pop-up lacks | the pop-up has, the page lacks | heading: page / pop-up |
|---|---|---|---|
| sign in | the name line "SettlementForge" (a link home); the foot "New here? Create an account"; the refusal line when `next` is a guarded page (G1) | the band's "Close"; the tabs "Sign In" / "Create Account" | h1 "Welcome back" / h2 "Welcome back" |
| sign in, refused | (as above) | (as above) | the same line "That email or password did not work." in both |
| sign-in link sent | (as above) | "Close" | "Welcome back" / "Welcome back" |
| create account | the name line; the foot "Already have an account? Sign in" | "Close"; the tabs | **"Create your account" / "Welcome back"** |
| create account, "We sent a confirmation link" | the name line; the foot | "Close" (the tabs go, in both) | "Create your account" / "Welcome back" |
| forgot password, email step | the name line; THE DECK "We will email you a reset link to set a new password."; the foot "Remembered it? Back to sign in" (a SECOND "Back to sign in" on the page) | "Close" (no tabs in any reset step) | **"Reset your password" / "Welcome back"** |
| forgot password, question step | the name line; the deck; the foot | "Close" | "Reset your password" / "Welcome back" |
| forgot password, "That matched" | the name line; the deck; the foot | "Close" | "Reset your password" / "Welcome back" |

THE POP-UP'S HEADING READS "Welcome back" IN EVERY STATE (`auth.modalTitle`, `AuthModal.jsx`), including create account
and every step of forgot password. On the pages only sign in says it.

THE WORDS THAT WOULD MOVE (for the owner's veto), if the pop-up becomes the one container and nothing is added:
1. "Create your account" and "Reset your password" (the pages' headings) would leave the site; a person creating an
   account or recovering a password would read "Welcome back". RECOMMENDED: the pop-up's heading follows its state
   (sign in "Welcome back", create account "Create your account", forgot password "Reset your password"), the two words
   already in the copy and in the route titles; a word change for the owner's yes, not the build's.
2. The reset deck "We will email you a reset link to set a new password." would leave. It is also not quite true of the
   flow under it (a security question comes first, then the mail), so losing it costs nothing; the owner may prefer it
   gone.
3. The feet "New here? Create an account", "Already have an account? Sign in", "Remembered it? Back to sign in" would
   leave: the tabs and the flow's own "Back to sign in" carry the same moves in the pop-up.
4. The refusal line ("sign in to reach Account", SignInPage's `guardedNextRefusal`) would leave unless the pop-up opened
   by an address carries it. RECOMMENDED: carry it (it is the reason a bounced reader is looking at a sign-in).
5. The name line "SettlementForge" (a link home) leaves; the landing page behind the pop-up is home.

## D. THE POP-UP ON A PHONE (and on a short desk), BY EXECUTION (`tools/popup.mjs measure`, `readings/popup-d19051166.json`)

Opened as a person opens it (/about, the header's "Sign In"), every state reached by its own presses on the stub.
390 x 500 IS A STAND-IN for a phone with its keyboard up (the height a keyboard leaves; no keyboard is emulated). A
control is FIRST SCREEN when it is whole inside the viewport and every clipping box above it before any scroll;
REACHABLE when the wheel turned over the dialog (until nothing moves) shows it whole at some step; the TAB WALK starts on
"Close" (where the shell puts focus) and records every step's control and whether it is whole in view. Exit 0, every
state reached at every size.

| size | state | dialog top + height / viewport | scrolls inside? | first screen | reachable | focus out of view on Tab |
|---|---|---|---|---|---|---|
| 390 x 844 | sign in | 57 + 731 / 844 | no (fits) | 12 / 12 | 12 / 12 | none |
| 390 x 844 | sign in refused | 42 + 760 / 844 | 682 of 702 | 12 / 12 | 12 / 12 | none |
| 390 x 844 | create account | 150 + 545 / 844 | no | 9 / 9 | 9 / 9 | none |
| 390 x 844 | sent, verify, reset email, question, sent | 244 to 388 tall | no | all | all | none |
| 390 x 500 | sign in | 25 + 450 / 500 (bound at 90dvh) | 372 of 653 | 7 / 12 (off: Sign in, Forgot password?, Discord, Google, the sign-in link) | 12 / 12 | none |
| 390 x 500 | sign in refused | 25 + 450 / 500 | 372 of 702 | 7 / 12 | 12 / 12 | none |
| 390 x 500 | create account | 25 + 450 / 500 | 372 of 467 | 6 / 9 (off: Confirm password, its eye, "Create account") | 9 / 9 | none |
| 390 x 500 | sent, verify, reset email, question, sent | 244 to 388 tall | no | all | all | none |
| 1440 x 900 | every state | 236 to 765 tall | no | all | all | none |
| **1440 x 600** | **sign in** | **-58 + 716 / 600** | **no (overflow hidden, no bound)** | **10 / 12** | **10 / 12: "Close" and "Email me a sign-in link" NEVER reachable** | **"Close", "Email me a sign-in link"** |
| **1440 x 600** | **sign in refused** | **-82 + 765 / 600** | no | 9 / 12 | **9 / 12: also "Continue with Google"** | the same three |
| 1440 x 600 | create account, reset steps, sent | 236 to 500 tall | no | all | all | none |

In every state at every size, THE TAB KEY LEAVES THE POP-UP after its last control (focus goes to the page behind: the
trap's wrap never runs, the card's key guard stops the key: SIGNIN 7's finding, measured again here).

THE PHONE'S FINDING, TWO LINES: on a phone the pop-up holds every state whole at 844 and, at the keyboard's stand-in
height, bounds itself and scrolls with every control reachable and focus never out of view; create account (three fields,
no security questions) fits whole at 844. THE DESK IS THE PROBLEM: the dialog has no height bound off the phone, so in a
window under about 716 px tall (765 after a refused sign-in) its "Close" and its lowest ways in are lost.

THE CURE, for the build's first step: the bound and the inner scroll the phone already has (`maxHeight: '90dvh'`, flex
column, the body `overflowY: auto`) at every width, not only `isMobile`. A layout change of the dialog's frame (SIGNIN 7's
`modalFrame` proof and `signinSheet`'s arm 1 read the frame: the width 420 and the band stay; at 1440 x 900 nothing
moves, because every state is shorter than 810).

THE PLANT (`popup.mjs measure --plant`: the dialog's inner scroll made `hidden` and 600 px of empty space put above the
form in every state): the readings turn red as they must: at 390 x 500 sign in "first 1 / 12, reachable 1 / 12", create
account "3 / 9, 3 / 9"; at 1440 x 600 sign in "5 / 12" with seven controls focused out of view; two states not reached
(their button pushed off the window), exit 1. One limit of the Tab reading, said plainly: a control clipped by a box
that hides its overflow is scrolled into view by the browser when it takes focus, so the Tab check catches a control cut
by the WINDOW (the desk's finding) and not one cut by such a box; the wheel's reachability reading catches both.

PICTURES (commit `6d83678ac`, pushed alone; deviceScaleFactor 2): `pictures/popup-create-account-390x844-whole.jpg` beside
`pictures/page-register-390-full.jpg`; `popup-create-account-390x500-top.jpg` and `-bottom.jpg` (the keyboard stand-in);
`popup-create-account-1440x900-whole.jpg` beside `page-register-1440-full.jpg`; `popup-signin-1440x600-cut.jpg` (the band
and "Close" above the window, the sign-in link below it). Create account does not scroll at 844 or 900, so its top and
bottom are one picture ("whole").

## E. WHAT THE BUILD TOUCHES (read at `d19051166`)

THE SMALLEST SET OF PRODUCT FILES:

| file | lines today | what changes |
|---|---|---|
| `src/components/AuthModal.jsx` | 27 (the signature), 58-63 (the box: the bound only `isMobile`), 82-87 (the body's scroll only `isMobile`), 93 (`<AuthPanel initialMode="signin" onAuthed={onClose} sheet />`) | the bound and the scroll at every width; new props `initialMode` (default `'signin'`), `onAuthed` (default `onClose`), `notice` (the refusal line, default none). Defaults keep every caller today's |
| `src/App.jsx` | 886-893 (the mount: `authModalOpen && authTier === 'anon'`); 414-419 (the guard's bounce, kept as it is) | the mount also opens when `view` is one of the three and the reader is signed out, with `initialMode` from the view, `onClose` replacing the address with `/`, `onAuthed` replacing it with the safe `next` or `/create`, `notice` the guarded `next`'s refusal; one effect beside the guard sends a member at /signin or /register to `next` or /create (the pages' effect, moved) |
| `src/AppViews.jsx` | 86-88 (the three lazy imports), 162 (the landing's row), 228-230 (the three rows) | the three rows go; the landing's row reads `(view === 'home' \|\| view === 'signin' \|\| view === 'register' \|\| view === 'reset-password') && <HomeLanding .../>` IN THE TABLE'S OWN ROW SHAPE (so the route census still resolves a page for each: below) |
| `src/config/pageBackgrounds.js` | 107-109 (`signin`, `register`, `reset-password` to the `create` ground), 195-197 (their `signin` wash, reading width) | the three take the landing's ground and wash (the landing is what stands behind the pop-up) |
| `src/components/auth/SignInPage.jsx`, `RegisterPage.jsx`, `ResetPasswordPage.jsx` | whole (118, 67, 47 lines) | deleted (a later step than the switch). `guardedNextRefusal` (SignInPage 44-53) moves to where App can read it (beside `isSafeNextPath` in `src/lib/routes.js`, or a small `src/lib/signinNotice.js`) |
| `src/components/auth/AuthPanel.jsx` | 51-55 (`AUTH_MODE_VIEW`), 76-77, 113-118 (`onModeChange`) | nothing has to change; `AUTH_MODE_VIEW` and `onModeChange` lose their last product caller with the pages and may go in the deletion step |
| `src/lib/routes.js` | 153-155 | NOTHING: the three rows stay (every address stays valid, the tab keeps its title) |
| `src/lib/seo.js` 125, `public/robots.txt` 17-19 | | NOTHING (still noindex and disallowed: an address that opens a pop-up is not a page to index) |

WHAT ELSE IMPORTS THE THREE PAGE FILES: in `src`, ONLY `src/AppViews.jsx:86-88`. In tests: `tests/design/signinSheet.test.jsx:24-26`,
`tests/ui/routeTitleContract.test.jsx:30-32`, `tests/ui/authCrossLinkContract.test.jsx:21-22`,
`tests/ui/authLinkBackSpellingContract.test.jsx:26`, `tests/ui/authMobileReflow.test.jsx:102-103` (dynamic),
`tests/components/signInNextReason.test.jsx:50` (dynamic). `SignInSheet.jsx` STAYS: New password, Verify email and Email
confirmed import it.

EVERY TEST, CENSUS ROW, REGISTRY ENTRY AND STORED FIGURE THAT NAMES THEM, AND WHAT WOULD MOVE:

| where | names | what would move |
|---|---|---|
| `tests/components/phoneChromeFloor.census.test.js:517-519` | the rows `/signin` {roots 1, files 11, floored 7, ruled 1, bare 0}, `/register` and `/reset-password` {1, 11, 6, 1, 0} | EXACT PINS. With the table row shape above each of the three resolves to `HomeLanding.jsx`, so each row would read the `/home` row's figures (`:394`: roots 1, files 19, floored 8, ruled 4, bare 19): files, floored, ruled and BARE (0 to 19) MOVE. Red, listed for the owner (T-53: re-recorded by no seat). If instead the three rows were dropped from the table, each route would resolve no page |
| `tests/components/phoneChromeFloor.census.test.js:620-623` | the floor of live routes, `>= 26`, signed by the owner 2026-12-08 | WITH THE TABLE ROW SHAPE: STAYS 26 (the three routes still resolve a page, the landing). If the build dropped the three rows it would fall to 23 and red the signed floor: THE BUILD MUST NOT. The shell row (`(shell)`) gains nothing it does not already reach (AuthModal, AuthPanel, sheetControls are the shell's today) |
| `tests/components/publicChromeFloor.census.test.js` | no row of the three; its roster reads `src/App.jsx` | nothing (the build adds no font size to App); by name in the gates |
| `tests/lib/routes.test.js:64-65`, `:146`, `:201`, `:211-218` | `viewToPath`, `resolveLocation('/?view=signin')`, the title, `feedback: false` | nothing (the route rows stay) |
| `tests/lint/phoneBarOrder.walker.test.js:99` | "the auth routes are still declared" (feedback false) | nothing |
| `tests/config/viewGrounds.test.js:51-52` | the views listed with grounds | moves with `pageBackgrounds.js` (the three to the landing's): the test's expected table is the build's to change, listed |
| `tests/store/campaignRuntimeRouteGate.test.js:133` | `'auth/SignInPage.jsx'` expected as a plain `lazy` import in AppViews (the presence control of its exclusion list) | RED on deletion: the entry is dropped from the list (the test's own control keeps four other modules) |
| `tests/ui/routeTitleContract.test.jsx:30-32`, `:53-54`, `:70-71` | renders the three pages; `document.title` by heading | the tab titles stay ("Sign in", "Create your account", "Reset your password"); the RENDER of the pages goes: rewritten to render App at the address and read the title and the pop-up's heading |
| `tests/design/signinSheet.test.jsx:24-26`, `:86-98` and its three pages' describes | the sign-in lane's guard: the pages on the grammar | the three pages' arms retire; the pop-up's arms (SIGNIN 7) stay and become the family's guard for the three flows |
| `tests/ui/authCrossLinkContract.test.jsx:21-45` | the pages' feet "Create an account", "Sign in" as crawlable links | retires with the feet (the tabs carry the move); the owner's veto in unit C, word 3 |
| `tests/ui/authLinkBackSpellingContract.test.jsx:26`, `:48` | /reset-password prints "Back to sign in" (the spelling) | rewritten to read the pop-up's reset step (the flow's own "Back to sign in" stays) |
| `tests/ui/authMobileReflow.test.jsx:100-103` | "/signin and /register each print their subtitle once" | rewritten to the pop-up (it prints it once today) |
| `tests/components/signInNextReason.test.jsx` | the refusal line on /signin?next=<guarded> | rewritten to the pop-up opened at that address (the line must survive: unit C, word 4) |
| `tests/ui/authUiShell.test.jsx` | the wordmark home link and the 44 px eye, "on the dedicated routes" | the wordmark arm retires with the pages (the name line); the eye's arm stays (the pop-up draws the same eye) |
| `tests/ui/authPanelOAuth.test.jsx`, `authLabelPlaceholderContract.test.jsx` | AuthPanel modes | nothing |
| `tests/ui/settlementPalette.a11y.test.jsx:161` | `onNavigate('signin')` (G4) | nothing (the road stays; step 5 below would change it) |
| `e2e/pinned-footer.spec.js:294` | `/signin` among the footer's pages | moves: /signin now draws the landing (and its footer) under the pop-up; the spec's expectation for `/signin` is the build's to read |
| `e2e/flow-b-auth-credits-ai.spec.js`, `e2e/support/pageProof.js:307` | the pop-up by the header's "Sign In" | nothing |
| `scripts/.observed-shape-readers-baseline.json:3694-3722`, `:22733-22761` | the three files as entries | fall away with the files (a baseline of readers: an entry removed with its file, through its own door) |
| `docs/chair/.../rebuild-guard/tools/pages.mjs:79-82` | proof rows `signin`, `signin-next`, `register`, `reset-password` (inventory 34 to 36) | each would move whole (a landing with a pop-up); `auth-modal` (:78) stays |
| the sign-in lane's proofs (`site-pages/signin/tools/`): `fieldTable.mjs` (the page rows), `firstScreen.mjs` (pages mode), `states.mjs` (the rest states of /signin, /register, /reset-password and the reset steps, `STATES` rows 1-3, 6-8), `pictures.mjs`; readings under `part0/`, `states/` | the three pages | RETIRE for the three (their readings stay as the record of the pages); the pop-up's modes (`firstScreen --pages modal`, `modalFrame`, `modalKeys`) and the four mail pages' states stay |
| goldens | none found: no snapshot or golden in `tests/` names the three | nothing |

## F. THE PLAN (steps a builder seat takes one at a time; the site works after each)

Every step: product files by explicit path, one commit, the gates by name through `gate-tail.sh` (every test that reads a
file it changes, listed in unit E), the arm RED FIRST at the step's base and green at its tip, its PLANT (the cure undone
on purpose) red. The census rows that move are listed for the owner, never re-recorded. The guarantee carried by every
step: what each form sends, its fields, their names, kinds, order and autocomplete, equal to today's (SIGNIN 7's
`fieldTable.mjs --compare`, the pop-up's rows: EQUAL).

STEP 1. THE BOUND AT EVERY WIDTH (`AuthModal.jsx` only; layout).
- Change: `maxHeight: '90dvh'`, the flex column and the body's `overflowY: 'auto'` apply at every width, not only `isMobile`.
- Guarantee: at 1440 x 900 and at 390 every state is unchanged to the pixel (each state is shorter than 90% of 900); at
  1440 x 600 every control is reachable.
- Arm, red first: `popup.mjs measure` at 1440 x 600: "reachable 12 / 12" in sign in and sign in refused (today 10 / 12 and
  9 / 12); a unit arm beside `signinSheet`'s pop-up describe: rendered with `isMobile={false}`, the dialog's box carries
  the bound and its body scrolls (red today).
- Plant: the bound restored to `isMobile` only: the arm red.
- STOPs: `modalFrame.mjs` (SIGNIN 7) not EQUAL at 1440 x 900 or 390; any phone census row moves.

STEP 2. THE POP-UP TAKES ITS STATE, ITS SUCCESS AND ITS NOTICE (`AuthModal.jsx` only; no caller changes).
- Change: props `initialMode` ('signin' default), `onAuthed` (`onClose` default), `notice` (a refusal, default none,
  drawn by the same `SheetRefusal` above the panel as SignInPage draws it).
- Guarantee: every opener today passes none of them, so every pop-up is today's.
- Arm, red first: rendered with `initialMode="signup"` it shows "Confirm password" and "Create account"; with
  `initialMode="reset"`, "Continue"; with a `notice`, the line (all red today: the props are ignored).
- Plant: the prop not passed to AuthPanel: red.
- STOPs: any existing pop-up test (`authModalKeyGuard`, `signinSheet`, `authMobileReflow`) moves.

STEP 3. THE THREE ADDRESSES OPEN THE POP-UP OVER THE LANDING (`App.jsx`, `AppViews.jsx`, `src/config/pageBackgrounds.js`,
and the notice's helper moved out of SignInPage into `src/lib/`).
- Change: AppViews' landing row takes the three views in its own row shape; App mounts the pop-up when the view is one
  of the three and the reader is signed out: `initialMode` from the view (signin, signup, reset), `notice` the guarded
  `next`'s refusal, `onAuthed` replacing the address with the safe `next` or `/create` (the pages' rule, `isSafeNextPath`),
  and CLOSING IT (X or the dim ground) REPLACES THE ADDRESS WITH `/`, the landing's own (my recommendation, as the chair
  leaned: the reader sees the landing they were already looking at, a reload does not reopen it, Back does not reopen it).
  One effect beside the guard: a member at /signin or /register goes to the safe `next` or /create (moved from the
  pages); a member at /reset-password goes the same way (THE OWNER'S WORD: today the member stays and sees the forgot
  form, which the anon-only pop-up cannot show; unit B). The tabs inside switch in place; the address does not follow
  them. The page files stay on disk, unrendered, for one step.
- Guarantees: every address works; `?next=` honoured for a member and for every sign-in made in the pop-up (MORE than
  today: a password sign-in on today's page drops it, unit B; the chair's word to accept the cure); every way in of unit
  A still reaches the same form.
- Arms, red first (on the stub, by `addresses.mjs` and `popup.mjs`, extended with a `--rows popup` mode): at /signin,
  /register, /reset-password a visitor sees the pop-up in sign in, create account, forgot password over the landing (red
  today: a page, no dialog); /signin?next=%2Ffounders, a password sign-in in the pop-up, ends on /founders (red today on
  the page: /create); closing the pop-up at /register ends on `/` with the landing; a member at /register?next=%2Faccount
  ends on /account (GREEN today and after: a hold, not an arm). Unit tests: `routeTitleContract` rewritten to App at the
  address (the tab titles stay "Sign in", "Create your account", "Reset your password").
- Plants: the mode not passed (every address opens on sign in); `onAuthed` without `next` (lands /create): each red.
- STOPs: the phone census's floor of live routes reads anything but 26 (the table row shape keeps it; unit E); a road of
  unit A that no longer reaches a form. LISTED FOR THE OWNER, not a stop: the three census rows read the landing's figures
  (files 11 to 19, floored 7 or 6 to 8, ruled 1 to 4, bare 0 to 19), `viewGrounds`'s table, `e2e/pinned-footer.spec.js:294`.

STEP 4. THE THREE PAGE FILES GO (`SignInPage.jsx`, `RegisterPage.jsx`, `ResetPasswordPage.jsx` deleted; AppViews' three
lazy imports; `AUTH_MODE_VIEW` and `onModeChange` in AuthPanel if no caller is left).
- Guarantee: nothing a person sees moves (they were unrendered since step 3).
- Arm: the field table EQUAL; `campaignRuntimeRouteGate`'s list loses `'auth/SignInPage.jsx'` (red until it does); the
  page-rendering tests of unit E retired or rewritten to the pop-up (each named in the commit, before beside after).
- Plant: a page file restored and rendered: the sign-in lane's `signinSheet` pop-up arms still green, the retired page
  arms absent.
- STOPs: a file outside unit E's list imports one of the three.

STEP 5 (THE OWNER'S WORD; optional). THE ROADS INSIDE THE SITE OPEN THE POP-UP WHERE THE READER IS: G2 (Compendium), G3
(Library), G4 and G5 (the map), G6 (the dossier's rung), G14 (/about/guide) call `setAuthModalOpen` instead of travelling
to /signin and losing their page. Each road a file; each its own arm. Without this step they still work (the address
opens the pop-up over the landing), but the reader loses the page they were on, which the pop-up was chosen to keep.

STEP 6 (THE OWNER'S WORDS; not the build's). The pop-up's heading by state ("Welcome back", "Create your account",
"Reset your password": unit C, word 1); the reset mail's `redirectTo` to `/set-new-password` (top finding 3); Escape
closing the pop-up (SIGNIN 7's finding, measured again here) and Tab kept inside it.

WHERE NEW PASSWORD LANDS after its success: the other seat's `navigate('signin')` stands as built: under the pick that
address opens the pop-up in sign in over the landing; nothing more to build. New password's "ask again"
(`navigate('reset-password')`) opens it in forgot password; Verify's and Confirmed's "Back to sign in" open it in sign in.

## G. THE EXCEPTION'S COST (moving set a new password, verify email and email confirmed into the pop-up too): a list, no plan

WHAT IT WOULD TAKE:
- Three more states in the pop-up (New password's form, its no-link state and its success; Verify's confirming,
  confirmed and expired; Confirmed's confirming, confirmed and failed), each with the timers the pages hold (Verify's
  1.6 s and New password's 1.2 s hand-offs into the app).
- THE SHELL'S RULE CHANGES IN KIND: the pop-up is mounted for signed-out readers only (`App.jsx:886`). Every one of the
  three links opens a session as it lands (a recovery session, a confirmed sign-up), so each would need the pop-up shown
  to a SIGNED-IN reader, by mode: a new rule in the shell, where today there is one plain one.
- The recovery event is latched at the client's creation (`src/lib/supabase.js:121`) and read by New password alone;
  the pop-up would take over that reading.
- The same census and test movement as unit E, again: three more phone census rows (each would read the landing's
  figures), `routeTitleContract`'s set-new-password and verify rows, `viewGrounds`, the sign-in lane's `states.mjs` (eleven
  of its states are these pages'), `signinSheet`'s three page arms.
- The addresses stay valid (the auth-recovery function's `/set-new-password`, the sign-up mail's `/confirm-email`), so no
  mail and no hosted setting would change.

WHAT IT WOULD RISK:
- A stray click on the dim ground (or Escape, once it works) closes New password mid-recovery: the recovery link is used
  up and the session it opened stays live, so the reader is signed in without a password they know and must ask again.
- Email confirmed's own words tell the reader to close the tab (`auth.confirm.closeTab`, a second tab opened by the
  mail): a pop-up over a landing saying "close this tab" reads wrong.
- Nothing is behind these three: the landing under them would be decoration, and the pop-up's frame (band, "Close")
  promises a page to return to that the reader did not come from.
- The pages are the sign-in lane's most measured states (SIGNIN 8, unit (2)); moving them retires that record.

## RESUME PLAN (a successor starts from STATE alone)

SETUP: `npm ci`; `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree . --work <dir>`
(about 4 minutes); then `node tools/addresses.mjs --dist <dir>/configured --out <file>` (unit B, about 2 minutes, `--plant`
for its control) and `node tools/popup.mjs measure|pictures --dist <dir>/configured --out <file|dir>` (units C and D,
about 3 minutes; `--plant` for its control). Both launch the system browser (`/opt/pw-browsers/chromium`). Every unit is
done; a builder starts at unit F, step 1.

NOT MEASURED, AND WHY (STOP rule 5): the hosted service's redirect allow-list and its mail templates (whether
`/reset-password` and `/set-new-password` are allow-listed; the repository holds only the local `config.toml`); a real
Google, Discord or sign-in-link return (they need a real account; by the code they land on `/`); a real phone keyboard
(390 x 500 stands in for it); the order of the store's tier change against the form's `onAuthed` against the real service
(measured on the stub; inferred to hold, since the order is the store's own).
