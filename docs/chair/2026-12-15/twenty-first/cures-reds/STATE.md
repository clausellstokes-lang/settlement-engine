# CURES REDS 1: STATE (kept current at every push)

Seat: CURES REDS 1, a builder of the TWENTY-FIRST chair (session_019yED1Q88q87QZZumdG6rAK). Session:
session_019yED1Se5hWiEwowuEKJDvj. Seated 2026-12-16 at about 00:58 UTC by message (no start file on the record yet;
the chair writes it as `prompts/START-CURES-REDS-1.txt`). Branch `lane/cures-reds-2026-12-16`, made at
`bb487ca572c72aee94e1f5663254fab17a45013c` (THE SECOND MERGE, the tip of `lane/fifth-join-2026-12-13`), checkout equal.
Read: COMMON-TWENTIETH, COMMON-TWENTY-FIRST, X-7 and X-8 of the chair's file (no newer entry at 01:00 UTC), the
joiner's STATE at the base, the lanes' sections TO FIX AFTERWARDS, the seven merge commits of the one merge.

## BASE REDS (run on `bb487ca5`, 01:03 to 01:25 UTC; by file, the count of red cases)

Unit runs (vitest, by name): `tests/design/*` whole by file and `tests/ui/frameFloatingPanel.test.jsx` (30 red of
519); the look and auth unit files (`tests/components/look*`, `tests/ui/look*`, `tests/ui/auth*`,
`tests/ui/*Look*`, `tests/components/primitives/editorHalo`: 18 red of 410); the sign-in's unit files outside
design (3 red: `arrowHeader` 1, `washWrapper` 2).

| file | red | unit of the seating |
|---|---|---|
| `tests/ui/authUiShell.test.jsx` | 1 | (1) THE SIGN-IN SHELL'S WIDTH RED: CURED, below |
| `tests/ui/frameFloatingPanel.test.jsx` | 3 | (2) |
| `tests/design/galleryListGuards.test.jsx` | 15 | (3) |
| `tests/components/lookPanelsPageHead.test.jsx` | 4 | (4) the panels' page head |
| `tests/components/lookPanelsFoldMarks.test.jsx` | 1 | (4) the fold marks' faith case |
| `tests/design/galleryFoldMark.test.jsx` | 1 | (4) |
| `tests/components/primitives/editorHalo.test.jsx` | 2 | (4) the editor halo's pinned markup |
| `tests/design/deepCraftKillList.test.js` | 4 | (5) borderRadius, boxShadow, rgbaLiterals, tintedCallouts |
| `tests/design/dossierDeviceCeilings.test.jsx` | 2 | (5) a ceiling list |
| `tests/components/lookPanelsEditStack.test.jsx` | 1 | (4) a look red |
| `tests/components/lookSiteGallery.test.jsx` | 1 | (4) a look red |
| `tests/ui/lookChromeIndexTabs.test.jsx` | 3 | (4); a TypeError in `ManageGallery.jsx:20` (`VEIL_MODES` undefined under the test's mock) |
| `tests/ui/lookPatternGuard.test.jsx` | 2 | (4) |
| `tests/ui/lookSiteHome.test.jsx` | 1 | (4) |
| `tests/ui/lookSiteHomePopulation.test.jsx` | 1 | (4) |
| `tests/ui/lookSiteSignOut.test.jsx` | 1 | (4) |
| `tests/components/arrowHeader.test.jsx` | 1 | (4) |
| `tests/components/washWrapper.test.jsx` | 2 | (4) |
| `tests/design/organicHousesTowns.test.jsx`, `organicPeopleTowns.test.jsx`, `organicSamples.test.js` | 2, 2, 1 | NONE of the seating's: stored fixtures and frozen states (a golden class; re-recording is not this seat's) |

Browser (scratch config, the container's chromium, workers 1, the first two servers): `e2e/signin-one-container.spec.js`
32 red of 98. Read: the width cases (SIGNIN 10 unit A, SIGNIN 12 P1) GREEN; the reds are forms not reached or
not found (the security question's "Start over", "Check your inbox", the Guide's "Create a free account", the short
sheet's lines, the two tabs' sequence), not a width. Not read further: not of unit (1). NOT YET RUN: lint, the frame's
browser cases, the first-paint budgets, the wash generator's check.

## UNIT 1: THE SIGN-IN SHELL'S WIDTH RED. CURED BY THE CHAIR'S RULING OF 01:30 UTC (the guard lifted for one property)

BUILT: in `src/components/auth/authUI.jsx` the reveal's style object gains `minWidth: 44` (one line; nothing else of
the file). The case is cured as it stands, not re-aimed. `authUiShell` and `signinSheet`: 22 of 22 green.

THE STOP, as sent:

