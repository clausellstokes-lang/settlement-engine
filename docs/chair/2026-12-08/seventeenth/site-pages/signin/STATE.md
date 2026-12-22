# SITE-PAGE SIGNIN: STATE

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

Seat: SITE-PAGE SIGNIN (the seventeenth chair, session_019yED1SKqbHW8cJMgVvEVp3). Branch `lane/site-page-signin-2026-12-08`,
cut from the join `lane/fourth-join-2026-12-06` at **`15a9dfd50bbe433abc132d68d9c23548e0f9990c`** (my base; `git rev-parse HEAD`
at seating). Family word `signin`. Measured 2026-12-08, 20:00 to 21:00 UTC.

**WHERE IT STANDS: `SITE-PAGE SIGNIN STOP <part 0>`.** Part 0 is measured and pushed; no product file is changed. The seat
reached its part-0 context line (the seating prompt, point 10: near 90k, push part 0 and close) and a successor builds Sign
in from this file. The proposal of point 6 (the plate) is below, for the chair's ruling.

Not found in this tree: `site-ground/STATE.md` has no section "PART 3, THE LAYOUT: WHAT IS BUILT" (its recipe says part 3
is the worked example; the section is not written there). The worked example in code (`LegalPage.jsx`) was read.

## TWO THINGS THE BRIEF HAS THAT THIS TREE DOES NOT (by execution, base `15a9dfd50b`)

1. **REGISTER ASKS NO SECURITY QUESTION.** `/register` prints Email address, Password, Confirm password, Create account,
   and nothing else (table P below). `SecurityQuestionsFields.jsx` is imported ONLY by
   `src/components/account/AccountRecoveryQuestionsSection.jsx` (the Account page). The questions are therefore not on
   any page of this family, and nothing of this lane can touch them.
2. **NO FIELD HAS A `name` OR AN `autocomplete` TODAY,** on any page or in the modal (every row of table P: `-`). What
   "holds" is that they stay absent; adding them would change what a password manager does and is not layout.

## PART 0 (a): EACH PAGE TODAY (base, the proof tool's `take`, e2e build; sizes and signs by computed style)

| Page | Words page / shell, 1440 (390) | Height 1440 / 390 | Text sizes in main (characters) | Signs in main: gradient, rounded, shadow, left stripe |
|---|---|---|---|---|
| `/signin` | 50 / 13 (50 / 18) | 1025 / 1255 | Nunito 13 (127), 12 (73; 136 at 390), 11 (16), 10 (47, at 1440 only); Crimson 17, 18 | 1, 6, 0, 0 |
| `/signin?next=/account` | 62 / 13 | 1081 / 1312 | as `/signin`, plus the refusal line | as `/signin` |
| `/register` | 38 / 13 | 1021 / 1125 | Nunito 13 (95), 12 (68), 10 (45) | 1, 3, 0, 0 |
| `/reset-password` | 52 / 13 | 1021 / 1125 | Nunito 13 (136), 12 (82), 11 (15) | 1, 2, 0, 0 |
| `/set-new-password` (no recovery token: its refusal) | 27 / 13 | 1021 / 1125 | Nunito 12 (97), 13 (16) | 1, 3, 0, 0 |
| `/verify-email` (no token) | 30 / 13 | 1021 / 1125 | Nunito 12 (120), 13 (13) | 1, 1, 0, 1 |
| `/confirm-email` (no token) | 30 / 13 | 1021 / 1125 | Nunito 12 (93), 13 (13) | 1, 1, 0, 1 |

The gradient is the plate's head band (`AuthPageShell`, INK to INK_DEEP); the left stripe is `Alert`'s 3 px rule; the
rounded corners are the shared `Button`/`IconButton` primitives. Line length: no body paragraph runs three lines on any
page (the longest is the one-line deck), so the census has no row. The modal (`auth-modal`) is not yet taken by the tool
in this run (its id is in `pages.mjs`); a successor takes it with `--only auth-modal` before and after.

## PART 0 (b): THE MAP OF SIGN IN (top to bottom, at both widths), and the device each becomes

