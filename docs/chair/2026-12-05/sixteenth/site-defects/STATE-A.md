# SITE-DEFECTS A: state

Seat SITE-DEFECTS A of the sixteenth chair; branch `lane/site-defects-a-2026-12-06`, cut from the fourth join at `fcc2894a`. Brief: `docs/chair/2026-12-05/sixteenth/site-defects/COMMON-SITE-DEFECTS.md` on `lane/chair-2026-11-08`, section A. Hours from `date -u` in the commands that wrote them; the last write is stamped at the foot.

## Where it stands

Section A is in, except P30, which is LEFT (see the end). Eleven cure commits, each with its own red-first test, its own plant in `scripts/mutation-sweep.sh` and its own row in `scripts/mutation-coverage-manifest.json`. Two defects are stopped with their measurements (P4, P8). One section-g row does not fall on these pages (the free plan's two names).

How things were measured: a local `vite build --mode e2e` served by `vite preview` (the base on :4180, the tip on :4182), Playwright with every non-localhost request aborted, accounts stood in for by the mock-auth seam (`settlement_mock_auth`), as the study's `cap.cjs` did. P8 also on a configured dev server (`VITE_SUPABASE_URL=https://mock.supabase.co`, `VITE_E2E_LOCAL_DATA=false`, Supabase requests aborted), the shape of the live site. CONFIRMED = executed here; anything else is marked PLAUSIBLE.

## One row a defect

| No. | Reproduced (route, state, width) | Cure | Commit | Test (red on parent → green) | Plant (clean / planted / restored) | Pictures looked at |
|---|---|---|---|---|---|---|
| P2 | CONFIRMED: /signin and /register, signed out, 1440 and 390: Email address and Password focus-visible with outline-style none, border unchanged | Inline `outline: none` removed from the auth Input; the house ring draws | 4ede3bf61 | tests/ui/authFieldFocusContract.test.jsx: 2 red → 2 green | 2 passed / 2 red, title_matches=1 / byte-identical, 2 passed | before and after, 1440 and 390: 3px house ring on the focused field |
| P3 | CONFIRMED: /signin and /register, signed out, 1440 and 390: "Create an account" and "Sign in" in GOLD rgb(201,162,76), no underline, on the painting under the card; at 1440×900 the sign-in one is below the fold | FooterLink in the sentence's ink (`inherit`), underlined. The one link each way already existed and is kept | 3b7a02de9 | tests/ui/authCrossLinkContract.test.jsx: 3 red → 3 green | 3 / 3 red, title_matches=1 / byte-identical | after 1440 and 390: both links legible, underlined |
| P4 | Reproduced (a free account, /account, 1440: a select of 8 models). NOT A DEFECT BY THE CODE: a free account can use it. Every account has one free Narrative, then credits, which the Subscription section sells to any account that is not staff (`AccountSubscriptionSection.jsx`, the purchase block renders for `!isElevated`); `aiSlice.js`: "AI features are gated by credits, not account tier"; `generate-narrative` reads `profiles.model_preference` with no tier check. LEFT AS IT IS, by the ruling | none | none | none | none | before only |
| P6 | CONFIRMED: /checkout/success, signed out, no session, 1440: tab "Purchase Complete · SettlementForge" over "We couldn’t verify this dossier" | `seo.js` gains `setViewStateTitle(view, title)`: a page names its own state and App's per-route pass reads it. The checkout page names each state by its own heading; the route table's title becomes "Confirming your purchase" | 4e831af2e | tests/ui/checkoutTitleContract.test.jsx (mounts the page as App does): 2 red → 2 green | 2 / 1 red, title_matches=1 / byte-identical | after 1440 and 390: title and heading agree |
| P7 | CONFIRMED: /confirm-email, signed out, 1440: heading "Email confirmed" over "We could not confirm this link" | Heading "Email confirmed" only once confirmed; otherwise "Verify your email" (auth.verify.title) | 0913c4595 | tests/ui/confirmEmailHeadingContract.test.jsx: 2 red → 3 green | 3 / 2 red, title_matches=1 / byte-identical | after 1440 and 390 |
| P8 | STOP: NOT REPRODUCED on the configured build. /set-new-password with no token prints the fallback ("This page completes a password reset…") and not the line; the line prints only on the build with no backend, where the page starts on its form because there is no token to parse. The study's own rule (roadmap 4.L) counts no line that prints only with no backend | none | none | none | none | the configured capture, 1440 |
| P9 | CONFIRMED: /account?section=data, a free account, 1440: "Research is on by default" and "It's on by default" beside the research switch drawn off; `lib/consent.js` stores research off (consent model v3) | The two sentences say off by default | 015d30161 | tests/ui/privacyDefaultWordsContract.test.jsx: 2 red → 2 green | 2 / 2 red, title_matches=1 / byte-identical | after 1440 |
| P15 | CONFIRMED: /compendium, signed out, 1440, Ctrl+K: "Account" offered | The palette reads the router's 'auth' guard against the signed-in state | e84444620 | tests/ui/paletteSignedOutContract.test.jsx: 1 red → 2 green | 2 / 1 red, title_matches=1 / byte-identical | after 1440 and 390: Account absent |
| P23 | CONFIRMED: /reset-password, 1440: "Back to Sign In" under "Back to sign in"; /verify-email "Go to Sign In" against /confirm-email "Go to sign in" | Sentence case everywhere in the family, from the copy file's keys | 5dab4333a | tests/ui/authLinkBackSpellingContract.test.jsx: 3 red → 3 green | 3 / 2 red, title_matches=1 / byte-identical | after 1440 and 390 |
| P27 | CONFIRMED: /admin, a free account, 1440 and 390: "NOT THIS ACCOUNT", no way onward | One link to Create, "Forge a settlement", body ink, underlined | 7e1c62a85, 525ffa172 | tests/ui/staffRefusalOnwardContract.test.jsx: 1 red → 1 green | 1 / 1 red, title_matches=1 / byte-identical | after 1440 and 390; keyboard focus draws the 3px ring |
| G placeholder | CONFIRMED: /signin and /register, 1440: label and placeholder in the same words (Email address, Password, Confirm password) | The three placeholders go; the labels stay | e083f1618 | tests/ui/authLabelPlaceholderContract.test.jsx: 2 red → 2 green | 2 / 2 red, title_matches=1 / byte-identical | after 1440 and 390 |
| G mailed link | CONFIRMED in the printed auth copy: sign-in link, secure link, confirmation link, fresh link, recovery link | Three links, three names: sign-in link, confirmation link, reset link; "fresh" becomes "new" | a8a6996cd | tests/copy/authMailedLinkNames.test.js: 2 red → 2 green | 2 / 1 red, title_matches=1 / byte-identical | after 1440 (reset page) |
| G subscription | CONFIRMED: /account?section=subscription, a paid account, 1440: list "Subscription", heading "Subscription & Credits" | The heading takes the list's word | b28ebe3c0 | tests/ui/accountSubscriptionNameContract.test.jsx: 1 red → 1 green | 1 / 1 red, title_matches=1 / byte-identical | after 1440 and 390 |
| G free plan | NOT ON THESE PAGES: register prints "Create a free Wanderer account" (name Wanderer, price free, as ruled); the free account's Subscription section prints neither "Free" nor another name (tip build, 1440). The "Free" name is in Pricing's table, a section C page | none | none | none | none | none |
| P30 | LEFT, not started (see below) | | | | | |
| P39 (the chair's message, 08:57 UTC) | CONFIRMED on the production build (`npm run build`, `vite preview`), signed out, 1440 and 390: `/no-such-page` and `/nowhere?x=1` land on /create (`/create?x=1`) with no notice (no `role=alert`). `/compendium/no-such-entry` is matched by the Compendium's own entry route and stays on the Compendium, so the router never calls it not found there. WHY (PLAUSIBLE, read, not proven by a test): `AppViews` (with `useMissedPath`'s latch inside it) renders inside App's `<Suspense>`; on a cold load both `NotFoundNotice` and `GenerateWizard` are lazy, so the first render suspends and React throws away the uncommitted subtree, the latch's `useState` included. Meanwhile App's effect (outside the boundary) has already rewritten the URL to /create, so when AppViews mounts for real, `notFound` is false and the latch starts at null. | NOT BUILT: stopped at the context limit | none | none | none | the six pictures, before only |

## The words, old to new (the owner's veto)

| Where | Old | New | Why |
|---|---|---|---|
| /verify-email refusal (auth.verify.goSignIn) | Go to Sign In | Go to sign in | P23: one spelling, sentence case |
| /reset-password footer; the inline close after a sign-up | Back to Sign In | Back to sign in (auth.button.backToSignIn, already in the copy file) | P23 |
| /confirm-email heading while checking and on failure | Email confirmed | Verify your email (auth.verify.title, already printed by /verify-email) | P7 |
| /checkout/success tab title | Purchase Complete · SettlementForge | each state's own heading: Confirming your purchase / Still confirming your purchase / We couldn’t verify this dossier / Your dossier is ready, then " · SettlementForge" | P6 |
| Account › Data lead (PrivacySettings.jsx, inline) | Research is on by default and anonymous; | Research is anonymous and off by default; | P9 |
| Account › Data research row (inline) | It's on by default; you can turn it off here at any time. | It's off by default; you can turn it on or off here at any time. | P9 |
| /admin refusal, new link (reads valueLadder.rungs.tries.cta; no new key) | (none) | Forge a settlement | P27: the Create page's own call, already printed by the value ladder |
| /reset-password subtitle (auth.resetPageSubtitle) | a secure link | a reset link | G: one name for the reset link |
| /set-new-password lead (auth.setNew.prose) | your recovery link | your reset link | G |
| /set-new-password failure (auth.setNew.failed) | The recovery link may have expired. Request a fresh one. | The reset link may have expired. Request a new one. | G |
| /verify-email refusal (auth.verify.expired) | request a fresh link | request a new link | G ("a new link", as auth.setNew.requestProse says) |
| /confirm-email refusal (auth.confirm.failed) | request a fresh one | request a new one | G |
| Account › Subscription heading (account.subscriptionHeading) | Subscription & Credits | Subscription | G: the section list's word |
| /no-such-page notice (refusals.pageNotFound.body), the chair's cut, NOT YET APPLIED | ...or the link that sent you here may have gone stale. | ...or the link may have gone stale. | P39, for the owner's veto; goes in with P39's cure |
| /signin, /register field placeholders | Email address / Password / Confirm password (in the box) | (none: the label above names the field) | G: a placeholder that repeats its label goes |

## Pins that held the defects (each one assertion changed, the reason in the test)

- `tests/ui/privacySettings.test.jsx`: asserted `/turn it off here at any time/`, the P9 sentence.
- `tests/components/staffOnlyRoute.test.jsx`: asserted no link at all on the staff refusal (P27). Its no-button and sells-nothing arms are kept; its title still says "it offers NO door" (only the assertion was changed, as the brief requires); the chair may wish to retitle it.
- `tests/copy/copy.test.js`: asserted 'Subscription & Credits'.
- `tests/ui/authPanelOAuth.test.jsx` and `e2e/flow-b-auth-credits-ai.spec.js` (3 lines): found the email field by its repeated placeholder; now by its label. The e2e lines were NOT run here (PLAUSIBLE: `getByLabel` reads aria-labelledby).

## Gates

- `tests/lint` and `tests/design`, whole. The base (`fcc2894a`, scratch worktree): 22 reds, all in `tests/lint`, by name: mutationCoverageManifest TOTALITY (two security files of the base with no entry: `figurelessRosterReadsEmpty`, `incomeMixFollowsPrintedShares`); observedShapeReaders ×3; proseComposed A0b; proseCorpusBytes ×2; proseWiringCensus ×9; ruinFilterRoster; siteCoherenceRatchet C1; sovereigntyLightingContract; tuningRegister ×2; writerReach. The tip at b28ebe3c0: 25 reds, the base's 22 and three of this lane's own: refusalNoticeCoverage 3b (StaffOnlyPage read `refusals.*`), negativeAssertionAnchor (three bare negatives in two of my tests), sovereigntyLightingContract's each-family debt (108 > 106, my two `test.each`). All three cured in 525ffa172 and re-run green there (CONFIRMED by file); `tests/lint` and `tests/design` were not re-run whole after it, so the tip's set equal to the base's 22 is PLAUSIBLE. `tests/design`: no red on the base or the tip.
- Tests that name a file I touched, run: `tests/ui/*` of this lane, `authUiShell`, `a11y.audit`, `authMobileReflow`, `forgotPasswordFlow`, `CommandPalette`, `CommandPaletteHost`, `postGenCoach`, `staffOnlyRoute`, `refusalNotice`, the 27 files naming `lib/seo`, `lib/routes` or the checkout page, the five naming PrivacySettings, and `tests/copy` whole. Reds: `tests/docs/architectureFreshness.test.js` ×2 (migration count 215 against 216) and `tests/copy/landingProseGrounding.test.js` (realm body), both red on the base too. Not mine.
- `npm run build` (production) on the base and the tip: both exit 0.
- First paint (the files `dist/index.html` loads: 9 scripts and styles): base 1,238,725 B raw, 393,517 B gzip; tip 1,238,930 B raw, 393,611 B gzip: +205 B raw, +94 B gzip, all of it the state-title seam in the eager `src/lib/seo.js` (P6). `tests/build/vendorPdfLazy.test.js`, `firstPaintNonJs`, `metaShell`, `prerenderRoutes` on the tip's dist: 71 passed, 23 skipped, 0 red. No stored figure was re-recorded; no ceiling was seen to move (PLAUSIBLE for the 23 skipped arms).

## For the owner or the chair (not done, by scope)

1. Account › Data's research row keeps its heading, "You're helping improve the generator" (the owner's words, pinned as his in `tests/ui/privacySettings.test.jsx`). Beside a switch that is off by default, the heading says something that is not true until the visitor turns it on. His to reword.
2. The Privacy policy says research is "on by default (opt-out)" (`src/components/legal/PrivacyPage.jsx`), as v2 did. Lane C may not change one character of the legal text; the lawyer's text and the stored default disagree. His.
3. The account menu's "Manage subscription & credits" opens /pricing, not the Account's Subscription section (read in `App.jsx`, `onManageSubscription: () => setView('pricing')`; not clicked here, PLAUSIBLE). The commit b28ebe3c0 says "measured"; that was a reading of the code, corrected here.
4. The auth Select (security questions at sign-up) carries the same inline `outline: none` as P2's fields; it does not render on the build with no backend, so it was not reproduced and not touched. Intake for the next lane that can reach it.
5. The sign-in modal's two tabs read "Sign In" and "Create Account" (Title Case). Not a way back, so outside P23.

## Left, in order

0. P39 (added by the chair). The likely cure lies in routing files only: keep the missed address outside the subtree that suspends, either by latching it at module level in `src/hooks/useMissedPath.js` (its header calls it "component-local, deliberately"; the cure changes that reason) or by reading it in App above the `<Suspense>`. Red first: a test that mounts the hook under a `<Suspense>` with a lazy sibling while an outer effect calls `replacePath('/create')` (the App order), expecting the notice. Then the chair's four-word cut in `refusals.pageNotFound.body`. Before building, fetch `lane/site-defects-b-2026-12-06`: section B holds P26, the same notice.

1. P30, titles and descriptions. The seam it needs is built (P6's `setViewStateTitle`). What remains: a description for each of the Library, the Realm, Account, Admin, the sign-in family, checkout and the DM Screen in `VIEW_DESCRIPTIONS`; Create's title; Account's title by section (through the seam); the error box's title (through the seam); `/howto`'s description; the sign-in family's titles in sentence case from each page's heading. Every description added is first-paint bytes in the eager `seo.js` (its own comment: "a few hundred bytes of headroom"), so the byte ceiling must be read first.

Last written 2026-12-06 08:45 UTC, at the tip after 525ffa172.
Updated 2026-12-06 08:59 UTC: P39 measured and stopped at the context limit.

## SITE-DEFECTS A2, the successor (from e82102eb4)

Seat SITE-DEFECTS A2 took the branch at e82102eb4 on the chair's ruling: the eleven cures and the two stops above are accepted; "P39" is section B's P26 and is not this seat's (left untouched). Its list, in order: P30 narrowed (titles; descriptions only for a page reachable without an account with none or a generic one); the account menu's "Manage subscription & credits" measured; the sign-up select's focus mark (note 4); the free plan's two names (section g).

IN PROGRESS at 2026-12-06 09:47 UTC: P30 built in three units (689a80e33, dfd5b0322, 2d5ec7f00, with 58dcd989e for the sweep); note 4 built (cd8379a55). Measurements, pictures and bytes next; this section is completed below when they are in.