THE RED: `tests/ui/authUiShell.test.jsx` "the show/hide toggle stands at the 44px target, not 36px":
`expect(toggle.style.minWidth).toBe('44px')` receives ''. WHAT CHANGED ITS WIDTH: no rule of the buttons' or the
link's lane. The case holds two re-aims met at FIFTH JOIN 14's merge 74 (`7a6a78cb8`, its message): the panels'
44px width floor, written when the toggle was the shared IconButton, and the look site's re-form of the toggle as the
word "Show" in the shared Button, held 44px tall (`src/components/auth/authUI.jsx`, the password field's reveal).
The shared Button sets no width floor (it never did). The page does what the test asks only by a width floor on the
toggle in `authUI.jsx`, a file of the sign-in pop-up: STOP by the label. No ruling took the 44px width floor away
(the test's own note: "never under the 44px it had"), so a re-aim is not open. Nothing changed by this seat.

## UNIT 2: THE FRAME'S REDS. BUILT (the three unit reds and 11 of the 15 browser reds that stand on this tree)

THE FRAME'S 32 BROWSER REDS, RUN AGAIN HERE (the ten spec files, one serial run): 15 red, 54 green, 4 skipped. The other 17 were
cured by lanes merged since. Of the 15:

| case | cause | what was done |
|---|---|---|
| `tests/ui/frameFloatingPanel` x3 (unit) | red at the frame lane's own tip `ee4c3f11` too: LOOK SUMMARY 1 rebuilt the Overview with five section heads, so the opening tab prints a list | RE-AIMED (T-21 point 3 (c)): the case opens Plot Hooks, a tab that prints no list; what it asserts unchanged |
| `draft-verbs-box` (1) at 1280, 1440, 1920 | the box folds by two head lines; the shut ribbon left | RE-AIMED (X-4 point 2 (f), BOX FOLDS 1): hidden is the actions' part folded by its own line |
| `bookmarks-one-spot` (1) | the same | RE-AIMED (X-4 point 2 (f)): both parts folded, each by its own line; the folded box keeps the open box's spot (no ribbon offset) |
| `dossier-bookmarks` the maker's saved page | the spot moved from the bar's foot to the search line | RE-AIMED (DOSSIER GROUND 9 C3 (iii), the chair's ruling C3, as `bookmarks-one-spot` reads it): the box's first rule on the search line's rule |
| `frame-floating-panel` the maker's saved page | the same | RE-AIMED (the same ruling): scrolled 700, the box holds its own top at scroll 0 |
| `arrow-header` desktop, main clear of the hang | under the wash main has no padding and the paper's head band lies under the header (siteWash.css 2) | RE-AIMED: the content is main's first line of words (on /terms at 138, the clear 107), not main's first box |
| `saved-bar-name-first` at 1440 and 1920 | the search line's inset is now the kit page's side padding (LOOK CHROME 1), the bar kept 0.5rem: 32 px apart | CURED IN THE PAGE: `dossierBar.css` `.lk-db` padding-left `clamp(1rem, 4%, 2.5rem)`, the kit page's inset by the bar's own width |
| `saved-bar-name-first` at 390 | the chip prints the lifecycle's label "Saved" | RE-AIMED (T-43 point 6 (c), as `lookPanelsPageHead` holds it): the positive control reads "Saved" |
| `bookmarks-one-spot` (2) a short window | NOT CURED: at 1440 x 360 the card clips the box at its own top (123), so its room is 186 px; the actions' part and its head need 207 | TO FIX AFTERWARDS. A form is owed (the body scrolling as one, or the list folding itself when the room is short); not invented here |
| `dossier-ground` x3 (presence controls, pixel reads) | DOSSIER GROUND's own C3 steps owed (its STATE) | TO FIX AFTERWARDS, not read further |
| `dossier-bookmarks-box` made draft, "Create's dark bar not found" | the box case that seeks a bar that no longer stands | UNIT 3 |

RUNS after the cure: the four spec files `saved-bar-name-first`, `arrow-header`, `dossier-bookmarks`, `frame-floating-panel` whole:
23 passed, 4 skipped; `draft-verbs-box` the box cases 3 of 3 and `bookmarks-one-spot` (1) green; `frameFloatingPanel` 8 of 8 (run
three times), `dossierBarLive` green; eslint on the changed files clean.

## UNIT 3: THE GALLERY LIST'S GUARDS AND THE BOX'S BAR CASE. BUILT

| case | cause | what was done |
|---|---|---|
| `tests/design/galleryListGuards` x15 (the frame's keys) | the one merge joined the public frame on the dossier's wash (X-7 point 5 (a): the joining stands) | RE-AIMED: a frame of the view pins the wash named dossier on the dossier's sheet, its first seven fields today's, as the hubs are pinned |
| `e2e/dossier-bookmarks-box` a made draft on Create | the bar stands in flow (the ground's form) and is no longer sticky | RE-AIMED (X-7 point 2 (k), the precedent): the bar found by `[data-dark-bar]` in the sheet's place, as the file's 390 case finds it |

RUNS: `galleryListGuards` green; the box's case green (1 of 1); eslint clean.

## UNIT 4: THE DESIGN REDS. PART BUILT, THE SEAT CLOSED AT ITS LINE (the rest in the RESUME PLAN)

BUILT:
- THE DRAFT TOOLBAR'S FILE HEADER (`generate/WizardOutputToolbar.jsx`, a comment): it said the bar carries Back; it now says what
  the bar does (the town's name alone, no control; the verbs in the box's actions; not pinned). No code, no word a visitor reads.
- `tests/design/galleryFoldMark` "the kit's pair": RE-AIMED to the kit's pair as drawn (folded the up triangle, open the down),
  as `tests/ui/sectionFoldKit.test.js`, `dossierRailLive` and `lookPanelsDisclosure` pin it, green. X-4 point 2 (f) rules "one pair
  for the whole site, the pair the dossier's section heads draw" and in the same breath names the opposite direction: FOR THE
  CHAIR TO STRIKE (the reading taken, N-96 (b), the cheaper of two: flipping the kit would move every fold on the site).

HELD, NOT BUILT:
- `tests/components/primitives/editorHalo` A2a, A2b: the opened phone sheet is compared to a STORED PRE-CHANGE CAPTURE; the
  sheet is LOOK PANELS' rebuilt bottom sheet (no corner, no shadow, the kit's inks, the word "Close" for the mark). Re-pinning it is
  re-recording a stored capture: FOR THE OWNER'S SIGNING (old: the capture's sheet with corners, shadow and the cross; new: the
  sheet as drawn, the test's own Received). The button part of the pin holds.

NOT REACHED (each red on the base, read in BASE REDS above): `lookPanelsPageHead` x4 (the saved page head line in edit mode,
the hand-edited mark in the facts); `lookPanelsFoldMarks` the faith's fold (no control named "What this faith touches");
`lookPanelsEditStack` 1; `lookSiteGallery` 1; `lookChromeIndexTabs` x3 (`ManageGallery.jsx:20`, `VEIL_MODES` undefined under the
test's mock); `lookPatternGuard` x2; `lookSiteHome` 1; `lookSiteHomePopulation` 1; `lookSiteSignOut` 1; `arrowHeader` (unit) 1 and
`washWrapper` x2 (Create now on the wash: the cases pin Create on today's ground). Lint is green at every push (the hook).

## CHOICES MADE, FOR STRIKING

1. UNIT 2, the bar's inset written as `clamp(1rem, 4%, 2.5rem)` (the kit page's own clamp with a percentage in place of cqi), not
   by a container on the bar's parent. Look: the name moves right to the search line (32 px at 1440, 8 px at 390).
2. UNIT 2, the frame panel's case reads Plot Hooks as its tab with no list.
3. UNIT 4, the fold marks' direction read as the kit draws it (above).

## FOR THE OWNER'S SIGNING

1. `tests/components/primitives/editorHalo` CAPTURE `sheetGallery.opened` and `sheetLibrary.opened` (unit 4, above).

## KEPT FOR THE CHAIR'S READING, NOT BUILT

1. THE SHARE FLAG'S FIRST READ (X-7 point 4 (b); DRAFT ACTIONS' STATE, TO FIX AFTERWARDS): `SettlementDetail.jsx` takes the
   flag's first value from `shareAskedOnArrival()`, which strips the address; under a double first render the second read finds
   it stripped. Named, left.

## RESUME PLAN (a successor ON ANOTHER ACCOUNT starts here alone)

1. Full clone, `npm ci`. Read COMMON-TWENTIETH.md, COMMON-TWENTY-FIRST.md, the seating message in `seats/` (or
   `prompts/START-CURES-REDS-1.txt`) and the chair's file X-7 onward on `lane/chair-2026-11-08`, then this file. Fetch this lane by
   name; its tip is the last push named below the units.
2. The base reds above are this lane's base figures (N-96 (d)). Units (1) to (3) are BUILT and pushed; unit (4) is PART BUILT.
3. NEXT, in order: unit (4)'s NOT REACHED list (each file run by name first: some may have moved with the third merge); then
   (5) the kill list (`tests/design/deepCraftKillList.test.js`: borderRadius, boxShadow, rgbaLiterals, tintedCallouts over their
   ceilings on the base; take shadows and the like away where the paper and the blots stand, never raise a ceiling) and
   `dossierDeviceCeilings` x2; (6) the two first-paint budgets (by what loads first, never by a budget's edit); (7) the second
   merge's own list (a test of the buttons' lane pinning the landing hero's second button: re-aimed, the button stays out; the wash
   generator's own check run on the tree, a difference cured in the generator's input). Each unit pushed alone by
   `git push origin HEAD:refs/heads/lane/cures-reds-2026-12-16`; one line to the chair with the full sha.
4. THE THIRD MERGE: when the chair sends its sha, merge it into this lane (a merge, never a rebase), run the gates, push.
5. Browser cases: a scratch config (never committed; this seat kept it at `node_modules/.pw-scratch.config.mjs` so that
   `@playwright/test` resolves) importing `playwright.config.js`, `testDir` the repository's `e2e`, workers 1, trace, video and
   screenshots off, `launchOptions.executablePath: '/opt/pw-browsers/chromium'`, the first two web servers with `cwd` the repository
   (specs that open :5174 need the second). A probe that must print: write to a file, the unit runner swallows the console.
6. Not this seat's: the organic fixtures' reds (`organicHousesTowns`, `organicPeopleTowns`, `organicSamples`): stored fixtures.