| What the visitor sees | Today | Device |
|---|---|---|
| The product's name, "SettlementForge", gold serif, a link home | lockup above the plate | 2, head: the kicker's place. A RULE OF THE PAGE'S OWN: set without capitals (the brand is not respelled) |
| "Welcome back" | the plate's dark band, gold h1 | 2, head: `h1` |
| "Sign in to save your work and forge every settlement size." | first line inside the plate | 2, head: `.sg-deck` place, but it is printed by `AuthPanel` after the refusal note: kept in DOM order, set as the deck's type (QUESTION 2 below) |
| The refusal line (only with `?next=` of a guarded page) | `RefusalNotice` above the form | 13, notice |
| An error ("That email or password did not work.") | `Alert`, 3 px left stripe in red | 13, notice, ABOVE the fields, in `--oc-rubric`: A RULE OF THE PAGE'S OWN (`.sg-notice` in rubric ink) |
| Email address, Password (+ show/hide), Remember me | labelled inputs, 14 px, BORDER_STRONG edge | 8, form field (`.sg-field`); inputs at 16 px (index.css) |
| "Sign in" | gold full-width button | 7, the ONE gold action |
| "Forgot password?" | small ghost button | 7, plain action |
| "OR" between two hairlines | `OrDivider` | A RULE OF THE PAGE'S OWN: the label voice between two hairlines |
| Continue with Discord, Continue with Google, Email me a sign-in link | full-width second buttons | 7, plain actions, stacked, today's order |
| "Running in local mode. No backend configured." | e2e build only | 13-free plain line at 14 px (the help line's type) |
| "New here? Create an account" | footer under the plate | 3, prose line, link underlined in body ink |

No row is a question except the two named under the proposal.

## PART 0 (c): IDS, ANCHORS AND LINKS IN

No section anchor on any page of the family. The ids are generated (`useId` for the field labels' `aria-labelledby`, the
checkbox's `checkbox-remember-me-on-this-device`) and the modal's `auth-modal-title`: each stays. Links in, by search under
`src` (`navigate('<view>')`, `viewToPath('<view>')`, `'/<view>'`): signin 9 files, register 2, reset-password 2,
set-new-password 1, verify-email 1, confirm-email 1; every one resolves to the route path (`src/lib/routes.js`), unchanged
by layout. `/signin?next=<path>` is the guard's door: kept.

## PART 0 (d): THE PINS (a file Sign in would change, and every test that reads it)

| File | Tests that read it |
|---|---|
| `SignInPage.jsx` | `components/signInNextReason`, `ui/routeTitleContract`, `ui/authCrossLinkContract`, `ui/authMobileReflow`, `store/campaignRuntimeRouteGate` |
| `AuthPanel.jsx` | the above's `signInNextReason`, `authMobileReflow`; `components/authModalKeyGuard`; `ui/authPanelOAuth`, `ui/authPanel.confirmPassword`, `ui/authPanelSignInErrorWords`, `ui/authLabelPlaceholderContract`; `lint/rawButtonBaseline`, `lint/errorCopyBaseline`; e2e `flow-b-auth-credits-ai` |
| `authUI.jsx` | `ui/a11y.audit`, `ui/authFieldFocusContract`, `ui/authCrossLinkContract`, `ui/authUiShell`, `design/deepCraftKillList` |
| `pageBackgrounds.js` | `config/pageBackgrounds`, `config/viewGrounds`, `build/washOutlines`, `build/pageBackgroundsAssets`, `ui/landingRealmTwins`, `lint/boundBookReport`, `lint/negativeAssertionAnchor.walker`, `property/dossierProseManifest` |
| (named by the brief) | `lint/uiA11yContract.walker`, `copy/signInUnlocks`, `lint/errorCopyBaseline` |

No door table (`tests/helpers/doorSites/*.js`) names any of these files. Figures that may move: `rawButtonBaseline`
(if AuthPanel's sheet path draws native buttons: it must use `primitives/Button.jsx` or the grammar's `sg-btn` on a
`<button>` counted by that census: read its figure first), the kill list's rounded count (falls if the page's Button
corners go).

## PART 0 (e): WHO ELSE RENDERS IT

`AuthPanel` and every primitive of `authUI.jsx` render on all six pages AND in the modal; `AuthPageShell` on all six;
`ForgotPasswordFlow` on `/reset-password` (inside `AuthPanel`'s reset mode). Therefore: Sign in's grammar must be a path
of its own (a new shell and a `sheet` switch on `AuthPanel` that is off by default), never a change under the others: the
five pages and the modal stay equal to the pixel until their own turn.

## PART 0: THE TABLE OF POINT 4 (BY EXECUTION; `part0/fieldTable-base-1440.json`, the arm's reference)

Tool: `tools/fieldTable.mjs` (committed). `node tools/fieldTable.mjs --dist <proofPages build>/configured --out f.json`;
`node tools/fieldTable.mjs --compare base.json tip.json` (exit 0 equal). It reads, on the configured build at 1440:
every control of each page's region in DOM order (tag, type, name, autocomplete, accessible name, href); the tab order;
the computed focus mark of a field reached by Tab; and on `/signin` what each way in SENDS (request method, host, path,
query keys, body keys; never a value), the note it leaves, and where it lands.

Table P, every control (type / name / autocomplete are `-` on every field):

| View | Controls, in DOM order = TAB ORDER |
|---|---|
| `/signin` | link "SettlementForge home" `/create` > email "Email address" > password "Password" > button "Show password" > checkbox "Remember me on this device" > button "Sign in" > button "Forgot password?" > button "Continue with Discord" > button "Continue with Google" > button "Email me a sign-in link" > link "Create an account" `/register` |
| `/register` | link home > email > password > "Show password" > password "Confirm password" > "Show password" > button "Create account" > link "Sign in" `/signin` |
| `/reset-password` | link home > email > button "Continue" > button "Back to sign in" > link "Back to sign in" `/signin` |
| `/set-new-password` (no token) | link home > link "Back to sign in" `/signin` |
| `/verify-email` (no token) | link home > button "Go to sign in" |
| `/confirm-email` (no token) | link home > button "Go to sign in" |
| the modal (over `/create`) | button "Close" > button "Sign In" > button "Create Account" > email > password > "Show password" > checkbox "Remember me..." > "Sign in" > "Forgot password?" > "Continue with Discord" > "Continue with Google" > "Email me a sign-in link" |

What Sign in SENDS (refused by the tool, configured build):

| Way in | Sent | Note left (role, words) | Lands |
|---|---|---|---|
| Sign in (button, or Enter in Password) | POST `mock.supabase.co/auth/v1/token?grant_type`, body keys email, gotrue_meta_security, password | alert, assertive: "That email or password did not work." | `/signin` |
| Email me a sign-in link | POST `/auth/v1/otp?redirect_to`, body keys code_challenge, code_challenge_method, create_user, data, email, gotrue_meta_security | alert: "That email or password did not work." (the refusal fixture's code; the road is `signInErrorLine`) | `/signin` |
| the same, email empty | nothing | alert: "Enter your email address to continue." | `/signin` |
| Continue with Discord / Google | GET `/auth/v1/authorize?provider&redirect_to` | (page leaves) | the provider's address |
| Forgot password? / Create an account | nothing | none | `/reset-password` / `/register` |

The error roads by source (`AuthPanel.signInErrorLine` and the handlers): `auth.error.invalid`, `.emailNotConfirmed`,
`.rateLimit`, `.network`, `.signInFailed`, `.magicLinkFailed`, `.oauthFailed`, `.emailRequired`; sign-up adds
`.passwordTooShort`, `.passwordMismatch`, `.emailMayExist`, `.signUpFailed`. Every one renders through `Alert` (role alert,
assertive) ABOVE the fields. Where Sign in LEADS after success, by source: `readNext()`, the `?next=` path if
`isSafeNextPath`, else `/create` (the tool's success fixture did not establish a session: UNVERIFIED by execution; the
successor makes the fixture answer the store's whole sign-in or states it by `tests/components/signInNextReason`).

THE FOCUS MARK TODAY (point 5 d), by execution: a text field reached by Tab shows `outline: 3px solid` black
(`--sf-focus`, from `styles/a11y.css`, since P2 took the inline `outline: none` away), offset 0, over its 1 px
BORDER_STRONG edge on white. The roadmap's "no focus mark" is out of date at this tree. In the grammar's field the mark is
the same ring: `.sg :focus-visible { outline: 3px solid var(--sf-focus); outline-offset: 2px }`: the one change a
visitor sees is the 2 px offset.

## PART 0: THE PROPOSAL OF POINT 6 (THE PLATE), FOR THE CHAIR'S RULING

1. Sheet: the READING sheet (`sg-sheet sg-sheet--reading`), so the wash clears the 666 px box; listed `signin: reading`.
2. Its column: a rule of the page's own narrows the sheet to the grammar's form width: box 460 + 2 x 56 = 572 px at 1440,
   centred; the column is 460 px (`.sg-field`'s own `max-width`, layout.form). At 390: edge to edge, 350 px (20 px gutters).
3. The head, left-aligned in that column: the name "SettlementForge" in the kicker's place (no capitals), the title
   "Welcome back" as `h1` (32 / 28), then the line under it as the deck (18 italic), where it is printed today.
4. The refusal line (when sent from a guarded page) and any error stand as notices ABOVE the first field, the error in
   rubric ink; never a toast; nothing moves in DOM order.
5. Fields full column width, label above (14 px Nunito), input 16 px, 44 px tall, the house ring on focus.
6. The ONE gold action "Sign in" full column width; "Forgot password?" a plain action under it.
7. Then the divider "OR" (label voice between two hairlines), then the three ways in, stacked full width, in today's order:
   Continue with Discord, Continue with Google, Email me a sign-in link (plain actions).
8. "New here? Create an account" last, a prose line in the column, the link in body ink, underlined.
9. Rules of the page's own (one stylesheet `src/styles/signinSheet.css`, under `.sg`, one arm in `siteGrammarSheet`):
   the narrowed sheet; the brand line; the rubric error; the divider.
10. The plate has no band, no card, no corner, no shadow, no gradient: the dark head band goes, its words stay.

QUESTION 1 (the chair's): the name line keeps the gold of today, or takes the kicker's body ink? I propose body ink.
QUESTION 2 (the chair's): the deck is printed by the shared panel after the refusal note; set as the deck where it stands,
or moved into the head (a DOM-order change, the words equal)? I propose: where it stands.

## FOR EACH OF THE FIVE AND THE MODAL: SHARED WITH SIGN IN, AND ITS OWN (for the successor)

All five pages share Sign in's new shell (head, the narrowed reading sheet, the brand line, the notice for errors, the
field, the gold action, the plain actions, the footer line) once it is ruled; each is one `VIEW_GROUNDS` row
(`<view>: { wash: 'signin', width: 'reading' }`) and passes the shell's `sheet` switch.
- `/register`: shares all; its own: the Confirm password field; no divider and no other way in; "Create account" is the
  gold action; footer "Already have an account? Sign in". No security question here (see above).
- `/reset-password`: shares head, field, gold "Continue"; its own: `ForgotPasswordFlow`'s two phases (email, then the
  one security question with its answer field, `Alert type="info"` for notices); the two links back ("Back to sign in"
  button inside, the footer's "Remembered it? Back to sign in"): the roadmap cuts one, a words matter, not this lane's.
- `/set-new-password`: its own: three phases (no token: a refusal notice and one link; ready: two password fields and a
  gold action; done: a success notice and a plain action). The deck shows only in the ready phase.
- `/verify-email`, `/confirm-email`: their own: a single notice (success or error; today the left stripe) and one action.
  `/confirm-email` sets its own title by `setViewStateTitle`. Both have no field.
- The modal: NOT a page and not on the wash. It shares the panel only; its own: the dialog's frame (420 px), its band and
  close button, the tabs "Sign In" / "Create Account". Its form may take the sheet's controls when the chair rules it; its
  frame stays the dialog's.

## FOR THE OWNER'S SIGNING

Nothing yet (no figure moved).

## RESUME PLAN (a successor starts here)

1. Setup: `npm ci`; base worktree `git worktree add --detach ../base 15a9dfd50b` with `node_modules` linked;
   `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree ../base --work <scratch>/pb`;
   `take --only signin,signin-next,register,reset-password,set-new-password,verify-email,confirm-email,auth-modal`.
2. Gates before, by name, to files: the brief's three (`uiA11yContract.walker`, `copy/signInUnlocks`,
   `lint/errorCopyBaseline`) and every test of table (d).
3. RED FIRST: a new `tests/design/signinSheet.test.jsx` rendering `SignInPage`: root `.sg`, sheet `sg-sheet--reading`,
   no inline font-size / border-left / border-radius / box-shadow / background in the form; the fieldTable compare as a
   proof (not a vitest arm: it needs a build). Plant each arm; mutation-manifest row appended.
4. Build: `src/components/auth/SignInSheet.jsx` (the new shell, not `AuthPageShell`), `AuthPanel`'s `sheet` prop (off by
   default: the modal and the five pages byte-identical), grammar control variants beside `authUI.jsx`'s (a new file),
   `src/styles/signinSheet.css`; `WASH_NAMES` add `signin`, generator and `--check`; `VIEW_GROUNDS` add `signin`.
5. Pictures (point 7 iii), then proofs (offPaper, scrollCost, printMeasure, proofPages compare: the five and the modal
   equal to the pixel), the fieldTable compare equal, then STOP for the ruling.

## SITE-PAGE SIGNIN 2

`git rev-parse HEAD` at seating: **`3cc1b2db40ab7d4bbe8d9fe8bf73886865fb5d41`** (the expected tip `3cc1b2db4`). Seat: SITE-PAGE
SIGNIN 2, the seventeenth chair's builder, this lane's one writer, from 2026-12-08 ~21:00 UTC. Base of every "before" below:
`15a9dfd50b` (the product at `3cc1b2db4` is the same: part 0 changed no product file), built at `../base`.

### THE CHAIR'S RULINGS (recorded whole, 2026-12-08)

THE PLATE IS ACCEPTED AS PROPOSED, its ten points: the reading sheet, the view listed at the reading width; a rule of the
page's own narrows the plate to 572 px, centred (the column 460 at 1440, edge to edge at 390); the name line, then the h1,
then the deck where it is printed today; the refusal line and errors as notices above the first field, an error in rubric
ink, never a toast, the DOM order unchanged; fields the full column, label above, 16 px, 44 px tall; the gold action the
full column with "Forgot password?" plain under it; the "OR" divider; the three other ways in, plain, stacked, in today's
order; "New here? Create an account" last, as prose; the page's rules in a stylesheet of their own under `.sg` with one
arm; no band, card, corner, shadow or gradient: the dark head band goes and its words stay.
Q1: THE NAME LINE TAKES THE BODY INK (gold is an action's). A row for the owner's veto as a change of look, old beside new.
Q2: THE DECK STAYS WHERE THE SHARED PANEL PRINTS IT. No change to the order of the page's elements on a page that takes a
password.
THE FOCUS MARK: the grammar's field ring (the house ring with the grammar's 2 px offset), old beside new in STATE.
THE PREDECESSOR'S TWO CORRECTIONS ARE ACCEPTED: Register asks no security question; no field carries a `name` or an
`autocomplete` today. NONE IS ADDED BY THIS LANE: that is a change to what a browser does with a password field, and it is
named for the owner as his to order.
THE LINE UNDER REGISTER linking Terms and Privacy that the plan proposes is the owner's legal matter and is NOT built.

### (a) THE GUARDS (red first)

1. `tests/design/signinSheet.test.jsx` (new). Two arms on `/signin` rendered: (i) the page's root is `.sg` and its sheet
   `sg-sheet sg-sheet--reading`, its h1 "Welcome back"; (ii) the plate carries no band, card, corner, shadow, gradient or
   inline size (no element of the page's own sets a font size, a fill, a box border, a left stripe, a corner, a shadow or
   a gradient in its style; a control drawn by the house's Button primitive keeps the primitive's own size and fill and
   is held to no corner, no shadow, no gradient). Each arm runs on a control first (a hand-built plate with every
   forbidden drawing; a clean plate). Figures: AT THE BASE 2 failed, 2 passed (both page arms red: no `.sg`; the
   gradient band, the card, inline sizes 10 to 14 px, 4 px corners); AT THE TIP 4 passed.
   Plants (each restored byte for byte, by sha): the root's class `sg` renamed: arm (i) red; an inline `fontSize: 13` on
   the divider's label: arm (ii) red.
   LEFT OUT OF ARM (ii), NAMED: the password field's reveal button is the house IconButton as drawn; its drawing takes
   no caller style (a `style` would replace it whole), so it keeps its 4 px corner (seen only when pressed). For the
   owner below.
2. THE FIELD TABLE AS A TEST. `tools/fieldTable.mjs` EXTENDED: it now presses every button and link of every page of the
   family and of the modal, in page order, each in a fresh visit with the email fields holding a fixed address and the
   password fields a fixed word, and records what leaves the machine (method, host, path, query keys, body keys; never
   a value), the notes the form then shows, where the page stands, and the kinds of its fields after the press (the
   reveal button's text to password and back). `--compare` leaves out the focus mark (the one ruled change) and, with
   `--common`, compares a table without presses on what both hold.
   - The extended tool on the BASE build reproduces the predecessor's stored table: `--compare
     part0/fieldTable-base-1440.json <base run> --common` prints `EQUAL (862 lines)`.
   - The extended base table, with every press, is stored: `part0/fieldTable-base-1440-presses.json` (32 presses: Sign in
     8, Register 5, Reset 4, New password 2, Verify 2, Confirmed 2, the modal 9). THE TEST: on every push of this lane,
     `node tools/fieldTable.mjs --dist <tip>/configured --out tip.json && node tools/fieldTable.mjs --compare
     part0/fieldTable-base-1440-presses.json tip.json` must print EQUAL. Results by push are under (e) below.

### (b) SIGN IN, COMPOSED (layout only; no word changes, so no wording commit)

SAID FIRST, WHO ELSE A CHANGE WOULD MOVE: `AuthPanel` renders on Sign in, Register, Reset password and in the modal;
`authUI.jsx` (its controls and `AuthPageShell`) on all six pages and the modal. THE SHARED PART IS KEPT APART, so only
Sign in moves: `authUI.jsx` and `AuthPageShell` are NOT changed; `AuthPanel` gains a `sheet` switch, OFF by default (the
modal and every other page draw exactly as before), and Sign in alone passes it.
- `src/components/auth/SignInSheet.jsx` (new): the frame in AuthPageShell's place: `.sg`, the reading sheet narrowed to
  the column, the name line (a link home, body ink, never respelled), the `h1`, the content, the closing line as prose.
- `src/components/auth/sheetControls.jsx` (new): the twins of authUI's controls in the grammar (same element, kind,
  label, accessible name, role, handler); the actions are the house Button primitive used as it is, given no corner
  through its own `style` prop; the refusal line as a notice (RefusalNotice's words, role and nesting).
- `src/styles/signinSheet.css` (new): the page's own rules, under `.sg`; one arm in `tests/design/siteGrammarSheet.test.js`.
- `AuthPanel.jsx`: the `sheet` switch (the two drawings of the one form; no handler, word or order touched).
- `SignInPage.jsx`: SignInSheet, SheetRefusal and `AuthPanel sheet` in place of AuthPageShell, RefusalNotice, AuthPanel.
DOM order on /signin, unchanged: name link, title, refusal line, deck, error, fields, Remember me, Sign in, Forgot
password?, OR, Discord, Google, Email me a sign-in link, (local-mode line), New here? Create an account.

### (c) THE GROUND

`WASH_NAMES` gains `signin`; `node scripts/generate-wash-outlines.mjs` wrote `src/styles/wash/wash-signin.css` (seed
34764, sides 208/208, head 131, foot 196), `--check` prints OK for terms, privacy, signin. `VIEW_GROUNDS` gains
`signin: { wash: 'signin', width: 'reading' }`. The painting under it is today's (`create`). SignInSheet imports the grammar,
the wash, the outline and the page's sheet, so they arrive with the page's own chunk. `tests/components/washWrapper.test.jsx`
used `signin` as an example of a view on today's ground: moved, as the recipe's step 7 says, to the generation flow
(`generate`, `/create`), which never takes the wash (12 passed).
NOTE ON THE COMMITS: SignInSheet.jsx's two import lines of the wash (`siteWash.css`, `wash/wash-signin.css`) went into
(b)'s commit `55cef1c43`, and the outline they name into (c)'s, the next one; (b) alone does not build. Both were pushed
together, so no pushed tip lacks the file.

### (d) PICTURES

`pictures/` (8 pictures and a README, one commit, `952dd2352`): Sign in at 1440 and 390, today beside rebuilt: at rest, with an error,
with the refusal line, a field in focus. Taken by `tools/pictures.mjs` (new) from the base build and the tip build.
The first take showed two of the page's own rules beaten by the grammar's sheet loading later in the build (the name
line in capitals, the error in body ink): cured by naming the device's class in each overriding rule (commit before
the pictures), then retaken.

### (e) THE PROOFS SO FAR (the rest is left, below)

- The field table, EQUAL to the base's at every product commit of this lane: (b) `EQUAL (1354 lines)`, and on the build
  of the pictures' tip `EQUAL (1354 lines)`; the predecessor's table `EQUAL (862 lines)` with `--common`.
- Every test reading a changed file, by name (`tests/` list: signInNextReason, routeTitleContract, authCrossLinkContract,
  authMobileReflow, campaignRuntimeRouteGate, authModalKeyGuard, authPanelOAuth, authPanel.confirmPassword,
  authPanelSignInErrorWords, authLabelPlaceholderContract, rawButtonBaseline, errorCopyBaseline, uiA11yContract.walker,
  copy/signInUnlocks, a11y.audit, authFieldFocusContract, authUiShell, deepCraftKillList, siteGrammarSheet): BASE 19
  files, 108 passed; TIP (b) 19 files, 106 passed and 2 skipped (the two build arms of siteGrammarSheet skip without a
  `dist`), plus the new arm. The brief's three by name are among them, green before and after.
- The recipe's step 7 (viewGrounds, pageBackgrounds, washOutlines, washWrapper, siteGrammarSheet, pageBackgroundsAssets,
  landingRealmTwins, boundBookReport, dossierProseManifest): BASE 3 failed (all in dossierProseManifest: not this lane's,
  red before any change); TIP the same 3, and washWrapper green after its example moved.
- The anchor and sovereignty walkers, by name: the same 2 reds at base and tip (the sovereignty census's file count,
  named as not mine): 4165 at the base, 4166 at the tip (+1, `tests/design/signinSheet.test.jsx`).
- The raw-button census is unmoved: the sheet's actions are the house Button primitive.
- Reds that are not this lane's (said once): on the join `moduleScopeCwdRatchet` (30 against 29), the negative-assertion
  walker on `washOutlines.test.js`, `phoneChromeFloor`, the sovereignty census's count, the doc counts.

## FOR THE OWNER (Sign in, what he would see changed)

As in `pictures/README.md`. Rows for his veto, old beside new:
1. THE NAME LINE (the chair's Q1): old, "SettlementForge" in gold serif, 20 px, centred above the card; new, in the
   body's ink, 14 px, at the column's start, as the kicker, no capitals.
2. THE FOCUS RING (ruled): old, 3 px house ring touching the field's edge; new, the same ring 2 px off the edge.
3. THE REVEAL BUTTON in the password field keeps the house IconButton's 4 px corner (seen when pressed): its drawing
   takes no caller style, and changing the primitive is not this lane's.
4. NOT ADDED, HIS TO ORDER: a `name` and an `autocomplete` on the fields (what a browser and a password manager do).
5. NOT BUILT, HIS LEGAL MATTER: a line under Register linking Terms and Privacy.

## FOR THE OWNER'S SIGNING

Nothing: no figure rises.

## RESUME PLAN (SITE-PAGE SIGNIN 2 STOP <e, Sign in>)

Built: (a) the guards; (b) Sign in; (c) the ground; (d) Sign in's pictures. LEFT, in order:
1. (e) on Sign in: `offPaper.mjs` at 1440 and 390 on the tip build (0, with its `--plant`); `scrollCost.mjs` and
   `printMeasure.mjs` base beside tip (the base page is shorter than two screens: hold the tip against `/terms` and
   `/pricing` measured in the same run); the proof tool `take` base and tip on the family and the fixed set (every page
   not Sign in equal to the pixel, Sign in's printed text equal); `tests/design/contrast.test.js` and
   `tests/lint/pageClashCensus.walker.test.js` by name; the field table's plant (one label altered in a copy of the
   tip's built page: the compare must DIFFER; restored).
2. (f) Register, Reset password, New password, Verify, Confirmed, one a push, each with its pictures' sha to the chair;
   each takes `SignInSheet` and `AuthPanel sheet` (Register, Reset) or the sheet's notice (New password, Verify,
   Confirmed), one `VIEW_GROUNDS` row `wash: 'signin'`, its own guard arm in `signinSheet.test.jsx`, `ForgotPasswordFlow`
   and the three pages' own inline drawing kept apart. `pictures.mjs --shots <page>-rest-1440,...` (states rest/error).
3. The modal last: proposed form (five lines): the dialog's frame, its close button and its tabs stay the dialog's; the
   form inside takes `AuthPanel sheet` under a `.sg` wrapper of the dialog's body only; no wash (it is not a page);
   the dialog's dark band stays (it is the dialog's chrome, not a page's plate); build only if the chair agrees that
   the band is chrome.
4. Before the close: merge the join, the recipe's step 9, gates again; the pictures removed in the commit before close.
Builds: `proofPages.mjs build --tree . --work <dir>` (configured and e2e); base build from `../base` at `15a9dfd50b`.

## SITE-PAGE SIGNIN 3

`git rev-parse HEAD` at seating: **`f06bd129c100446e9020f76e9558830989c13290`** (the expected tip `f06bd129c`). Seat: SITE-PAGE
SIGNIN 3, the seventeenth chair's builder, this lane's one writer, from 2026-12-08 21:53 UTC. Base of every "before": `15a9dfd50b`
(`../base`); builds by `proofPages.mjs build` (the configured build is the one measured).

### THE CHAIR'S RULINGS FOR THIS SEAT (2026-12-08)

THE FIRST SCREEN RULE: every control that stands whole on today's first screen stands whole on the rebuilt's, at 1440 x 900 and
390 x 844, with the refusal line showing and without; cured inside the plate's own vertical rhythm, on the grammar's steps, no
text under the floor, no control under 44 px, no word cut, the order unchanged; if it cannot be met, two layouts as pictures
and STOP. THE SCROLL PROOF IS READ AS A SHARE (the chair, 2026-12-08 21:55 UTC): the share of frames dropped among the frames
scrolled, on the worst of at least three runs, the raster time beside it; a base shorter than two screens is held against
/terms and /pricing in the same run and passes when its worst share is no more than the worse of those two. THE MODAL: the
dialog's dark band is the dialog's frame (shared; not this lane's); its panel may take the plate only with the field table
EQUAL and the dialog's frame equal to the pixel. Ruled as left: the name line in body ink; the focus ring 2 px off; the
reveal button's 4 px corner stays.

### (1) THE FIRST SCREEN

THE TOOL: `tools/firstScreen.mjs` (new). `measure` lists each control of the page's own (button, link, field, checkbox; the
site's header, footer and floating buttons set aside) with its box at rest, no scroll, and WHOLE when the box lies inside the
VISIBLE screen: the viewport less the fixed bars across it (the header above; the pinned footer at a desk, the bottom
navigation on a phone, below). Visible screen: 41 to 849 at 1440 x 900; 23 to 799 at 390 x 844. `check --ref
part0/firstScreen-base.json` holds every control WHOLE in today's measure to WHOLE on the tip, by name, at both sizes and both
states, and exits 1 otherwise. `--plant` pushes the closing line down one screen.
CORRECTED IN THIS UNIT: the first version measured against the whole viewport; the retaken pictures showed the pinned footer
(1440) and the bottom navigation (390) covering the screen's last 51 and 45 px, so a control there is not seen. The reference
was retaken with the visible screen; the figures below are the corrected ones (the first commit `2f36672c4` holds the old).

TODAY (base, `part0/firstScreen-base.json`), WHOLE: 1440 rest, all 11 controls (the last, "Create an account", 820 to 836);
1440 refusal, all but "Create an account" (876 to 892, behind the footer); 390 rest, all but "Create an account" (804 to 820,
behind the bottom navigation); 390 refusal, all but the sign-in link (775 to 819) and "Create an account". 40 control-states.

THE REBUILT AS LEFT BY SIGNIN 2 (`f06bd129c`): 9 of the 40 fall out of the visible screen. 1440 rest: the sign-in link 843 to
887 and "Create an account" 921 to 943. 1440 refusal: Discord 809 to 853, Google, the sign-in link. 390 rest: Google 758 to
802, the sign-in link. 390 refusal: Discord 777 to 821, Google.
Where the height went (1440, refusal): the sheet's own 48 px of padding above the name line (on top of the grammar's band of
painting, 90 px, which stays); 16 px between every device of the column; 8 px under the deck, 8 above "OR", 12 between the
three ways in, 32 above the closing line; the controls themselves are 44 px (today's are 32 to 48).

THE CURE (`src/styles/signinSheet.css` only; every value a step of the space scale; no type, no control's height, no word,
no order touched): the plate's top padding 0 (the band of painting above the sheet is the grammar's and stays); the column's
gap 8 (`--space-2`, was 16); a field's label 4 above its field (`--space-1`, was 8: the label binds to its field, the fields
stand 8 apart); the deck's 8 below and the 8 above "OR" gone; the three ways in 8 apart (was 12; today's is 8); the
refusal line 8 above (was 16); the closing line 16 above (`--space-4`, was 32).

THE ARM, BY EXECUTION (the configured build of each; the visible screen):
| build | result |
|---|---|
| base as reference | 40 control-states whole |
| SIGNIN 2's tip `f06bd129c` | FAILS (9; 31 held), exit 1: red |
| the cured tip | HOLDS (40), exit 0: green |
| the cured tip, `--plant` | FAILS (1; 39 held: 1440 rest, "Create an account" 1657 to 1679), exit 1: red as it must be |
Margins on the cured tip (the lowest control that must stand whole, against the visible screen's foot): 1440 rest "Create an
account" 795 of 849; 1440 refusal the sign-in link 825 of 849; 390 rest the sign-in link 774 of 799; 390 refusal Google 789
of 799.
The field table on this commit's build: `EQUAL (1354 lines)` against `part0/fieldTable-base-1440-presses.json`.
Tests by name on this commit: `tests/design/siteGrammarSheet.test.js` and `tests/design/signinSheet.test.jsx`, green (exit 0).

### (2) SIGN IN'S PROOFS (on the cured tip, `fbec265a1`'s product; base `15a9dfd50b`; configured builds served locally)

TEXT OFF THE PAPER (`site-ground/tools/offPaper.mjs`, /signin): 1440 `offPaper 0` (29 boxes measured, 2 screens); 390
`offPaper 0` (29 boxes). Plants: 1440, the form moved 400 px left: 176,835 px off over 21 boxes; 390, the form moved
300 px up into the band of painting: 16,373 px off over 4 boxes. Both bite.

THE PRINT (`printMeasure.mjs`, the ground's share of main's box with text and borders made clear; base beside tip):
| route, width | base | tip |
|---|---|---|
| /signin 1440 | 0.9675 (the painting) | 0.0710 |
| /signin 390 | 0.8076 | 0.2894 |
| /terms 1440, 390 | 0.0005, 0.0134 | the same |
| /pricing 1440, 390 | 0.2934, 0.2877 | the same |
What the tip's share is, by execution: the controls' own fills (the gold action, the three plain ways in, the plain
"Forgot password?"). With every button's and field's fill also made clear (a copy of the tool, one rule added): 1440
576 px, 0.0005 (Terms' figure); 390 24,722 px, 0.0772: the phone's band of painting above the sheet, which /terms prints too
(27,622 px). So the print shows no painting of the page's own beyond what Terms, the proven page, shows. PDF: 2 pages at
both widths, base and tip.

THE SCROLL PROOF, READ AS A SHARE (`scrollCost.mjs`, 3 runs each, the processor slowed 4 times, 3 passes a run; base and tip
measured in one sitting with /terms and /pricing; nothing else running). Worst run's share (dropped / frames), all three
runs, raster ms of the worst run:
| width | page | base | tip |
|---|---|---|---|
| 1440 | /signin | 0.0556 (1/18; 0/18 0/18 1/18), 252 ms | **0.0833 (3/36; 1/36 3/36 1/36), 692 ms** |
| 1440 | /terms | 0.0244 (9/369; 4 9 9), 7746 ms | 0.0108 (4/369; 4 2 2), 6984 ms |
| 1440 | /pricing | 0.0549 (15/273; 15 6 6), 4972 ms | 0.0403 (11/273; 6 11 9), 4905 ms |
| 390 | /signin | 0.0238 (1/42; 0 1 1), 215 ms | 0.0000 (0/54; 0 0 0), 16 ms |
| 390 | /terms | 0.0039 (2/510; 2 1 2), 966 ms | 0.0020 (1/510; 0 1 1), 900 ms |
| 390 | /pricing | 0.0237 (12/507; 5 12 8), 3195 ms | 0.0217 (11/507; 7 2 11), see the run file |
READ BY THE RULE: 390 PASSES (0.0000 against the worse of /terms and /pricing in the same run, 0.0217). 1440 FAILS (0.0833
against 0.0403). THE CRUX, by execution (a copy of the tool that names each dropped frame by pass and place): the tip's
drops at 1440 fall in the first one to four frames of a pass (p0f3, p0f4, p1f2, p1f4, p2f2), the frames /terms drops in
nearly every run too (p0f3, p1f1, p2f1); Sign in has 12 frames a pass against Terms' 123, so the same few drops at the
start of a pass are a share ten times larger. Raster a frame: the tip's Sign in 692 / 36 = 19 ms, /terms 6984 / 369 = 19 ms
(the wash's paper costs Sign in what it costs Terms). In a second sitting the same copy gave /terms at 1440 up to 39 of 369
(0.106) and the tip's Sign in up to 4 of 36 (0.111): the machine's noise is as large as the difference. FOR THE CHAIR'S
RULING: the share as written fails Sign in at 1440. This lane does not change the measure.

CONTRAST AND THE CLASH CENSUS, by name (`tests/design/contrast.test.js`, `tests/lint/pageClashCensus.walker.test.js`): base
2 files, 82 passed; tip 2 files, 82 passed.

THE FIELD TABLE'S PLANT: a copy of the tip's configured build with one label altered in its chunk ("Remember me on this
device" to "...devise"): `--compare` prints `DIFFER at line 56` and exits 1. The copy was a scratch folder; the build is
untouched. The tip itself: `EQUAL (1354 lines)`.

THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs take`, base `pb` beside the cured tip `pt1`, then `compare`):
| page | 1440 | 390 |
|---|---|---|
| Sign in | moved (rebuilt), words 50 to 50, shell 13 to 13; text +2 blank lines (paragraph breaks) | moved, 50 to 50, shell 18 to 18; +2 blank lines |
| Sign in sent by /account | moved, 62 to 62, shell 13 to 13; +2 blank lines and the shell's "↓" (below) | moved, 62 to 62; +2 blank lines |
| Register, Reset, New password, Verify, Confirmed | 0 pixels, text equal, words equal | the same |
| the modal (`auth-modal`, over /create) | 0 pixels, equal, 169 to 169, shell 61 to 61 | 0, equal, shell 66 to 66 |
| the fixed set (create, compendium-entry, public-frame, pricing, terms) | 0 pixels, equal | 0 pixels, equal |
FOUND, FOR THE CHAIR: THE SHELL'S "↓" BUTTON. App.jsx shows the scroll-to-bottom button when more than 400 px of the page lie
below the screen. Rebuilt Sign in with the refusal line at 1440 is 1320 px tall (420 below a 900 screen; today 1081, 181), so
the button now shows there; nowhere else in the family's two states and two widths. It overlaps no control (the column is
centred; the button sits at the right edge). Not cured here (outside the first-screen rule, and the height is the grammar's
band and sheet foot): a cure inside the plate would be the sheet's bottom padding at a desk (64 px, `--space-9`) set to
`--space-6` (24 px), which brings 1320 to 1280 (380 below). The chair's to order.

THE TABLE FOR THE READER SEAT (point 5): every test whose text this seat edited, its guarantee before and after.
| test | before | after |
|---|---|---|
| (none) | this seat edited no test's text | |
This seat added no test file; the arm of unit (1) is a tool (`tools/firstScreen.mjs check`), like the field table.

## FOR THE OWNER (added by SIGNIN 3)

6. THE FIRST SCREEN: Sign in rebuilt now shows, without a scroll, every control today's shows, at a desk and on a phone,
   with the "Sign in to continue" line and without. The price: the column is set closer (8 px between its parts, was 16;
   a label 4 px above its field) and the name line starts where today's does. In `pictures/` (`cc862a159`).
7. THE "↓" BUTTON shows on rebuilt Sign in at a desk when reached from a guarded page (above); his veto with the chair's.

## RESUME PLAN (SITE-PAGE SIGNIN 3 STOP <(2), the scroll share at 1440>)

Built by this seat: (1) the first screen, cured and proved (`fbec265a1`, the tool and reference `0ee2804ce`, pictures
`cc862a159`); (2) Sign in's proofs, all run; one fails as written: THE SCROLL SHARE AT 1440 (0.0833 against 0.0403), the crux
above. WAITING ON THE CHAIR: a ruling on that share; and whether to order the "↓" cure.
LEFT, in order, for a successor (this seat stopped at its context line):
1. On the chair's ruling: if the plate must cut its scroll cost at 1440, measure first what a frame costs (the wash's paper is
   19 ms of raster a frame on Sign in as on Terms) and stop if no cure is inside the plate.
2. Unit (3), the family, one page a commit, in order Register, Reset, New password, Verify, Confirmed, as SIGNIN 2's plan says
   (section "FOR EACH OF THE FIVE AND THE MODAL" and its resume plan item 2), and for each: `firstScreen.mjs measure` on the
   base for that page (`--pages register`; the states are rest and `?next=%2Faccount`, which on a page that ignores `next`
   is the same as rest), its reference stored beside Sign in's, `check` green with a plant; the field table EQUAL; pictures
   (`pictures.mjs --shots register-rest-1440,register-rest-390`) pushed ALONE, the sha to the chair at once. Register is
   taller (Confirm password): expect the first-screen rule to bind there first.
3. The modal last, as ruled (its band is the dialog's frame; the panel only; the proof tool shows `auth-modal` equal today).
4. Before the close: merge the join, the recipe's step 9, gates again; the pictures removed in the commit before the close.
SETUP for a successor (as this seat did it): `npm ci`; `git worktree add --detach ../base 15a9dfd50b` with `node_modules`
linked; `proofPages.mjs build --tree <tree> --work <dir>` for base and tip (about 4 minutes each); `take` needs `--chromium
/opt/pw-browsers/chromium`; the site-ground tools take `--base http://localhost:<port>` of a configured build served with
an SPA fallback.

SITE-PAGE SIGNIN STOP <(2), the scroll share at 1440>

## SITE-PAGE SIGNIN 4

`git rev-parse HEAD` at seating: **`4fa3f41cba736dac3f27fa7b061335e15db556c7`** (the expected tip `4fa3f41cb`; this checkout
stood at `3cc1b2db4` and was brought forward to it). Seat: SITE-PAGE SIGNIN 4, the seventeenth chair's builder, this lane's
one writer, from 2026-12-08 22:42 UTC. Base of every "before": `15a9dfd50b` (`../base`, `node_modules` linked).

### THE CHAIR'S RULINGS FOR THIS SEAT (2026-12-08 22:42 UTC, recorded whole in substance)

(A) THE SCROLL PROOF, RE-RULED (replaces every earlier wording, for this lane and every lane after it): one question, does the
rebuilt page paint a scrolled frame slower than a page already accepted? ONE sitting, the page and the two references (/terms
and /pricing as they stand in the tree) run turn about, at least three runs each; three readings, each with its counts:
(i) raster ms a frame: the page's worst run no more than a quarter above the worse reference's; (ii) the rest of a pass
(frames after the fourth of each pass): the page's dropped share on its worst run no more than the worse reference's on its
worst run; where one dropped frame alone is above that share, it passes with at most one dropped on its worst run and none
on its middle run; (iii) the start of a pass (the first four frames of each pass): the page drops no more a pass on its
middle run than the worse reference on its middle run. A failing reading is a finding: one fresh sitting of ten runs a row,
the figures to the chair; it holds the CLOSE, not the building. No seat changes the tool's counting.
(B) The shell's "↓" on Sign in with the refusal showing at a desk is ACCEPTED as it is; the padding cut is not ordered; it
goes to the owner in one line; nothing is built for it.

### (1) THE SCROLL PROOF BY RULING (A), AT 1440 AND 390: ALL THREE READINGS PASS AT BOTH WIDTHS

THE TOOL THAT NAMES EACH DROPPED FRAME: `site-ground/tools/scrollFrames.mjs` (new, beside `scrollCost.mjs`; SIGNIN 3's copy
was never committed, so written again). It counts nothing new: the same slowing (4 times), the same scroll (30 px a frame,
three passes), the same mark (an interval over 25 ms), the same trace; it only also gives each pass's frame count and the
place of each drop (`p<pass from 0>f<frame from 1>:<ms>`), and the head (frames 1 to 4 of each pass) and rest apart. The
readings: `tools/scrollReadings.mjs <sitting.jsonl>`. The sitting's lines: `scroll/sitting-4-1.jsonl`.

THE SITTING (one, 2026-12-08 22:47 to 22:50 UTC; configured builds of the base `15a9dfd50b` and the tip `4fa3f41cb`, served
locally; rows turn about in the order base /signin, tip /signin, tip /terms, tip /pricing; 3 runs each; nothing else running).
| width | row | runs: rest dropped/frames; head dropped/frames; raster ms a frame | frames a run |
|---|---|---|---|
| 1440 | base /signin | 0/6, 0/12, 10.63; 0/6, 0/12, 10.64; 0/6, 0/12, 10.85 | 18 |
| 1440 | tip /signin | 0/24, 0/12, 15.07; 0/24, 0/12, 18.98; 0/24, 0/12, 17.70 | 36 |
| 1440 | /terms | 1/357, 2/12, 17.14; 0/357, 2/12, 18.09; 0/357, 3/12, 18.00 | 369 |
| 1440 | /pricing | 3/261, 2/12, 14.96; 2/261, 1/12, 15.35; 2/261, 3/12, 16.77 | 273 |
| 390 | base /signin | 0/30, 0/12, 3.52; 0/30, 0/12, 4.57; 0/30, 0/12, 4.13 | 42 |
| 390 | tip /signin | 0/42, 0/12, 0.30; 0/42, 0/12, 0.27; 0/42, 0/12, 0.28 | 54 |
| 390 | /terms | 0/498, 2/12, 1.56; 0/498, 2/12, 1.68; 0/498, 2/12, 1.72 | 510 |
| 390 | /pricing | 2/495, 1/12, 5.25; 1/495, 1/12, 5.31; 0/495, 0/12, 5.36 | 507 |

THE THREE READINGS ON THE TIP'S /signin:
| width | (i) raster a frame, worst run | (ii) rest of a pass, worst run | (iii) start of a pass, middle run |
|---|---|---|---|
| 1440 | 18.98 ms against the worse reference's 18.09 (limit 22.61): PASS | 0 of 24 (one frame would be 0.042, above /pricing's 3/261 = 0.0115, so the few-frames arm: worst 0, middle 0): PASS | 0.00 a pass against /terms' 0.67 (2 of 12): PASS |
| 390 | 0.30 ms against 5.36 (limit 6.70): PASS | 0 of 42 (few-frames arm against /pricing's 2/495 = 0.0040: worst 0, middle 0): PASS | 0.00 a pass against 0.67: PASS |
The base's /signin passes all three too (1440: 10.85 ms, 0 of 6, 0.00; 390: 4.57 ms, 0 of 30, 0.00). Where the references drop
(by name): at the start of a pass (/terms p0f4 in every run at 1440, p1f2 in every run at 390) and a few in the rest
(/pricing p0f10, p0f46, p1f17, p1f18, p1f41, p2f80 at 1440). The tip's Sign in dropped no frame in any run at either width.
ALL THREE READINGS PASS AT 1440 AND AT 390: the scroll proof holds nothing back.

### (2) THE FAMILY: REGISTER (the first of five; one page a commit)

BUILT (layout only; no word, no `name`, no `autocomplete`, no order, no press changed): `RegisterPage.jsx` takes `SignInSheet`
in `AuthPageShell`'s place and passes AuthPanel's `sheet` switch (the switch SIGNIN 2 built: the sheet's twins of the same
controls); its closing line "Already have an account? Sign in" is SignInSheet's `footer` (the wrapping span gone, the words
and the link as they were). The ground: `register: { wash: 'signin', width: 'reading' }` in `VIEW_GROUNDS` (the outline
`signin` is shared; WASH_NAMES unchanged, so the generator has nothing new to write). The line about the Terms and Privacy
under Register is NOT built (the owner's and his counsel's words).
THE GUARD, RED FIRST (`tests/design/signinSheet.test.jsx`, one describe added, held as /signin's two arms are): at SIGNIN 3's
tip `4fa3f41cb` (a worktree, the new test file copied in) 2 failed, 4 passed (the root is AuthPageShell's, and the plate
reader names the gradient band, the card fill, the inline sizes, the fields' card borders, the 4 px corners); on this commit,
6 passed, exit 0.
THE FIRST SCREEN (`firstScreen.mjs`, reference `part0/firstScreen-base-register.json`, measured on the base; states rest and
`?next=%2Faccount`, the same page on Register): today, all 8 controls whole in every one of the 4 page, width and state
cells (32). Rebuilt: `check` HOLDS, 32 of 32, exit 0; `--plant` FAILS (the closing link pushed a screen down: 1445 to
1467 at 1440, 1411 to 1433 at 390), exit 1. Margins rebuilt: the lowest control, "Sign in", 561 to 583 of 849 at 1440, 583 to
605 of 799 at 390. No cure needed.
THE FIELD TABLE on this commit's configured build: `EQUAL (1354 lines)` against `part0/fieldTable-base-1440-presses.json`,
exit 0.
GATES BY NAME on this commit (each to its own file through `gate-tail.sh`): `signinSheet.test.jsx` 6 passed;
`pageBackgroundsAssets` 14, `washOutlines` 8, `pageBackgrounds` 13, `viewGrounds` 43, `boundBookReport` 28,
`authCrossLinkContract` 3, `authMobileReflow` 5, `landingRealmTwins` 5, `routeTitleContract` 5, `washWrapper` 12,
`siteGrammarSheet` 13, all passed. TWO RED THAT ARE NOT THIS LANE'S, red the same at SIGNIN 3's tip without this change
(so left, by the rule): `tests/lint/negativeAssertionAnchor.walker.test.js` 1 failed (it names
`tests/build/washOutlines.test.js` lines 78 and 79, un-anchored negative assertions; that file is not this lane's) and
`tests/property/dossierProseManifest.test.js` 3 failed (the mixed-pool audience arm, 213 against 214). For the chair.
PICTURES: `pictures/register-rest-1440.jpg`, `pictures/register-rest-390.jpg` (today beside rebuilt), their own commit.

THE TABLE FOR THE READER SEAT (point 5), this seat's edits:
| test | before | after |
|---|---|---|
| `tests/design/signinSheet.test.jsx` | /signin's root is `.sg` with the reading sheet and h1 "Welcome back"; its plate carries no band, card, corner, shadow, gradient or inline size; the plate reader's two controls | the same, word for word, and added: "/register stands on the grammar": its root is `.sg` with the reading sheet and h1 "Create your account"; with an email field, two password fields and the "Create account" button drawn, its plate carries no band, card, corner, shadow, gradient or inline size (one import line added: RegisterPage) |

## FOR THE OWNER (added by SIGNIN 4)

8. REGISTER now stands on the same paper as Sign in: the dark title band and the white card are gone; the product's name,
   the title, the one line under it, the three fields, the gold "Create account" and "Already have an account? Sign in"
   read down one column on the paper, every word as today. Everything stays on the first screen. Pictures (1440, 390).
9. THE "↓" BUTTON on Sign in at a desk with the "Sign in to continue" line: the chair accepts it as it is; yours to veto.

## RESUME PLAN (SITE-PAGE SIGNIN 4 STOP <(2), Reset>)

Built by this seat: (1) the scroll proof by ruling (A), all three readings pass at both widths (`724fc5bf4`); (2) Register
(its code commit and its pictures' commit, both named in the chair's report). This seat stopped at its context line before
Reset. LEFT, in order:
1. Reset (`ResetPasswordPage.jsx`): it passes a `subtitle` to AuthPageShell (`t('auth.resetPageSubtitle')`), which
   SignInSheet has no place for: add one (a `subtitle` prop printed as the grammar's deck under the h1, as SignInSheet's own
   change, Sign in and Register passing none so they do not move); `sheet` on its AuthPanel; and `ForgotPasswordFlow.jsx`
   draws its own controls from `authUI.jsx` (Input, Button, Alert type info): it needs the same `sheet` switch AuthPanel has
   (twins from `sheetControls.jsx`), passed through from AuthPanel's reset branch (line ~269, `<ForgotPasswordFlow
   onBackToSignIn=...>`), off by default so the modal does not move. A `VIEW_GROUNDS` row `'reset-password'`. Its states
   for `firstScreen.mjs` and pictures: rest (the email phase); the question phase needs the recovery service answered, which
   the tools do not yet do: measure what the tools can reach and say so.
2. New password, Verify, Confirmed: their own inline drawing (a notice and one action; see "FOR EACH OF THE FIVE"); each
   takes SignInSheet and the sheet's notice (`SheetAlert`), one ground row each.
3. For each: the guard arm in `signinSheet.test.jsx` red first (a worktree at the previous tip, the test copied in), the
   first-screen reference on the base and `check` with its plant, the field table EQUAL, the gates by name above (the two
   red ones are not this lane's), the picture pair committed and pushed ALONE, the sha to the chair.
4. The modal last, as ruled (the band is the dialog's frame; the panel only; the proof tool shows `auth-modal` equal).
5. The close: the resume plan of SIGNIN 3, item 4, and the start file's "BEFORE YOU CLOSE".
SETUP as SIGNIN 3's; the scroll proof: `sh` a sitting as `(1)` says (base and tip served on two ports with an SPA fallback,
`scrollFrames.mjs --runs 1 --label <row>` turn about), then `tools/scrollReadings.mjs`.

SITE-PAGE SIGNIN STOP <(2), Reset>

## SITE-PAGE SIGNIN 5

`git rev-parse HEAD` at seating: **`38b5e9d156d3a5890da3e64fa9d635a8aca11d0a`** (the expected tip `38b5e9d156`; this checkout
stood at `3cc1b2db4` and was brought forward to it by a fast-forward). Seat: SITE-PAGE SIGNIN 5, the seventeenth chair's
builder, this lane's one writer, from 2026-12-08 23:15 UTC. Base of every "before": `15a9dfd50b` (`../base`,
`node_modules` linked). The starting tip's own build (for "Sign in and Register do not move"): a worktree at `38b5e9d15`.

### THE CHAIR'S RULINGS FOR THIS SEAT (2026-12-08, recorded whole in substance)

(A) THE FIRST-SCREEN RULE, each page: every control whole on today's first screen stands whole rebuilt, at 1440 x 900 and
390 x 844, in each state the tools reach; cured inside the plate's rhythm on the grammar's steps; if it cannot be, the two
best layouts as pictures to the chair and STOP that page. (B) A STATE THE TOOLS CANNOT REACH (Reset's question phase needs
the recovery service): no real account, the service never called with one; measure what the tools reach, render the rest
in a test, and say here that its first screen was not measured in a browser. (C) THE SCROLL PROOF, THE RULE WHOLE: does
the rebuilt page paint a scrolled frame slower than a page already accepted? One sitting, page and reference turn about,
three runs each at least; THE REFERENCE is the page's own base where that is at least two screens long, else /terms and
/pricing as they stand in the tree, the worse of the two; (i) raster ms a frame, worst run, at most a quarter above the
reference's; (ii) frames after the fourth of each pass: the page's dropped share on its worst run at most TWICE its own
base's on its worst run (against /terms and /pricing: at most the worse of them); a worst run of at most one dropped frame
passes whatever the reference read; (iii) the first four frames of each pass: no more dropped a pass on the page's middle
run than on the reference's middle run. A failing reading: ten fresh runs a row, the figures to the chair; it holds the
close, not the building. Taken for each rebuilt page AT THE CLOSE. (D) The Terms and Privacy line under Register is NOT
built; the shell's "↓" on Sign in with a refusal at a desk is ACCEPTED. THE MODAL (unit 5): the dialog's dark band is the
dialog's frame (shared, not this lane's: not its band, width, close control or key guard); the panel inside may take the
plate only with the field table EQUAL and the proof tool showing the dialog's frame equal to the pixel; if the form needs
the band changed, do not build it: a picture of the proposal here, named for the shared controls' lane.

### (1) RESET (`/reset-password`), the second of five

BUILT (layout only; no word, no `name`, no `autocomplete`, no order, no press changed):
- `SignInSheet.jsx` takes a `subtitle`, printed as the grammar's deck (`p.sg-deck`) under the h1 in the head; a page that
  passes none draws nothing there. Sign in and Register pass none and did not move: the proof tool, the starting tip
  `38b5e9d15` beside this commit, `signin`, `signin-next` and `register` EQUAL TO THE PIXEL at 1440 and 390 (0 px, text
  equal).
- `ForgotPasswordFlow.jsx` takes a `sheet` switch, OFF BY DEFAULT: off, it draws exactly as before (the same authUI
  controls and the house's ghost Button, the same inline styles in the same key order); on, each control by its twin in
  `sheetControls.jsx` (Input to SheetInput, the gold Button to SheetButton, Alert to SheetAlert, the ghost "Back to sign
  in" and "Start over with a different email" to SheetPlainButton, as AuthPanel's PlainButton pairs them) and each line of
  prose by a class (`sg-signin-form` for the column, `sg-signin-prose` for the step's sentence, `sg-signin-question` for
  the question in its weight of today, 600). `AuthPanel.jsx`'s reset branch passes its own `sheet` through (the modal
  passes none, so the modal did not move: `auth-modal` EQUAL TO THE PIXEL at both widths).
- `ResetPasswordPage.jsx` takes SignInSheet with the subtitle `t('auth.resetPageSubtitle')` as its deck; AuthPanel
  `sheet`; the closing line "Remembered it? Back to sign in" is SignInSheet's `footer` (its wrapping span gone, the words
  and the link as they were). Both ways back are kept (the one inside the flow and the closing line): cutting one is a
  words matter, not this lane's.
- `signinSheet.css`: `.sg .sg-signin-form .sg-signin-prose` (margin 0, 16 px, 1.5, the body's ink) and its
  `.sg-signin-question` (weight 600). No grammar file changed.
- The ground: `'reset-password': { wash: 'signin', width: 'reading' }` in `VIEW_GROUNDS` (the outline `signin` is shared;
  WASH_NAMES unchanged, so the generator has nothing new to write).

THE GUARD, RED FIRST (`tests/design/signinSheet.test.jsx`, one describe of two arms added): at the starting tip
`38b5e9d15` (this test file in place, the product as it stood) 2 failed, 6 passed (the root is AuthPageShell's; the plate
reader named the band, the card fill and border, the gradient, the inline sizes, the field's card border, the 4 px
corners: 14 breaches); on this commit 8 passed, exit 0. The second arm reads the plate on ALL THREE PHASES: the email
step, the question step and the closing notice, the recovery service's two answers stubbed on the store (`useStore.
setState`, restored after; no account, no service touched), each phase anchored (its field, its question, its notice).

THE FIRST SCREEN (`firstScreen.mjs`, reference `part0/firstScreen-base-reset-password.json`, measured on the base; states
rest and `?next=%2Faccount`, the same page on Reset): today 5 controls whole in each of the 4 page, width and state cells
(20). Rebuilt: `check` HOLDS, 20 of 20, exit 0; `--plant` FAILS (the closing link pushed a screen down: 1371 to 1393 at
1440, 1364 to 1386 at 390), exit 1. The lowest control, the closing "Back to sign in": 541 to 557 today, 487 to 509 rebuilt,
of a visible screen ending at 849 (1440); 522 to 538 today, 536 to 558 rebuilt, of 799 (390). No cure needed.
BY RULING (B): THE QUESTION STEP AND THE CLOSING NOTICE WERE NOT MEASURED IN A BROWSER (they need the recovery service to
answer, which no tool here does, and no real account is used); they are rendered in the guard's test on the sheet's drawing.
Their first screen is for the owner's eye on a live account, not proved here.

THE FIELD TABLE on this commit's configured build: `EQUAL (1354 lines)` against `part0/fieldTable-base-1440-presses.json`,
exit 0 (Reset's email field, "Continue", the inner "Back to sign in" and the closing link, by kind, name and press).

THE PROOF TOOL (the starting tip `38b5e9d15` beside this commit, both configured builds): `signin`, `signin-next`,
`register`, `auth-modal` equal to the pixel at 1440 and 390; `reset-password` moved (rebuilt), words 52 to 52, shell 13 to 13
(1440) and 18 to 18 (390); its text +2 blank lines (paragraph breaks: the deck and the step's sentence are now paragraphs of
their own), as Sign in's were.

GATES BY NAME on this commit (each through `gate-tail.sh` to its own file): `signinSheet.test.jsx` 8 passed;
`pageBackgroundsAssets` 14, `washOutlines` 8, `authModalKeyGuard` 4, `signInNextReason` 4, `pageBackgrounds` 13,
`viewGrounds` 43, `siteGrammarSheet` 11 (2 skipped, as before), `boundBookReport` 28, `errorCopyBaseline` 2,
`rawButtonBaseline` 2, `authLabelPlaceholderContract` 2, `authLinkBackSpellingContract` 3, `authMobileReflow` 5,
`authPanel.confirmPassword` 2, `authPanelOAuth` 8, `authPanelSignInErrorWords` 8, `forgotPasswordFlow` 5,
`landingRealmTwins` 5, `routeTitleContract` 5, `authUiShell` 3, `routes` 37, `washWrapper` 12, `authCrossLinkContract` 3:
all passed. ONE RED THAT IS NOT THIS LANE'S: `tests/components/phoneChromeFloor.census.test.js` 1 failed, 8 passed, red
WORD FOR WORD THE SAME at the starting tip `38b5e9d15` without this change (an inventory drift across /create,
/settlements, /realm, /map, /gallery, /terms, /privacy, /refunds, /register and /reset-password: "floored 6 -> 7" on both
family pages, the legal pages "files COLLAPSED 5 -> 3"); left by the rule, for the chair. SIGNIN 4's two (the anchor walker
on washOutlines, the dossier manifest) were not this seat's to re-run.

THE TABLE FOR THE READER SEAT (point 5), this seat's edits:
| test | before | after |
|---|---|---|
| `tests/design/signinSheet.test.jsx` | /signin and /register stand on the grammar (root `.sg`, the reading sheet, their h1; no band, card, corner, shadow, gradient or inline size); the plate reader's two controls | the same, word for word, and added: "/reset-password stands on the grammar, each phase": its root is `.sg` with the reading sheet, h1 "Reset your password" and the deck "We will email you a reset link to set a new password." in the head; with the recovery service's two answers stubbed on the store, the email step, the question step and the closing notice each carry no band, card, corner, shadow, gradient or inline size. (Imports added: `fireEvent`, `act`, ResetPasswordPage, `useStore`.) |

## FOR THE OWNER (added by SIGNIN 5)

10. RESET PASSWORD now stands on the same paper as Sign in and Register: the dark band and the box are gone; the product's
    name, "Reset your password", its line in the italic serif, the step's sentence, the email field, the gold "Continue",
    a plain square "Back to sign in" and "Remembered it? Back to sign in" read down one column, every word as today, all on
    the first screen. The question step and the "check your email" notice take the same drawing; they need the recovery
    service to answer, so no picture of them was taken and their first screen was not measured in a browser (a test
    renders them). Pictures (1440, 390).

## RESUME PLAN (SITE-PAGE SIGNIN 5, after Reset)

Built by this seat: (1) Reset (its code commit and its pictures' commit, both named in the chair's report). LEFT, in order:
1. New password (`SetNewPasswordPage.jsx`), Verify (`VerifyEmailPage.jsx`), Confirmed (`ConfirmEmailPage.jsx`): their own
   inline drawing (a notice and one action; New password's ready phase has two password fields and a gold action): each
   takes SignInSheet (with `subtitle` where it passes one to AuthPageShell today) and the sheet's twins (`SheetAlert`,
   `SheetInput`, `SheetButton`, `SheetPlainButton`), one `VIEW_GROUNDS` row each. Read each page whole first.
2. For each: the guard arm in `signinSheet.test.jsx` red first (a worktree at the previous tip, the test copied in), the
   first-screen reference on the base (`firstScreen.mjs measure --dist <base configured> --pages <id>`) and `check` with
   its `--plant`, the field table EQUAL (`fieldTable.mjs --dist <tip configured>` then `--compare` against
   `part0/fieldTable-base-1440-presses.json`), the proof tool previous tip beside the new (every other page of the family
   and `auth-modal` equal to the pixel), the gates by name (the list in (1) above; `phoneChromeFloor.census` is red before
   this lane), the picture pair (`pictures.mjs --shots <id>-rest-1440,<id>-rest-390`) committed and pushed ALONE with the
   README's section, the sha to the chair.
3. The modal last, as ruled (above).
4. The close: SIGNIN 3's resume plan item 4, the start file's "BEFORE YOU CLOSE", and ruling (C) for each rebuilt page
   (SIGNIN 4's (1) for the sitting's commands).
SETUP as SIGNIN 3's (`npm ci`; `git worktree add --detach ../base 15a9dfd50b`, `node_modules` linked; `proofPages.mjs build
--tree <tree> --work <dir>` for base, previous tip and tip, about 4 minutes each; `take --only <ids> --chromium
/opt/pw-browsers/chromium`).

### (2) NEW PASSWORD (`/set-new-password`), the third of five

BUILT (layout only; no word, no `name`, no `autocomplete`, no order, no press changed): `SetNewPasswordPage.jsx` takes
SignInSheet in AuthPageShell's place, its ready phase's line `t('auth.setNew.prose')` as the deck (the subtitle, as today
only in that phase); the page is no one else's, so it draws from `sheetControls.jsx` directly (no switch): Input to
SheetInput, the gold action to SheetButton, the ghost "request a new link" to SheetButton's ghost (as AuthPanel's verify
step pairs it), Alert to SheetAlert; each phase's column `sg-signin-form`, its lines `sg-signin-prose` (the "checking"
line keeps its `role="status"` and `aria-live`); the closing link is SignInSheet's `footer` (its wrapping span gone). The
ground: `'set-new-password': { wash: 'signin', width: 'reading' }`. No stylesheet changed.
THE GUARD, RED FIRST (`signinSheet.test.jsx`, one describe of two arms): at `ab5c5d005` (this test in place, the product as it
stood) 2 failed, 8 passed (17 breaches named: the band, the card, the gradient, the inline sizes, the fields' borders, the
corners); on this commit 10 passed, exit 0. The second arm reads the plate on the form and, the store's password update
stubbed (no account, no service), on the success notice.
THE FIRST SCREEN, IN THE TWO PHASES THE TOOLS REACH: the configured build opens in the "checking" phase (no reset link, the
service answered by a refusal): reference `part0/firstScreen-base-set-new-password.json`, today 2 controls whole in each of
4 cells (8), rebuilt HOLDS 8 of 8, `--plant` FAILS (4 of 4), the closing link 328 to 344 today, 248 to 270 rebuilt (1440).
The e2e build (no sign-in service) opens on the FORM, as a reset link does: reference
`part0/firstScreen-base-set-new-password-e2e.json`, today 7 controls whole in each of 4 cells (28: the two password fields,
their two reveal buttons, "Set new password", the closing link, the home link), rebuilt HOLDS 28 of 28, `--plant` FAILS (4).
"Set new password" 432 to 476 today, 372 to 416 rebuilt (1440). The "no-session" phase (its "request a new link" button) and
the success notice were NOT measured in a browser (no tool reaches them: ruling (B)); the notice is rendered in the guard.
THE FIELD TABLE: `EQUAL (1354 lines)`, exit 0. THE PROOF TOOL (`ab5c5d005` beside this commit): `signin`, `signin-next`,
`register`, `reset-password`, `auth-modal` equal to the pixel at 1440 and 390; `set-new-password` moved (rebuilt), words 27
to 27, shell 13 to 13 and 18 to 18, text +2 blank lines (paragraph breaks).
GATES BY NAME: the list of (1) and `tests/ui/setNewPasswordPage.test.jsx` (8 passed): all passed but
`phoneChromeFloor.census`, red before this lane's seat AND NOW ONE LINE LONGER BY THIS COMMIT: `/set-new-password floored
5 -> 6`. The census's own message: a `floored` number that ROSE "means new floored lines; say so": the page now reaches
`sheetControls.jsx`, whose subtree holds one more size routed through the floor (no bare size; `bare` unchanged). Its
row is a recorded baseline, and this seat re-records none: FOR THE CHAIR (re-record the row with `/register 6 -> 7` and
`/reset-password 6 -> 7`, the same cause from SIGNIN 2 and 4, or rule otherwise).
READER'S TABLE: `tests/design/signinSheet.test.jsx`: before, the arms of /signin, /register and /reset-password as above;
after, the same word for word, and added "/set-new-password stands on the grammar, its form and its notice": its root
`.sg` with the reading sheet, h1 "Set a new password" and the deck "Choose a new password for your account. You are
signed in through your reset link." in the head; with the store's password update stubbed, the form (two password fields,
"Set new password") and then the success notice carry no band, card, corner, shadow, gradient or inline size. (Import
added: SetNewPasswordPage.)
FOR THE OWNER: 11. NEW PASSWORD stands on the same paper: the name, "Set a new password", its line in the italic serif, the
two password fields, the gold "Set new password", "Back to sign in"; all on the first screen. Pictures: the form (as a reset
link opens it) and the page with no reset link (the "Confirming" line), 1440 and 390.

## RESUME PLAN (SITE-PAGE SIGNIN 5 STOP <(2), Verify>)

Built by this seat: Reset (`0dd53289b`, pictures `ab5c5d005`), New password (its code and pictures commits, named in the
chair's report). LEFT, in order: Verify (`VerifyEmailPage.jsx`), Confirmed (`ConfirmEmailPage.jsx`), each as New password
was (a page no one else renders: SignInSheet and the sheet's twins directly; a ground row; the guard red first; the first
screen in the configured build and, where it shows more, the e2e build; field table; proof tool; gates; pictures alone);
then the modal, then the close, as the resume plan after Reset (above) says. The census row is the chair's (above).

## SITE-PAGE SIGNIN 6

`git rev-parse HEAD` at seating: **`b0f324253b2249284129a16d16a7d283b03d59a5`** (the expected tip `b0f324253b`; this checkout
stood at `3cc1b2db4` and was brought forward to it by a fast-forward). Seat: SITE-PAGE SIGNIN 6, the seventeenth chair's
builder, this lane's one writer, from 2026-12-08 23:50 UTC. Base of every "before": `15a9dfd50b` (`../base`, `node_modules`
linked); the starting tip's build (for "every other page does not move"): a worktree at `b0f324253` (`../prev`).
The chair's rulings (A) to (E) of SIGNIN 5's section stand; (E) is added: THE PHONE CENSUS'S ROW IS RE-RECORDED BY NO SEAT
(the owner signs a recorded figure once, at the final tree); the table under "FOR THE OWNER'S SIGNING" below holds it.

### (1) VERIFY (`/verify-email`), the fourth of five

BUILT (layout only; no word, no `name`, no `autocomplete`, no order, no press changed): `VerifyEmailPage.jsx` takes
SignInSheet in AuthPageShell's place (title only: Verify has no subtitle and no closing line today, and draws none); the
page is no one else's, so it draws from `sheetControls.jsx` directly: Alert to SheetAlert (the same role and live region by
type), the gold "Continue" to SheetButton, the ghost "Go to sign in" to SheetButton's ghost (as New password pairs it); its
column `sg-signin-form` (the centring of today goes: the plate's column reads from the left, as on every page of the
family); the "Confirming your email…" line `sg-signin-prose`, keeping its `role="status"` and `aria-live`. The ground:
`'verify-email': { wash: 'signin', width: 'reading' }` (its painting, `create`, stays under the wash, as Sign in's).
No stylesheet changed.
THE GUARD, RED FIRST (`signinSheet.test.jsx`, one describe of two arms): at `b0f324253` (this test in place, the product as it
stood) 2 failed, 10 passed (the root is AuthPageShell's; the confirming phase alone named 7 breaches, the band's inline sizes
among them: `span: inline size 17px`, `h1: inline size 18px`); on this commit 12 passed, exit 0. The second arm reads the
plate in ALL THREE PHASES by the store's auth state (confirming: loading; confirmed: a signed-in tier; expired: anon), each
anchored by its own line; the store restored after; no account, no service touched.
THE FIRST SCREEN: the configured build AND the e2e build both open in the "expired" phase (anon, not loading): reference
`part0/firstScreen-base-verify-email.json` (the e2e reference read the same, so it is not kept): today 2 controls whole in each
of 4 cells (8: the home link, "Go to sign in"); rebuilt `check` HOLDS 8 of 8, exit 0. "Go to sign in" 339 to 383 today, 279
to 323 rebuilt (1440, of a visible screen ending at 849); 307 to 351 today, 325 to 369 rebuilt (390, of 799).
THE PLANT DID NOT BITE AT FIRST (exit 0): it pushed the page's closing line, and Verify has none. `firstScreen.mjs`'s PLANT
gained one rule: a sheet whose last child is its form (a page with no closing line) has that form pushed a screen down; a
page with a closing line is untouched by it. With it, `--plant` FAILS (4; 4 held), exit 1.
BY RULING (B): THE "CONFIRMING" AND "CONFIRMED" PHASES WERE NOT MEASURED IN A BROWSER (the first needs the sign-in service
still answering, the second a real confirmation link; no tool reaches either and no real account is used); both are
rendered in the guard's second arm on the sheet's drawing.
THE FIELD TABLE on this commit's configured build: `EQUAL (1354 lines)` against `part0/fieldTable-base-1440-presses.json`,
exit 0.
THE PROOF TOOL (`b0f324253` beside this commit, both configured builds): `signin`, `signin-next`, `register`,
`reset-password`, `set-new-password`, `confirm-email`, `auth-modal` EQUAL TO THE PIXEL at 1440 and 390 (0 px, text equal);
`verify-email` moved (rebuilt): words 30 to 30, shell 13 to 13 (1440) and 18 to 18 (390), text +1 blank line (the
confirming line and the notice are paragraphs of their own), as the others' were.
GATES BY NAME on this commit (one vitest run of 27 files by name, through `gate-tail.sh`): `signinSheet` 12 and the list of
SIGNIN 5's (1) with `setNewPasswordPage`, `confirmEmailHeadingContract` and `tests/lib/routes`: 258 passed, 2 skipped (as
before), 1 failed: `phoneChromeFloor.census`, red before this seat (SIGNIN 5's lines) and now ONE LINE LONGER:
`/verify-email floored 5 -> 3`, a FALL (the page no longer reaches `authUI.jsx`'s three floored sizes; it reaches
`ClerkNote.jsx`'s one through `sheetControls.jsx`); `bare` unchanged (0). Re-recorded by no seat, ruling (E).

THE TABLE FOR THE READER SEAT (point 5), this seat's edits:
| test | before | after |
|---|---|---|
| `tests/design/signinSheet.test.jsx` | the arms of /signin, /register, /reset-password and /set-new-password and the plate reader's two controls, as SIGNIN 5's table says | the same, word for word, and added: "/verify-email stands on the grammar, each phase": its root `.sg` with the reading sheet and h1 "Verify your email"; with the store's auth state set in turn to confirming (loading), confirmed (a signed-in tier) and expired (anon), each phase draws its own line ("Confirming your email…", "Your email is confirmed.", "This confirmation link is invalid or has expired.") and carries no band, card, corner, shadow, gradient or inline size. (Import added: VerifyEmailPage.) |
| `docs/.../signin/tools/firstScreen.mjs` (a tool, not a test) | `--plant` pushes the closing line (`.sg-signin-foot`, or AuthPageShell's last paragraph) a screen down | the same, and a sheet whose last child is its form (no closing line) has that form pushed a screen down |

## FOR THE OWNER (added by SIGNIN 6)

12. VERIFY YOUR EMAIL now stands on the same paper: the dark band and the box are gone; the product's name, "Verify your
    email", then the notice of today's link ("This confirmation link is invalid or has expired. ...") in the rubric's ink with
    no tinted box, and "Go to sign in" as a plain square button, read down one column from the left, every word as today, on
    the first screen. The "Confirming your email…" line and the "Your email is confirmed" notice with its gold "Continue"
    take the same drawing; they need the sign-in service or a real link, so no picture of them was taken and their first
    screen was not measured in a browser (a test renders them).

## FOR THE OWNER'S SIGNING (ruling (E): ONE TABLE, kept current by this lane)

The phone census (`tests/components/phoneChromeFloor.census.test.js`, its `ROUTE_BASELINE` rows). Counted by the census's own
functions (`censusOfSource` over each route's closure under `src/components/`) at the lane's base `15a9dfd50b` and at this
lane's tip. THE ONE CAUSE of every rise: the page now reaches `sheetControls.jsx`, which imports `refusalCopy` from
`primitives/RefusalNotice.jsx`, which imports `generate/ClerkNote.jsx`, whose rubric size is routed through the phone floor:
`ClerkNote.jsx:45`, `fontSize: chromeFontSize(FS.xs, mobile)`, authored 11 px, the floor gives it 12 px on a phone
(PHONE_CHROME_FLOOR 12). No page renders a ClerkNote; the census counts the import's subtree. No `bare` count moved.
| page | floored at base | floored at tip | bare at base | bare at tip | by |
|---|---|---|---|---|---|
| /signin | 7 | 7 | 0 | 0 | (it reached ClerkNote at the base already, through RefusalNotice) |
| /register | 6 | 7 | 0 | 0 | + ClerkNote's rubric (SIGNIN 4) |
| /reset-password | 6 | 7 | 0 | 0 | + ClerkNote's rubric (SIGNIN 5) |
| /set-new-password | 5 | 6 | 0 | 0 | + ClerkNote's rubric (SIGNIN 5) |
| /verify-email | 5 | 3 | 0 | 0 | + ClerkNote's rubric, - `authUI.jsx`'s three (it no longer imports authUI) (SIGNIN 6) |
| /confirm-email | 5 | 3 | 0 | 0 | + ClerkNote's rubric, - `authUI.jsx`'s three (it no longer imports authUI) (SIGNIN 6) |

### (2) CONFIRMED (`/confirm-email`), the fifth of five

BUILT (layout only; no word, no `name`, no `autocomplete`, no order, no press changed): `ConfirmEmailPage.jsx` takes
SignInSheet in AuthPageShell's place, its title by the phase exactly as before ("Email confirmed" once confirmed, else
"Verify your email"; `setViewStateTitle` untouched); from `sheetControls.jsx` directly: Alert to SheetAlert, the gold "Close
this tab" to SheetButton, the ghost "Go to sign in" to SheetButton's ghost; its column `sg-signin-form` (the centring goes);
the "Confirming…" line `sg-signin-prose` (its `role="status"` and `aria-live` kept); the note under the close button ("If
this tab does not close, you can close it yourself.", 12 px muted today) the grammar's help line `sg-help-line` (14 px, the
secondary ink; inside the form its margin is the form's gap: `signinSheet.css` already says so), so no text under the
floor. The ground: `'confirm-email': { wash: 'signin', width: 'reading' }` (no painting row: the wash veils the default
ground, as New password's). No stylesheet changed.
THE GUARD, RED FIRST (`signinSheet.test.jsx`, one describe of two arms): at `897eb7f56` (this test in place, the product as it
stood) 2 failed, 12 passed (the confirming phase alone named 7 breaches, `span: inline size 17px` the first); on this commit
14 passed. The first arm holds the root, the reading sheet AND THE PHASE'S h1 in all three phases (confirming and failed
"Verify your email", confirmed "Email confirmed"); the second reads the plate in all three, each anchored by its own line
(the confirmed phase by its help line); the store's auth state restored after.
THE FIRST SCREEN: the configured and the e2e builds both open in the "failed" phase (anon, not loading; the e2e reference
read the same and is not kept): reference `part0/firstScreen-base-confirm-email.json`, today 2 controls whole in each of 4
cells (8); rebuilt `check` HOLDS 8 of 8, exit 0; `--plant` (the rule this seat added for a page with no closing line)
FAILS (4; 4 held), exit 1. "Go to sign in" 339 to 383 today, 279 to 323 rebuilt (1440, of 849); 325 to 369 rebuilt (390,
of 799).
BY RULING (B): THE "CONFIRMING" AND "CONFIRMED" PHASES (the latter with "Close this tab" and its note) WERE NOT MEASURED IN A
BROWSER (the sign-in service still answering, or a real confirmation link; no tool reaches them, no real account used);
rendered in the guard on the sheet's drawing.
THE FIELD TABLE: `EQUAL (1354 lines)`, exit 0. THE PROOF TOOL (the Verify tip `906031090`'s build beside this commit's):
`signin`, `signin-next`, `register`, `reset-password`, `set-new-password`, `verify-email`, `auth-modal` EQUAL TO THE PIXEL at
1440 and 390; `confirm-email` moved (rebuilt): words 27 to 27, shell 13 to 13 and 18 to 18, text +1 blank line.
GATES BY NAME (the same 27 files): 262 passed, 1 failed: `phoneChromeFloor.census`, one line longer: `/confirm-email floored
5 -> 3` (a fall, the same cause as Verify's; `bare` 0). Re-recorded by no seat, ruling (E).
READER'S TABLE: `tests/design/signinSheet.test.jsx`: before, the arms through /verify-email as above; after, the same word for
word, and added "/confirm-email stands on the grammar, each phase": in each of confirming (loading), confirmed (a signed-in
tier) and failed (anon) its root `.sg`, the reading sheet, the h1 "Verify your email", "Email confirmed", "Verify your
email"; each phase drawing its own line ("Confirming…", "If this tab does not close, you can close it yourself.", "We could
not confirm this link.") and carrying no band, card, corner, shadow, gradient or inline size. (Import added:
ConfirmEmailPage.)
FOR THE OWNER: 13. EMAIL CONFIRMED (opened with no link: "Verify your email" and "We could not confirm this link. ...") stands
on the same paper as Verify: no band, no box, the notice in the rubric's ink, "Go to sign in" plain and square, one column,
every word as today, on the first screen. Once a link confirms, the heading reads "Email confirmed", the notice, the gold
"Close this tab" and its note (now 14 px, it was 12) in the same drawing; not pictured (it needs a real link).

## RESUME PLAN (SITE-PAGE SIGNIN 6, after Confirmed)

Built by this seat: Verify (`906031090`, pictures `897eb7f56`), Confirmed (its code and pictures commits, named in the chair's
report). The five pages are rebuilt. LEFT, in order: (3) THE MODAL as ruled (SIGNIN 5's rulings: the dialog's band, width,
close control and key guard are the dialog's frame, not this lane's; the panel inside may take the plate only with the field
table EQUAL and the proof tool showing the frame equal to the pixel; if the form needs the band changed, a picture of the
proposal here, named for the shared controls' lane). AuthPanel's `sheet` switch already draws the form in the sheet's twins
(Register and Reset pass it); the modal passes none today. FOUND BY THIS SEAT, NOT BUILT (read only): `AuthModal.jsx`
(87 lines) draws the band (the gradient header with h2 "auth.modalTitle" and the IconButton close) and then a body div
(inline padding `SP.xxl`/`SP.xl`; on a phone it owns the scroll: flex 1, minHeight 0, overflowY auto) holding
`<AuthPanel initialMode="signin" onAuthed={onClose} />`. The sheet's drawing is styled only under `.sg` (every rule in
`signinSheet.css` begins `.sg ...`), and `.sg` itself carries the page's padding (`siteGrammar.css` line 49: space-10 above,
space-6 at the sides, space-9 below) and the body type. So the panel can take the plate only inside a `.sg` wrapper of the
modal's own, with a rule of the lane's own under `.sg` in `signinSheet.css` that sets that wrapper's padding to none (the
dialog body's padding is the frame's and stays), and `sheet` passed to AuthPanel; the band and the body div untouched. THE
PROOF: the proof tool compares the whole frame, so `auth-modal` WILL MOVE; "the dialog's frame equal to the pixel" needs the
band's rectangle (and the dialog's outer box, its width) compared alone (crop both takes to the band and the dialog's
outline, or measure the band's and the dialog's boxes and compare pixels there). The field table holds the modal's controls
(by kind, name, press): it must read EQUAL. If either fails, the proposal as a picture, as ruled. (4) THE CLOSE: SIGNIN 3's resume plan item 4, the start file's
"BEFORE YOU CLOSE" and ruling (C) for each rebuilt page (SIGNIN 4's (1) for the sitting's commands). Setup as SIGNIN 5's.

SITE-PAGE SIGNIN STOP <(3), the modal>

## SITE-PAGE SIGNIN 7

`git rev-parse HEAD` at seating: **`1e024e67af3701c8b1a87a9f910f9644edb2584e`** (the expected tip `1e024e67a`; this checkout
stood at `3cc1b2db4` and was brought forward to it by a fast-forward). Seat: SITE-PAGE SIGNIN 7, the seventeenth chair's
builder, this lane's one writer, from 2026-12-09 00:41 UTC. "Today" for the pop-up is the starting tip's own build (a
worktree at `1e024e67a`, `../prev`): the pop-up has stood equal to the pixel to the lane's base at every commit of the lane
(each seat's proof tool), so its drawing there is today's. Units ordered by the chair: (1) the pop-up, (2) the states nobody
measured in a browser, (3) the close.

### (1) THE POP-UP (the sign-in dialog the shell opens over a page)

BUILT (layout only; no word, no `name`, no `autocomplete`, no order, no press changed):
- `src/components/AuthModal.jsx`: the dialog's body div (its padding, and on a phone its scroll) holds a wrapper of its own,
  `<div className="sg sg-signin-modal">`, and in it `<AuthPanel initialMode="signin" onAuthed={onClose} sheet />`: the panel
  draws the sheet's controls (as Sign in, Register and Reset do). The file imports `siteGrammar.css` and `signinSheet.css`
  (the modal is a lazy chunk, so neither reaches the landing's first paint: `siteGrammarSheet`'s two build arms green on
  this tree's `dist/`). The dialog's box (CARD, hairline, 90% to 420 px, its phone height bound), its band (the gradient,
  h2 "Welcome back", the IconButton "Close"), its body div and its key guard: untouched, character for character.
- `src/styles/signinSheet.css`: one rule, `.sg.sg-signin-modal { padding: 0; }` (the root's page padding, 40/24/36 px at a
  desk and 36/0/0 on a phone, would double the dialog body's own); the header's "imported by SignInSheet.jsx alone" says
  now "and by AuthModal.jsx". No grammar file changed.
- THE TABS "Sign In" / "Create Account" are drawn exactly as today (AuthPanel's raw segmented control, its inline drawing:
  a 1 px box, the gold rule under the pressed one). No device of the grammar draws a segmented control, and SIGNIN 2's
  proposal kept them the dialog's; the guard reads them apart. A QUESTION FOR THE CHAIR, one line: do the tabs stay the
  dialog's (as built), or take a drawing of the lane's own (none is designed here)?

THE GUARD, RED FIRST (`tests/design/signinSheet.test.jsx`, one describe of two arms added): at the starting tip
`1e024e67a` (this test in place, the product as it stood) 2 failed, 14 passed, both on "no `.sg` wrapper in the dialog"
(the frame's own assertions, the band's gradient, its title and its "Close", the width 420, passed before it); on this
commit 16 passed, exit 0. Arm 1: the frame stays the dialog's (the width, the band with "Welcome back" and "Close", the band
outside the panel) and the panel stands in `.sg.sg-signin-modal`, the tabs as today. Arm 2: the plate reader (the family's
own, `plateBreaches`) finds no band, card, corner, shadow, gradient or inline size in the panel, the tabs' row taken out of
a copy, on three of the panel's states: sign in, "Create Account" (two password fields, "Create account"), and "Forgot
password?" (the reset flow's email step, "Continue"); each anchored on its fields and its action.

THE PROOFS (the starting tip's configured build beside this commit's, served locally; nothing leaves the machine):
| proof | result |
|---|---|
| the field table (`fieldTable.mjs`, then `--compare` against `part0/fieldTable-base-1440-presses.json`) | `EQUAL (1354 lines)`, exit 0: the modal's controls by kind, name and press, and every page's |
| the proof tool, `--only` the seven family rows and `auth-modal` | `signin`, `signin-next`, `register`, `reset-password`, `set-new-password`, `verify-email`, `confirm-email` EQUAL TO THE PIXEL at 1440 and 390 (0 px, text equal); `auth-modal` moved (rebuilt): 140,714 px (8.225%) at 1440, 84,205 px (9.271%) at 390; text equal; page words 169 to 169, shell 61 to 61 (1440) and 66 to 66 (390) |
| the dialog's frame, by crop (`tools/modalFrame.mjs`, new) | EQUAL at both widths, exit 0. THE CROP'S BOX, in the dialog's own picture: the band at x 0, y 1, 420 x 68 (1440) and 352 x 76 (390); the outline as its top row, its left and right columns (the shorter height, 678 and 726) and its bottom row; the dialog's left and width (510, 420 at 1440; 20, 351 at 390) equal. The dialog is centred, so its height (678 to 711 at 1440; 729 to 726 at 390) moves its top: today's is taken where its top is a whole pixel and the rebuilt at the viewport height that puts its top on today's pixel (1440 x 900 and 1440 x 933; 390 x 845 and 390 x 842), and the dimmed page behind it is made one flat colour in both alike (the phone dialog's left edge sits on a half pixel, x 19.5, today as rebuilt, and blends with it). PLANT (the band's title spaced 1 px in the rebuilt): DIFFERS, 1,069 band pixels (1440) and 1,041 (390), exit 1 |
| the pop-up's first screen (`firstScreen.mjs --pages modal`, new mode; reference `part0/firstScreen-today-modal.json`, measured on today's build; states: at rest, and a refused sign-in with its error line) | `check` HOLDS, 48 of 48 (12 controls in each of 4 width and state cells), exit 0. The visible screen is the dialog's box cut to the viewport (on a phone, to its scrolling body). Rebuilt lowest control, "Email me a sign-in link": 1440 rest 720 to 764 today, within 95 to 806 rebuilt (dialog 711 tall); 390 rest 718 to 762 today of 786. PLANT (the other ways in pushed a screen down): FAILS, 24, exit 1 |
| opened by keyboard, closed, focus back (`tools/modalKeys.mjs`, new) | the same on both builds at both widths, PASS, exit 0: Tab x 9 (1440) and x 3 (390) from the top reaches the header's "Sign In"; Enter opens the dialog and the focus moves to its "Close"; ESCAPE DOES NOTHING, TODAY AS REBUILT (below); Enter on the focused "Close" closes it and the focus is back on the very "Sign In". PLANT (the focus blurred after the close): FAIL at both widths, exit 1 |

A FINDING, NOT THIS LANE'S (the key guard is the dialog's frame): ESCAPE DOES NOT CLOSE THE SIGN-IN POP-UP IN A BROWSER,
today (`1e024e67a`, and `AuthModal.jsx` and `useDialogFocusTrap.js` are unchanged since the lane's base `15a9dfd50b`) as
rebuilt. The card's `onKeyDown={e => e.stopPropagation()}` (the key guard of W-R2-TRUST) stops every key at the React root,
so the trap's `window` keydown listener never hears an Escape (nor a Tab: the trap's wrap cannot run either) pressed inside
the dialog. `tests/components/authModalKeyGuard.test.jsx` fires Escape on `window` itself, so it passes. For the shared
controls' lane or the chair; nothing built for it here.

GATES BY NAME on this commit (each through `gate-tail.sh` to its own file): `signinSheet` 16, `siteGrammarSheet` 13 (its two
build arms ran on this tree's `dist/`), `authModalKeyGuard` 4, `authMobileReflow` 5, `appShellResilience` 6,
`pinnedFooter` 25, `realmDoorPitch` 2, `landingFooterMigration` 9, `launchLock.libraryHeaderLanding` 13,
`underDevelopmentDoors` 26, `navFlowArrows` 15, `arrowHeader` 28, `routeErrorTitleContract` 2, `launchLock.pricing` 10,
`washWrapper` 12, `pricingMomentRouting` 5, `tierFacts.contract` 24, `lucideTotality` 12, `pricingP9` 20, `noGmailCopy` 3,
`contrast` 78, `pageClashCensus.walker` 4, `useDialogFocusTrap` 3: all passed (every test that reads `AuthModal.jsx`, and the
recipe's two). `phoneChromeFloor.census` 1 failed, 8 passed: its 18 drift lines are THE SAME, LINE FOR LINE, at the starting
tip `1e024e67a` (run there); the shell's row did not move (the shell already reached `sheetControls.jsx` through AuthPanel;
this change adds two stylesheet imports and no module). Nothing re-recorded (ruling (E)).

THE TABLE FOR THE READER SEAT, this seat's edits:
| test | before | after |
|---|---|---|
| `tests/design/signinSheet.test.jsx` | the six pages stand on the grammar; the plate reader's two controls | the same, word for word, and added: "the sign-in pop-up: its frame the dialog's, its panel on the grammar": the dialog's width 420, its band (gradient, "Welcome back", "Close") outside the panel, the panel in `.sg.sg-signin-modal`, the tabs as today; the plate carries no band, card, corner, shadow, gradient or inline size on sign in, create account and the reset's email step, the tabs' row read apart. (One import added: AuthModal.) |

## FOR THE OWNER (added by SIGNIN 7)

The sign-in pop-up (the box that opens over a page when you press "Sign In" in the header): its dark title strip with
"Welcome back" and the close cross, its width and its edge are exactly as today. Inside it, the form now reads like the Sign
in page: the line under the tabs in the italic serif, the fields on the paper colour with square corners, "Forgot
password?" as a plain square button, the error line in red ink at reading size under a rule, every word as today. The
"Sign In" / "Create Account" tabs are unchanged. One thing found, not changed: pressing Escape inside the pop-up does not
close it today (it never did since the lane began); the close cross does.

## RESUME PLAN (SITE-PAGE SIGNIN 7 STOP <(2), the states nobody measured>)

Built by this seat: (1) the pop-up, code `d8f0475b1`, pictures `5c84a8a8f` (the pictures' sha sent to the chair). This
seat stopped BEFORE unit (2) at its context line (its own estimate near 95,000 of 110,000; unit (2) needs a base build, four
page components and the recovery and sign-in service's answers read, and a stub tool written). WAITING ON THE CHAIR: the
one-line question on the tabs (above); the Escape finding is for the chair to route, nothing to build here.
LEFT, in order, for a successor:
1. UNIT (2), measured once (ruling (B)'s remainder): Reset's question step and its sent notice; New password's no-link and
   success states; Verify's and Confirmed's "Confirming", "Confirmed / Continue" and "Close this tab" phases. Each rendered
   in a browser on the base `15a9dfd50b` (today) and the tip, the service answered by the tool only (no real account): first
   screen at 1440 and 390, nothing off the sheet, no text under 14 px, the words equal to today's. A table, a STOP row for
   any that fails. HOW (read, not built): the configured build sends every request off the machine through the tool's
   route, so a state is reached by answering its requests: Reset's lookup and verify are the store's `authRecoveryLookup`
   and `authRecoveryVerify` (the guard stubs them on the store with `{ exists: true, slot: 1, questionId: 'first_street' }`
   and `{ ok: true }`); in a browser, answer the edge function they call with those bodies (read the store's two actions
   for the URL and the shape first). New password's no-link state is what a configured build shows with no session (the
   proof tool's `set-new-password` row already is it); its success needs a session and the password update answered: a
   stored session the client reads (read how the store restores one) and the update request answered 200. Verify and
   Confirmed: read each page's phases (`VerifyEmailPage.jsx`, `ConfirmEmailPage.jsx`) for what drives "Confirming" (a
   request held unanswered), "Confirmed" (the verification answered with a session) and "Close this tab". Extend
   `tools/firstScreen.mjs` with these states (it already takes a page's mode: see `MODAL_STATES`), or write one tool for
   the table; each with its plant. "Today" for the words is the base build (`../base`, built by `proofPages.mjs build`).
2. THE PROMPT'S POINT 4, a table in STATE: which pages are shorter or narrower than their paper today, with the pixels (the
   sheet's box against the form's column and the page's last control; the ground's seat will declare a narrow column and a
   later seat of this lane adopts it). Nothing built for it. The refusal notice's rubric (11 and 12 px through `ClerkNote`)
   is the shared controls lane's.
3. UNIT (3), THE CLOSE: merge the join (its tip `4945e44954647be866e0e7238b57006b961229eb` or later, read by ancestry of that
   sha), the recipe's step 9 on the merge (keep every lane's outline and ground entries, run the generator and its check),
   the gates by name (this seat's list in (1) and SIGNIN 5's), the proof tool on the merged tree (the family moved, every
   other page equal to the pixel), the scroll proof as ruled ((C): these pages are under two screens, so the reference is
   /terms and /pricing in the tree, three runs each turn about; a failing reading is ten fresh runs a row, judged by the
   chair's rule: a real finding when the page's mean exceeds the reference's by more than twice the standard error of the
   difference, both lists of ten sent), the print, the pictures out in their own commit, the owner's table whole (every
   veto row old beside new with its wave; the census rows that moved, /register 6 to 7, /reset-password 6 to 7,
   /set-new-password 5 to 6, /verify-email 5 to 3, /confirm-email 5 to 3, each with its cause, nothing re-recorded), the
   reader's table whole, `SITE-PAGE SIGNIN BUILT <sha>`.
SETUP (as this seat did it): fast-forward the checkout to the lane's tip; `npm ci`; `git worktree add --detach ../prev
<tip>` and `../base 15a9dfd50b`, each with `node_modules` linked; `proofPages.mjs build --tree <tree> --work <dir>` (about
4 minutes each, one at a time); the lane's tools take `--dist <work>/configured`; `take --only <ids> --chromium
/opt/pw-browsers/chromium`.

SITE-PAGE SIGNIN STOP <(2), the states nobody measured>

## SITE-PAGE SIGNIN 8

`git rev-parse HEAD` at seating: **`2647d068dcef306f8844d55617569f3263896bdb`** (the expected tip; this checkout stood at
`3cc1b2db4` and was brought forward to it by a fast-forward). Seat: SITE-PAGE SIGNIN 8, the seventeenth chair's builder,
this lane's one writer, from 2026-12-09 01:29 UTC. ONE UNIT: (2), the states nobody measured. The close is not this seat's
(it waits for the ground's narrower paper and the new paper colour, both on other lanes).

The chair's rulings on SIGNIN 7's rows (2026-12-09): (a) the pop-up's tabs stay the dialog's, drawn as today; (b) the
Escape finding is put to the owner, nothing built and no test pinning it; (c) the table of pages shorter or narrower than
their paper is the ground seat's, not this lane's.

### (2) THE MEASURE, BEFORE ANY CHANGE (base `15a9dfd50b` as today, tip `2647d068d` as rebuilt)

THE TOOL: `tools/states.mjs` (new). Each state is reached on a local production build (the configured one, built by
`proofPages.mjs build`), every request that leaves the page answered inside the browser from fixed data; no real
account, no real address, nothing leaves the machine; the only address typed is `nobody@example.invalid`, the only
password a made-up string. For each state at 1440 x 900 and 390 x 844, inside the page's own region: the words (the
region's text, whitespace folded), the fields and controls (the field table's reading: tag, type, name, autocomplete,
required, accessible name, text, href, disabled), the order of the tab key, the controls whole on the first screen,
anything outside the sheet's left or right edge (or the page wider than the screen), and every text under 14 px. Readings
committed beside this file: `states/measure-base-15a9dfd50.json`, `states/measure-tip-2647d068d.json`, the comparison
`states/compare-base-tip-2647d068d.txt` (exit 1).

THE STATES (16, each at two widths, 32 rows): Sign in, Register and Reset's email step at rest; Reset's question, its
question with the wrong-answer notice, and its sent notice; New password's no-link state, its form, its "Working..." after
the press, and its success notice; Verify's "Confirming", its confirmed phase ("Continue") and its expired notice;
Confirmed's "Confirming", its confirmed phase ("Close this tab") and its failed notice.

| state | words | fields | focus | first screen | off the sheet | text under 14 px at 1440 (rebuilt; today) |
|---|---|---|---|---|---|---|
| Sign in, at rest | equal | equal | equal | held | none | 5 controls, 7 texts: "Sign in", "Forgot password?", "Continue with Discord", "Continue with Google", "Email me a sign-in link" 13 px (today 14) |
| Register, at rest | equal | equal | equal | held | none | 1: "Create account" 13 px (today 7) |
| Reset, email step | equal | equal | equal | held | none | 2: "Continue", "Back to sign in" 13 px (today 6) |
| Reset, question | equal | equal (5) | equal (4) | held 5 of 5 | none | 2: "Verify answer", "Start over with a different email" 13 px (today 7) |
| Reset, question, wrong answer | equal | equal (5) | equal (4) | held 5 of 5 | none | the same 2 (today 8) |
| Reset, sent | equal | equal (3) | equal (3) | held 3 of 3 | none | 1: "Back to sign in" 13 px (today 5) |
| New password, no link | equal | equal (3) | equal (3) | held 3 of 3 | none | 1: "Send a reset link" 13 px (today 3) |
| New password, form | equal | equal (7) | equal (7) | held 7 of 7 | none | 1: "Set new password" 13 px (today 3) |
| New password, "Working..." | equal | equal (7) | equal (6) | held 7 of 7 | none | 1: "Working..." 13 px (today 3) |
| New password, success | NOT REACHED ON EITHER BUILD (the finding below) | | | | | |
| Verify, "Confirming" | equal | equal (1) | equal (1) | held 1 of 1 | none | none (min 14; today 13) |
| Verify, confirmed | equal | equal (2) | equal (2) | held 2 of 2 | none | 1: "Continue" 13 px (today 2) |
| Verify, expired | equal | equal | equal | held | none | 1: "Go to sign in" 13 px (today 2) |
| Confirmed, "Confirming" | equal | equal (1) | equal (1) | held 1 of 1 | none | none (min 14; today 13) |
| Confirmed, confirmed | equal | equal (2) | equal (2) | held 2 of 2 | none | 1: "Close this tab" 13 px (today 3) |
| Confirmed, failed | equal | equal | equal | held | none | 1: "Go to sign in" 13 px (today 2) |

At 390 every row is equal on all six readings (the 13 px labels are read there, not judged).

ROWS NOT EQUAL: one cause, LAYOUT. Every text under 14 px left at a desk is an action's label: the house Button at its
`lg` size draws 13 px, and the family's three action twins in `sheetControls.jsx` (`SheetButton`, `SheetPlainButton`,
`SheetOAuthButton`) use it so; the grammar's own action (`.sg-btn`, its device 7, "the product's Button, size lg, without
a corner") is drawn at 14 px, the floor (W-48). The cure, the lane's own: the twins pass the grammar's 14 px through the
Button's own `style` prop beside the no-corner they already pass (the Button is used as it is; no shared file changes).

ONE ROW NOT LAYOUT, A STOP FOR THE CHAIR (nothing built; the chair puts it to the owner, 2026-12-09): after a new
password is set, the page does not show its success notice in a browser, today as rebuilt. Measured at both widths on
both builds: the update goes out and comes back answered (so the password is changed), and the page stays on
"Working..." at the same address, unchanged at 10 s and at 60 s. The cause is inferred, not proved. The "Working..."
state is measured in its place.

### (2) THE CURE: THE ACTIONS' LABELS AT THE GRAMMAR'S 14 PX (layout only)

BUILT: `src/components/auth/sheetControls.jsx`, the family's three action twins (`SheetButton`, `SheetPlainButton`,
`SheetOAuthButton`) pass `{ borderRadius: 0, fontSize: 14 }` through the house Button's own `style` prop, where they
passed `{ borderRadius: 0 }` (the constant `NO_CORNER` is now `SHEET_ACTION`; its header says why). The Button primitive
is used as it is (no shared file changes); its element, kind, label, name, handler and disabled state are untouched. No
word, field, `name`, `autocomplete`, order, request or timing changed. On a phone the labels go 13 to 14 px as well (the
Button's phone floor is 12, so it drew 13 there too); nothing gets smaller anywhere. The pop-up's actions are the same
twins, so they move with the pages.
WHAT MOVES WITH THE LARGER TYPE (the chair asked, 2026-12-09; read from `states/measure-tip-2647d068d.json` beside
`states/measure-cured.json`): NO LABEL WRAPS (every action one line, 45 px tall). Each action grows from 44 to 45 px
tall, so what stands below it moves down 1 px an action: 58 of 128 control boxes move, by 1 to 5 px (the most on Sign in,
five actions: "Create an account" 773 to 778 at 1440), and each sheet is as many pixels taller (Sign in 5, Reset's email step and question
2, the others 1). No box moves sideways; every control whole on today's first screen stays whole.

THE GUARD, RED FIRST (`tests/design/signinSheet.test.jsx`, one describe of four arms added, and its reader
`smallActions`): with the product as at `2213cce33` (the committed `sheetControls.jsx` put back in the tree, this test in
place) 3 failed, 17 passed, exit 1: the three product arms (Sign in, Register and the pop-up; Reset's three steps and New
password's form; Verify's and Confirmed's phases), e.g. `/verify-email confirmed: expected [ '"Continue": 13px' ]`; the
control arm passed. On the cure: 20 passed, exit 0. PLANT (the cure kept, `SheetOAuthButton` alone put back to the
corner only): 1 failed, `/signin: expected [ ...(2) ]` (its two "Continue with" actions), exit 1; restored.

THE PROOFS IN A BROWSER (the cured tree built by `proofPages.mjs build`; the base as today):
| proof | result |
|---|---|
| `states.mjs compare` base beside cured (`states/compare-base-cured.txt`, readings `states/measure-cured.json`) | `EQUAL: 32 of 32`, exit 0: every reached state at both widths equal on words, fields, focus, first screen and off the sheet, and no text under 14 px at 1440 on any state (New password's success unreached on both, the finding above) |
| the same with `--plant` (`states/compare-base-planted.txt`) | `NOT EQUAL: 30 of 32`, exit 1. Per check, of the 30 reached rows: words 30, fields 30, focus 30 fail; text under 14 px fails all 15 desk rows (the phone's are read, not judged); first screen and off the sheet fail 26: the 4 left are the two "Confirming" states at both widths, which have no button and no form control for the plant to push or widen (the plant's reach, not the reader's) |
| the pop-up's first screen (`firstScreen.mjs check --pages modal`, reference `part0/firstScreen-today-modal.json`) | `HOLDS`, 48 of 48, exit 0 |
| the field table (`fieldTable.mjs`, `--compare` against `part0/fieldTable-base-1440-presses.json`) | `EQUAL (1354 lines)`, exit 0 |
| the proof tool (`proofPages.mjs take`, pixels) | NOT re-run at this unit: the family and the pop-up moved already, and now their action labels move by a pixel of size; no other page renders these twins. The close re-runs it on the merged tree (unit (3)) |

GATES BY NAME on the cure (each through `gate-tail.sh` to its own file): the 34 test files that import a page of the
family, `AuthModal` or the sheet's controls (a search of `tests/` for `components/auth/`, `AuthModal`, `sheetControls`)
with `siteGrammarSheet`: 35 files, 325 tests passed, exit 0; `siteGrammarSheet`, `contrast`, `pageClashCensus.walker`,
`useDialogFocusTrap` (after the cured build, so the sheet's build arms read this tree's `dist/`): 4 files, 98 passed, exit
0. `phoneChromeFloor.census`: 1 failed, 8 passed, its 18 drift lines THE SAME, LINE FOR LINE, before the cure and after
(read from both full logs); not this lane's (the chair's point 6). No test file added; nothing re-recorded; no ceiling
raised.

THE TABLE FOR THE READER SEAT, this seat's edits:
| test | before | after |
|---|---|---|
| `tests/design/signinSheet.test.jsx` | the six pages and the pop-up stand on the grammar; the plate reader and its controls | the same, word for word, and added: "the family's actions at the grammar's floor of 14 px": a reader of every action's label size (the reveal button excepted), its control (a 13 px action named, a 14 px one passed), and every action at 14 px or more on Sign in, Register, the pop-up's panel (its tabs read apart), Reset's email step, question and sent notice, New password's form, and Verify's and Confirmed's confirmed and not-confirmed phases |

## FOR THE OWNER (added by SIGNIN 8)

Every button of the sign-in pages and the sign-in pop-up ("Sign in", "Create account", "Continue", "Verify answer",
"Back to sign in", "Set new password", "Continue with Google", "Close this tab" and the rest) now prints its words at 14 px
instead of 13, at a desk and on a phone: the size the rest of the rebuilt site uses for its buttons. Nothing else on
these pages changed in this step. Every state the pages reach after the sign-in service answers (the security question,
the "check your email" notice, the "Confirming" line, the confirmed notices) was measured for the first time: same words,
same fields, same keyboard order, every button still on the first screen, nothing spilling off the paper.

One thing found, not changed (it is behaviour, yours to rule): on "Set a new password", after a person presses "Set new
password" the new password is sent and accepted, but the page stays on "Working..." and never shows "Your password is
set. Taking you to your settlements..." nor moves on. It does this today as well.

PICTURES: `aae499cb7` (committed and pushed alone; the sha sent to the chair): `pictures/states/`, today beside rebuilt,
13 changed states at 1440 and 390 (26 files) and one sheet of the two equal "Confirming" states; its README names them.

## RESUME PLAN (SITE-PAGE SIGNIN 8 STOP (3), waits for the ground)

Built by this seat: unit (2): the measure `2213cce33`, the cure `910e3fcc9`, the pictures `aae499cb7`. WAITING ON THE
OWNER, through the chair: New password's success notice never shown (above; nothing built, no test pins it); SIGNIN 7's
Escape finding (ruling (b)).
WHY THE CLOSE WAITS (the chair, 2026-12-09): the owner found the paper too tall and too wide on these very pages (New
password) and picked a new colour for it. On the ground's lane a seat builds a paper that ends with the page's content
and a narrow width (`form`) that these pages adopt; a third seat builds the new colour. Closing before both would take
every proof and picture twice.
LEFT, IN ORDER, for the closing seat:
1. MERGE THE JOIN: the chair names its tip (SIGNIN 7 read `4945e44954647be866e0e7238b57006b961229eb` or later, by ancestry
   of that sha); a plain merge on this lane, the recipe's step 9 on the merge (every lane's outline and ground entries
   kept, the generator and its check run).
2. MERGE THE GROUND'S SIZE CHANGE (the paper that ends with the content, and the width `form`), and ADOPT `form` in this
   lane's listing: the sheet's own width rule in `src/styles/signinSheet.css` (`.sg .sg-sheet.sg-signin-sheet {
   max-width: 35.75rem; ... }`, the 572 px box) gives way to the ground's `form` where the ground's lane says how a page
   takes it; then the field table, `states.mjs compare` (base `15a9dfd50b` beside the merged tree: every row EQUAL but
   the widths, read and said), and `firstScreen.mjs check` for the pages and `--pages modal` again.
3. TAKE THE NEW PAPER'S COLOUR, and scan this family's own inks on it: every colour `signinSheet.css` names (the rubric
   for the error and the refusal's rubric, the ink of the fields, the gold of the checkbox, the hairline of "OR", the
   field border `--oc-btn-border`) and the Button's own fills and inks as the twins draw them, each against the new paper
   by `contrast` (the test by name, and a reading of the built pages); a pair below its floor is a row for the chair, not a
   colour changed here.
4. THEN UNIT (3) AS SIGNIN 7'S RESUME PLAN WRITES IT (its item 3): the gates by name (SIGNIN 7's list in its (1), SIGNIN
   5's, and this seat's: the 34 files that import the family, with `siteGrammarSheet`, `contrast`,
   `pageClashCensus.walker`, `useDialogFocusTrap`), the proof tool on the merged tree (the family and the pop-up moved,
   every other page equal to the pixel), the scroll proof as ruled (C), the print, the pictures out in their own commit
   (`states.mjs pictures` makes the states' pairs; `pictures.mjs` the pages at rest and the pop-up), the owner's table
   whole, the census rows old beside new with their causes (nothing re-recorded), the reader's table whole,
   `SITE-PAGE SIGNIN BUILT <sha>`.
SETUP (as this seat did it): fast-forward the checkout to the lane's tip; `npm ci`; `git worktree add --detach ../base
15a9dfd50b` with `node_modules` linked; `proofPages.mjs build --tree <tree> --work <dir>` (about 4 minutes each, one at a
time); `states.mjs measure --dist <work>/configured --out <file>` (about 2 minutes a build), then `states.mjs compare
<today> <rebuilt>`.

SITE-PAGE SIGNIN 8 STOP (3), waits for the ground

## SITE-PAGE SIGNIN 9

`git rev-parse HEAD` at seating: **`d19051166703993526e8182352986688af2b4f1e`** (the expected tip; the checkout stood at
`3cc1b2db4` and was brought forward by a fast-forward). Seat: SITE-PAGE SIGNIN 9, the seventeenth chair's builder, this
lane's one writer, from 2026-12-09 03:05 UTC. TWO UNITS, BEHAVIOUR BY THE OWNER'S WORD ONLY (2026-12-09, typed): Escape
closes the sign-in pop-up ("Yes"); New password shows its success and then "should quickly redirect to login page".
Commits: unit 1 `064f2720b`, unit 2 `dd91a46b5`, pictures `44e2b7e9f` (alone), this STATE after them.

THE ARMS: `e2e/signin-escape-and-new-password.spec.js` (new; Chromium; the configured dev server :5174 of the e2e suite,
every request to the sign-in service answered in the browser from fixed data: no account, nothing leaves the machine).
Run: `PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test e2e/signin-escape-and-new-password.spec.js --project
chromium --trace off` (`PW_CHROMIUM` only where the container's Chromium is not the one Playwright pins; unset elsewhere).
Plants: `SIGNIN9_PLANT=focus|leak|stuck|session|line|accept`.

| arm | at the base `d19051166` | built | its plant |
|---|---|---|---|
| Escape from the email field, focus back on the opener | RED (the pop-up stays) | green | `focus` (focus blurred after the close): RED |
| Escape from the password field | RED | green | (the same check) |
| Escape from a tab ("Create Account"), its state | RED | green | (the same check) |
| Escape from the close button | RED | green | (the same check) |
| Escape from the forgot-password step | RED | green | (the same check) |
| Escape from a refused sign-in, its error line shown | RED | green | (the same check) |
| the guard: Ctrl+K typed in the email field opens nothing behind (one dialog, the pop-up), "ab" stays in the field | green | green | `leak` (keys re-sent to `window`): RED |
| New password accepted: the success line in its status region; at `/signin` within 2 s of the press, the line at least 0.9 s before; no session in this browser; the sign-in's line in a status region; "Working..." nowhere; the sign-in stays; the PUT body and the sign-out pinned | RED (no success line: "Working...") | green | `stuck` (the PUT never answered): RED; `session` (a session planted): RED; `line` (the line removed): RED |
| New password refused: today's words in the alert, the page stays, its button enabled, no "Working..." | green | green | `accept` (the PUT answered yes): RED |
| the sign-in reached any other way prints no such line | green | green | (none needed: a negative of the line above) |
Whole spec: base 7 failed 3 passed; built 10 passed.

### (1) ESCAPE

THE CAUSE, proved by taking it away: `src/components/AuthModal.jsx`, the card's `onKeyDown={e => e.stopPropagation()}`
stopped every key at React's root, so `useDialogFocusTrap`'s `window` keydown listener never heard Escape. WHY IT IS THERE:
W-R2-TRUST, `1c19040f1` (2026-07-16), "AuthModal adopts useDialogFocusTrap + card onKeyDown stopPropagation (the
PurchaseModal shape). Enter/Space typed in the sign-in form no longer bubbles to the backdrop close handler". That backdrop
key handler is gone; what the guard protects today is that no key typed in the pop-up reaches the page behind (the
command palette's Ctrl+K on `window`; menus' Escape on `document`).
THE CURE (in `AuthModal.jsx` alone; the shared hook untouched): `onKeyDown={e => { if (e.key !== 'Escape')
e.stopPropagation(); }}`. Escape reaches the trap, which closes the dialog and its cleanup returns the focus to the opener.
TAB, MEASURED (base beside cure, 40 presses each way from the email field, a throwaway probe): THE SAME PATH, byte for byte.
NOTE FOR THE CHAIR: Tab is NOT trapped today: after the pop-up's last control the focus walks into the page behind (Tab 9
"flags", then the skip link, the header, the footer), and Shift+Tab likewise, because the same guard keeps Tab from the
trap's wrap too. Kept exactly as today (the owner ruled Escape only); not pinned by a test. Whether Tab should wrap is his.
What else hears Escape now (inferred from the source, not measured): `AccountMenu`'s `document` listener (closes its own
menu if open) and the open-only menus of the page behind; none opens anything.

### (2) NEW PASSWORD

THE CAUSE, proved by taking it away: `src/lib/auth.js:453` (`supabaseOnAuthChange`, the site's own auth wrapper) awaited
`fetchProfileAuth` (a database read, which asks the client for its session) inside its listener. `supabase.auth.updateUser`
holds the client's lock while it announces `USER_UPDATED` and awaits its listeners (`@supabase/auth-js` 2.103.0,
`GoTrueClient.js` 2613 to 2648; the nested lock waits on the outer, `_acquireLock` 2235 to 2251): a deadlock, so `await
authUpdatePassword` never returned and the page rested on "Working...". Taken away alone (the probe): base "Working..." at
1 s and 4 s; with only the wrapper's cure, today's "Your password is set. Taking you to your settlements..." and
`/settlements` by 4 s. THE CURE: `USER_UPDATED` is relayed by `setTimeout(0)` once the lock is free; every other event as
before (the store ignores `USER_UPDATED`). `src/store/authSlice.js`: NO LINE CHANGED (for the joiner).
SIDE EFFECT TO NAME: every other `updateUser` caller (Account's password, email and display-name changes) shared this hang
and is freed by the same line; not measured here.
THE BUILD (`SetNewPasswordPage.jsx`, `SignInPage.jsx`, `passwordSetNotice.js` new, `en.js`): the success line shows when
the service accepts (its region as today: `SheetAlert` success, `role="status"`, polite); 1.5 s later the store's
`authSignOut()` (the site's own sign-out: the Account page's "Sign Out" calls it; the header has no "Sign out" of its own,
its signed-in chip leads to Account), then `navigate('signin')` as "Back to sign in" goes. The line on the sign-in is
carried by a module variable (no storage, no cookie, no history state), read as the sign-in renders and spent once it has
mounted. A refusal: today's words, the page stays. Measured on the stub: the sign-in at about 1.6 s after the press.
WHAT THE SITE'S SIGN-OUT ENDS (measured: `POST /auth/v1/logout?scope=global`; supabase-js `signOut()` with no scope):
EVERY DEVICE'S SESSION OF THE ACCOUNT, not this browser alone. Nothing about it changed. (The Account page's comment calls
it "single-device"; the code is global. A finding for the owner, not changed.)
WHAT IS SENT TO SET THE PASSWORD, base beside built (probe): `PUT /auth/v1/user
{"password":"<the password>","code_challenge":null,"code_challenge_method":null}`, EQUAL. Fields: no `name`, `type` or
`autocomplete` changed (the page's two password inputs untouched).
SCREEN READERS: the success line sits in the polite status region it sat in today. The sign-in's line is in a polite
status region present when the sign-in first draws; whether every reader announces a region that arrives with its words is
reader-dependent (PLAUSIBLE, not measured with a reader).

GATES BY NAME (73 test files: every test that reads a changed file, the anchor and sovereignty walkers,
`localeParity`): base `d19051166` 6 failed, 772 passed, 28 skipped; built the same 6, their failure text identical
(digest equal): `voiceMechanics` (2, the JSX ratchet), `docCounts`, `negativeAssertionAnchor.walker`,
`sourceCitationIntegrity.walker`, `sovereigntyLightingContract.walker`; none names a file of this seat.
`phoneChromeFloor.census`: 1 failed 8 passed at base and built, its output equal line for line; nothing re-recorded.
`eslint` on the seven files: clean. No golden, snapshot, stored picture or census row moved. No ceiling moved.

THE READER'S TABLE: no existing test's text was edited.
| test | before | after |
|---|---|---|
| `e2e/signin-escape-and-new-password.spec.js` (new) | (none) | the arms above, word for word in its titles |

PICTURES (`44e2b7e9f`, `pictures/signin9/`, the configured dev server, `tools/signin9Pictures.mjs`): `newpassword-<w>-today`
("Working..." 1 s after the press) beside `-built` (the success line), and `signin-<w>-today` (the sign-in as a signed-out
visitor sees it; today the reset link's session stays alive and the sign-in sends the person on to /create) beside
`-built` (the line above the form), at 1440 and 390.

## FOR THE OWNER (added by SIGNIN 9)

- In the sign-in pop-up, pressing Escape now closes it, wherever you are in it (a field, a tab, the close button, the
  forgot-password steps, after an error), and the keyboard focus goes back to the "Sign In" you opened it from. Every
  other key does what it did. One thing found, not changed: Tab does not stay inside the pop-up today (after its last
  button it goes on into the page behind); it still does. Yours to rule.
- On "Set a new password", after you press "Set new password" the page now says your password is set, and about a second
  and a half later you are signed out and on the sign-in page, with a line saying so. A refused password still shows the
  same error and stays. The sign-out used is the site's own, and it signs the account out on EVERY device, not only this
  browser (it did before, from the Account page; nothing changed about it). Whether a reset should do that is yours.
- The same repair frees the Account page's own password, email and name changes, which could hang the same way.

| where | old | new |
|---|---|---|
| New password, success line | Your password is set. Taking you to your settlements… | Your password is set. Taking you to sign in… |
| Sign in, after a reset (new) | (none) | Your password is set. Sign in with your new password. |
(The registry writes the ellipsis as one character, as the old line did.)

## RESUME PLAN (after SIGNIN 9)

Nothing of SIGNIN 9's two units is left. SIGNIN 8's RESUME PLAN stands, unchanged, for the closing seat (the join, the
ground's size and `form`, the new paper's colour, then unit (3)); add this seat's arms to unit (3)'s gates by name (the
e2e spec above) and the two words to the owner's table. Open for the owner: Tab in the pop-up; a reset ending every device.

UNIT 3, ADDED BY THE CHAIR AT 03:16 UTC BY THE OWNER'S WORD, LAYOUT ONLY, NOT STARTED (this seat's context was past its
line when it arrived). The owner, on the pop-up at 390: "it seems like the forgot password button is half size and not
centered. Just for consistency we should make it the same size as the other buttons and centered." He has also approved
every look he was sent that he did not comment on ("so far I approve of all of your new designs if I had not commented on
them"); this button is the one thing on the pop-up he commented on (for the owner's table, no build).
THE ORDER, for the next seat:
1. WHERE: `src/components/auth/AuthPanel.jsx:344`, "Forgot password?" (`t('auth.password.forgot')`), drawn on the sheet by
   `SheetPlainButton` (`src/components/auth/sheetControls.jsx:102`, "a plain action at its own width": a
   `span.sg-signin-aside` round a secondary `DSButton` size lg, style `SHEET_ACTION`). THE SAME TWIN DRAWS "Resend" AND
   "Use a different email": the owner named Forgot password alone, so give it the column's width by a drawing of its own
   (say a `full` prop on the twin, or the full-width secondary as `SheetOAuthButton` draws it, `fullWidth`) and leave the
   other two as they are, unless the chair rules all three.
2. THE GUARANTEE: its box equals "Continue with Discord"'s, width and height to a pixel, its words centred; a plain
   (secondary) button, not gold; its name, kind, place in the tab order and act unchanged; nothing it sends changes.
3. ARM RED FIRST with a plant (e2e, in the spec above or its own, on the stub; or `states.mjs`/`fieldTable.mjs`'s box
   reading): in the pop-up and on /signin, at 1440 and 390, box equal to Discord's and the words' centre on the box's
   centre. (Discord shows only where `flag('discordOauth')` and OAuth are allowed: check it draws on the stub first; if
   not, measure against "Continue with Google".)
4. THEN the field table (`fieldTable.mjs --compare`) and the census: only this control's box moves, old beside new.
   PICTURES alone, sha to the chair at once: the pop-up at 390 and 1440, today beside built (`pictures.mjs`).

SITE-PAGE SIGNIN STOP (9, unit 3): units 1 and 2 BUILT 44e2b7e9f (Escape, New password); unit 3 (Forgot password's box) not started, its order above

THE LANE: SITE-PAGE SIGNIN 8 STOP (3), waits for the ground (its join and close still wait for the ground).

## SITE-PAGE SIGNIN 10

`git rev-parse HEAD` at seating: **`cb286882ec6ec9a684c6c3280332afb100868c85`** (the expected tip; the checkout stood at
`3cc1b2db4` and was brought forward by a fast-forward). Seat: SITE-PAGE SIGNIN 10, the seventeenth chair's builder, this
lane's one writer, from 2026-12-09 03:54 UTC. First act: SIGNIN ONE CONTAINER 1 (`lane/signin-one-container-2026-12-09` @
`e370df4f6`) merged by an ordinary merge commit, `b13e944fc` (files only: its STATE, tools `addresses.mjs` and `popup.mjs`,
readings, pictures under `docs/chair/2026-12-08/seventeenth/signin-one-container/`). Its plan (unit F) is this seat's
work, with the chair's rulings (i) to (viii) in the prompt.

THE ARMS: `e2e/signin-one-container.spec.js` (new; Chromium; the configured dev server :5174 of the e2e suite, every
request to the sign-in service answered in the browser from fixed data: no account, nothing leaves the machine). Run:
`PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test e2e/signin-one-container.spec.js --project chromium --trace off`.
Plants: `SIGNIN10_PLANT=<name>`, named under each unit.

THE BOX CENSUS: `tools/boxes.mjs` (new). On a configured build (`proofPages.mjs build`), the stub as `popup.mjs`'s, at
1440 x 900 and 390 x 844: every control's box (left, top, width, height, to a tenth of a pixel, relative to its region:
the dialog, or the page's `main`) and the region's size, in 11 states (the pop-up: sign in, refused sign-in, sign-in link
sent, create account, forgot password's three steps; the pages: /signin, its link sent, /register, /reset-password).
`boxes.mjs measure --dist <configured> --out f.json`; `boxes.mjs compare a.json b.json` (exit 0 EQUAL); `boxes.mjs
pictures --dist <configured> --out <dir> --tag today|built --shots <state>@<w>x<h>,...`. Readings in `signin10/`.

### UNIT A: THE PLAIN BUTTONS (the owner's word; the chair's ruling: all three)

THE CHANGE (`src/components/auth/sheetControls.jsx`, `src/components/auth/AuthPanel.jsx`; layout only): the sheet's plain
button takes a `full` drawing: the full-width secondary button, `DSButton variant="secondary" size="lg" fullWidth` with
`SHEET_ACTION`, exactly as "Continue with Google" is drawn, so its words centre on the box. AuthPanel passes `full` on its
three plain buttons: "Forgot password?", "Resend link", "Use a different email". The panel's own drawing
(`PanelPlainButton`) ignores the prop. The same twin also draws, in `ForgotPasswordFlow.jsx`, "Back to sign in" (the link
sent) and "Start over" (the security question): NOT named by the chair's ruling and not in unit A's two files, so they keep
their own width at the column's start (FOR THE CHAIR: one line below).

| arm (`SIGNIN 10 unit A`, 4 tests: the pop-up and /signin, at 1440 and 390) | base `b13e944fc` | built | plant `narrow` (the cure undone on the measured button: its own width at the column's start) |
|---|---|---|---|
| "Forgot password?", "Resend link", "Use a different email": left, width and height each within a pixel of "Continue with Google"'s; the words' centre within a pixel of the box's; face (background, border) the plain button's; still a `button` | RED, 4 of 4 tests, 12 of 12 width checks (e.g. Forgot password? 152.8 wide beside 350 at 390) | green, 4 passed | RED, 4 of 4, 12 of 12 width checks |

THE FIELD TABLE: `fieldTable.mjs --compare part0/fieldTable-base-1440-presses.json <built>`: `EQUAL (1354 lines)`, exit 0
(`signin10/fieldTable-compare-unitA.txt`): every control's kind, name, autocomplete, tab order and press, and what each way
in sends, as before.
THE BOX CENSUS, base beside built (`signin10/boxes-compare-unitA.txt`): MOVED 14 lines, 134 controls the same, no region's
size moved. The 14 are the three buttons' WIDTH alone (left, top, height unchanged), in the pop-up (sign in, refused sign
in, link sent) and on /signin (rest, link sent), at both widths: Forgot password? 152.8 to 378 (pop-up 1440), 309 (pop-up
390), 460 (/signin 1440), 350 (/signin 390); Resend link 111.1 and Use a different email 172.3 to the same four widths.
GATES BY NAME (18 files, each through `gate-tail.sh`): `authModalKeyGuard`, `signInNextReason`, `errorCopyBaseline`,
`rawButtonBaseline`, `authLabelPlaceholderContract`, `authMobileReflow`, `authPanel.confirmPassword`, `authPanelOAuth`,
`authPanelSignInErrorWords`, `signinSheet`, `siteGrammarSheet`, `dialogExit.walker`, `dialogExit`, `voiceMechanics`,
`localeParity`, `publicChromeFloor.census`, `negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`: base
4 failed 189 passed, built the same 4, their failure text identical (`voiceMechanics` 2, the JSX ratchet;
`negativeAssertionAnchor.walker`; `sovereigntyLightingContract.walker`: SIGNIN 9's recorded base reds; none names a file
of this seat; the anchor walker's text is the same with and without the new spec). `phoneChromeFloor.census`: 1 failed 8
passed at base and built, its output equal line for line; nothing re-recorded. No golden, snapshot or stored figure moved.
FOR THE CHAIR: "Back to sign in" (forgot password, link sent) and "Start over" (the security question) are drawn by the
same plain button and still sit at their own width at the column's start. The owner's reason (consistency) would reach
them too; one line each in `ForgotPasswordFlow.jsx` (`full`), not built (outside the ruling and unit A's files).

### STEP 1: THE BOUND AT EVERY WIDTH (the measure's plan, unit F)

THE CHANGE (`src/components/AuthModal.jsx` only; layout): the dialog's `maxHeight: 90dvh` with its flex column, and the
body's `flex: 1; min-height: 0; overflow-y: auto`, apply at every width, not only when `isMobile`. The prop is still
passed by App (unused now; App untouched). A card shorter than the bound draws at its natural height, as before.

| arm | base (unit A, `5b3925256`) | built | plant |
|---|---|---|---|
| e2e `SIGNIN 10 step 1` at 1440 x 600: every control of the pop-up brought whole into view by the wheel over the dialog, sign in at rest | RED, reachable 10 of 12 | green, 12 of 12 | `unbound` (the bound and the body's scroll taken away): RED, 10 of 12 |
| the same, a refused sign-in with its error line | RED, 9 of 12 | green, 12 of 12 | `unbound`: RED, 9 of 12 |
| unit, `signinSheet` "a desk-width pop-up is bounded to the window and its body scrolls, as on a phone" (`isMobile={false}`) | RED (`maxHeight` '') | green | (the e2e plant above) |

THE MEASURE SEAT'S READING (`popup.mjs measure`, `signin10/popup-measure-step1.txt`): at 1440 x 600 sign in "reach 12/12"
(first screen 9/12) and refused "reach 12/12" (8/12): the plan's figures (today 10/12, 9/12). At 1440 x 900 and 390 x 844
every state's dialog top and height as before (sign in 92+716 at 1440; 57+731 at 390), "scroller none".
STOPS CHECKED: `modalFrame.mjs` (SIGNIN 7) unit-A build beside step 1: `EQUAL: the dialog's frame (its left and width,
the band, the outline) at 1440 and 390`, exit 0. The phone census: its output equal to the base's line for line (1 failed
8 passed, the base's own red); no row moved.
THE FIELD TABLE: `EQUAL (1354 lines)`, exit 0. THE BOX CENSUS, unit A beside step 1 (`signin10/boxes-compare-step1.txt`):
148 controls the same, no control's box and no region's size moved; the 7 lines it prints are the pop-up's 7 states at 1440
gaining a scrolling element (the body, now `overflow-y: auto`, whose content fits: its scroll height 70 px under the
dialog's height in each), the tool's record of the new scroller, not a drawing that moved.
A TEST REWRITTEN (unit E names the file; the plan's step reverses the contract it pinned):
| test | before | after |
|---|---|---|
| `tests/ui/authMobileReflow.test.jsx` | "desktop: the dialog has no maxHeight and no scroll override (byte-identical)": `maxHeight` '', `flexDirection` '', no `overflow-y: auto` div | "desktop: the dialog is bounded and its body scrolls, as on mobile (SITE-PAGE SIGNIN 10 step 1)": `maxHeight` '90dvh', `flexDirection` 'column', the scroller present with `min-height` 0px; the file's header comment says so |
| `tests/design/signinSheet.test.jsx` | (none) | the unit arm above, added in the pop-up's describe |
GATES BY NAME (12 files): `authMobileReflow`, `signinSheet`, `authModalKeyGuard`, `appShellResilience`,
`dialogExit.walker`, `dialogExit`, `voiceMechanics`, `publicChromeFloor.census`, `negativeAssertionAnchor.walker`,
`sovereigntyLightingContract.walker`, `rawButtonBaseline`, `phoneChromeFloor.census`: 5 failed 155 passed, the five the
base's own (`voiceMechanics` 2, `negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`,
`phoneChromeFloor.census` 1), the walkers' and the census's output equal to the base's. The e2e spec whole: 6 passed.

## FOR THE OWNER (added by SIGNIN 10)

- In the sign-in pop-up and on the sign-in page, "Forgot password?" is now the same size as the buttons below it ("Continue
  with Discord", "Continue with Google", "Email me a sign-in link"): the full width of the column, its words centred. It is
  still a plain button, not gold, and does the same thing.
- After "Email me a sign-in link", the two buttons that follow, "Resend link" and "Use a different email", take the same
  full width, centred, for the same reason (the chair's ruling, yours to strike).
- On a short desk window (a laptop with a small browser window), the sign-in pop-up no longer cuts off its lowest
  buttons: it fits the window and its inside scrolls, as it already did on a phone. On a normal screen nothing moves.

| THE WORDS THAT MOVE (ruling (vi)), old beside new | old | new |
|---|---|---|
| (none yet: the heading by state and the words leaving with the pages come with steps 2 and 3, not built) | | |

| THE FIGURES (ruling (vii)) | old | new |
|---|---|---|
| (none moved: the phone census's three rows move with step 3, not built; the floor of live routes 26, unchanged) | | |

## RESUME PLAN (after SIGNIN 10)

DONE: unit A (`82ec961b7`, pictures `5b3925256`), step 1 (this push). NEXT, in order, one step a push, each as the
measure's STATE unit F writes it with the chair's rulings in SIGNIN 10's prompt (kept in the chair's record):
1. STEP 2: `AuthModal.jsx` takes `initialMode`, `onAuthed`, `notice`; WITH IT (ruling (ii)) THE HEADING BY STATE:
   "Welcome back" in sign in, "Create your account" in create account, "Reset your password" in forgot password, from the
   copy's own keys (search `src/copy` for each string; today the band reads `t('auth.modalTitle')`), following the panel
   as it switches in place (AuthPanel's mode must reach the modal: `onModeChange` exists, AuthPanel.jsx 113 to 118). Arm
   red first in `e2e/signin-one-container.spec.js` (plant names `SIGNIN10_PLANT`); STOP if `authModalKeyGuard`,
   `signinSheet` (its "Welcome back" title arm, line ~327, is the sign-in state's and stays) or `authMobileReflow` moves.
2. TAB KEPT INSIDE (ruling (iii)), its own small step: Tab from the last control to the first, Shift+Tab from the first
   to the last; the card's key guard (`AuthModal.jsx`, `onKeyDown`) keeps every other key; Escape as SIGNIN 9 built it.
   `popup.mjs`'s "tab-leaves-at 12" is today's reading (the walk leaves the dialog): the arm wants it never to leave.
3. STEP 3 (App, AppViews, pageBackgrounds, the notice helper into `src/lib/`); rulings (iv), (v), (vii): the three census
   rows left RED and listed old beside new (the measure's unit E has the figures); if a red stops the push hook, STOP and
   name the gate. Then the pictures of the prompt's point 5, ALONE, sha to the chair at once (`popup.mjs pictures`, the
   three addresses at 1440 x 900 and 390 x 844, and 1440 x 600). Then steps 4 and 5. LAST: the recovery-arrival measure of
   ruling (v), scratch tree only, one paragraph to the chair; `redirectTo` in `src/lib/auth.js` NOT changed.
SETUP: `npm ci`; `git worktree add --detach ../base10 <base>` with `node_modules` linked; `proofPages.mjs build --tree <tree>
--work <dir>` (about 2 minutes); `tools/boxes.mjs`, `tools/fieldTable.mjs`, `tools/modalFrame.mjs` and the measure's
`popup.mjs` on `<dir>/configured`. Gates through `gate-tail.sh`; the base's own reds are the five named in step 1.
FOR THE CHAIR (unit A): "Back to sign in" and "Start over" (the forgot-password flow) still at their own width; one `full`
each in `ForgotPasswordFlow.jsx` would match them, if ruled.

SITE-PAGE SIGNIN 10 STOP <step 2>: unit A and step 1 BUILT (the plain buttons full width and centred; the pop-up bounded at every width); steps 2 to 5, Tab, and the recovery measure not started, their order above

## SITE-PAGE SIGNIN 11

`git rev-parse HEAD` at seating: **`81488d97af2f0427a6d30da72ef387dd4e5cf3fa`** (the expected tip; the checkout stood at
`3cc1b2db4` and was brought forward by a fast-forward). Seat: SITE-PAGE SIGNIN 11, the seventeenth chair's builder, this
lane's one writer, from 2026-12-09 04:31 UTC. Work: unit 0 (the chair's ruling on SIGNIN 10's question), then the
measure's plan (unit F) steps 2 to 5 with Tab kept inside, the New password redirect (prompt point 5), the pictures, and
last the recovery-arrival measure. Readings under `signin11/`. Arms in `e2e/signin-one-container.spec.js` (run as SIGNIN
10 wrote; plants `SIGNIN10_PLANT=<name>` where the plant is the arm's own, else a source plant restored by sha256).

### UNIT 0: "START OVER" AND "BACK TO SIGN IN" TAKE THE FULL DRAWING (the chair's ruling; the owner may strike it)

THE CHANGE (`src/components/auth/ForgotPasswordFlow.jsx` only, two lines; layout): `full` on the sheet's plain button for
"Back to sign in" in the link-sent step and "Start over with a different email" in the security-question step: the
full-width secondary button, exactly as unit A drew "Forgot password?". The panel's drawing (`PanelPlainButton`) ignores
the prop. NOT moved: the email step's own "Back to sign in" (under "Continue"), outside the ruling (FOR THE CHAIR below).

| arm (`SIGNIN 11 unit 0`, 2 tests: the pop-up at 1440 x 900 and 390 x 844; the stub answers the recovery lookup with a question and the answer with "sent") | base `81488d97a` | built | plant `narrow` |
|---|---|---|---|
| "Start over" and "Back to sign in" (link sent): left, width and height each within a pixel of "Continue with Google"'s in the same pop-up; words centred; a plain button's face; still a `button` | RED, 2 of 2 (e.g. Back to sign in 131.25 wide beside 309 at 390) | green (the spec whole: 8 passed) | RED, 2 of 2, 8 width-and-centre checks |

The plant is the arm's own (the measured button set back to its own width at the column's start). The base red was read
with the base file put back in the tree and the built file restored after: sha256 `51ae6cdb...e2873d0` before and after.
The arm moves the pointer off the button before reading its face (the press of "Verify answer" leaves the pointer over
"Back to sign in", whose hover face is not its face).
THE FIELD TABLE: `fieldTable.mjs --compare part0/fieldTable-base-1440-presses.json signin11/fieldTable-unit0.json`:
`EQUAL (1354 lines)`, exit 0.
THE BOX CENSUS, step 1 (`signin10/boxes-step1.json`) beside unit 0 (`signin11/boxes-compare-unit0.txt`): MOVED 4 lines,
144 controls the same, no region's size moved. The 4 are these two controls' WIDTH alone (left, top, height unchanged), in
the pop-up: "Start over with a different email" 248.1 to 378 (1440) and 309 (390); "Back to sign in" (link sent) 131.3 to
378 (1440) and 309 (390). /reset-password's rest state (the email step's "Back to sign in") did not move.
GATES BY NAME (13 files, each through `gate-tail.sh`): `forgotPasswordFlow`, `authLinkBackSpellingContract`,
`authFieldFocusContract`, `signinSheet`, `authModalKeyGuard`, `authMobileReflow` (6 files, 40 passed);
`phoneChromeFloor.census`, `publicChromeFloor.census`, `voiceMechanics`, `negativeAssertionAnchor.walker`,
`rawButtonBaseline`, `sovereigntyLightingContract.walker`, `a11y.audit` (5 failed 108 passed): the five reds are the base's
own five (`voiceMechanics` 2, the JSX ratchet naming `src/components/gallery/CampaignStatePanel.jsx`;
`negativeAssertionAnchor.walker`; `sovereigntyLightingContract.walker`; `phoneChromeFloor.census` 1); none names a file of
this seat. No golden, snapshot or stored figure moved.
FOR THE CHAIR: the forgot-password flow's FIRST step also prints "Back to sign in" (under "Continue"), drawn by the same
plain button, still at its own width (131.3) at the column's start. The ruling named the link-sent one; this one is the
same words one step earlier. One `full` would match it, if ruled.

### STEP 2: THE POP-UP TAKES ITS STATE, ITS SUCCESS AND ITS NOTICE; THE HEADING BY STATE (the plan's step 2, ruling (ii))

THE CHANGE (`src/components/AuthModal.jsx`; `src/components/auth/AuthPanel.jsx` one prop; no caller changes): AuthModal
takes `initialMode` ('signin' by default), `onAuthed` (`onClose` by default) and `notice` (a refusal, none by default,
drawn by the sheet's `SheetRefusal` above the panel, as /signin draws it). The band's heading follows the form: "Welcome
back" (`t('auth.modalTitle')`, as today) in sign in; in create account and forgot password, the route table's own title
for /register and /reset-password (`routeLabelForView`), the very words those pages print as their heading today.
WHY NOT A COPY KEY (the ruling said "from the copy's own keys"): `src/copy` holds a key for "Welcome back" only; "Create
your account" and "Reset your password" live today as the pages' literals and as the route table's titles
(`src/lib/routes.js` 154-155). The route table is read, not changed; no word is added and no copy file touched. The chair
was told at once; vetoable.
AuthPanel: a notify-only prop `onModeShown(mode)`, called after an in-place switch (tabs, "Forgot password?", "Back to
sign in"). `onModeChange` keeps its meaning for the pages (it replaces the switch); a panel given neither behaves as
before. Following `onModeChange` itself would have stopped the panel switching in place (it replaces `setMode`), so the
modal would have had to remount it and lose what was typed. The inline "check your inbox" after create account is not a
switch: the heading stays "Create your account" there.

| arm | base `59e194e39` | built | plant (source, restored, sha256 equal) |
|---|---|---|---|
| e2e `SIGNIN 11 step 2` at 1440 and 390: the band reads Welcome back, Create your account (tab), Welcome back (tab), Reset your password (Forgot password?), Welcome back (Back to sign in); the dialog's name is its band | RED, 2 of 2 ("Welcome back" in every state) | green (the spec whole: 10 passed) | heading not told (`onModeShown` not passed): RED, 2 of 2 |
| unit `signinSheet` "opened in create account or forgot password, it shows that form under that heading" | RED (1 password field) | green | the props not passed to AuthPanel: RED |
| unit `signinSheet` "a notice ... prints its line above the form" | RED (no line) | green | `SheetRefusal` taken out: RED |
| unit `signinSheet` "a sign-in made in it calls its onAuthed (not its onClose)" (the store's sign-in stubbed in the test) | RED (onAuthed 0 calls) | green | the props not passed: RED |

AuthModal.jsx built sha256 `ff5d28487f69059d...`, equal after each plant. STOPS CHECKED: `authModalKeyGuard`, `signinSheet`
(its "Welcome back" title arm stands, the sign-in state's) and `authMobileReflow` did not move (33 passed, the three files).
GATES BY NAME (32 files: every test that names AuthModal or AuthPanel, 25, with `voiceMechanics`,
`negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`, `phoneChromeFloor.census`,
`publicChromeFloor.census`, `dialogExit.walker`): 5 failed 374 passed, the base's five; the phone census's failure block
equal to unit 0's line for line (59 lines). No golden, snapshot or stored figure moved.
THE FIELD TABLE: `EQUAL (1354 lines)`, exit 0 (`signin11/fieldTable-compare-step2.txt`). THE BOX CENSUS, unit 0 beside
step 2: `EQUAL: 148 controls the same, 0 lines moved, 22 rows` (the heading's words are not a control).

### THE CHAIR'S RULINGS RECEIVED BY SIGNIN 11 (2026-12-09 04:58 UTC), for the successor

(1) The forgot flow's FIRST step's "Back to sign in" (under "Continue") also takes the full width (`full` on the
`PlainButton` at the end of `ForgotPasswordFlow.jsx`'s email step), for the owner's reason, consistency; his to strike.
NOT BUILT (the stop came first): one line, its arm (extend `SIGNIN 11 unit 0` to the email step), plant `narrow`, field
table EQUAL, box census (that control's width alone, in popup-reset-email and page-reset-password, at both widths).
(2) The two headings with no copy key taken from the route table's own titles: ACCEPTED, no new word; listed for the
owner as his to strike with the heading by state.

## FOR THE OWNER (added by SIGNIN 11)

- In the forgot-password steps of the sign-in pop-up, "Start over with a different email" (the security question) and
  "Back to sign in" (after the link is sent) are now the full width of the column, their words centred, like "Forgot
  password?" (the chair's ruling, yours to strike). Still plain buttons, not gold; they do the same thing.
- The pop-up's heading now says what the form is: "Welcome back" when signing in, "Create your account" on the Create
  Account tab, "Reset your password" after "Forgot password?". It changes as you switch, and comes back to "Welcome
  back" when you return to sign in. Yours to strike.
- Nothing else a visitor sees moved: the pop-up still opens in sign in from every button that opens it today.

| THE WORDS THAT MOVE (ruling (vi)), old beside new | old | new |
|---|---|---|
| the pop-up's heading, create account | Welcome back | Create your account (the /register page's heading and tab title today) |
| the pop-up's heading, forgot password | Welcome back | Reset your password (the /reset-password page's heading and tab title today) |
| the pop-up's heading, sign in | Welcome back | Welcome back (unchanged) |
| (step 3, not built: the pages' three foot lines, the name line, the reset page's deck leaving; the /account refusal line carried into the pop-up as its `notice`) | | |

| THE FIGURES (ruling (vii)) | old | new |
|---|---|---|
| (none moved: the phone census's failure block equal to the base's, 59 lines, at unit 0 and step 2; the floor of live routes 26; the three rows move with step 3, not built) | | |

## RESUME PLAN (after SIGNIN 11)

BUILT: unit 0 (`59e194e39`), step 2 with the heading by state (`837cacfaa`). PUT DOWN: nothing (no step partly built).
NOT STARTED, in order (each as the measure's unit F writes it, with the chair's rulings in SIGNIN 11's prompt, kept in the
chair's record):
0. The chair's ruling (1) above: one line, its arm and proofs, one push.
1. TAB KEPT INSIDE (ruling (iii)). THE CAUSE, FOUND: the card's key guard in `AuthModal.jsx` (`onKeyDown`: every key but
   Escape stops its propagation) keeps Tab from reaching the focus trap, which listens on `window`
   (`useDialogFocusTrap.js`); the trap's own wrap (last to first, Shift+Tab first to last) is already written. THE CURE:
   let Tab pass as Escape does (`if (e.key !== 'Escape' && e.key !== 'Tab') e.stopPropagation();`), no other key changed.
   Global `keydown` listeners on `window`/`document` (CommandPaletteHost, WorldMap, AccountMenu and others) were searched:
   only AccountMenu acts on Tab, inside its own open menu. THE ARM, DRAFTED (not in the tree): a describe "SIGNIN 11 Tab"
   in the spec, the three states (sign in, create account, forgot password) at 1440 x 900: focus the first control
   (Close), press Tab count+3 times, the focus inside the dialog every time; Shift+Tab from the first reaches the last.
   Plant: Tab stopped again. Gates: `authModalKeyGuard` (Enter, Space, Escape, backdrop: must not move), `signinSheet`,
   `authMobileReflow`, the field table (its tab order rows) EQUAL.
2. STEP 3, then the pictures (prompt point 6, ALONE, sha to the chair at once), then the New password redirect proof
   (prompt point 5), then steps 4 and 5, last the recovery-arrival measure (ruling (v), scratch tree, one paragraph).
   FOR STEP 3, FOUND: /signin's page also prints the New password success line (`auth.setNew.signInNotice`, through
   `passwordSetNotice.js`'s memory flag, read once and cleared on mount, SignInPage.jsx 61-63 and 112). The pop-up at
   /signin must print it too, or SIGNIN 9's line is lost when the page goes: the pop-up's `notice` is a refusal object
   today (step 2), so App (or AuthModal, reading the flag when it opens in sign in) carries this line beside it. The
   refusal helper to move is `guardedNextRefusal` (SignInPage.jsx 44-56; it reads `window.location.search`).
SETUP: as SIGNIN 10's. Readings of this seat under `signin11/`: the box census at step 2 (`boxes-step2.json`) and the
field table (`fieldTable-step2.json`) are the next step's base. The base's own five reds stand (`voiceMechanics` 2,
`negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`, `phoneChromeFloor.census` 1).
PICTURES OWED TO THE OWNER: those of prompt point 6 (after step 3); none pushed by this seat. Unit 0's two states and the
heading by state go into them.

SITE-PAGE SIGNIN 11 STOP <Tab, before it>: unit 0 and step 2 BUILT (the two forgot-password buttons full width; the pop-up takes its state, success and notice, its heading by state); Tab, steps 3 to 5, the pictures and the recovery measure not started, by the chair's stop for the usage window

## SITE-PAGE SIGNIN 12

`git rev-parse HEAD` at seating: **`14ce9f7cb00370073d541195010f3e80b51d44c5`** (the expected tip, equal to the remote's).
Seat: SITE-PAGE SIGNIN 12, a builder of the eighteenth chair, this lane's one writer, from 2026-12-11 13:03 UTC. Work: the
start file's P1 to P9 in order, a step a commit and a push. Readings under `signin12/`. Arms in
`e2e/signin-one-container.spec.js` (run as SIGNIN 10 wrote; plants `SIGNIN10_PLANT=<name>` where the plant is the arm's
own, else a source plant restored by sha256). Setup as SIGNIN 10's: `npm ci`; `proofPages.mjs build --tree . --work <dir>`.

### P1: THE FORGOT FLOW'S FIRST STEP'S "BACK TO SIGN IN" TAKES THE FULL DRAWING (the chair's ruling (1); the owner's to strike)

THE CHANGE (`src/components/auth/ForgotPasswordFlow.jsx`, one line; layout): `full` on the sheet's plain button for "Back
to sign in" in the email step (under "Continue"), as unit 0 drew its two siblings. The panel's drawing ignores the prop.

| arm (`SIGNIN 12 P1`, 2 tests: the pop-up at 1440 x 900 and 390 x 844) | base `14ce9f7cb` | built | plant `narrow` (the arm's own) |
|---|---|---|---|
| "Back to sign in" (the email step): left, width and height each within a pixel of "Continue with Google"'s in the same pop-up; words centred; a plain button's face; still a `button` | RED, 2 of 2 (131.25 wide beside 309 at 390) | green, 2 passed (with unit 0's two: 4 passed) | RED, 2 of 2 |

ForgotPasswordFlow.jsx built sha256 `b29c2da92efc99a2e4aef0ba2632e64a1eb27b1899b144238cc869a8316e4985`.
THE FIELD TABLE: `fieldTable.mjs --compare part0/fieldTable-base-1440-presses.json signin12/fieldTable-p1.json`: `EQUAL
(1354 lines)`, exit 0.
THE BOX CENSUS, step 2 (`signin11/boxes-step2.json`) beside P1 (`signin12/boxes-compare-p1.txt`): MOVED 4 lines, 144
controls the same, no region's size moved. The 4 are this control's WIDTH alone (left, top, height unchanged): pop-up
forgot password 131.3 to 378 (1440) and 309 (390); /reset-password 131.3 to 460 (1440) and 350 (390).
GATES BY NAME (13 files, through `gate-tail.sh`, unit 0's list): `forgotPasswordFlow`, `authLinkBackSpellingContract`,
`authFieldFocusContract`, `signinSheet`, `authModalKeyGuard`, `authMobileReflow`, `phoneChromeFloor.census`,
`publicChromeFloor.census`, `voiceMechanics`, `negativeAssertionAnchor.walker`, `rawButtonBaseline`,
`sovereigntyLightingContract.walker`, `a11y.audit`: 5 failed 151 passed, the base's own five (`voiceMechanics` 2, the JSX
ratchet naming `src/components/gallery/CampaignStatePanel.jsx`; `negativeAssertionAnchor.walker`, naming
`tests/build/washOutlines.test.js`; `sovereigntyLightingContract.walker`; `phoneChromeFloor.census` 1); none names a file
of this seat. No golden, snapshot or stored figure moved. No word moved.

### P2: TAB IS KEPT INSIDE THE POP-UP (the chair's ruling (iii); SIGNIN 11's RESUME PLAN point 1)

THE CAUSE (SIGNIN 11's finding, confirmed): the card's key guard in `AuthModal.jsx` stopped every key but Escape from
leaving the card, so Tab never reached the focus trap (`useDialogFocusTrap.js`, which listens on `window` and already
wraps last to first, Shift+Tab first to last). THE CHANGE (`src/components/AuthModal.jsx` only, one condition and its
comment): Tab passes the guard as Escape does; every other key stays in the card. Escape as SIGNIN 9 built it.

| arm (`SIGNIN 12 P2`, 3 tests at 1440 x 900: sign in, create account, forgot password) | base `b34043fa2` | built | plant (source: Tab stopped again in the guard; restored, sha256 equal) |
|---|---|---|---|
| Shift+Tab from the first control (Close) reaches the last; Tab from the last reaches the first; a walk of (controls + 3) Tab presses never leaves the dialog | RED, 3 of 3 (Shift+Tab left the dialog: `inside false`; 6 presses of the walk stood outside) | green (the spec whole: 15 passed) | RED, 3 of 3 |

AuthModal.jsx built sha256 `3da88ea07ced68cfc75615351cfe6d1ca720cbfef412ee5ae75967d02241a2f0`, equal after the plant.
THE FIELD TABLE: `--compare` against `part0/fieldTable-base-1440-presses.json` reads `DIFFER` in ONE row, the pop-up's
tab order (`pages.modal.tabOrder`), and that row's difference IS the ruling: the tool walks Tab "until the focus leaves
the region", 40 presses at most; at the base the walk left after 12 stops; now it never leaves, so it records 41 stops,
and every stop i is stop (i mod 12) of the first lap (checked by script). The first lap, cut at 12, compares `EQUAL (1354
lines)`, exit 0 (`signin12/fieldTable-compare-p2-firstlap.txt`): every control's kind, name, autocomplete, order and press,
and what each way in sends, as before. FOR THE CHAIR: I read this as the ruled change seen by a tool that cannot see a
wrap, not as a field row moving; no row of what the forms hold or send moved. Yours to rule otherwise.
THE BOX CENSUS, P1 beside P2: `EQUAL: 148 controls the same, 0 lines moved, 22 rows`.
GATES BY NAME (26 files: the 19 tests that name AuthModal, `dialogExit`, `dialogExit.walker`, `voiceMechanics`,
`negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`, `phoneChromeFloor.census`,
`publicChromeFloor.census`): 5 failed 362 passed, the base's own five; `authModalKeyGuard` (Enter, Space, Escape, the
dim ground) green and unmoved. No golden, snapshot or stored figure moved. No word moved.

### P3: THE PLAN'S STEP 3, THE THREE ADDRESSES OPEN THE POP-UP OVER THE LANDING

THE CHANGE. `src/lib/routes.js`: one export, `SIGNIN_ADDRESS_MODE` (signin to sign in, register to create account,
reset-password to forgot password); the route rows untouched (every address valid, its title kept). `src/AppViews.jsx`:
the landing's row reads the three views in the table's own row shape (so the census still resolves a page for each); the
three page rows and their three lazy imports go; one effect sends a MEMBER at any of the three to a safe `next` or
/create (the pages' effect, moved; /reset-password by the owner's word). `src/App.jsx`, EXISTING LINES ONLY (App stands
at exactly its 600-line ceiling, measured with the enforcer's own count: 600 before and after): the pop-up mounts when
the view is one of the three and the reader is signed out, given `address`; its `isMobile` prop (unused since SIGNIN 10
step 1) is no longer passed; the ground and the main's top room read the landing's for the three.
`src/components/AuthModal.jsx`: given an `address`, it opens in that address's form, a sign-in made in it goes to the
safe `next` read once as it opens (or /create), and closing it (Close, Escape, the dim ground) replaces the address with
/home; at /signin it prints, while in sign in, the guarded `next`'s refusal line and, once, New password's success line
(the same flag in memory the page read). `src/lib/signinAddress.js` (new, in the pop-up's lazy chunk): `signInNext` and
`guardedNextRefusal`, the /signin page's own rule and line; the page keeps its copy for this one step, unchanged, because
another lane's record cites `SignInPage.jsx:105` and the citation walker reds on any new past-the-end citation (the page
goes in step 4, below). `src/config/pageBackgrounds.js`: the three rows leave `PAGE_BACKGROUNDS` (they were the default)
and `VIEW_GROUNDS` (the mail pages keep the sign-in wash).

| arm (`SIGNIN 12 step 3`, 14 tests) | base `e2a7c0b72` | built | plants (source, restored, sha256 equal) |
|---|---|---|---|
| at /signin, /register, /reset-password, 1440 x 900 and 390 x 844: a dialog over the landing's hero, its heading Welcome back / Create your account / Reset your password, that form's fields, the tab's title kept, the address kept | RED, 6 of 6 (no dialog) | green | mode not passed: RED 4 (register, reset at both widths) |
| /signin?next=%2Ffounders: a password sign-in made in the pop-up ends and stays on /founders | RED | green | success road without `next`: RED |
| /signin?next=%2Faccount: the refusal line naming Account first in the sheet | RED | green | |
| /register: Close ends on /home with the landing; a reload does not reopen it. /reset-password: Escape ends on /home | RED, 2 | green | close without /home: RED 2 |
| a member at /register?next=%2Faccount ends on /account; at /signin on /create (HOLDS, green before and after) | green | green | member effect removed: RED |
| a member at /reset-password ends on /create, at /reset-password?next=%2Ffounders on /founders (the owner's word) | RED, 2 | green | member effect removed: RED (4 with the holds) |

Built sha256: AuthModal.jsx `f9e7d2f25c471fed...`, AppViews.jsx `846806760201603b...`, each equal after its plants. The
spec whole: 29 passed.
A TEST TEXT EDITED (the reader's table):
| test | before | after |
|---|---|---|
| `e2e/signin-one-container.spec.js`, SIGNIN 10 unit A, the `/signin` case | read the /signin PAGE's `main`: its three plain buttons full width | reads the pop-up at the /signin address (the form stands there now); the same three buttons, the same box checks |
| `tests/store/campaignRuntimeRouteGate.test.js` | `auth/SignInPage.jsx` named as an ungated plain `lazy` route of AppViews (the presence control of the exclusion list) | `auth/SetNewPasswordPage.jsx`, the auth family's page that stays a route: the same guarantee (an auth page is ungated), on a page AppViews still declares |

THE FIELD TABLE (`signin12/fieldTable-s3.json`, read by a scratch copy of the tool without its one way that clicks the
/signin page's foot link "Create an account", which left with the page): the POP-UP's rows EQUAL to the base
(`pages.modal`, its first tab lap, and `presses.modal`); what every way SENDS is equal; `signinLeads` EQUAL. The rows that
differ are the page-shaped ones, which read `main#main-content`, now the landing: `pages.signin/register/reset-password`
and their presses (RETIRED, as the plan's unit E foresaw); the ways' notes (the refused line now stands in the dialog, not
in `main`); "Forgot password?" lands /signin (the form switches in place; the address does not follow, as the plan
rules); and the mail pages' "Sign in"/"Back to sign in" presses land /signin as before but find no fields in `main` (they
stand in the pop-up: P5 proves it). FOR THE CHAIR: no field, name, kind, order, autocomplete or request moved; the tool
is page-shaped and its page rows retire. Not re-recorded.
THE BOX CENSUS: not run for this step; its page states read `main` at the three addresses, which now hold the landing.
The pop-up's drawing is unchanged except the two lines at /signin.
THE PHONE CENSUS (LEFT RED, FOR THE OWNER'S SIGNING, nothing re-recorded): its failure block at the base held 2 lines of
these rows (`/register floored 6 -> 7`, `/reset-password floored 6 -> 7`, the base's own drift); at step 3 it holds 9:
`/signin` floored 7 -> 8, ruled 1 -> 4, bare 0 -> 19; `/register` floored 6 -> 8, ruled 1 -> 4, bare 0 -> 19;
`/reset-password` the same as /register. No other row moved; the floor of live routes holds at 26 (green).
FIRST PAINT (`npm run build`, `VERIFY_DIST=1 vendorPdfLazy`): RED AT THE BASE ALREADY (4 reds: raw, gzip, Brotli over
budget; the engine chunk's size). Figures base beside step 3: raw 1,221,869 to 1,221,276; gzip 390,834 to 390,772;
Brotli 327,575 to 327,502 (each fell). Nothing re-pinned.
GATES BY NAME (62 files: every test naming AppViews, routeClosure, pageBackgrounds, the three pages, AuthModal or
resolveViewBackground, with `routes`, `phoneBarOrder.walker`, `sizeBaseline`, `doorSites.walker` and the walkers): 9
failed 714 passed: the base's own five, plus `sourceCitationIntegrity.walker` (its 26 past-the-end citations equal to the
base's, line for line) and `dossierProseManifest` 3 (red at the base, read on a base worktree). Lint of the changed files:
clean. No golden, snapshot or stored figure moved.
The type-check ratchet (push hook) refused the first push of P3: the helper's JSDoc return type, copied from the page,
was narrower than `refusalOf`'s. Fixed to `ReturnType<typeof refusalOf>|null` in `53ffe4efb`; the push then passed.
The chair was told of step 3 at once (message, 2026-12-11).

## FOR THE OWNER (added by SIGNIN 12)

- In forgot password's first step in the sign-in pop-up, "Back to sign in" (under "Continue") is now the full width of
  the column, its words centred, like the other plain buttons (the chair's ruling, yours to strike).
- With the sign-in pop-up open, the Tab key now stays inside it: from the last button it goes back to the first ("Close"),
  and Shift+Tab from the first goes to the last. Before, Tab walked out of the pop-up onto the page behind it.
- The addresses /signin, /register and /reset-password are no longer pages. Each one shows the landing page with the
  sign-in pop-up open over it: signing in, creating an account, or forgot password. The browser tab keeps its title. If
  you close the pop-up, you are on the landing page at /home. If you sign in from /signin?next=..., you go to that page
  (before, signing in with a password on the page always went to /create). Someone already signed in who opens one of
  these addresses is sent on to the page they were going to, or to /create (for /reset-password this is new: before,
  they saw the forgot-password form).
- At /signin, the pop-up still says why you were sent there ("sign in to reach Account") and, after you set a new
  password, that your password is set.

| THE WORDS THAT MOVE, old beside new | old | new |
|---|---|---|
| forgot password's first step, "Back to sign in" | at its own width | the same words, full width (layout only) |
| /signin's foot | "New here? Create an account" | (gone: the pop-up's "Create Account" tab does the same) |
| /register's foot | "Already have an account? Sign in" | (gone: the "Sign In" tab) |
| /reset-password's foot | "Remembered it? Back to sign in" | (gone: the flow's own "Back to sign in") |
| /reset-password's deck | "We will email you a reset link to set a new password." | (gone) |
| the three pages' name line | "SettlementForge" (a link home) | (gone: the landing is behind the pop-up) |
| the three pages' heading (h1) | Welcome back / Create your account / Reset your password | the same words as the pop-up's band heading (h2) |

| FOR THE OWNER'S SIGNING (nothing re-recorded) | old | new | held by |
|---|---|---|---|
| phone census, /signin | floored 7, ruled 1, bare 0 | floored 8, ruled 4, bare 19 (the landing's) | `tests/components/phoneChromeFloor.census.test.js` (red) |
| phone census, /register and /reset-password | floored 6, ruled 1, bare 0 | floored 8, ruled 4, bare 19 | the same (red) |
| first paint, raw / gzip / Brotli (already over budget at the base) | 1,221,869 / 390,834 / 327,575 | 1,221,276 / 390,772 / 327,502 (fell) | `tests/build/vendorPdfLazy.test.js` (red at base) |

## RESUME PLAN (after SIGNIN 12)

BUILT AND PUSHED: P1 (`b34043fa2`), P2 (`e2a7c0b72`), P3 (`4487d354e`, type fix `53ffe4efb`). PUT DOWN: nothing (no step
partly built). NOT STARTED, in order, as the start file (`docs/chair/2026-12-11/eighteenth/prompts/START-SITE-PAGE-SIGNIN-12.txt`
on `lane/chair-2026-11-08`) writes them:
1. P4, THE PICTURES, pushed ALONE, the sha to the chair at once: the pop-up in every state at 1440 x 900 and 390 x 844
   (sign in at rest, refused, link sent, create account, forgot password's three steps, each heading); the three
   addresses opening it over the landing; sign in at 1440 x 600; today's tree (`14ce9f7cb`) beside built where today has
   the state; a README in a person's words naming WHICH TREE each pane is. Look at each picture first. Tools:
   `tools/boxes.mjs pictures --dist <configured> --out <dir> --tag today|built --shots <state>@<w>x<h>,...` and the
   measure's `signin-one-container/tools/popup.mjs pictures`; the addresses' panes by a short Playwright script on the
   configured build (the stub as `e2e/signin-one-container.spec.js`'s `wireSession`).
2. P5: arms that New password's success ends within two seconds at the sign-in pop-up over the landing with its line, no
   longer signed in; that Verify's and Confirmed's "Sign in"/"Back to sign in" open it in sign in; New password's "ask
   again" opens it in forgot password. The line is built (AuthModal reads the memory flag when `address` is 'signin').
3. P6, the plan's step 4: delete `SignInPage.jsx`, `RegisterPage.jsx`, `ResetPasswordPage.jsx`; first the CHAIR'S RULING
   on the citation: `docs/chair/2026-12-08/seventeenth/words-build/parts/SIGNIN.md:23` cites `SignInPage.jsx:105`
   (another lane's record; `tests/lint/sourceCitationIntegrity.walker.test.js` reds on a new bad citation; asked of the
   chair). Then retire or rewrite the page tests of the measure's unit E (`signinSheet` page arms, `routeTitleContract`,
   `authCrossLinkContract`, `authLinkBackSpellingContract`, `authMobileReflow` 100-103, `signInNextReason`,
   `authUiShell`'s wordmark arm), each in the reader's table; `AUTH_MODE_VIEW`/`onModeChange` if no caller is left;
   the AppViews comment on the dedicated auth routes; the readers baseline entries
   (`scripts/.observed-shape-readers-baseline.json`) through their own door.
4. P7 (G2 Compendium, G3 Library, G14 Guide: each road a commit, `setAuthModalOpen(true)` in place of travelling to
   /signin, each its own arm; the map's two roads and the dossier's rung NOT built, listed). P8 (measure the mail pages'
   room under the last line first, then declare or remove it; sha and figure to the chair at once). P9 (scratch-tree
   measure only, one paragraph; `redirectTo` in `src/lib/auth.js` NOT changed).
SETUP: `npm ci`; `proofPages.mjs build --tree . --work <dir>` (about 2 minutes); the arms:
`PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test e2e/signin-one-container.spec.js --project chromium --trace
off` (29 tests, about a minute). THE BASE'S OWN REDS at `53ffe4efb`: `voiceMechanics` 2, `negativeAssertionAnchor.walker`,
`sovereigntyLightingContract.walker`, `phoneChromeFloor.census` 1 (its block now with the three rows above),
`sourceCitationIntegrity.walker` (26 citations, none this lane's), `dossierProseManifest` 3, `vendorPdfLazy` 4 (with
VERIFY_DIST). App.jsx stands at exactly 600 effective lines (its ceiling): any change there must not add a line.
THE FIELD TABLE after step 3: its page rows read `main`, now the landing; compare the pop-up's rows (`pages.modal`, its
first tab lap of 12, `presses.modal`) and what each way sends; run without the way that clicks the gone foot link.

SITE-PAGE SIGNIN 12 STOP <P4, before it>: P1, P2 and P3 BUILT (the forgot flow's first "Back to sign in" full width; Tab kept inside the pop-up; the three addresses open the pop-up over the landing); P4 to P9 not started, at the seat's context line; the chair's ruling on the SignInPage citation asked before step 4

## SITE-PAGE SIGNIN 13

`git rev-parse HEAD` at seating: **`2967f14767b9f0cd95cb722fdfd260e8df20c622`** (the expected tip, equal to the remote's).
Seat: SITE-PAGE SIGNIN 13, a builder of the eighteenth chair, this lane's one writer, from 2026-12-11 14:28 UTC. Work: the
start file `docs/chair/2026-12-11/eighteenth/prompts/START-SITE-PAGE-SIGNIN-13.txt` (on `lane/chair-2026-11-08`): P4 first,
then P5 to P9 as START-SITE-PAGE-SIGNIN-12.txt writes them, with the chair's rulings (i) to (iv). Readings under `signin13/`.

### P4: THE PICTURES (pushed alone, `9748394ba`; the sha sent to the chair at once)

21 pairs in `signin13/pictures/`, each ONE picture: TODAY on the left, BUILT on the right, full size at device scale 2,
no side over 8,000 pixels (none cut), each looked at by this seat before the push. TODAY is the lane's root `15a9dfd50`
(the merge base with `lane/fourth-join-2026-12-06`), as ruling P4 of the start file asks; the lane's earlier pictures
used other trees as today, and the README says so. BUILT is `2967f1476`. The README, in a person's words, names the tree
of each pane, what each tree lacks, and one line under each pair saying what changed.
- The three addresses at 1440 x 900 and 390 x 844: today's page WHOLE (name line, heading, deck, foot line) beside the
  pop-up over the landing. At a desk today's page is one full-page picture; at a phone the fixed bottom bar covers the
  page's foot in a full-page capture (seen, then re-taken), so today's phone pane is the window at the top and the window
  scrolled to the end, stacked; the foot lines are visible there.
- The pop-up from /about in every state at both sizes (sign in, refused, link sent, create account, forgot password's
  three steps, each heading), and sign in at 1440 x 600.
Tool: `tools/signin13Pictures.mjs --today <configured dist> --built <configured dist> --out <dir>` (builds by
`proofPages.mjs build`; the lane's stub; nothing leaves the machine). No product file, test, golden or figure touched.
Gates: none run by this seat for P4 (pictures and a docs tool only); the push hook's three gates passed.

FOR THE OWNER (P4): no visitor sees anything change from P4; it is the pictures of what P1 to P3 and the earlier steps
changed, today beside built, so the owner can read the words that leave with the three pages old beside new (listed in
SIGNIN 12's table above, unchanged by this seat).

### RESUME PLAN (after SIGNIN 13)

BUILT AND PUSHED by this seat: P4 (`9748394ba`). PUT DOWN: nothing (no step partly built). NOT STARTED: P5 to P9, at this
seat's context line (the pictures cost most of it). Follow START-SITE-PAGE-SIGNIN-13.txt and START-SITE-PAGE-SIGNIN-12.txt
on the chair's record word for word; this plan only adds what this seat learned.
1. P5 (arms only; I expect no product change, verify by the arms red first): `SetNewPasswordPage.jsx` sends `navigate('signin')`
   after a set password (line ~116) and from its "Sign in" link (~137), and `navigate('reset-password')` from "ask again"
   (~183); `VerifyEmailPage.jsx` (~64) and `ConfirmEmailPage.jsx` (~85) send `navigate('signin')`. Since P3 those
   addresses open the pop-up, so the arms in `e2e/signin-one-container.spec.js` should be green at the base; the start
   file asks for the proof, so show each arm RED by a plant (e.g. the address's mode not passed) and green at the tip.
   The success line comes from the memory flag AuthModal reads when `address` is 'signin' (`passwordSetNotice.js`).
2. P6 with rulings (i), (ii), (iv): FIRST ruling (i) as its own commit (the field table's Tab walk ends at the first
   return to its first stop and the row says it wrapped; base file not re-made); THEN ruling (iv)'s measure in a scratch
   worktree (remove the three page files, run `tests/lint/sourceCitationIntegrity.walker.test.js` through
   `scripts/gate-tail.sh`, set its red set beside the base's 26 line for line), (a) or (b) in one line to the chair; then
   the retirement table of ruling (ii) in STATE and the page tests of the measure's unit E (list in SIGNIN 12's RESUME
   PLAN step 3). App.jsx adds no line (ruling (iii)).
3. P7 and P9 as the start files write them. P8 IS NOW A MEASURE ONLY (the chair's ruling of 14:35 UTC on 2026-12-11,
   entry E-12 on the record, received by this seat by message after its close): declare no room under the last line and
   take none away (that room is the paper's, declared in the ground's files only). Measure the three mail pages on the
   tip at 1440 x 900 and 390 x 844 (the first line's top and the last line's or control's foot against the sheet's own
   box), write the figures in STATE, send them to the chair in one line, change nothing; if a room of that kind is
   already declared in a file of this lane, name the file and line in that message and leave it.
SETUP: `npm ci`; base worktree OUTSIDE the tree (`git worktree add --detach ../base 15a9dfd50` with `node_modules`
linked) only if today's pictures are needed again; `proofPages.mjs build --tree . --work <dir>` (about 2 minutes); arms:
`PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test e2e/signin-one-container.spec.js --project chromium --trace off`
through a scratch config if the runner needs it (COMMON point 5), never committed. The base's own reds: as SIGNIN 12's
RESUME PLAN lists them at `53ffe4efb` (no product file moved since).

SITE-PAGE SIGNIN 13 STOP <P5, before it>: P4 BUILT (the pictures, today beside built, pushed alone at `9748394ba`); P5 to P9 not started, at the seat's context line

## SITE-PAGE SIGNIN 14

`git rev-parse HEAD` at seating: **`569cd1fff2f44e696f7f861661ca1379ede77d87`** (the expected tip, equal to the remote's).
Seat: SITE-PAGE SIGNIN 14, a builder of the eighteenth chair, this lane's one writer, seated after the chair's read of
14:52 UTC on 2026-12-11. Work: the start file `docs/chair/2026-12-11/eighteenth/prompts/START-SITE-PAGE-SIGNIN-14.txt`
(on `lane/chair-2026-11-08`): P5 to P9 as START-SITE-PAGE-SIGNIN-12.txt writes them, with the rulings (i) to (iv) of
START-SITE-PAGE-SIGNIN-13.txt; P8 a measure only (the chair's entry E-12, point 5). Setup run by this seat: `npm ci`;
the arms through the repository's own config with `PW_CHROMIUM=/opt/pw-browsers/chromium` (the specs read it), traces
off; the spec at seating: 29 passed.

### P5: THE STAYING PAGES REACH THE SIGN-IN POP-UP (arms only; no product file)

A FINDING AT SEATING: two arms of `e2e/signin-escape-and-new-password.spec.js` (SIGNIN 9 unit 2, "accepted ..." and
"the sign-in reached any other way ...") were RED at the tip `569cd1fff`, red since step 3 (P3) and not in the lane's
list of the base's own reds: they read the line and the email field in `main#main-content`, which since step 3 holds the
landing; the line and the form stand in the pop-up. Everything else in "accepted" held at the tip (the success line, the
two seconds, no session left). P5 points their reads at the dialog: the guarantee is the same one, read where the form
now stands.

| arm | base `569cd1fff` | built | plants (source ones restored, sha256 equal: AuthModal.jsx `f9e7d2f2...`, App.jsx `fc47f6a5...`) |
|---|---|---|---|
| SIGNIN 9 unit 2 "accepted": the password set, its success line, within two seconds at /signin with no session of the reset link, and THE LINE "Your password is set. Sign in with your new password." in the pop-up in sign in ("Welcome back"), over the landing | RED (the line not found in `main`) | green | spec's own `line`: RED; spec's own `session`: RED; source `line` (the pop-up's memory flag read as false): RED; source `mount` (the pop-up not mounted at the three addresses): RED |
| SIGNIN 9 unit 2 "the sign-in reached any other way prints no such line" | RED (no email field in `main`) | green | `mount`: RED |
| /verify-email, "Go to sign in": the pop-up in sign in over the landing at /signin | green (step 3 built the road) | green | `mount`: RED |
| /confirm-email, "Go to sign in": the same | green | green | `mount`: RED |
| /set-new-password, its foot "Back to sign in": the same | green | green | `mount`: RED |
| /set-new-password with no reset session, "Send a reset link" ("ask again"): the pop-up in forgot password ("Reset your password", "Continue") at /reset-password | green | green | `mode` (the address's form not taken: `initialMode = asked`): RED; `mount`: RED |
| RULING (ii): /signin, the "Create Account" tab shows the create form (one email, two passwords, "Create account") | green | green | `mount`: RED |
| RULING (ii): /register, the "Sign In" tab shows the sign-in form | green | green | `mode`: RED; `mount`: RED |
| RULING (ii): /reset-password, "Back to sign in" shows the sign-in form | green | green | `mode`: RED; `mount`: RED |

The plants' red sets: `mode` 3 (the three marked), `line` 1, `mount` 9 of the 10 (all but the refused set, which never
reaches the sign-in). New arms: `e2e/signin-one-container.spec.js`, describe `SIGNIN 14 P5` (7 tests).
GATES BY NAME: `e2e/signin-one-container.spec.js` and `e2e/signin-escape-and-new-password.spec.js` whole: 45 passed, 1
failed, the failure `SIGNIN 12 P1 at 390` (below); `npx eslint` of the two spec files: clean. No product file changed,
so the field table, the box census and the unit gates are as at the base. No golden, snapshot or stored figure moved.
A FLAKY ARM OF THE BASE (named, not hardened; an optional follow-up): `SIGNIN 12 P1 at 390` reads the button's face while
its background colour is in a transition (received `oklab(0.9189 0.0005 0.0355)` beside `rgb(244, 234, 208)`): 1 failed
in 5 on the unchanged tip by `--repeat-each 5`, and once in the whole run above. The arm's text and the product are
untouched by P5. A cure would read the face once transitions end; not built.

THE READER'S TABLE (P5):
| test | before | after |
|---|---|---|
| `e2e/signin-escape-and-new-password.spec.js`, SIGNIN 9 unit 2 "accepted" | at /signin, the line "Your password is set. Sign in with your new password." and the email field read in `main#main-content` (the /signin page); the `line` plant removed the status lines in `main` | the same line and email field read in the dialog, which also reads "Welcome back" and stands over the landing (`main #sf-hero-title`); the `line` plant removes the status lines in the dialog. Same guarantee: the person ends at the sign-in, signed out, told the password is set |
| the same file, "the sign-in reached any other way prints no such line" | the email field read in `main` at /signin | read in the dialog at /signin; the same guarantee (no line printed) |

FOR THE OWNER (P5): no visitor sees anything change from P5. It is the proof that the pages a mail leads to still take a
person to the sign-in: after a new password is set the person is shown the sign-in pop-up over the landing with the line
that the password is set; "Go to sign in" on Verify email and Email confirmed and "Back to sign in" on New password open
the pop-up to sign in; "Send a reset link" opens it to forgot password. No word moved.

### P6, FIRST COMMIT: RULING (i), THE FIELD TABLE'S TAB WALK READS ONE LAP (the tool only; no product file, no test)

THE CHANGE (`tools/fieldTable.mjs`): the Tab walk ends at the first return to its first stop (the element itself, held
in the page), and the region's row then carries `tabWrapped: true`; a region Tab leaves ends as before. `--compare`
prints the regions that wrapped and compares the lap, not the mark (as it already left the focus mark out). The base
file `part0/fieldTable-base-1440-presses.json` is not re-made.
| arm (`signin14/fieldTable-rows-*.txt`: the rows of record of the tip's configured build `7d83f4da4` beside the base file) | old tool | new tool |
|---|---|---|
| the pop-up's Tab order (`pages.modal.tabOrder`) | DIFFER: 41 stops (laps), base 12 | EQUAL: 12 stops, `tabWrapped: true` |
| the pop-up's controls; every press in the pop-up; what each way of signing in sends; where a success leads; the three mail pages' controls and Tab order | EQUAL | EQUAL |
| the three mail pages' presses | DIFFER | DIFFER (the same three lines; see below) |
Both tools were run as scratch copies without the one way that clicks the gone foot link "Create an account" (it cannot
run since step 3; it leaves the tool in P6's commit, ruling (ii)). The mail pages' presses differ only where they read
`main`, which now holds the landing behind the pop-up: after "Back to sign in" (New password) and "Go to sign in"
(Verify, Confirmed) `main` holds no field (the fields stand in the pop-up: P5's arms), and the landing's own gallery
request and its three status chips are read in `main`. No field, name, kind, order, autocomplete or request of a form
moved. Reading: `signin14/fieldTable-tip-firstlap.json`.

THE READER'S TABLE (ruling (i)):
| tool | before | after |
|---|---|---|
| `tools/fieldTable.mjs`, the Tab walk | Tab until the focus leaves the region (40 presses at most); the pop-up since P2 gave 41 stops | Tab until the focus leaves the region OR returns to its first stop: one lap, marked `tabWrapped`; the comparison of record is the lap |

### RULING (iv)'S MEASURE: (a)

In a scratch worktree of `7d83f4da4` (outside the tree) the three page files were removed, and
`tests/lint/sourceCitationIntegrity.walker.test.js` was run through `gate-tail.sh` there and on the base. Each red: one
arm, ARM 2 ("no NEW past-EOF citation in a live document"), with the same 26 rows, EQUAL LINE FOR LINE
(`signin14/citation-arm2-base.txt` beside `signin14/citation-arm2-without-the-three-pages.txt`, both out of the tree since SIGNIN 16 unit 2: read at `23daff479e`); none names the three
pages (the walker reads a citation of a removed file as removed, not as past its end); ARM 2's only-shrinks control
green on both, so no baselined row clears and none is deleted. (a): P6 is built. Sent to the chair in one line.

### P6: THE PLAN'S STEP 4, THE THREE PAGE FILES GO (`8339410f5`, its arm and STATE in the commit after)

THE CHANGE. Deleted: `src/components/auth/SignInPage.jsx`, `RegisterPage.jsx`, `ResetPasswordPage.jsx` (unrendered since
step 3; no file in `src` imported them since step 3). `src/AppViews.jsx`: its comment on the auth routes (three lines
for three, so no citation of the file moves). `AuthPanel.jsx` UNTOUCHED: `AUTH_MODE_VIEW` and `onModeChange` have no
product caller left; the plan says they "may go"; named below as an optional follow-up, not built. `src/App.jsx`
untouched (ruling (iii)). The field table tool loses the way that pressed the gone foot link (ruling (ii)). One dated line
at the foot of `words-build/parts/SIGNIN.md` (ruling (iv) (a)), in this seat's name: the only touch on another lane's
record. `scripts/.observed-shape-readers-baseline.json` NOT changed: its door (`--write`, from a clean committed tree,
run in a scratch worktree of `8339410f5`) REFUSES on the base's own red (`src/store/settlementContentRuntime.js`,
`useCustomContent on config` 2 reads beside a ceiling of 1; red on the clean base `23daff479` too; not this lane's),
and the file says never to hand-edit it. Its rows for the three files are inert (a row for an absent file raises nothing:
the gate's output is the same on both trees). FOR THE JOINER: those rows (lines 3694, 3701, 3722, 22733, 22740, 22761,
41646, 41653, 41674 at `8339410f5`) fall away at the first `--write` the door accepts.

| arm | base (`23daff479`, the pages on disk) | built | plant |
|---|---|---|---|
| THE FIELD TABLE, whole (`tools/fieldTable.mjs --compare`, the P5 tip's table beside P6's, both by the tool of ruling (i) and (ii)) | (the base's own table) | `EQUAL (2249 lines)`, the pop-up's walk one lap in both (`signin14/fieldTable-compare-p6.txt`): nothing a visitor meets moved | |
| the rows of record against the base file (`signin14/fieldTable-rows-p6.txt`) | | the pop-up's controls, its lap, its presses, what each way sends, where a success leads, the mail pages' controls: EQUAL; the mail pages' presses as in ruling (i)'s table (they read `main`) | |
| the six page tests AS THEY STOOD, on a tree without the three files (a scratch worktree) | | RED: 6 files of 6 fail (the imports are gone) | |
| the six REWRITTEN (below), with `authUiShell` and `campaignRuntimeRouteGate` | green, the pages on disk or not | green: 8 files, 46 tests | `address` (the pop-up ignores its address, source): RED 3 (`routeTitleContract`, `authMobileReflow`'s subtitle, `authLinkBackSpellingContract`'s reset); `atSignIn` false (source): RED 1 (`signInNextReason`'s guarded line); each restored, AuthModal.jsx sha256 `f9e7d2f2...` equal |
| RULING (ii), THE LAST WAYS WITH NO ARM (1): /register in the pop-up, a sign-up answered with an account awaiting its mail (no session) reaches "check your inbox", and its "Back to sign in" shows the sign-in form (`SIGNIN 14 P6` in `e2e/signin-one-container.spec.js`) | green (the step is the pop-up's since step 3) | green | the step's "Back to sign in" made inert (source, `AuthPanel.jsx`): RED (stays "Create your account"); restored, sha256 `6ed5ed56...` equal; `mount`: RED |
| RULING (ii) (2): /reset-password in the pop-up, forgot password walked to its sent step (the recovery service answered from fixed data), whose "Back to sign in" shows the sign-in form | green | green | forgot password's `onBackToSignIn` made inert (source, `AuthPanel.jsx`): RED (stays "Reset your password"); restored, sha256 `6ed5ed56...` equal; `mount`: RED, App.jsx sha256 `fc47f6a5...` equal |

GATES BY NAME (78 files: every test naming AppViews, AuthModal, `components/auth/`, routeClosure, pageBackgrounds or
resolveViewBackground, with `routes`, `phoneBarOrder.walker`, `sourceCitationIntegrity.walker` and the walkers): 9 failed
802 passed 8 skipped: the base's own nine (`voiceMechanics` 2, `negativeAssertionAnchor.walker`,
`sovereigntyLightingContract.walker`, `phoneChromeFloor.census` 1, `sourceCitationIntegrity.walker` ARM 2,
`dossierProseManifest` 3). The four walkers that read the test corpus or the routes (`phoneChromeFloor.census`,
`voiceMechanics`, `negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`) print the SAME output on the
clean base worktree, line for line. `npx eslint` of every changed file: clean. The browser specs (both files): 45 passed,
1 failed, the base's flake `SIGNIN 12 P1 at 390` (oklab mid-transition, as in P5); P6's two arms: 2 passed. No
golden, snapshot or stored figure moved; no baseline grown; no census row re-recorded.

RULING (ii)'S TABLE: EVERY RETIRED ROW AND EVERY RETIRED WAY IN, BESIDE WHAT NOW HOLDS THE SAME GUARANTEE.
| retired | what it held | now held by |
|---|---|---|
| field table `pages.signin` (controls, Tab order in `main`) | the sign-in form's fields, kinds, names, autocomplete, order | `pages.modal` (the pop-up in sign in: controls EQUAL, its first lap EQUAL) and SIGNIN 12 step 3's arm (at /signin the pop-up in sign in, its fields) |
| field table `pages.register` | the create form's fields | `presses.modal`'s "Create Account" row (fields after the press: email, two passwords) and step 3's arm at /register; P5's arm "/signin, the Create Account tab" |
| field table `pages.reset-password` | forgot password's first step | `presses.modal`'s "Forgot password?" row and step 3's arm at /reset-password ("Continue", no password field) |
| field table `presses.signin`, `presses.register`, `presses.reset-password` | each press on the three pages: what it sends, where it lands, the fields after | `presses.modal` (every press in the pop-up: EQUAL), `signinWays` (what each way of signing in sends: EQUAL), `signinLeads` (EQUAL), and the arms named in the rows below |
| `signinWays` notes read in `main` | the refused line after a refused sign-in | the refused line in the pop-up: SIGNIN 9 unit 1 "from the refused sign-in, its error line shown"; what each way sends: `signinWays` EQUAL |
| `signinWays.create-account` (the tool's press of /signin's foot "Create an account"), road G8 | /signin reaches the create form | P5's arm: at /signin the "Create Account" tab shows the create form |
| road G9, /signin's "Forgot password?" travelling to /reset-password | sign in reaches forgot password | `presses.modal`'s "Forgot password?" row (fields after: email; in place, as the plan rules); SIGNIN 12 P1 and SIGNIN 11 unit 0 arms (forgot password in the pop-up) |
| road G10, /register's foot "Sign in" | register reaches the sign-in form | P5's arm: at /register the "Sign In" tab shows the sign-in form |
| road G10, /register's "check your inbox" step's "Back to sign in" | that step reaches the sign-in form | P6's first arm above (no arm pressed it before; added here) |
| road G11, /reset-password's foot "Back to sign in" and the flow's own (email step, sent step) | forgot password reaches the sign-in form | P5's arm: at /reset-password the email step's "Back to sign in" shows the sign-in form; P6's second arm: the sent step's "Back to sign in" does the same (no arm pressed it before: `forgotPasswordFlow` never presses it; added here) |
| road G12 and G13 (New password's "Back to sign in" and "Send a reset link"; Verify's and Confirmed's "Go to sign in") | the mail pages reach the sign-in and forgot password | P5's four arms (the pop-up in its form at the address) |
| /signin?next=<guarded>, the refusal line on the page | the reason travels with the destination | `signInNextReason` (rewritten: the pop-up at /signin) and step 3's arm `/signin?next=%2Faccount` |
| `signinSheet`'s three page describes (the reading sheet, the plate of each page) | no band, card, corner, shadow, gradient or inline size on each form | the pop-up's describe: sign in, create account, forgot password's email step, AND (rewritten from /reset-password's arm) its question and close |
| `signinSheet`'s floor arms on /signin, /register and /reset-password's steps | every action at 14 px or more | the same arms read in the pop-up: sign in, create account, forgot password's email step, question and sent notice |
| `routeTitleContract` on the three pages | each tab titled by its heading ("Sign in" by function) | the same test with the pop-up mounted at the address: the tab's title and the pop-up's band heading |
| `authMobileReflow` "/signin and /register each print their subtitle once" | no doubled subtitle | the same, read in the pop-up at /signin and /register |
| `authLinkBackSpellingContract` "reset prints its ways back in one spelling" | "Back to sign in", sentence case | the same, read in the pop-up at /reset-password |
| `authCrossLinkContract`'s two page arms (the feet's links in the body's ink) | the feet's two links readable | RETIRED WITH THE FEET (the words left: SIGNIN 12's table, the owner's veto); the move they offered is held by P5's tab arms; the footer link's own arm stays (New password's foot) |
| the pages' name line ("SettlementForge", a link home) | a way home from a page with no header | RETIRED WITH THE PAGES: the landing behind the pop-up carries the site's header; `authUiShell` still holds `AuthPageShell`'s wordmark, which no page renders now (named below) |
No retired way is left without an arm or a row.

THE READER'S TABLE (P6), every test whose text was edited:
| test | before | after |
|---|---|---|
| `tests/design/signinSheet.test.jsx` | three describes rendered /signin, /register, /reset-password (root `.sg`, reading sheet, h1, deck, plate; reset's question and close); the floor arms rendered SignInPage, RegisterPage and ResetPasswordPage | the three describes retired (one comment says where each guarantee went); reset's phases read in `<AuthModal initialMode="reset">`; the floor arms read the pop-up in sign in, create account and forgot password's three steps. Same guarantees on the one container left; the pages' h1 and deck left with the pages |
| `tests/ui/routeTitleContract.test.jsx` | register, reset and sign in rendered as pages, title read beside the page's h1 | rendered as App mounts the address (its head, then the pop-up given `address`), title read beside the pop-up's band heading; the same titles |
| `tests/components/signInNextReason.test.jsx` | the line read on the /signin page | the line read in the pop-up at /signin; the same four arms and controls |
| `tests/ui/authMobileReflow.test.jsx` | the subtitle counted on the two pages | counted in the pop-up at the two addresses |
| `tests/ui/authLinkBackSpellingContract.test.jsx` | reset's ways back read on the page | read in the pop-up at /reset-password |
| `tests/ui/authCrossLinkContract.test.jsx` | the footer link's arm and the two pages' foot links | the footer link's arm alone; the two page arms retired (a comment says where the move is held) |
| `e2e/signin-one-container.spec.js` | (P5's arms) | two arms added: the "check your inbox" step's "Back to sign in"; forgot password's sent step's "Back to sign in" |
| `tools/fieldTable.mjs` | the way `create-account` pressed /signin's foot link | that way removed, a comment in its place |

OPTIONAL FOLLOW-UPS (named, not built): `AUTH_MODE_VIEW` and `onModeChange` in `AuthPanel.jsx` and its header comment on
the "dedicated pages" (no product caller left); `AuthPageShell` in `authUI.jsx` and `authUiShell`'s wordmark arms (no page
renders the shell now); the readers baseline's rows for the three files (at the door's first accepted re-freeze); the
flaky face read of `SIGNIN 12 P1 at 390`.

FOR THE OWNER (P6): no visitor sees anything change from P6. The three old pages were already out of sight (the addresses
open the pop-up since step 3); their files are now gone, and the tests that read them read the pop-up instead. No word
moved.

### THE FLAKE OF SIGNIN 12'S P1 AT 390, CURED (the chair's ruling E-16 point 6; test only, a commit of its own)

THE CHANGE (`e2e/signin-one-container.spec.js`, `boxOf` only): the button's face is read once its own transitions have
ended (`el.getAnimations()`, each `finished` awaited in the page), never by a sleep. No product file.
| arm | before (`f98208481`) | after | plant `narrow` (the arm's own) |
|---|---|---|---|
| `SIGNIN 12 P1 at 390` | 1 failed in 5 by `--repeat-each 5` (received `oklab(...)` mid-transition), and once in each whole run of P5 and P6 | 25 passed of 25 by `--repeat-each 25`; the spec whole 38 passed | RED, 2 of 2 (P1 at 1440 and at 390) |
The other arms that read a face through `boxOf` (SIGNIN 10 unit A, SIGNIN 11 unit 0) are green in the whole run. Lint
clean. THE READER'S TABLE: `boxOf` read the face at once, and now reads it after the button's own transitions end; the
same guarantee (a plain button's face, not gold).

### RESUME PLAN (after SIGNIN 14)

BUILT AND PUSHED by this seat: P5 (`7d83f4da4`); P6 (`23daff479` ruling (i)'s tool, `8339410f5` the three page files,
`f98208481` ruling (ii)'s last arms and STATE); the flake's cure (`8bb9a9956`, the chair's ruling E-16 point 6). PUT
DOWN: nothing (no step partly built). NOT STARTED: P7, P8, P9, at this seat's context line (P7's three roads, each with
its arm and plants, could not be pushed whole inside it). Follow START-SITE-PAGE-SIGNIN-12.txt's P7 to P9 word for word,
with START-SITE-PAGE-SIGNIN-14.txt's change to P8 (a measure only) and the chair's entries E-12 point 5, E-16 point 6 and
E-19 point 4 on the record; this plan only adds what this seat learned.
1. P7, A ROAD A COMMIT, EACH ITS OWN ARM (red first at its base: the road travels to the address and the reader loses the
   page; green: the pop-up opens over the page the reader is on, the address unchanged; plant: the road restored):
   - G2, the Compendium: `src/components/compendium/CustomContentGate.jsx:68`, `navigate('signin')`. The store's
     `setAuthModalOpen(true)` (`src/store/uiSlice.js:74`) opens the pop-up in sign in, the form the road reaches today.
   - G3, the Library: `src/components/SettlementsPanel.jsx:775` passes `onSignIn={() => onNavigate?.('signin')}` to
     `SaveQuotaMeter` (`src/components/settlements/SaveQuotaMeter.jsx:133` calls it). Change the one call.
   - G14, the Guide: `src/components/howto/LivingWorldTab.jsx:53` (`saves: 'register'`) and `:85`. A FINDING FOR THE
     CHAIR BEFORE IT IS BUILT: `setAuthModalOpen` takes a boolean only, and a pop-up opened by a button always opens in
     sign in (`App.jsx:886` mounts `AuthModal` with no `initialMode` unless the view is an address). This road reaches
     CREATE ACCOUNT today; opening the pop-up in place would reach sign in, which is the start file's STOP ("a way in no
     longer reaches its form"). Ask the chair: a mode carried by the store (a field of `uiSlice`, not persisted, and a
     line in `App.jsx`, which stands at its ceiling, ruling (iii)), or the road left as it is. Build G2 and G3 first.
   - NOT BUILT, listed in STATE with their files and the reason (the start file): the map's two roads (G4
     `SettlementPalette.jsx:176` to `RealmLockedGate.jsx:160`; G5 `useRealmInspector.js:268`), the map tabled by the
     owner; the dossier's rung (G6 `BuyThisDossier.jsx:131` from `DossierActionBand.jsx:79` and
     `SettlementDetailActions.jsx:83`), the dossier's directories in no file list of the rebuild.
   - In a page file another lane rebuilds, change the one call and nothing else; list the lines in STATE for the joiner.
2. P8, A MEASURE ONLY: the three mail pages (/set-new-password, /verify-email, /confirm-email) on the tip at 1440 x 900
   and 390 x 844: the first line's top and the last line's or control's foot against the sheet's own box; figures in
   STATE; one line to the chair; change nothing; name any file and line of this lane that already declares such a room.
   The configured build (`proofPages.mjs build`) serves them; on it /set-new-password shows its no-session phase.
3. P9, a scratch-tree measure only, one paragraph to the chair; `redirectTo` in `src/lib/auth.js` (line 171 at the
   measure's read) is NOT changed.
THE COMPARISON OF RECORD at each step's tip (E-19 point 4): (a) the field table against the base file, the same rows as
`signin14/fieldTable-rows-new-tool.txt` (three DIFFER: the mail pages' presses), no other; (b) against
`signin14/fieldTable-p6.json` (EQUAL WHOLE to `fieldTable-tip-firstlap.json`), EQUAL WHOLE. A NOT EQUAL in (b) goes to the
chair with its lines before the step is pushed.
SETUP: `npm ci`; the clone may be shallow: `git fetch --unshallow origin lane/site-page-signin-2026-12-08` before the
readers ratchet (`scripts/check-observed-shape-readers.mjs` reads history); `proofPages.mjs build --tree . --work <dir>`
(about 2 minutes); the field table (`tools/fieldTable.mjs --dist <dir>/configured`) about 10 minutes, in the background;
the arms: `PW_CHROMIUM=/opt/pw-browsers/chromium sh scripts/gate-tail.sh npx playwright test
e2e/signin-one-container.spec.js e2e/signin-escape-and-new-password.spec.js --project chromium --trace off` (48 tests,
about 90 seconds; the repository's own config, the specs read `PW_CHROMIUM`). THE BASE'S OWN REDS at `8bb9a9956`:
`voiceMechanics` 2, `negativeAssertionAnchor.walker`, `sovereigntyLightingContract.walker`, `phoneChromeFloor.census` 1
(its block with the three address rows of SIGNIN 12), `sourceCitationIntegrity.walker` ARM 2 (26 rows, all in the words
lane's `parts/ABOUT.md`), `dossierProseManifest` 3, `vendorPdfLazy` 4 (with VERIFY_DIST), the readers ratchet
(`settlementContentRuntime.js`). App.jsx at exactly its 600-line ceiling.

SITE-PAGE SIGNIN 14 STOP <P7, before it>: P5 and P6 BUILT (the arms that the mail pages and the pop-up's own controls reach the pop-up in its form; the three page files gone with their tests rewritten to the pop-up and nothing a visitor meets moved), the P1 arm's flake cured; P7 to P9 not started, at the seat's context line; G14's mode asked of the chair in the RESUME PLAN

## SITE-PAGE SIGNIN 15

`git rev-parse HEAD` at seating: **`b207fd3d44a092fc8127ed490588dd12c8db3b06`** (the expected tip, equal to the remote's, read
by name after the fast-forward). Seat: SITE-PAGE SIGNIN 15, a builder of the eighteenth chair, this lane's one writer,
seated at 16:21 UTC on 2026-12-11. Work: the start file `docs/chair/2026-12-11/eighteenth/prompts/START-SITE-PAGE-SIGNIN-15.txt`
(on `lane/chair-2026-11-08`): P7 (the three roads; G14 as the chair's entry E-24 point 4 rules it; the openers' measure;
two pictures), P8 a measure only, P9 a scratch-tree measure only. Setup run by this seat: `npm ci`; `git fetch --unshallow`;
the browser arms through the repository's own config with `PW_CHROMIUM=/opt/pw-browsers/chromium`, traces off; the field
table on a scratch worktree of each pushed commit (`proofPages.mjs build`, then `fieldTable.mjs --dist <work>/configured`).

### P7 G2: THE COMPENDIUM'S "SIGN IN" OPENS THE POP-UP WHERE THE READER IS (`a6cbe3da9`)

A FINDING AT THE MEASURE: the road (`CustomContentUpsell`'s anonymous "Sign in",
`src/components/compendium/CustomContentGate.jsx`) stands only inside `CustomContentManager`, which the Compendium renders
on its custom section only while the Custom Content door is open (`CompendiumPanel.jsx`, `doorClosed(DOOR.CUSTOM_CONTENT)`
shows "under development" in its place at every width). NO VISITOR REACHES IT in this release, so no browser arm can press
it without opening a closed feature (COMMON point 10). Its arm is a component arm; the road is built so that it is right
when the door opens. THE CHANGE (two lines): the store's opener selected (`useStore(s => s.setAuthModalOpen)`), and the
button's `onClick` from `navigate('signin')` to `setAuthModalOpen(true)` (sign in, the form the road reached).
| arm | base `b207fd3d4` | built | plant `road` (the road restored: `navigate('signin')`; restored, sha256 equal) |
|---|---|---|---|
| `tests/components/signinRoadsInPlace.test.jsx` "an anonymous reader's Sign in opens the pop-up in sign in and travels nowhere" | RED (`expected [ [ 'signin' ] ] to deeply equal []`: the road travelled) | green | RED (the same line) |
GATES BY NAME: the arm with every test that names the file (`launchLock.upsells`, `compendiumPanel.smoke`,
`launchPillHostWrap.walker`): 4 files, 29 tests, green; `npx eslint` of the two files: clean.
THE COMPARISON OF RECORD at `a6cbe3da9` (E-19 point 4), the configured build of a scratch worktree of the commit:
(b) `--compare signin14/fieldTable-p6.json signin15/fieldTable-g2.json`: **EQUAL (2249 lines)**, the pop-up's walk one
lap in both. (a) the rows against the base file, `signin15/fieldTable-rows-g2.txt`, by `tools/fieldTableRows.mjs` (this
seat's: each section of the two tables through the tool's own `--compare`): the pop-up's controls, its lap, its presses,
where a success leads, the mail pages' controls: EQUAL; the mail pages' three presses: DIFFER (the ruled three). ONE
LINE READ DIFFERENTLY FROM THE RECORD: by this seat's method `signinWays` reads DIFFER against the base file, and it reads
DIFFER in the same way for SIGNIN 14's own reading `fieldTable-p6.json` (whose record, `fieldTable-rows-p6.txt`, says
EQUAL by a method not left in the tree): the base holds the way `create-account` that ruling (ii) retired, and its notes
were read in `main`. So the method, not the build, is what differs; (b), EQUAL WHOLE to P6's reading, is the line that
says nothing moved.
FOR THE OWNER (G2): nothing a visitor meets changes in this release (the card is behind the closed door). When the door
opens: old, "Sign in" on the custom content card took the reader to the landing with the pop-up over it, and a sign-in
there went on to /create; new, the pop-up opens over the Compendium, and closing it or signing in leaves the reader there.
FOR THE JOINER (G2): `src/components/compendium/CustomContentGate.jsx`, one line added (`const setAuthModalOpen =
useStore(s => s.setAuthModalOpen);`) and one changed (the anonymous "Sign in" button's `onClick`).

### P7 G3: THE LIBRARY'S "SIGN IN" OPENS THE POP-UP OVER THE LIBRARY (`5f1977c50`)

THE CHANGE (`src/components/SettlementsPanel.jsx`, a page file: one line added, one changed): the store's opener selected
(`const setAuthModalOpen = useStore(s => s.setAuthModalOpen);`), and the `onSignIn` handed to `SaveQuotaMeter` from
`() => onNavigate?.('signin')` to `() => setAuthModalOpen(true)` (sign in, the form the road reached). `SaveQuotaMeter.jsx`
untouched (it shows "Sign in" to an anonymous reader only).
| arm (`e2e/signin-one-container.spec.js`, describe `SIGNIN 15 P7 G3`) | base `697432a61` | built | plant `road` (`onNavigate?.('signin')` restored; restored, sha256 equal) |
|---|---|---|---|
| at 1440: the pop-up in sign in ("Welcome back", its password field and "Forgot password?") over the Library, the address /settlements, no landing under it; closed by Close, the reader still in the Library | RED (`the address stays the Library's`: received /signin) | green | RED |
| the same at 390 | RED (received /signin) | green | RED |
| a password sign-in made in that pop-up (answered from fixed data with a made-up session) leaves the reader at /settlements | RED (received /create) | green | RED |
GATES BY NAME: the three arms; every test file that names `SettlementsPanel` or `SaveQuotaMeter` (45 files, 556 passed, 14
skipped, none failed); `npx eslint` of the file: clean.
FOR THE OWNER (G3), old beside new. OLD: in the Library, "Sign in" on the strip "Sign in free to save up to 3 settlements"
took the reader to the landing with the pop-up over it (the address /signin); closing it left them on the landing (/home);
signing in sent them to /create. NEW: the pop-up opens over the Library (the address stays /settlements); closing it or
signing in leaves them in the Library. No word moved.
FOR THE JOINER (G3): `src/components/SettlementsPanel.jsx`, the line `const setAuthModalOpen = useStore(s =>
s.setAuthModalOpen);` added after `setGoodsToggles`'s, and the `onSignIn` of `<SaveQuotaMeter>` changed; nothing else.
THE COMPARISON OF RECORD at `5f1977c50`: (b) against `signin14/fieldTable-p6.json`: **EQUAL (2249 lines)**
(`signin15/fieldTable-g3.json`); (a) `signin15/fieldTable-rows-g3.txt`: the same rows as G2's, line for line (the ruled
three DIFFER, and `signinWays` as said under G2).

### P7 G14: THE GUIDE'S "CREATE A FREE ACCOUNT" OPENS THE POP-UP IN CREATE ACCOUNT OVER THE GUIDE (`aad3dc384`; the chair's ruling E-24 point 4)

MEASURED FIRST: the store's opener took a boolean only, and `App.jsx` mounts the pop-up with no form unless the view is a
sign-in address, so a button could open sign in only. The cheapest way that meets (a) to (e): the form asked for is held
in the store beside the open flag, set by the same opener and cleared by it on every close; the pop-up reads it from the
store itself. THE CHANGE, three files:
- `src/store/uiSlice.js` (the shared slice): one field `authModalForm: null` beside `authModalOpen` (with a three-line
  comment), and `setAuthModalOpen(open, form = null)` sets `state.authModalForm = (open && form) || null` beside the flag.
  So a close (`setAuthModalOpen(false)`, the only way any close reaches the store) forgets it, and an opening that asks for
  no form holds none. No new action (the operation registry's row for `setAuthModalOpen` stands as it is).
- `src/components/AuthModal.jsx`: it selects `authModalForm` from the store; its form is the address's own first, then an
  `initialMode` prop, then the form asked for, then sign in (the prop's default `'signin'` moved into that chain).
- `src/components/howto/LivingWorldTab.jsx` (a page file): the ladder selects the store's opener, and the rung whose road
  was `'register'` calls `setAuthModalOpen(true, SIGNIN_ADDRESS_MODE.register)` (the form that address shows, `'signup'`);
  the other rungs travel as before. Two imports added (`useStore`, `SIGNIN_ADDRESS_MODE`).
`src/App.jsx`: NO LINE added, changed or packed (its diff is empty; ruling (iii)).
(d) NOTHING IS STORED: the persist's allowlist (`partializeStoreState`, `src/store/persistProjection.js`) names its keys
one by one and is untouched; the new field is in no persisted shape. Shown three ways: the unit arm (d) (the projection of
a store holding the open flag and `'signup'` carries neither key and no `signup`); the browser arm (d) (with the pop-up open
in create account, no value in local or session storage names it); and every census of what is stored green and unmoved
(`decreeRegistryPersistence`'s `PERSISTED_STORE_KEYS`, `lifecycleRoundTrip`'s persist-shape walker, `persistMerge`, among
the 70 files below). No browser storage key added.
| arm | base `ccbf15019` | built | plants (restored, sha256 equal) |
|---|---|---|---|
| e2e (a) at 1440: pressed, the pop-up in create account ("Create your account", two password fields, "Create account") over the Guide, the address /about/guide, no landing under it | RED (address /register) | green | `dropped` (the form asked ignored): RED |
| e2e (a) at 390: the same | RED (/register) | green | `dropped`: RED |
| e2e (a) closed by Close, by Escape, by the dim ground: still /about/guide, the scroll where it was (within 2 px), the focus back on the button (the trap's own restore) | RED 3 (closes land /home) | green 3 | `dropped`: RED 3 |
| e2e (b) after the close (Escape), the header's sign-in button opens sign in ("Welcome back") | RED (/home) | green | `sticks` (a close keeps the form): RED (the header's button opens create account); `dropped`: RED |
| e2e (c) after the road and its close, the address /reset-password (travelled in the page) shows forgot password | green (the address holds its form) | green | `dropped`: RED (it waits on create account first) |
| e2e (d) no stored value names the form | green | green | `dropped`: RED (as (c)) |
| unit `tests/ui/authModalAskedForm.test.jsx` (b): an opening holds its form, a close forgets it, an opening asking none holds none | RED (the store held no form) | green | `sticks`: RED |
| unit: the pop-up opened with the form asked shows it, with none sign in | RED | green | `sticks`: RED |
| unit (c): at /reset-password and /signin the address's form, whatever was asked | green | green | `over` (the form asked put before the address's): RED |
| unit (d): the persist's projection carries neither key | green | green | |
The plants' red sets: `dropped` 8 of the 8 G14 browser arms; `sticks` 1 browser arm ((b)) and 2 unit arms; `over` 1 unit arm.
GATES BY NAME: the browser describes `SIGNIN 15 P7` whole, 11 passed; every test file that names `AuthModal`,
`LivingWorldTab`, `HowToUse`, `uiSlice`, the open flag or its opener, `operationRegistry`, `persistProjection` or
`partializeStoreState` (70 files): 834 passed, 28 skipped, 1 failed: `sourceCitationIntegrity.walker` ARM 2, the base's own,
its rows EQUAL line for line to the same walker's on the base tree (78 rows: the 26 of the words lane's `parts/ABOUT.md`
and 52 that cite past the end of the About files from SIGNIN 14's own recorded walker output,
`signin14/citation-arm2-base.txt` and `citation-arm2-without-the-three-pages.txt`, in the tree from `23daff479` until SIGNIN 16 unit 2 took them out (read at that commit): a
finding for the joiner, not built on); the readers ratchet (`check-observed-shape-readers.mjs`): its output EQUAL on the
base tree and the tip (the base's own red, `settlementContentRuntime.js`); `npx eslint` of the five files: clean.
A FINDING, LISTED NOT CHANGED (the chair's to rule): A SIGNED-IN MEMBER pressing the same rung. Measured by a scratch arm
(never committed) with a made-up session: TODAY the road travels to /register and the member is sent on to /create (no
pop-up). BUILT, nothing happens: the pop-up is mounted for an anonymous visitor only (`App.jsx`), so the press sets the flag
and the form and shows nothing; the member stays on the Guide. The flag and the form then stay set until a close, so a
member who later signs out in the same visit would meet the pop-up in create account at once. The same holds today for the
flag alone (the pricing card's opener can set it for a member: `App.jsx`'s comment calls it "a no-op"); this road now adds
the form to it.

THE READERS OF THE OPEN FLAG IN `src` (a search for `authModalOpen`, `setAuthModalOpen` and `authModalForm`), as left:
| file:line | what it does with it |
|---|---|
| `src/store/uiSlice.js` | holds `authModalOpen` (false) and `authModalForm` (null); `setAuthModalOpen(open, form)` sets both, a close clearing the form |
| `src/App.jsx:158` | READS the flag: the pop-up mounts when it is set or the view is a sign-in address, for an anonymous visitor only |
| `src/App.jsx:159, 646, 801, 889` | selects the opener; the header's "Sign In" opens (no form); hands the opener to `AppViews`; the pop-up's close calls `setAuthModalOpen(false)` (the flag down, the form forgotten) |
| `src/AppViews.jsx:163, 170, 232` | openers with no form: the Create page's, the landing's, the dossier purchase page's (after travelling to /create) |
| `src/components/pricing/PricingMomentCard.jsx:121` | an opener with no form ("Sign in to unlock") |
| `src/components/compendium/CustomContentGate.jsx` (G2), `src/components/SettlementsPanel.jsx` (G3) | openers with no form, in place |
| `src/components/howto/LivingWorldTab.jsx` (G14) | the one opener that asks a form: create account |
| `src/components/AuthModal.jsx` | READS `authModalForm` (not the flag) for its first form, after the address's own |
| `src/store/operationRegistry.js:537` | registers `setAuthModalOpen` as a transient UI flag, out of the persist; unchanged |
Only `App.jsx` reads the flag's value; only `AuthModal.jsx` reads the form.

FOR THE OWNER (G14), old beside new. OLD: on the Guide, under "The living world", "Create a free account" took the reader
to the landing with the pop-up over it in create account (the address /register); closing it left them on the landing at
/home; an account made there sent them on to /create. NEW: the pop-up opens over the Guide, in create account, the address
unchanged; closing it (Close, Escape, a click on the dim ground) leaves them on the Guide where they were, the focus on the
button; a sign-in made in it closes it and leaves them on the Guide (the success road of every pop-up opened by a
button, measured on the Library's road under G3); a new account asks them to check their inbox, in the pop-up, as today. Any later "Sign In" opens sign in, as before. No
word moved. FOR A SIGNED-IN MEMBER the same button now does nothing visible (today it went to /create): the finding above.

FOR THE JOINER (G14): `src/store/uiSlice.js` (shared): the field `authModalForm: null` with its comment after
`authModalOpen: false,`, and the body and comment of `setAuthModalOpen`. `src/components/howto/LivingWorldTab.jsx`: two
imports after `navigate`'s, three lines (a comment and the opener's selector) after `ctaTargetFor`, and the rung button's
`onClick`. `src/components/AuthModal.jsx` (this lane's file): one import, four comment lines, the signature's default, two
lines of the form's chain.
THE COMPARISON OF RECORD at `aad3dc384`: (b) against `signin14/fieldTable-p6.json`: **EQUAL (2249 lines)**
(`signin15/fieldTable-g14.json`): the pop-up the table opens (the header's "Sign In") and everything it presses are as at P6;
(a) `signin15/fieldTable-rows-g14.txt`: the same rows as G2's and G3's, line for line.

### P7's LAST PART, A MEASURE ONLY: EVERY OPENER OF THE POP-UP IN `src`, AT THIS SEAT'S TIP

The pop-up (`AuthModal`) is mounted in `src/App.jsx` alone; it shows for an anonymous visitor when the store's open flag is
set or the view is one of the three sign-in addresses. An opener by the flag asks for no form and reaches SIGN IN, except
the Guide's rung (G14). A member meets no pop-up (the mount is anon only); at an address a member is sent on to `next` or
/create. "Mismatch" = the button's words promise a new account and it reaches sign in: LISTED, NOT CHANGED; the chair rules.
| # | opening call | words on the button | page; shown when | how | form reached | mismatch |
|---|---|---|---|---|---|---|
| 1 | `App.jsx:417` (the auth guard) | none (an address typed, or the Terms' "Account page" link) | /account; anon | travels to `/signin?next=/account` | sign in | no |
| 2 | `App.jsx:646` to `AccountMenu.jsx:306` | "Sign In" | the header, every page; anon | flag, in place | sign in | no |
| 3 | `AppViews.jsx:163` to `GenerateWizard.jsx:466` (a refusal's action) | "Sign in" | /create; a refusal raised at the wizard | flag | sign in | no |
| 4 | `AppViews.jsx:163` to `WizardEmptyState` to `HomeHero.jsx:465` | "Create free account →" | /create's empty state; anon at the cap | flag | sign in | **YES** |
| 5 | the same to `HomeHero.jsx:471` to `AnonTierTeaser.jsx:122` (one per tier card, under "What a free account unlocks") | "Sign in (free)" | /create's empty state; anon at the cap | flag | sign in | no |
| 6 | the same to `HomeHero.jsx:541` (the footnote) | "Sign in" | /create's empty state; anon | flag | sign in | no |
| 7 | `AppViews.jsx:163` to `GenerateWizard.jsx:600` to `SaveToLibraryButton.jsx:106` | "Save this {tier}. Free account →" | /create after a generation; anon (cannot save) | flag | sign in | **YES** |
| 8 | `AppViews.jsx:170` to `HomeLanding.jsx:159` | "Sign in" | /home (and under the pop-up at the three addresses); anon | flag | sign in | no |
| 9 | `AppViews.jsx:232` to `SingleDossierSuccessPage.jsx:233` | "Create a free account" | /checkout/success, after a one-time purchase (purchases closed this release) | travels to /create, then flag | sign in | **YES** |
| 10 | `pricing/PricingMomentCard.jsx:121` | "Sign in to unlock" | any page; anon and a non-slate moment | flag | sign in | no |
| 11 | `SettlementsPanel.jsx:775` (G3) to `SaveQuotaMeter.jsx:133` | "Sign in" | /settlements; anon | flag, in place (G3) | sign in | no |
| 12 | `howto/LivingWorldTab.jsx` ValueLadder (G14) | "Create a free account" | /about/guide; every tier (a member: nothing opens) | flag asking create account, in place (G14) | create account | no |
| 13 | `founders/RequestChairLetter.jsx:110` (`href /signin?next=/founders`) | "Sign in to write a letter" | /founders; anon, letterbox open | a full load of /signin | sign in | no |
| 14 | `auth/VerifyEmailPage.jsx:64` | "Go to sign in" | /verify-email; link failed | travels to /signin | sign in | no |
| 15 | `auth/ConfirmEmailPage.jsx:85` | "Go to sign in" | /confirm-email; failed | travels to /signin | sign in | no |
| 16 | `auth/SetNewPasswordPage.jsx:116` | none (after "Set new password" succeeds; signs out first) | /set-new-password | travels to /signin | sign in, with "Your password is set" | no |
| 17 | `auth/SetNewPasswordPage.jsx:137` | "Back to sign in" | /set-new-password; every phase | travels to /signin | sign in | no |
| 18 | `auth/SetNewPasswordPage.jsx:183` | "Send a reset link" | /set-new-password; no reset session | travels to /reset-password | forgot password | no |
DEAD OR UNREACHABLE (no visitor meets them this release): `compendium/CustomContentGate.jsx` "Sign in" (G2; behind the
closed Custom Content door; flag, sign in); the Realm's "Sign in" (`map/RealmLockedGate.jsx:160`, reached by
`useRealmInspector.js:268` through `WorldMap.jsx`, `RealmMobileGate.jsx`, `RealmDashboard.jsx:219`, and
`SettlementPalette.jsx:176`; travels to /signin; the Realm's door is closed; `HeraldBody.jsx:143` renders the dashboard
with no `onSignIn`, so its "Sign in" does nothing); the dossier's rung, `DossierLadderModal` "Create a free account"
through `BuyThisDossier.jsx:131` (its opener "Buy this dossier" is disabled while purchases are closed; it would be a
mismatch: flag to sign in from /create, or a full load of /signin from `DossierActionBand.jsx:79` and
`SettlementDetailActions.jsx:83`); `HomeLanding.jsx:212` passes `onSignIn` to `LandingBelowFold`, which takes none.

### P8, A MEASURE ONLY: THE THREE MAIL PAGES' ROOM ABOVE THE FIRST LINE AND UNDER THE LAST (the chair's entry E-12 point 5)

Measured on the configured build of `aad3dc384` (the mail pages' files are as at the lane's base; nothing after touches
them) by `tools/mailRoom.mjs` (this seat's): at rest, no scroll, every request answered from fixed data with no session
(/set-new-password in its no-session phase). The sheet is `.sg-signin-sheet`'s own box; the first line's top and the last
line's or control's foot are the least top and greatest bottom of every text line and every control inside it. CSS px.
Reading: `signin15/mailRoom-p8.json`.
| page | window | sheet top to bottom | first line's top | last foot | room above | room below |
|---|---|---|---|---|---|---|
| /set-new-password | 1440 x 900 | 131 to 412.4 | 132 | 347.4 | 1 | 65 |
| /verify-email | 1440 x 900 | 131 to 388.4 | 132 | 324.4 | 1 | 64 |
| /confirm-email | 1440 x 900 | 131 to 388.4 | 132 | 324.4 | 1 | 64 |
| /set-new-password | 390 x 844 | 145.4 to 442 | 158.4 | 393 | 13 | 49 |
| /verify-email | 390 x 844 | 145.4 to 418 | 158.4 | 370 | 13 | 48 |
| /confirm-email | 390 x 844 | 145.4 to 418 | 158.4 | 370 | 13 | 48 |
At all six the document is taller than the window (the page scrolls). WHERE THE ROOM BELOW COMES FROM: the grammar's sheet
padding, `src/styles/siteGrammar.css:55` (`padding: var(--space-8) var(--space-8) var(--space-9)`: 64 px under the last
line at a desk) and `:67` (the phone's `var(--space-8)`: 48 px); the 65 and 49 of /set-new-password add its last line's
own leading. NO FILE OF THIS LANE DECLARES A ROOM UNDER THE LAST LINE: this lane's `src/styles/signinSheet.css:21` sets
the sheet's top padding to 0 (the room above, 1 at a desk and 13 on a phone, stands inside the sheet's head; its parts were not
measured further) and nothing below. Nothing changed. The ground's lane holds the room (E-12 point 5 (b)).

### P7's PICTURES (`491ccd57e`, pushed alone; the sha sent to the chair at once)

`signin15/pictures/`: the Guide's road at 1440 x 900 and the Library's at 390 x 844, each today (`a6cbe3da9`) beside built
(`aad3dc384`), each looked at by this seat before the push; the README says which tree each pane is of and what is not in
it. Tool: `tools/roadPictures.mjs`.

### P9, A SCRATCH-TREE MEASURE ONLY: CAN AN ARRIVAL FROM THE ACCOUNT PAGE'S RESET MAIL BE HANDED ON TO NEW PASSWORD?

YES, WITH NOTHING CHANGED ON THE HOSTED SIGN-IN SERVICE. The Account page's reset (`AccountSecuritySection.jsx` through
`resetPassword`) asks the service to land at `${origin}/reset-password` (`src/lib/auth.js:171`, untouched). The client is
in the implicit flow with `detectSessionInUrl`, so the arrival's token is parsed on load and the client fires
`PASSWORD_RECOVERY`, which `src/lib/supabase.js` already latches in memory (`hasActiveRecoveryFlow()`), the one signal
New password trusts. MEASURED (a scratch arm, never committed, the service answered from fixed data, an arrival shaped as
the service's mail lands): AT THIS TIP the reader ends on /create, SIGNED IN by the reset link's own session, never asked
for a new password (the rule "a member at a sign-in address goes on to `next` or /create" sends them there). ON A SCRATCH
TREE with two lines in `src/AppViews.jsx` (that rule's effect first asks: at /reset-password with the latch set, go to
/set-new-password instead; and its import) the reader ends on /set-new-password, "Set a new password" with its two
password fields, the latch carried across in memory; the lane's 59 browser arms stay green there (a member at
/reset-password without the latch still goes on to /create). Not built; the scratch tree is removed. Where that mail
lands stays open with the owner.

### ROADS NOT BUILT (the start file), with their files and reasons
- The map's two: G4, `src/components/map/SettlementPalette.jsx:176` to `RealmLockedGate.jsx:160`; G5,
  `src/hooks/useRealmInspector.js:268`. The map is tabled by the owner's word (and the Realm's door is closed).
- The dossier's rung: G6, `src/components/BuyThisDossier.jsx:131`, from `DossierActionBand.jsx:79` and
  `SettlementDetailActions.jsx:83`. The dossier's directories are in no file list of the site's rebuild; the chair rules
  with the dossier's program.

THE READER'S TABLE (SIGNIN 15): no existing test's text was edited. Added: `tests/components/signinRoadsInPlace.test.jsx`
(G2), `tests/ui/authModalAskedForm.test.jsx` (G14), and in `e2e/signin-one-container.spec.js` the describes
`SIGNIN 15 P7 G3` and `SIGNIN 15 P7 G14` (appended; nothing above them changed). Tools added: `fieldTableRows.mjs`,
`mailRoom.mjs`, `roadPictures.mjs`.

FOR THE OWNER (SIGNIN 15), in short: the Library's "Sign in" and the Guide's "Create a free account" now open the pop-up
over the page the reader is on, and closing it or signing in leaves them there (before, each took them to the landing).
The Compendium's card does the same when its page opens. For a signed-in member the Guide's button now does nothing
visible (before, it took them to /create): the chair's to rule. Three buttons that promise a new account still open sign
in (the openers' table): the chair's to rule. No word moved; no figure, golden, snapshot or census row moved.

FOR THE JOINER (SIGNIN 15): `src/store/uiSlice.js` (shared): the field `authModalForm` and `setAuthModalOpen`'s second
argument. Page files: `src/components/SettlementsPanel.jsx` (one line added, one changed), `src/components/howto/
LivingWorldTab.jsx` (two imports, three lines, one `onClick`), `src/components/compendium/CustomContentGate.jsx` (one line
added, one changed). `src/components/AuthModal.jsx` (this lane's). `src/App.jsx`: untouched. The citation walker's base red
set on this lane is 78 rows, 52 of them from SIGNIN 14's recorded walker output (`signin14/citation-arm2-*.txt`, out of the tree since SIGNIN 16 unit 2; read at `23daff479e`).

OPTIONAL FOLLOW-UPS (named, not built): a browser arm for G2 when the Custom Content door opens; the member's press of the
Guide's rung; the three mismatched openers; the hand-on of P9.

SITE-PAGE SIGNIN 15 BUILT: P7 (the Compendium's, the Library's and the Guide's roads open the pop-up where the reader is,
the Guide's in create account as ruled; the openers' measure; two pictures), P8 (the mail pages' room measured, nothing
changed) and P9 (the reset mail's hand-on measured on a scratch tree, nothing changed). The lane's units are all built.

### THE CHAIR'S ENTRY E-32 (written 17:20 UTC), READ AFTER THE CLOSE ABOVE WAS PUSHED; IT BINDS THIS SEAT, IN ITS ORDER

The close line above (`e1626e863`) was written before E-32 reached this seat; it is superseded by the close at the foot of
this section.

#### E-32 POINT 2: A SIGNED-IN PERSON SETS NO FLAG; THE GUIDE'S RUNG TRAVELS FOR THEM (`754ce0c52`)

THE CHANGE. (i) `src/store/uiSlice.js`: `setAuthModalOpen` returns at once when asked to open while `state.auth.tier`
is not `'anon'` (no flag, no form); a close always clears (the slice's own one-slice test, with no `auth`, keeps its
behaviour). (ii) `src/components/howto/LivingWorldTab.jsx`: the ladder selects whether a person is signed in, and the
rung opens the pop-up only for a person with no account; a signed-in person's press travels to /register as before the
lane (the rule for a member at an address then sends them on to /create).
| arm | base `e1626e863` | built | plant (restored, sha256 equal) |
|---|---|---|---|
| unit `authModalAskedForm` "E-32 (i)": with a signed-in tier, an opening (with or without a form) leaves the flag false and the form null; signed out again, an opening sets the flag | RED (the flag set) | green | `guard` (the return removed): RED |
| e2e "E-32 (ii)": a signed-in person (a made-up session from fixed data) presses the rung and ends on /create with no pop-up | RED (stayed on /about/guide) | green | `member` (the rung's signed-in branch removed): RED |
GATES BY NAME: the describes `SIGNIN 15` whole, 12 passed; the same 70 files as G14: 835 passed, 28 skipped, 1 failed,
the citation walker's ARM 2 with its 78 rows EQUAL line for line to the base tree's; `npx eslint` of the four files:
clean. THE COMPARISON OF RECORD at `754ce0c52`: (b) against `signin14/fieldTable-p6.json` EQUAL (2249 lines)
(`signin15/fieldTable-e32.json`); (a) by the rows tool, `signin15/fieldTable-rows-e32.txt`, the same rows as G2's.
FOR THE OWNER (point 2): a signed-in person who presses "Create a free account" on the Guide goes to Create, as before the
lane; nobody signed in ever has the sign-in pop-up set to appear later.
FOR THE JOINER: `src/store/uiSlice.js`, `setAuthModalOpen`'s body (a block now: the guard line and the two settings) and
its comment; `LivingWorldTab.jsx`, two lines (a comment and the `signedIn` selector) and `&& !signedIn` in the rung's
`onClick`.

E-32 POINT 2 (iii), THE OPENERS' TABLE'S NEW COLUMN: CAN A SIGNED-IN PERSON SEE AND PRESS IT, AND WHAT THEN (numbers as
in the openers' table above; from the trace of each opener's showing condition; at `754ce0c52`).
| # | a signed-in person sees it? | what a press does for them |
|---|---|---|
| 1 | no (the guard sends only an anonymous visitor) | none |
| 2, 4, 5, 6, 7, 8, 11 | no (shown to a person with no account only) | none |
| 3 | only if a refusal at the wizard carries a sign-in action (not traced further) | sets nothing (point 2 (i)); nothing seen, as before |
| 9 | not measured (after a one-time purchase; purchases are closed) | travels to /create; the opening sets nothing |
| 10 | no (a signed-in visitor gets "See Cartographer") | none |
| 12 | yes | travels to /register, sent on to /create (point 2 (ii)) |
| 13 | no (the letterbox's sign-in shows to a person with no account) | none |
| 14 to 18 | yes, if they open a mail page | travels to /signin or /reset-password, sent on to `next` or /create |

### RESUME PLAN (after SIGNIN 15)

BUILT AND PUSHED by this seat: P7 (G2 `a6cbe3da9`, G3 `5f1977c50`, G14 `aad3dc384`, the openers' measure, the pictures
`491ccd57e`), P8 (`93bfa9535`, a measure), P9 (a scratch measure, in STATE), and E-32 point 2 (`754ce0c52` with this STATE).
NOT STARTED, in E-32 point 6's order, at this seat's context line (point 3's two commits with their arms could not be
pushed whole inside it):
1. E-32 POINT 3: A BUTTON WHOSE WORDS PROMISE A NEW ACCOUNT OPENS CREATE ACCOUNT. FIRST COMMIT, the two live openers on
   Create, each by the means G14 built (`setAuthModalOpen(true, SIGNIN_ADDRESS_MODE.register)`), each with a browser arm
   red first and a plant: "Create free account →" (`src/components/HomeHero.jsx:465`, shown at the cap to a person with
   no account: its `onSignIn` comes from `WizardEmptyState` and `GenerateWizard`, from `AppViews.jsx:163`'s
   `onSignIn={() => setAuthModalOpen(true)}`; that prop also feeds rows 3, 5, 6, so change the call at the button, not
   the shared prop) and "Save this {tier}. Free account →" (`src/components/generate/SaveToLibraryButton.jsx:106`,
   `onSignIn` from `GenerateWizard.jsx:600`). Measure first how each reaches its `onSignIn` and where a new prop or a
   direct store call is the smaller change. SECOND COMMIT, at their call sites, armed at the component only: the
   purchase page's "Create a free account" (`AppViews.jsx:232`, `onSignUp={() => { setView('generate');
   setAuthModalOpen(true); }}`; note `src/App.jsx` is untouched by this lane, `AppViews.jsx` is not App) and the dossier
   ladder's "Create a free account" (`src/components/BuyThisDossier.jsx:131`, `goSignIn`). FOR THE OWNER, old beside
   new, one sentence each.
2. E-32 POINT 5: SIGNIN 14's two recorded walker outputs (`signin14/citation-arm2-base.txt`,
   `signin14/citation-arm2-without-the-three-pages.txt`; both read at `23daff479e`) leave the tree or take a form the walker does not read, in a
   commit of their own; nothing of the walker changed; its red set shown back at the base's 26 rows line for line (the
   26 are those of `parts/ABOUT.md`; this seat's `cit-*` files were scratch and not committed).
THE COMPARISON OF RECORD at each step's tip: `tools/fieldTableRows.mjs` (the ruled method, E-29 point 6) against the
base file, and `--compare` whole against `signin14/fieldTable-p6.json`. SETUP as SIGNIN 14's plan says; this seat ran each
table on a scratch worktree of the commit (`proofPages.mjs build --tree <worktree> --work <dir>`, then `fieldTable.mjs
--dist <dir>/configured`), the worktree's `node_modules` a symlink, unlinked before the worktree is removed. THE BASE'S
OWN REDS as SIGNIN 14 listed, with the citation walker's ARM 2 at 78 rows until point 5.

SITE-PAGE SIGNIN 15 STOP <E-32 point 3, before it>: P7 to P9 BUILT (the three roads open the pop-up where the reader is, the Guide's in create account; the openers measured; two pictures; P8 and P9 measured, nothing changed) and E-32 point 2 BUILT (a signed-in person sets no flag; the Guide's rung travels for them); E-32 points 3 and 5 not started, at the seat's context line, with the RESUME PLAN above.

## SITE-PAGE SIGNIN 16

`git rev-parse HEAD` at seating: **`d237a014412cb1e007eb726b31f4946ef3e9a994`** (the expected tip, equal to the remote's, read
by name after the fast-forward). Seat: SITE-PAGE SIGNIN 16, a builder of the eighteenth chair, this lane's one writer,
seated at about 18:30 UTC on 2026-12-11. Work: the start file `docs/chair/2026-12-11/eighteenth/prompts/START-SITE-PAGE-SIGNIN-16.txt`
(on `lane/chair-2026-11-08`): unit 1, E-32 point 3 (two commits); unit 2, E-32 point 5; unit 3, two pictures. The reset
mail's hand-on (P9) is NOT built: the owner has not answered. Setup run by this seat: `npm ci`; `git fetch --unshallow`;
the browser arms through a scratch config of its own (the configured server on :5174 alone, the container's browser at
`/opt/pw-browsers/chromium`, traces off; never committed); the field table on the configured build of the commit's tree
(`proofPages.mjs build --tree . --work <dir>`, then `fieldTable.mjs --dist <dir>/configured`).

### UNIT 1's MEASURE: HOW EACH BUTTON CAN ASK FOR THE FORM FROM ITS OWN FILE

- Each button has ONE caller chain, ending in the store's opener with no form: "Create free account →"
  (`src/components/HomeHero.jsx`) is mounted by `WizardEmptyState` only, which `GenerateWizard` mounts only, which
  `AppViews.jsx:163` mounts with `onSignIn={() => setAuthModalOpen(true)}`; "Save this {tier}. Free account →"
  (`src/components/generate/SaveToLibraryButton.jsx`) is mounted by `GenerateWizard.jsx:598` only, with the same prop.
  That prop also feeds rows 3, 5 and 6, and takes no argument, so the form cannot travel through it.
- Both files already select from the store (`useStore`); the store's opener takes the form as its second argument
  (G14). So each button reaches the form from its own file: no line of the shared prop, the wizard's file or the empty
  state's file.
- HomeHero: the button's own `onClick` calls the store's opener with create account in place of `onSignIn`. Every test
  of HomeHero hands it a no-op `onSignIn` and none presses this button, so nothing else is owed.
- SaveToLibraryButton: an existing test (`tests/components/saveToLibraryMintV2.test.jsx`, "arms the save intent before
  opening auth") pins that `onSignIn` is called once, after the save intent is armed. Its call is KEPT, and the store's
  opener is asked for create account right after it (the prop's opening sets the flag with no form; the second call
  sets the form). No existing test's text was edited.
- Who meets them: a person with no account only. Row 4 shows at the anonymous cap; row 7 shows when `canSave()` is
  false, which for a signed-in person is never (a free account's tier allows saves; `authSlice.js` `canSave`). For a
  signed-in person both openings set nothing in any case (E-32 point 2 (i)).
- How the arms reach them with no account and no hosted service: the cap is the browser's own counter
  (`sf.anon.gens`), seeded from fixed data before the page loads; the generation runs in the browser (the configured
  server, the sign-in service answered from fixed data as the lane's other arms do). Row 3 (the wizard's refusal) shows
  only in the wizard's configuration, which no visible control opens to a person with no account (the mode picker is a
  member's): its arm sets the mode through the development build's own handle on the store (`window.__store`, set in
  `src/main.jsx` for development only), then presses "Forge a draft" at the cap.

### E-32 POINT 3, FIRST COMMIT: THE TWO LIVE OPENERS ON CREATE OPEN CREATE ACCOUNT (this commit)

THE CHANGE. `src/components/HomeHero.jsx`: one import (`SIGNIN_ADDRESS_MODE`), the store's opener selected (a comment and
one line), and the cap button's `onClick` from `() => onSignIn?.()` to `() => setAuthModalOpen?.(true,
SIGNIN_ADDRESS_MODE.register)`. `src/components/generate/SaveToLibraryButton.jsx`: one import, the opener selected (a
comment and one line), and one line after `onSignIn()`: `setAuthModalOpen?.(true, SIGNIN_ADDRESS_MODE.register);`. The
`?.` keeps the many unit tests that mock the store with no opener as they are. No word on any button changed.
| arm (`e2e/signin-one-container.spec.js`, describe `SIGNIN 16 E-32 point 3`) | base `d237a0144` | built | plant `cap` (the cap button's `onSignIn?.()` restored) | plant `save` (the added line removed) |
|---|---|---|---|---|
| "Create free account →" at the cap, at 1440 x 900: the pop-up over Create in create account ("Create your account", two password fields, "Create account"), the address /create, no landing under it; after a close (Escape) the header's "Sign In" opens sign in | RED (received "Welcome back") | green | RED (the same) | green |
| "Save this ... Free account →" after a generation, at 390 x 844: the same, over Create | RED (received "Welcome back") | green | green | RED (the same) |
| held: at the cap, each tier card's "Sign in (free)" (rows 5) and the footnote's "Sign in" (row 6) open sign in | green | green | green | green |
| held: the wizard's refusal at the cap carries "Sign in" (row 3), and it opens sign in | green | green | green | green |
Both plants restored, sha256 equal before and after.
GATES BY NAME: the four arms; every test file that names `HomeHero`, `SaveToLibraryButton`, `SIGNIN_ADDRESS_MODE` or
`setAuthModalOpen` (52 files): 450 passed, 1 failed, `phoneChromeFloor.census` "each surface matches its registry row",
its 26 rows EQUAL line for line to the same census's on a scratch worktree of the base (the base's own red, named by
every seat before); the readers ratchet (`check-observed-shape-readers.mjs`) EQUAL on the base and here (the base's own
red); `npx eslint` of the three files: clean.
THE COMPARISON OF RECORD on this commit's configured build: (b) `--compare signin14/fieldTable-p6.json
signin16/fieldTable-u1a.json`: **EQUAL (2249 lines)**, one lap in both; (a) `fieldTableRows.mjs` against
`part0/fieldTable-base-1440-presses.json` (the base file: it reproduces `signin15/fieldTable-rows-e32.txt` exactly from
SIGNIN 15's own table), `signin16/fieldTable-rows-u1a.txt`: the same rows as `signin15/fieldTable-rows-e32.txt`, line for
line (the ruled three DIFFER, and `signinWays` as recorded under SIGNIN 15 G2).
The first commit is `7f7fef10ed` (pushed; sent to the chair).

### E-32 POINT 3, SECOND COMMIT: THE TWO NO VISITOR CAN REACH WHILE PURCHASES ARE SHUT, AT THEIR CALL SITES (this commit)

THE CHANGE. (1) The purchase page's "Create a free account" (row 9): `src/AppViews.jsx`, the `onSignUp` handed to
`SingleDossierSuccessPage`, opens by the flag, so the flag's second argument: `setAuthModalOpen(true)` to
`setAuthModalOpen(true, SIGNIN_ADDRESS_MODE.register)` (the file already imports it). One line. (2) The dossier ladder's
"Create a free account" (`DossierLadderModal`'s `onCreateAccount`, through `goSignIn` in
`src/components/BuyThisDossier.jsx`, used by nothing else). Its callers are three: the wizard hands it the shared opener
(the flag, no form); the dossier's action band (`DossierActionBand.jsx:79`) and the Library's detail
(`SettlementDetailActions.jsx:83`) hand none, so it travels to the sign-in address. Where it travels, the create-account
address takes the sign-in address's place (`viewToPath('signin')` to `viewToPath('register')`); where it opens by the
handed opener, that opener is KEPT (the existing `buyThisDossierSaveFirst` test pins its one call) and the store's opener
is asked for create account after it, as in the first commit. `goSignIn` written on three lines, the import widened to
`SIGNIN_ADDRESS_MODE`, the opener selected (a comment and one line). No line of the action band's or the detail's files.
ARMED AT THE COMPONENT ONLY (no seat opens a shut feature to test it): `tests/components/signinPromisesAccount.test.jsx`.
| arm | base `7f7fef10e` | built | plant (restored, sha256 equal) |
|---|---|---|---|
| 1: AppViews at `dossier-success` (the page a stub), its sign-up pressed: `setView('generate')`, and the opener called once with `(true, 'signup')` | RED (`[[true]]`) | green | `success` (the call without the form): RED |
| 2a: the ladder with an opener handed: the opener once, then the store's opener `(true, 'signup')`, no travel | RED (the opener alone) | green | `ladder` (the added call removed): RED |
| 2b: the ladder with none handed: it travels to `/register`, the store's opener untouched | RED (`/signin`) | green | `address` (`'signin'` restored): RED |
Each plant reds its own arm and no other. A BROWSER ARM IS OWED WHEN PURCHASES OPEN: the purchase page's "Create a free
account" and the ladder's, each pressed by a person with no account, open the pop-up in create account (over Create for
the first and for the wizard's ladder; at /register, over the landing, for the band's and the detail's).
GATES BY NAME: the three arms; every test file that names `AppViews`, `BuyThisDossier`, `SingleDossierSuccessPage` or
`DossierLadderModal` (47 files): 442 passed, 19 skipped, 2 failed, each the base's own: `phoneChromeFloor.census` (its 26
rows EQUAL to the base worktree's) and `sourceCitationIntegrity.walker` ARM 2 (its 78 rows EQUAL line for line to the base
worktree's; unit 2 is its cure); the readers ratchet EQUAL to the base; `npx eslint` of the three files: clean.
THE COMPARISON OF RECORD on this commit's configured build: (b) against `signin14/fieldTable-p6.json`: **EQUAL (2249
lines)** (`signin16/fieldTable-u1b.json`); (a) `signin16/fieldTable-rows-u1b.txt`: the same rows as the first commit's.

### FOR THE OWNER (E-32 point 3), old beside new, one sentence each: his to strike

- "Create free account →" on Create, when the day's free generations are spent: OLD, it opened the sign-in pop-up at
  "Welcome back"; NEW, it opens the same pop-up at "Create your account", in place on Create.
- "Save this {town}. Free account →" under a fresh generation: OLD, the pop-up opened at "Welcome back"; NEW, it opens at
  "Create your account", and the settlement is still saved once the person is in, as before.
- "Create a free account" on the page after a one-time purchase (not reachable while purchases are shut): OLD, Create
  with the pop-up at "Welcome back"; NEW, Create with the pop-up at "Create your account".
- "Create a free account" on the dossier's buying ladder (not reachable while purchases are shut): OLD, the pop-up at
  "Welcome back" on Create, or the sign-in page from the Library and the dossier's band; NEW, "Create your account" in
  each place.
No word on any button changed. A person already signed in sees none of the four (the first two show to a person with no
account only; the last two set nothing for a signed-in person, E-32 point 2 (i)).

### FOR THE JOINER (E-32 point 3), every line changed, by file

- `src/components/HomeHero.jsx`: one import after `t`'s (`SIGNIN_ADDRESS_MODE`); two lines after `displayName`'s selector
  (a comment and `const setAuthModalOpen = useStore(s => s.setAuthModalOpen);`); the cap button's `onClick`.
- `src/components/generate/SaveToLibraryButton.jsx`: one import after `useStore`'s; two lines after `setActiveSaveId`'s
  selector (a comment and the opener's selector); one line after `onSignIn()` in `handleSignupSave`.
- `src/AppViews.jsx`: the `onSignUp` line of `SingleDossierSuccessPage` only.
- `src/components/BuyThisDossier.jsx`: the routes import widened; two lines after `setActiveSaveId`'s selector; `goSignIn`
  (one line became three).
- Untouched: `src/components/GenerateWizard.jsx`, `src/components/generate/WizardEmptyState.jsx`, the shared prop at
  `AppViews.jsx:163`, `src/App.jsx`, every file under `src/components/dossier/` and `src/components/settlementDetail/`.
The second commit is `6245e194b1` (pushed; sent to the chair).

### E-32 POINT 5 (UNIT 2): THE WALKER'S OWN RECORDED OUTPUT LEAVES THE TREE (this commit)

THE MEASURE. The citation walker (`tests/lint/sourceCitationIntegrity.shared.mjs`) walks every file under `docs/` whose
extension is in its text list, `.txt` among them, and convicts any `<file>:<line>` past the cited file's end. SIGNIN 14's
two recorded outputs of the walker (`signin14/citation-arm2-base.txt`, `signin14/citation-arm2-without-the-three-pages.txt`,
added at `23daff479e`) quote 26 such rows each, so the walker convicted its own quotations: 52 rows of the 78.
THE CHANGE: both files leave the tree (`git rm`); they stay readable at `23daff479e`. Nothing of the walker changed. The
four pointers to them in this STATE (SIGNIN 14's section, SIGNIN 15's G14 gates, its FOR THE JOINER, its RESUME PLAN) now
say they left the tree and where they are read; no test, tool or source names either file (a search of `src`, `tests`,
`scripts`, `e2e`).
THE PROOF: the walker's ARM 2 red set on this commit's tree, **26 rows, EQUAL line for line** to the same walker's on a
scratch worktree of the lane's base `15a9dfd50b` (the 26 of the words lane's `parts/ABOUT.md`); its 18 arms' verdicts
the same as the base's (17 passed, ARM 2 failed). No product file changed, so no comparison of record is owed.
The unit 2 commit is `566674e951` (pushed; sent to the chair).

### UNIT 3: TWO PICTURES (this commit, pushed alone)

`signin16/pictures/`: "Create free account →" pressed at the cap at 1440 x 900 (5784 x 1800), and "Save this town. Free
account →" pressed after a generation at 390 x 844 (1584 x 1688), each today (`d237a0144`) beside built (the tree of
`6245e194b`), each LOOKED AT by this seat before the push: today's panes open the pop-up at "Welcome back", the built
panes at "Create your account", the address /create in all four. The README says which tree each pane is of and what is
not in it; behind the phone's pop-up the town differs because each forge rolls a new one. Tool:
`tools/accountPictures.mjs` (this seat's; it also sets each pair side by side, `--join`).
The pictures' commit is `746002a5d3` (pushed alone; sent to the chair). The chair accepted the first commit (E-43 point 2)
and the second (E-45 point 1: E-32 point 3 is built whole).

### THE OPENERS' TABLE AT THIS SEAT'S TIP (numbers as in SIGNIN 15's table; only the form column and the mismatch moved)

| # | words on the button | form reached at this tip | mismatch |
|---|---|---|---|
| 1 | none (the guard at /account) | sign in (travels to `/signin?next=/account`) | no |
| 2 | "Sign In" (the header) | sign in | no |
| 3 | "Sign in" (the wizard's refusal) | sign in (held, armed) | no |
| 4 | "Create free account →" (Create at the cap) | **create account**, in place (first commit) | no (was YES) |
| 5 | "Sign in (free)" (each tier card at the cap) | sign in (held, armed) | no |
| 6 | "Sign in" (the empty state's footnote) | sign in (held, armed) | no |
| 7 | "Save this {tier}. Free account →" (after a generation) | **create account**, in place (first commit) | no (was YES) |
| 8 | "Sign in" (the landing) | sign in | no |
| 9 | "Create a free account" (after a one-time purchase; purchases shut) | **create account**, over Create (second commit) | no (was YES) |
| 10 | "Sign in to unlock" (the pricing card) | sign in | no |
| 11 | "Sign in" (the Library's strip) | sign in, in place | no |
| 12 | "Create a free account" (the Guide's ladder) | create account, in place; a member travels to Create | no |
| 13 to 18 | the letterbox's and the mail pages' ways to sign in, and "Send a reset link" | as SIGNIN 15's table | no |
| ladder | "Create a free account" (the dossier's buying ladder; purchases shut) | **create account**: in place from the wizard; `/register` from the action band and the Library's detail (second commit) | no (was YES) |
The column for a signed-in person stands as SIGNIN 15 wrote it under E-32 point 2 (iii): none of the four changed openers
is seen by a signed-in person, and an opening asked by one sets nothing. Not built and not this lane's: the Realm's four
roads behind its shut door and the map's two (tabled); the landing's dead `onSignIn` prop (the joiner's).

### A READER'S TABLE: THE LANE WHOLE, FROM ITS BASE `15a9dfd50b` TO THIS TIP (each in one line)

PRODUCT FILES CHANGED (`git diff --stat 15a9dfd50b HEAD -- src`: 28 files):
| file | what the lane did to it |
|---|---|
| `src/App.jsx` | the pop-up mounts at the three sign-in addresses too (in the address's form), and they draw the landing's ground and top room (SIGNIN 12 step 3); untouched since |
| `src/AppViews.jsx` | the three addresses render the landing; a member at one goes on to `next` or /create; the purchase page's sign-up asks for create account (SIGNIN 16) |
| `src/components/AuthModal.jsx` | the one container: the address's form first, then a prop, then the form asked for (G14), then sign in; the sheet's frame |
| `src/components/auth/AuthPanel.jsx` | the forms inside the pop-up, on the sheet's shared controls |
| `src/components/auth/ForgotPasswordFlow.jsx` | the reset form on the sheet's controls |
| `src/components/auth/SignInSheet.jsx` (new) | the sheet the pop-up and the mail pages share |
| `src/components/auth/sheetControls.jsx` (new) | the sheet's buttons and fields (SIGNIN 10's plain buttons among them) |
| `src/components/auth/passwordSetNotice.js` (new) | the "Your password is set" line carried to the sign-in |
| `src/components/auth/SetNewPasswordPage.jsx`, `VerifyEmailPage.jsx`, `ConfirmEmailPage.jsx` | the mail pages on the sheet; New password ends the reset session and goes to sign in (SIGNIN 9) |
| `src/components/auth/SignInPage.jsx`, `RegisterPage.jsx`, `ResetPasswordPage.jsx` | DELETED (P6): the addresses open the pop-up |
| `src/components/HomeHero.jsx` | the cap's "Create free account →" asks for create account (SIGNIN 16) |
| `src/components/generate/SaveToLibraryButton.jsx` | the save door asks for create account after the shared opener (SIGNIN 16) |
| `src/components/BuyThisDossier.jsx` | the ladder's "Create a free account" asks for create account, or travels to /register (SIGNIN 16) |
| `src/components/SettlementsPanel.jsx` | the Library's "Sign in" opens the pop-up in place (G3) |
| `src/components/compendium/CustomContentGate.jsx` | the Compendium card's "Sign in" opens the pop-up in place (G2; behind a shut door) |
| `src/components/howto/LivingWorldTab.jsx` | the Guide's rung opens create account in place; a member travels (G14, E-32 point 2) |
| `src/store/uiSlice.js` | `authModalForm` beside the open flag; `setAuthModalOpen(open, form)`; nothing set while signed in |
| `src/lib/routes.js` | `SIGNIN_ADDRESS_MODE`, the three addresses' forms |
| `src/lib/signinAddress.js` (new) | the address helpers the pop-up reads |
| `src/lib/auth.js` | `USER_UPDATED` relayed outside the client's lock (SIGNIN 9); `redirectTo` untouched |
| `src/copy/en.js` | the New password success line and the sign-in notice (SIGNIN 9, the owner's words) |
| `src/config/pageBackgrounds.js` | the three addresses left the wash list; the mail pages keep the sign-in wash |
| `src/styles/signinSheet.css` (new), `src/styles/wash/wash-signin.css` | the sheet's grammar and the sign-in wash |
TESTS ADDED: `e2e/signin-one-container.spec.js` (the lane's browser arms, SIGNIN 10 to 16), `e2e/signin-escape-and-new-password.spec.js`
(SIGNIN 9), `tests/design/signinSheet.test.jsx`, `tests/components/signinRoadsInPlace.test.jsx` (G2),
`tests/ui/authModalAskedForm.test.jsx` (G14, E-32 point 2), `tests/components/signinPromisesAccount.test.jsx` (SIGNIN 16).
TESTS CHANGED (earlier seats; each named in its section above): `signInNextReason`, `washWrapper`, `siteGrammarSheet`,
`campaignRuntimeRouteGate`, `authCrossLinkContract`, `authLinkBackSpellingContract`, `authMobileReflow`,
`routeTitleContract`. SIGNIN 16 edited no existing test.
TOOLS ADDED (`tools/`, none run by any gate): `boxes`, `fieldTable`, `fieldTableRows`, `firstScreen`, `mailRoom`,
`modalFrame`, `modalKeys`, `pictures`, `roadPictures`, `scrollReadings`, `signin13Pictures`, `signin9Pictures`, `states`,
`accountPictures` (SIGNIN 16).
FOR THE READER, NAMED BY THE CHAIR (E-43 point 2): (a) the save door still calls the shared opener first and asks for create
account on the next line; the reader measures in a browser that no frame of the sign-in form is drawn on the way; (b) row
3 (the wizard's refusal) stands in a configuration no visible control opens to a person with no account; whether it
should stand at all is the reader's to name. And E-29 point 6: `signinWays` reads DIFFER at the base by the retired way of
creating an account.

### WHAT STANDS AT THIS TIP

The base's own reds stand, less unit 2's rows: `phoneChromeFloor.census` (its 26 rows equal to the base's), the readers
ratchet (equal to the base's), and the citation walker's ARM 2 at the lane base's 26 rows. No golden, snapshot, stored
figure or baseline re-taken or grown; nothing stored; no line of `src/App.jsx` moved by this seat; no word a visitor reads
changed. The reset mail's hand-on (P9) is NOT built: the owner has not answered; it is two lines in `src/AppViews.jsx`
and an arm, as P9's paragraph says.

FOR THE OWNER (SIGNIN 16), in short: every button whose words promise a free account now opens "Create your account"
(four: two on Create today, two behind the shut purchases); every button that says "Sign in" still opens sign in. No word
changed. The two pictures show the two on Create, today beside built.
FOR THE JOINER (SIGNIN 16): the lines under "FOR THE JOINER (E-32 point 3)" above; unit 2 deleted two record files under
`signin14/` and changed no code. Owed when purchases open: a browser arm for the purchase page's and the ladder's
"Create a free account" (the pick-up's item 13).
OPTIONAL FOLLOW-UPS (named, not built): the browser arms owed when purchases open; the reset mail's hand-on on the owner's
yes; whether row 3 should stand.

SITE-PAGE SIGNIN 16 BUILT: unit 1 (E-32 point 3, both commits: the four buttons that promise an account open create
account), unit 2 (E-32 point 5: the walker's recorded output left the tree, its red set back at the base's 26 rows) and
unit 3 (two pictures, today beside built). The close's commit is the one that carries this line.

## SITE-PAGE SIGNIN 17

`git rev-parse HEAD` at seating: **`c08b185b53ab3e261a2720b868ca8d1bb0526f74`** (the expected tip, equal to the remote's,
read by name). Seat: SITE-PAGE SIGNIN 17, a builder seat of the nineteenth chair (seated by the chair's message of
2026-12-13; the start file `docs/chair/2026-12-11/eighteenth/prompts/START-SITE-PAGE-SIGNIN-17.txt` on
`lane/chair-2026-11-08`, the record read at `0c3e7daa9c`), this lane's one writer. Two units: unit 1, the Account page's
reset mail lands on New password (E-48 point 8 (b), the first); unit 2, the short pages' lines stand in the middle (the
fourth). No entry of the nineteenth chair's file names this seat at seating. Setup run by this seat: `npm ci`; the
browser arms through a scratch config of its own (the configured server on :5174 alone, the container's browser at
`/opt/pw-browsers/chromium`, traces off; never committed).

### UNIT 1, THE ARM ALONE, RED (this commit)

THE ARM: `e2e/signin-one-container.spec.js`, the describe `SIGNIN 17 unit 1` (appended; nothing above it changed). The
arrival is shaped as the service's mail lands: /reset-password carrying the reset link's own session with the
service's recovery mark; the service answered from fixed data (`wireRecovery`, beside the lane's `wire` and
`wireSession`).
| case | base `c08b185b5` |
|---|---|
| at 1440 x 900: the arrival goes on to /set-new-password, "Set a new password", two fields, no pop-up; it stays; nothing stored names the recovery | RED (received `/create`) |
| at 390 x 844: the same | RED (received `/create`) |
| control: a member at /reset-password with no reset link's session goes on to /create, as today | green |
| once the new password is set, the arrival ends as the forgot flow's does: the success line, then /signin with the pop-up in sign in and its line "Your password is set. Sign in with your new password.", no session left, one sign-out `POST ?scope=global` | RED (received `/create`) |
The arm's commit is `021a4eeb1c` (pushed).

### UNIT 1, THE CURE, GREEN (this commit)

THE CHANGE, `src/AppViews.jsx` alone: one import (`hasActiveRecoveryFlow` from `./lib/supabase.js`, a module already in
the eager closure through `src/lib/auth.js`), and in the effect that sends a member at a sign-in address on, before its
last line, a comment of three lines and one line: at /reset-password with the recovery latch set, go on to
/set-new-password (replacing the address) and stop. Nothing else of the effect moved. `src/lib/auth.js`, `src/lib/
supabase.js` and `src/components/auth/SetNewPasswordPage.jsx` untouched; the latch stays in memory; nothing stored;
nothing asked of the hosted sign-in service, no address added to its list. No word a visitor reads changed.
| case (describe `SIGNIN 17 unit 1`) | base `c08b185b5` | arm `021a4eeb1` | cure | plant `out` (the line taken out) | plant `unasked` (the line without the latch's question) |
|---|---|---|---|---|---|
| the arrival at 1440 goes on to New password | (no arm) | RED (`/create`) | green | RED | green |
| the arrival at 390 | (no arm) | RED (`/create`) | green | RED | green |
| control: a member with no reset session goes on to /create | (no arm) | green | green | green | RED |
| set, the arrival ends as the forgot flow's does | (no arm) | RED (`/create`) | green | RED | green |
Each plant restored, `src/AppViews.jsx` sha256 `9b91b7f8...4749f2b` equal before and after. The describe ran green five
times over (`--repeat-each 5`, 20 of 20): the client fires the recovery event on a zero-delay timer once the session is
saved, while the store's tier waits on a profile read, so the latch is set before the effect runs (measured, not assumed).
GATES BY NAME at this commit: the lane's browser arms whole (`e2e/signin-one-container.spec.js`,
`e2e/signin-escape-and-new-password.spec.js`): **68 passed**; every test file that names `AppViews`,
`hasActiveRecoveryFlow`, `SetNewPasswordPage` or `reset-password`, with `signinRoadsInPlace` (38 files run, one skipped
file): 365 passed, 12 skipped, 2 failed, each the base's own: `phoneChromeFloor.census` (its 26 rows EQUAL line for line
to the same census's on a scratch worktree of the base) and `sourceCitationIntegrity.walker` ARM 2 (its 26 rows EQUAL
line for line to the base worktree's); `npx eslint` of the two files: clean; the type ratchet: OK (167, ceiling 167).
No census row moved.
The cure's commit is `fe05145a3` (pushed; sent to the chair with unit 2's measure).

### UNIT 2'S MEASURE (sent to the chair before the build; built as said unless the record answers first)

Twelve states measured at 1440 x 900 and at 390 x 844 (a scratch tool on the configured server, the service answered
from fixed data): New password in six (checking; ready; ready, refused; ready, working; done; no reset session),
Verify email in three (confirming; confirmed; expired), Email confirmed in three (confirming; confirmed; failed). TODAY
every line of words is set left; every field and button is the full column, a button's words already centred; NO SHORT
PAGE PRINTS A FIELD LABEL (New password's two fields carry their names inside, as placeholders).
| line | where | built | why |
|---|---|---|---|
| the heading; the line under it ("Choose a new password ..."); the lines of words ("Confirming...", "This page completes a password reset ...", the help line under "Close this tab"); the closing link "Back to sign in" | every state that prints it | centred | the rule names them |
| the name line "SettlementForge" over the heading (not named by the rule) | every state | centred | the head reads as one block; a name set left over a centred heading reads as two columns |
| a notice's words, success or error (not named by the rule; New password's error stands above its fields, none under a field) | seven states | centred, the notice's box and hairline unchanged | on Verify and Confirmed the notice IS the line under the heading; the error stands between a centred line and the fields |
| a field's own words (its placeholder) | the ready states | left, as today | they are the field's, whose box does not move |
| buttons | every state | unchanged | already the full column, words centred |

### UNIT 2, THE ARM ALONE, RED (this commit)

THE ARM: `e2e/signin-one-container.spec.js`, the describe `SIGNIN 17 unit 2` (appended): each of the twelve states at
1440 and at 390 (24 cases): the middle of every line of the head, of every line of words, of a notice's words and of the
closing link equals the column's middle to within a pixel; every field and button keeps the full column; a field's
own words stay at its left; a label (none prints) over its field's left edge. And "nowhere else" at 1440 and at 390:
every line of the pop-up's three forms (/signin, /register, /reset-password) stays set left.
AT THE BASE `fe05145a3`: the 24 short-page cases RED, every failing assertion a line's middle (none a box); the two
"nowhere else" cases green.
The arm's commit is `d0f673375` (pushed).

### UNIT 2, THE CURE, GREEN (this commit)

THE CHANGE, `src/styles/signinSheet.css` alone: one rule after the closing line's, with its comment: under `.sg
.sg-signin-sheet` (the sheet SignInSheet draws, used by the three short pages and by no form of the pop-up), the head,
`.sg-signin-prose`, `.sg-help-line`, `.sg-notice` and `.sg-signin-foot` take `text-align: center`. No component file,
no word, no field, no button changed. The chair's record read at `a1a22ef188` before this commit: no entry answers the
measure, so it is built as sent.
| arm (describe `SIGNIN 17 unit 2`) | base `d0f673375` | cure | plant `onepage` (the rule taken off New password) | plant `popup` (the rule let onto the pop-up: the prose selector without the sheet) |
|---|---|---|---|---|
| New password, 6 states x 2 widths | RED (12) | green | RED (12) | green |
| Verify email, 3 x 2 | RED (6) | green | green | green |
| Email confirmed, 3 x 2 | RED (6) | green | green | green |
| nowhere else: the pop-up's three forms stay set left, x 2 | green | green | green | RED (2) |
Each plant restored, `src/styles/signinSheet.css` sha256 `eaed9a08...71261db4` equal before and after.
BOXES, OFFLINE (the scratch measure on today's tree and on this one, all 24 state-widths): the 28 fields and buttons
EQUAL in left, top, width and height; no line's own box moved; 90 lines centred, each line's middle within a pixel of
the column's.
GATES BY NAME at this commit: the lane's browser arms whole: **94 passed**; every test file that names `signinSheet`,
`SignInSheet`, the three pages, `sg-signin-sheet` or `sg-signin-foot`, every test that reads `src/styles` or a
stylesheet, `authMobileReflow`, the census and the walker (41 files): 472 passed, 2 skipped, 2 failed, each the base's
own: `phoneChromeFloor.census` (26 rows EQUAL line for line to the base worktree's) and `sourceCitationIntegrity.walker`
ARM 2 (26 rows EQUAL); `npx eslint` of the spec: clean (no linter reads the stylesheet); the type ratchet: OK (167,
ceiling 167). No census row moved.
The cure's commit is `5fcd1f18d` (pushed).

### UNIT 2, THE PICTURES (this commit, pushed alone)

`signin17/pictures/`: six pictures, each of the three short pages in its first state as a person arriving from its mail
meets it (New password ready; Verify email confirmed; Email confirmed confirmed), at 1440 x 900 (5808 x 1800) and at 390
x 844 (1608 x 1688), today (`d0f673375`) on the left beside built (`5fcd1f18d`) on the right, each LOOKED AT by this seat
before the push. In short (its README says it whole): the name line, the heading, the lines of words and the closing link
stand in the middle built; no word, field, button or hairline moves. Tools (scratch, not committed): a picture script
on the measure's states, and a join that sets each pair side by side.
The pictures' commit is `3cf2f0d6d` (pushed alone; its sha sent to the chair at once).

### THE CHAIR'S RECORD AT THE CLOSE

Read at `4702320a4`: N-47 point 3 (written 15:44 UTC) (a) accepts unit 1, the diff read by the chair; (b) does not veto
unit 2's table, and accepts by name the seat's judgement (the name line with the head; a notice's words centred in its
unmoved box; a field's words left; the buttons unmoved). NAMED BY THE SEAT FOR THE SHARED CONTROLS' READER, built by no
one: no short page prints a field label; New password's two fields carry their names inside them.

### SIGNIN 16'S READER'S TABLE, BROUGHT UP TO DATE BY THIS SEAT'S ROWS

PRODUCT FILES CHANGED by this seat (each row amends or joins SIGNIN 16's table "A READER'S TABLE: THE LANE WHOLE"):
| file | what the lane did to it |
|---|---|
| `src/AppViews.jsx` | the three addresses render the landing; a member at one goes on to `next` or /create; the purchase page's sign-up asks for create account (SIGNIN 16); AT /reset-password WITH THE RECOVERY LATCH SET, A MEMBER GOES ON TO NEW PASSWORD (SIGNIN 17 unit 1) |
| `src/styles/signinSheet.css` (new in the lane) | the sheet's grammar; ON THE SHEET SignInSheet DRAWS (the three short pages), THE HEAD, THE LINES OF WORDS, A NOTICE'S WORDS AND THE CLOSING LINE CENTRED (SIGNIN 17 unit 2) |
TESTS ADDED by this seat: in `e2e/signin-one-container.spec.js` the describes `SIGNIN 17 unit 1` (4 cases) and
`SIGNIN 17 unit 2` (26 cases), appended; nothing above them changed. No existing test's text was edited.
TOOLS: none committed (the measure, picture and join scripts stood in scratch).
PICTURES ADDED: `signin17/pictures/` (six, with a README).
FOR THE READER: (a) the hand-on rests on the order measured (the client fires its recovery event on a zero-delay timer
once the session is saved, before the store's tier, which waits on a profile read): 20 of 20 repeats; the reader may
measure it under a slower profile answer. (b) Unit 2's "nowhere else" arm reads the pop-up's three forms at their
addresses; its other states (the forgot flow's question and sent steps) are covered by the selector's scope, not by a case.

### FOR THE OWNER (SIGNIN 17), old beside new, one sentence each: his to strike

- The Account page's "Reset via email instead": OLD, the mail's link lands on Create, signed in by the link, and never
  asks for a new password; NEW, it asks for a new password ("Set a new password", its two fields), and once it is set
  the person goes to sign in, as the forgot-password mail's road does.
- New password, Verify email and Email confirmed (the pages a mail leads to): OLD, the heading and the lines of words
  under it are set left; NEW, they stand in the middle, with the name above the heading, the confirmation lines and
  "Back to sign in"; the fields and buttons do not move.
No word changed. No figure, golden, snapshot, census row or stored picture moved; nothing waits for his signing.

### FOR THE JOINER (SIGNIN 17), every line of a shared file

- `src/AppViews.jsx` (shared): one import after `SIGNIN_ADDRESS_MODE`'s (`hasActiveRecoveryFlow` from
  `./lib/supabase.js`); in the effect "A MEMBER AT A SIGN-IN ADDRESS GOES ON", after its first line, three comment lines
  and one line. Nothing else.
- `src/styles/signinSheet.css` (this lane's): one rule of five selectors, with a comment of five lines, after the
  closing line's rule.
- `e2e/signin-one-container.spec.js` (this lane's): two describes appended.
- Untouched: `src/lib/auth.js`, `src/lib/supabase.js`, every page component, `src/App.jsx`, `src/copy/en.js`.

### WHAT STANDS AT THIS TIP

The base's own reds stand, no more: `phoneChromeFloor.census` (26 rows) and the citation walker's ARM 2 (26 rows), each
equal line for line to the seating base's. The lane's browser arms: 94. OPTIONAL FOLLOW-UPS (named, not built): a field
label on the short pages, if the shared controls' reader rules one; a browser arm for the forgot flow's later steps under
the short pages' rule's scope; the arms owed when purchases open (SIGNIN 16's).

SITE-PAGE SIGNIN 17 BUILT: unit 1 (the Account page's reset mail is asked for a new password: arm `021a4eeb1`, cure
`fe05145a3`) and unit 2 (the short pages' lines stand in the middle: arm `d0f673375`, cure `5fcd1f18d`, pictures
`3cf2f0d6d`). The close's commit is the one that carries this line.

## SIGNIN 18

`git rev-parse HEAD` at seating: **`0cc33a9a90f4712d056e393943d758713f75b584`** (the expected tip, equal to the remote's,
read by name; the checkout deepened). Seat: SIGNIN 18, a builder seat of the nineteenth chair (the start file
`docs/chair/2026-12-13/nineteenth/prompts/START-SIGNIN-18.txt` on `lane/chair-2026-11-08` at `9d5dd7617c`, its sha256
matched), this lane's one writer. Briefed by the reader's account `READ.md` at `21b09b67ea5b` and the chair's N-51 point
5, N-58 point 2, N-59 point 1, N-60 point 6; its units narrowed by the release bar (N-77 points 1 and 2): units 1, 2 and 4
as worded; unit 3, the fault beside G9 cured red first with its one arm, no separate arm for G9; unit 5 named, not
built; unit 6 only on the chair's word. Setup run by this seat: `npm ci`; the browser arms through a scratch config of
its own (the configured server on :5174 alone, the container's browser, traces off; never committed).
AT SEATING (20:23 UTC): the three push gates green (the type ratchet OK, 167 of ceiling 167; the strict-domain gate;
lint); the lane's browser arms 94 passed; the unit files `signinSheet`, `signinRoadsInPlace`, `authModalAskedForm`,
`signinPromisesAccount` and `tests/lib/routes.test.js`: 65 passed.

### UNIT 1, G7: THE POP-UP SHOWS ONLY WHEN ASKED; IT READS ITS ADDRESS AT EACH SHOWING; A SIGN-IN ELSEWHERE CLOSES IT

THE GUARANTEE (N-51 point 5 (b), with N-59 point 1 (a)): the pop-up shows only when a person asks for it or a page's own
guard asks for it; at each showing it reads its form and its return from the address, and an address that changes
under a showing pop-up counts as a showing; a sign-in made elsewhere closes it.
THE ARM: `e2e/signin-one-container.spec.js`, the describe `SIGNIN 18 unit 1` (appended; nothing above it changed). Two
tabs are two pages of one browser context (one storage, the sign-in client's own tab sync), the service answered from
fixed data for both (`wireTabs`). An in-site move is made as the site makes it (a history entry and the router's
wake-up), never a reload.
THE CHANGE: `src/store/authSlice.js`, in the sign-in listener's SIGNED_IN and TOKEN_REFRESHED write (where another tab's
sign-in reaches this one), two comment lines and one line: the open flag and the form asked for are forgotten.
`src/components/AuthModal.jsx`: the default export is now a wrapper of five lines (with a comment of three) that draws
the pop-up keyed by the address's path and query, so a changed address draws it afresh and it reads its form and its
`next` again; the body is the former function, renamed `AuthModalShowing`, unchanged. Nothing stored, no storage key,
no request, no word.
| case (describe `SIGNIN 18 unit 1`) | base `0cc33a9a9` | cure | plant `forgets` (the store line out) | plant `unkeyed` (the key out) |
|---|---|---|---|---|
| two tabs, the header's button: a sign-in in the other tab closes the pop-up; a sign-out there brings nothing back | RED (the pop-up unasked) | green | RED | green |
| two tabs, the Guide's button: the same | RED (the pop-up unasked) | green | RED | green |
| two tabs, the header's button: signed out here at the Account page, the sign-in address shows sign in; a sign-in lands on /account | green | green | green | green |
| two tabs, the Guide's button: the same | RED ("Create your account") | green | green | green |
| the guard's move under a showing pop-up (the Guide's pop-up, a guarded page asked for): sign in, the return /account | RED ("Create your account") | green | green | RED |
| Back under a showing pop-up to a sign-in address: sign in, the return its `next` | RED ("Create your account") | green | green | RED |
| Forward under a showing pop-up to a sign-in address: the same | RED ("Create your account") | green | green | RED |
The arm's commit `ea389eae3` held the Forward case opened by the header's button; under `unkeyed` it stayed green (its
form check could not tell, and its landing races the member's go-on effect), so in the cure's commit it opens by the
Guide's button. The arm as committed with the cure was run against the base's own source in a scratch worktree: the
column "base" above is that run (6 red, 1 green). Each plant restored: `src/store/authSlice.js` sha256 `b5314533...b5df78a6`,
`src/components/AuthModal.jsx` sha256 `76d44b05...6d496062`, each equal before and after.
GATES BY NAME at the cure: the lane's browser arms whole: **101 passed** (94 and these 7); every unit file that names
`AuthModal`, `authSlice` or `authModalOpen`, with `tests/lib/routes.test.js` (58 files): 648 passed, 2 skipped, 1 failed,
the base's own: `tests/docs/docCounts.test.js` ("ARCHITECTURE.md states the real migration count"), red the same in a
scratch worktree of the base; `npx eslint` of the three files: clean.
FOR THE OWNER (unit 1), old beside new: OLD, with the site open in two tabs, a pop-up opened in one came back by itself
after a sign-in and a sign-out in the other, and after a "free account" button it came back as "Create your account",
even at the sign-in address, and a sign-in from it landed on Create; NEW, a sign-in in either tab closes it for good, and
the sign-in address always shows sign in and returns the person to the page they were sent from. No word changed.

### UNIT 2, G1 AFTER UNIT 1: AN ARM ALONE (unit 1's cure holds it; no product file)

THE GUARANTEE (G1's sentence, on G7's sequence): each sign-in address opens the pop-up over the landing in its own form;
closed, it stands on /home; a member at an address is sent on.
THE ARM: `e2e/signin-one-container.spec.js`, the describe `SIGNIN 18 unit 2` (appended), one case: two tabs; the Guide's
"Create a free account" in tab A, a sign-in and a sign-out in tab B; then in tab A each of /signin, /register and
/reset-password reached in the site shows its form over the landing and, closed, stands on /home; signed in again in tab
B, a member moved to /register?next=%2Faccount ends on /account with no pop-up.
| case | base `0cc33a9a9` (the arm against the base's source, scratch worktree) | tip `3ce64739d` | plant `forgets` alone | plant `unkeyed` with `forgets` (unit 1's cure out whole) |
|---|---|---|---|---|
| the one case | RED ("Create your account" at /signin) | green | green (the key alone redraws the pop-up at each address) | RED (the same) |
Each plant restored, the two files' sha256 equal (`b5314533...`, `76d44b05...`). No cure of its own: unit 1's cure
leaves it green.

### UNIT 3, THE ROW BESIDE G9 (by message alone; its particulars are in no file)

THE GUARANTEE: a person is only ever sent on to a page of this site, by the app's own check, and a link the check
refuses lands the person where a refused link lands today (/create), never on the site's error screen.
G9'S HOLDER (no separate arm for G9, N-79 point 2): `tests/lib/routes.test.js`, green at every step of this seat.
THE ARM: `e2e/signin-one-container.spec.js`, the describe `SIGNIN 18 unit 3` (appended), two cases over generated `next`
values: a member arriving at a sign-in address, and a person signing in there; each ends on /create, on this site, with
no error screen.
THE CHANGE: `src/lib/routes.js`, `isSafeNextPath`: one condition added, and one line of its comment. Nothing else; no
caller changed; no word, nothing stored, no request.
| case (describe `SIGNIN 18 unit 3`) | tip `04c95bf07` | cure | plant `out` (the added condition taken out) |
|---|---|---|---|
| a member arriving at a sign-in address | RED | green | RED |
| a person signing in at the sign-in address | RED | green | RED |
The plant restored, `src/lib/routes.js` sha256 `bd601204...5afde7ff6b8b` equal before and after; the comment was then cut
to the guarantee alone (the file's sha256 at the commit `ec5f9d06...25085b84`, the code unchanged).
GATES BY NAME at the cure: every unit file that names `isSafeNextPath`, `lib/routes`, `signinAddress` or `useRoute` (66
files run): 707 passed, 6 skipped, 2 failed, each the base's own (`tests/docs/architectureFreshness.test.js`, its two
migration-count cases, red the same in a scratch worktree of the base); `npx eslint` of the two files: clean.
The lane's browser arms whole after the cure (the final file): **104 passed** (94, unit 1's 7, unit 2's 1, unit 3's 2).

### UNIT 4, ONE REQUEST (N-59 point 1 (b))

THE GUARANTEE: while a sign-in waits, a second press sends nothing.
THE ARM: `e2e/signin-one-container.spec.js`, the describe `SIGNIN 18 unit 4` (appended), three cases, the service's
answer held (`wireHeld`) while Enter is pressed three times: sign in (one sign-in sent); create account (one sign-up
sent); forgot password, its email step (one look-up) and its question step (one answer). The answer released, the form
goes on as before.
THE CHANGE: `src/components/auth/AuthPanel.jsx` and `src/components/auth/ForgotPasswordFlow.jsx`, each in its Enter
handler: Enter sends only while no request waits (`&& !loading`), as the disabled button already does; one comment line
each. No word, nothing stored, no request added.
| case (describe `SIGNIN 18 unit 4`) | tip `27a6b8e56` | cure (three repeats) | plant `panel` (AuthPanel's condition out) | plant `forgot` (ForgotPasswordFlow's out) |
|---|---|---|---|---|
| sign in | RED (3 sent) | green x3 | RED | green |
| create account | RED (3 sent) | green x3 | RED | green |
| forgot password, both steps | RED (3 look-ups) | green x3 | green | RED |
Each plant restored: `AuthPanel.jsx` sha256 `d71bddc9...`, `ForgotPasswordFlow.jsx` sha256 `0cacc780...`, equal before and after.
GATES BY NAME at the cure: every unit file that names `AuthPanel` or `ForgotPasswordFlow` (10 files): 42 passed;
`npx eslint` of the three files: clean.
The lane's browser arms whole after the cure: **107 passed** (94, and this seat's 13).

### UNIT 5, NAMED, NOT BUILT (N-77; N-79 point 2)

The four rows the reader's plants left unproven: an address shows its own form first, whatever was asked before (P2);
a field's autocomplete (P4); the fields' order (P5); the short pages' rule nowhere else, on the forgot flow's later
steps (P23).

### UNIT 6, NOT BEGUN

No entry of the chair's names a joined tree's tip (the record read at the close). The four files the join's measure
found in conflict (`src/App.jsx`, `src/components/howto/LivingWorldTab.jsx`, `src/config/pageBackgrounds.js`,
`tests/design/siteGrammarSheet.test.js`) were not touched by this seat.

### FOR THE READER (SIGNIN 18), each unit's guarantee, its arms by name and what each holds

| unit | guarantee | arms (in `e2e/signin-one-container.spec.js`) | holds |
|---|---|---|---|
| 1 | the pop-up shows only when asked; at each showing it reads its form and return from the address, a changed address counting as a showing; a sign-in elsewhere closes it | `SIGNIN 18 unit 1`, 7 cases | two tabs (each button): a sign-in elsewhere closes it, a sign-out there brings nothing back; a sign-out here at the Account page shows sign in and returns to /account; the guard's move, Back and Forward under a showing pop-up |
| 2 | G1 after the two tabs' sequence | `SIGNIN 18 unit 2`, 1 case | each address in its own form over the landing, closed on /home; a member sent on |
| 3 | a refused link lands where a refused link lands, never on the error screen | `SIGNIN 18 unit 3`, 2 cases | a member arriving and a person signing in, over generated values; G9 itself by `tests/lib/routes.test.js` |
| 4 | while a request waits, a second press sends nothing | `SIGNIN 18 unit 4`, 3 cases | sign in, create account, forgot password's two steps |
The reader may read: unit 1's key redraws the pop-up on any change of path or query, so typed values are not kept
across Back or Forward over a button's pop-up (by the guarantee, a showing); unit 1's store line runs in the listener's
signed-in write, which another tab's sign-in reaches (measured on two pages of one browser context, not on two
windows of a desktop browser).

### FOR THE JOINER (SIGNIN 18), every line of a shared file

- `src/store/authSlice.js`: in the sign-in listener's SIGNED_IN and TOKEN_REFRESHED `set`, after `state.sessionEvicted =
  false;`, two comment lines and one line.
- `src/components/AuthModal.jsx`: before the former `export default function AuthModal(...)`, a comment of three lines
  and a wrapper of four lines; the former function renamed `AuthModalShowing`, its body unchanged.
- `src/lib/routes.js`: `isSafeNextPath`, one condition added and one comment line.
- `src/components/auth/AuthPanel.jsx`, `src/components/auth/ForgotPasswordFlow.jsx`: each Enter handler, one condition
  and one comment line.
- `e2e/signin-one-container.spec.js` (this lane's): four describes appended.
- Untouched: `src/App.jsx`, `src/AppViews.jsx`, `src/copy/en.js`, every stylesheet.

### FOR THE OWNER (SIGNIN 18), in a person's words, old beside new: his to strike

- Two tabs: OLD, if you opened the sign-in box in one tab and then signed in in another (the emailed sign-in link does
  that), the box came back by itself when you later signed out, and after a "free account" button it came back as
  "Create your account", even at the sign-in address, and signing in from it took you to Create; NEW, signing in in
  either tab closes the box for good, the sign-in address always shows sign in, and signing in returns you to the page
  you were sent from.
- With the box open, Back or Forward onto a sign-in address: OLD, the box kept the form and destination it opened with;
  NEW, it shows that address's form and returns you where that address says.
- A malformed sign-in link: OLD, some could show the site's error screen; NEW, they take you to Create, as other
  refused links do.
- Pressing Enter several times while a sign-in, a new account or a password reset is slow: OLD, each press sent another
  request; NEW, one is sent.
No word changed. No figure, golden, snapshot, census row or stored picture moved; nothing waits for his signing. FOR
THE OWNER'S SIGNING: nothing (no test line of an earlier seat was re-aimed).

### OPTIONAL FOLLOW-UPS (named, not built)

- New password's page (`SetNewPasswordPage.jsx`, a page and not the pop-up) has the same Enter shape as unit 4 cured.
- Forgot password's question step: Enter still sends while the service has said "too many tries" (the button is
  disabled then); the server refuses it.
- Unit 5's four rows, above.

### WHAT STANDS AT THIS TIP

The base's own reds stand, no more: in the unit files this seat ran, `tests/docs/docCounts.test.js` and
`tests/docs/architectureFreshness.test.js` (migration counts), each red the same in a scratch worktree of the base. The
lane's browser arms: 107. The three push gates green at each push.

### RESUME PLAN (after SIGNIN 18)

Units 1 to 4 are built and pushed; unit 5 is named; unit 6 waits for an entry of the chair's that names a joined tree's
tip. A successor reads COMMON, its start file and this section, runs the lane's two browser specs (107) through a
scratch config on :5174 with the container's browser, and begins unit 6 only on that entry: merge the named tip into
the lane in a commit of its own, resolve the four files so both sides' work stands, then the lane's arms and the three
gates.

SIGNIN 18 BUILT: unit 1 (arm `ea389eae3`, cure `3ce64739d`), unit 2 (arm `04c95bf07`), unit 3 (arm `c81a0e231`, cure
`27a6b8e56`), unit 4 (arm `980e5c621`, cure `4897e615b`). The close's commit is the one that carries this line.

## SIGNIN 19

`git rev-parse HEAD` at seating: **`f86a2b73278d20967688b24e978bd7fc634403d6`** (the expected tip, equal to the remote's,
read by name; the checkout deepened). Seat: SIGNIN 19, a builder seat of the nineteenth chair (the start file
`docs/chair/2026-12-13/nineteenth/prompts/START-SIGNIN-19.txt` on `lane/chair-2026-11-08` at `976f726266d6`, its sha256
matched). Units: (1) the app's own check narrowed by one condition (the owner's order of 23:35 UTC on 2026-12-13, N-100
point 2), its particulars by message alone; (2) the joined tree merged into the lane (the lane's unit 6). Setup run by
this seat: `npm ci`; the browser arms through a scratch config outside the repository (the configured server on :5174,
the container's browser, traces off; never committed). The base's figures are SIGNIN 18's at this same tip (COMMON
point 16 (d)).

### UNIT 1, THE CHECK NARROWED BY ONE CONDITION

THE GUARANTEE: a person is only ever sent on to a page of this site, BY THE APP'S OWN CHECK: the check
(`src/lib/routes.js`, `isSafeNextPath`) refuses a `next` whose path is not already in its plainest form, and such a link
lands where a refused link lands (/create), never on the site's error screen.
MEASURED FIRST (00:08 UTC on 2026-12-14), one table sent to the chair by message: none of the arms' or the holder's
values hold the class and pass at the base, so no stop. The class, made exact by the measure, went by message alone.
THE ARM, alone, red at the base `f86a2b73278d`: `e2e/signin-one-container.spec.js`, the describe `SIGNIN 19 unit 1`
(appended), two cases over generated values (a member arriving; a person signing in): both RED at the base; and
`tests/lib/routes.test.js`, the describe `routes: isSafeNextPath refuses a path not in its plainest form (SIGNIN 19
unit 1)` (appended), two cases: "refuses each generated value" RED at the base, "still passes every plain page" green.
THE CHANGE: `src/lib/routes.js`, `isSafeNextPath`: one condition added and one line of its comment. Nothing else; no
caller changed; no word, nothing stored, no request.
| case | base `f86a2b73278d` (arm `08ac24154`) | cure | plant `out` (the added condition taken out) |
|---|---|---|---|
| browser: a member arriving at a sign-in address | RED | green | RED |
| browser: a person signing in at the sign-in address | RED | green | RED |
| holder: refuses each generated value | RED | green | RED |
| holder: still passes every plain page | green | green | green |
The plant restored: `src/lib/routes.js` sha256 `7b2b6b03f0093d33...ac5c953878` before and after, equal. BOUND (a): the
condition is one more `&&`, so it narrows and widens nothing; by the seat's own measure, every value of the arms and
the holder that passed at the base still passes and lands as before, and every value refused stays refused.
GATES BY NAME at the cure: the lane's browser arms whole: **109 passed** (SIGNIN 18's 107 and these 2); every unit file
that names `isSafeNextPath`, `lib/routes`, `signinAddress` or `useRoute` (69 files run): 784 passed, 6 skipped, 3 failed,
each the base's own, red the same in a scratch worktree of the base: `tests/docs/architectureFreshness.test.js` (its two
migration-count cases, as SIGNIN 18 named) and `tests/components/phoneChromeFloor.census.test.js` (its route baseline
row, which counts pages' sizes, not the check); `npx eslint` of the three files: clean.

### UNIT 2, THE JOINED TREE MERGED INTO THE LANE (the lane's unit 6)

THE TIP, read by name at 00:24 UTC on 2026-12-14: `lane/fifth-join-2026-12-13` at
**`d3cb5a1407603f488195bd2908a7e1f22bbc6d9b`**. One merge, one way, in a commit of its own (`752610bd8`). The conflicts
were exactly the four files the join's measure named; no other file conflicted. Four more files merged clean
(`src/components/SettlementsPanel.jsx`, `src/copy/en.js`, `src/lib/auth.js`, `src/lib/routes.js`), each equal to git's
own three-way merge of the two sides: the commit hook changed nothing of the joined tree.

### FOR THE JOINER (SIGNIN 19, unit 2), each of the four files: whose lines, and why

- `src/App.jsx` (two places, the ground's preload and the painted ground): the join's call (`params` and `search`
  passed, for a view that lists its pages) with the lane's one change kept: at the three sign-in addresses the ground is
  the landing's (`home`), since those addresses draw the landing under the pop-up.
- `src/components/howto/LivingWorldTab.jsx`: the join's ladder (its classes, its imports, the two imports it took out
  stay out) with the lane's two imports, its two store reads and its press: the free-account rung opens the pop-up in
  create account for a person with no account, and travels as before for a member.
- `src/config/pageBackgrounds.js`: both sides' washes (`WASH_NAMES` holds the lane's `signin` and the join's five) and
  both sides' grounds (the lane's three mail pages on the sign-in wash; the join's four pages and Create's two forms).
- `tests/design/siteGrammarSheet.test.js`: both sides' describes, the lane's sign-in sheet first, then the join's Hall,
  legal and Create sheets.
- NAMED, NOT BUILT (the chair's word of 00:52 UTC on 2026-12-14, point 3): the joined Guide grows by about 300 px
  within half a second of its first paint, with no press. It is the joined tree's, not the sign-in's; no first screen is
  broken by it. Not this lane's to cure.
- THE REDS THAT ARE THE JOINED TREE'S OWN, the census row held for the one signing, and the lane's own entries in two
  of them: under "AFTER THE MERGE" below.

### AFTER THE MERGE: WHAT WAS RUN, AND THE REDS BY NAME

UNIT FILES (156 files: every unit file that names the four files, the sign-in's unit files, and the files that name the
check): 2,681 passed, 40 skipped, 14 failed, in 8 files. THE SAME 14 CASES ARE RED AT THE JOIN'S TIP `d3cb5a140` (a
scratch worktree, the 8 files): the joined tree's own, not this lane's: `doorSites.walker`, `phoneChromeFloor.census`
(two cases), `deepCraftKillList` (borderRadius 78 of 77, boxShadow 60 of 59), `architectureFreshness` (two),
`docCounts`, `negativeAssertionAnchor.walker`, `proseCorpusBytes` (two), `dossierProseManifest` (three). Two of them
carry the lane's own entries as well, each red the same at the lane's base `f86a2b73278d` (a scratch worktree), so not
the meeting's: `negativeAssertionAnchor.walker` lists `tests/ui/authModalAskedForm.test.jsx` (three bare negatives) beside
the join's six files; `phoneChromeFloor.census` lists the six sign-in and mail rows beside the join's. ONE ROW MOVES BY
THE MEETING, held for the join's one signing, not taken again: the census's `/about/guide` row reads floored 9 -> 2
merged (9 -> 11 at the lane's base, 9 -> 0 with its files collapsed at the join's tip).
THE LANE'S BROWSER ARMS on the merged tree: 102 passed, 7 failed. (i) FIVE (SIGNIN 18 unit 1's four two-tab cases with
a sign-out, unit 2's one case): the Account page's button is "Sign out" in the joined tree (a words ruling), and the
arms asked for "Sign Out": re-aimed, below; with it all five green. (ii) TWO (`SIGNIN 15 P7 G14`, "(a) closed by
Close" and "(a) closed by Escape": 14 px off, steady): THE PRODUCT HOLDS G14: measured, the pop-up's opening and its
close leave the scroll where it was; the joined Guide grows by some 300 px within half a second of its first paint, with
no press, and the arm reads its start point while it grows. THE CHEAPEST MOVE OF THE TEST'S FORM (the start point read
once the page's height stands still) was tried uncommitted: all of G14 and SIGNIN 18 units 1 and 2 green twice over;
then taken out, the spec's sha256 equal to the re-aimed file. IT WAITS FOR THE CHAIR'S WORD (a test of the sign-in, of a
kind point 16 (a) does not release).
THE CHAIR'S WORD, 00:52 UTC on 2026-12-14: GO, THE MOVE SIGNED BY THE CHAIR, within two bounds: the wait for the height
to stand still is bounded (10 s) and when it runs out the case fails with "the page never stood still", never passing by
giving up; nothing else of the arm moves (no other case, no tolerance, no retry). Built: `pressGuideRoad` in
`e2e/signin-one-container.spec.js`, the poll and one more scroll into view before the start point is read; the
assertion stays under 2 px.

### SIGNED BY THE SEAT (N-96)

- `e2e/signin-one-container.spec.js`, three lines (the describes `SIGNIN 18 unit 1` twice, `SIGNIN 18 unit 2` once):
  OLD `getByRole('button', { name: 'Sign Out', exact: true })`, NEW `{ name: 'Sign out', exact: true }`. The cause: the
  joined tree's Account page names its button "Sign out" by a words ruling (WORDS-BUILD C2, RULED-8).

### FOR THE OWNER (SIGNIN 19)

- Unit 1: a malformed link that sends a person on after signing in, written so that it is not in its plainest form:
  OLD, some reached a page of this site by a roundabout address; NEW, they take the person to Create, as other refused
  links do. Every ordinary link lands as before. No word changed.
- Unit 2: nothing a person sees changes by the merge itself: both sides' work stands in the four files.

### AT THE CLOSE (00:57 UTC on 2026-12-14)

THE LANE'S BROWSER ARMS on the merged tree, with the re-aim and the chair's signed move: **109 passed** (SIGNIN 18's 107
and unit 1's 2). The three push gates green at every push. FOR THE OWNER'S SIGNING: nothing of this seat's; the census's
`/about/guide` row is held for the join's one signing (above). SIGNED BY THE SEAT: the one re-aim above. SIGNED BY THE
CHAIR: the G14 arm's start point (above).

### RESUME PLAN (after SIGNIN 19)

Units 1 and 2 are built and pushed. The lane now holds the fifth join's tip `d3cb5a140760` and meets the join clean in
the four files; the chair names the lane's tip to the joiner as merge 11. The lane's own entries in two of the joined
tree's ratchet reds (`tests/ui/authModalAskedForm.test.jsx`'s three bare negatives; the sign-in and mail rows of the
phone floor census) are red at the lane's base too, named, not built. A successor reads COMMON, its start file and this
section, and runs the lane's two browser specs (109) through a scratch config on :5174 with the container's browser.

SIGNIN 19 BUILT: unit 1 (arm `08ac24154`, cure `f9435fd18`), unit 2 (the merge `752610bd8`, the re-aim `576c1c324`, the
chair's move on the G14 arm in the close's commit). The close's commit is the one that carries this line.
