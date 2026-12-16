# CURES REDS: STATE (kept current at every push; CURES REDS 1, then CURES REDS 2)

CURES REDS 2 (session_019yED1Pi21ErhuExct7ku4g) succeeded CURES REDS 1 by the chair's seating message of 2026-12-16, at the
lane's tip `5eab98c7db3e7fb54a72feb395b308bba8d8b209`, read by name and equal; its start file is CURES REDS 1's, with
`prompts/START-SUCCESSOR.txt` (sha256 matched). The chair's words since CURES REDS 1's seating: units 1 to 3 ACCEPTED; unit 4's
first part ACCEPTED, the fold pair ruled as the kit draws it (open the down triangle, folded the up one); the editor halo's A2a
and A2b SIGNED BY THE CHAIR on a condition (below); `bookmarks-one-spot` (2) and the three `dossier-ground` cases stay under TO
FIX AFTERWARDS; the share flag's first read stays named and left.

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

### UNIT 4, SECOND PART (CURES REDS 2). BUILT

Run first on the tip `5eab98c7`, the twelve files by name: the same 20 reds as the base figures. Then:

| case | cause | what was done |
|---|---|---|
| `editorHalo` A2a, A2b | the two OPENED sheet captures predate LOOK PANELS 6 (`b79df9b67`) and 7 (`6e3a262eb`) | RE-RECORDED by the chair's signing: the token diff of stored against drawn, below, holds LOOK PANELS' lines and no other; the closed captures and the button's stored corner untouched |
| `lookPanelsPageHead` x3, edit mode | T-51 point 1 (i) (DRAFT ACTIONS 6 unit 2b) draws the head strip in neither mode | RE-AIMED: edit mode draws no strip and no way back of its own and never leaves by itself; the strip's words ("Saved", "Raw", "Edited · 2") read in the dark bar's line of facts, where DRAFT ACTIONS 4 and 5 put them |
| `lookPanelsPageHead`, the bar's edited mark | DRAFT ACTIONS 4 unit 3 named the bar's prop `editedCount` | RE-AIMED to the prop's name |
| `lookPanelsFoldMarks`, the faith's fold | LOOK WORLD B 1 rebuilt Faith in the kit: the fold is the kit's small fold, its mark drawn by the sheet | RE-AIMED: the small fold's pair read from the sheet equals the section heads' pair; no mark printed in its words; folded at rest, open after its press |
| `lookPanelsEditStack`, the polish | FRAME WORDS 1 renamed the verb "Narrate with AI" (ruled words) | RE-AIMED to the ruled words (N-96 (a)) |
| `lookSiteGallery`, the filter's chips | the merges joined SITE-PAGE GALLERY's filter (device 9: folds of tick boxes, no chips, no count pill), kept by the joining (X-7 point 5 (a)) | RE-AIMED: the chosen value told by its tick; no fill, pill, shadow or rounded box; a press toggles; the fold holding a chosen value open |
| `lookChromeIndexTabs` (4) x3 | the World group's press loads several lazy tabs at once; under the unit runner a second import of a module still evaluating reads it half made (`VEIL_MODES` undefined in `ManageGallery.jsx`); no import cycle exists (traced) | THE HARNESS loads `galleryVeil.js` whole before the page mounts, as a bundle does; no assertion moved |
| `lookSiteHomePopulation` | the merge took the landing lane's square label over LOOK SITE 4's plain one | CURED IN THE PAGE (`home/LandingArtifacts.jsx`): LOOK SITE 4's plain capitals label restored, at 14 px (the landing's own floor, `homeLanding` "nothing under 14 px", which the 11 px form would break) |
| `lookSiteSignOut` | LOOK BUTTONS 1 U3 draws the quiet face as the sepia ink blot (the owner's words of 2026-12-15) | RE-AIMED to the sepia blot's ink, words and edge; still no red and no bar |
| `lookSiteHome`, every head prints | SITE-PAGE LANDING prints a two-sentence head one sentence a line | RE-AIMED: each head's words read whole from the level-2 headings |
| `arrowHeader` (f), main reserves the hang | the made settlement stands on the dossier's wash (VIEW_GROUNDS `generate.settlement`) | RE-AIMED to the DM Screen, a view no lane lists, on today's ground |
| `washWrapper` generate x2 | every page of Create stands on the wash | RE-AIMED by the file's own recipe (step 7) to the DM Screen, a view no lane lists; its classes measured |

THE A2 PROOF (the chair's condition): the stored opened capture against the drawn sheet, split at each `; ` and each tag, for
each of the gallery's and the library's sheet, the same six differences and no other: the sheet's top edge (a colour and two
8 px corners out, the root's hairline in); the sheet's shadow out; the head's rule, band and two corners out, the root's
hairline in; the title's ink, the close's ink and the glyph's ink each a root ink; the glyph "×" the word "Close". The first
five are LOOK PANELS 6 (`b79df9b67`), the last LOOK PANELS 7 (`6e3a262eb`). Nothing else differed.

RUNS: the twelve files and `homeLanding` by name, 161 of 165 green, the four reds below; eslint on every changed file clean.

LEFT RED, EACH NAMED (TO FIX AFTERWARDS):
- (RULED AND CURED since, below: the Home collision.) `lookSiteHome` "no shadow and no rounded box on the whole page", and `homeLanding` "the closer's tier cards and its marker are
  the base's drawing" (red on the base too, not in its table): TWO RULINGS COLLIDE, FOR THE CHAIR. The landing lane pins the
  closer's marker and tier cards as the base's drawing (round, the dot's shadow, 8 px corners) by the owner's veto of
  2026-12-09; LOOK SITE 1 unit 4 struck them by the owner's order of 2026-12-14 ("the road's round points stay round, without
  their shadow"). Either pin goes green only by the other going red; nothing changed.
- `lookPatternGuard` x2 (the table of states: what a shared page shows under "Reveal DM content"): of the composers of a shared
  page, outside this seat's reach by its start file; the reds withhold more than the case expects, never less. Not read further.

### UNIT 4, THE HOME COLLISION, RULED (the chair's message of 02:56 UTC on 2026-12-16; units 4 and 5 ACCEPTED at 02:56 and 02:57)

THE RULING: the owner's order of 2026-12-14 (LOOK SITE 1 unit 4) is newer than his veto of 2026-12-09, which struck the paper
plates on the closer only; `lookSiteHome` is the truth. BUILT, in the page (`home/LandingBelowFold.jsx`): the closer's
marker round without its shadow; the closer's label without its rounded corner (its edge kept); the four stops' labels plain
words (their paper ground and edge out, the landing's ink and 14 px kept). RE-AIMED FOR THE CHAIR'S SIGNATURE
(`tests/ui/homeLanding.test.jsx`, the closer's arm), OLD BESIDE NEW: the dot's shadow `0 1px 3px rgba(27,20,8,0.08)` -> none;
the label's corner 999px -> none; each tier card's corner 8px -> none, and no shadow; the cards' own grounds and edges (no
paper plate) pinned as before. The kill list locks the falls: borderRadius 45 -> 44, boxShadow 49 -> 48. RUNS: every Home
and landing test by name, 86 of 86, and the kill list, green; eslint clean. FOUND, NOT MINE: `createFirstScreen.guards` 12 red
on the tip before this change too (Create's first screen against the ground's table): TO FIX AFTERWARDS.

## UNIT 5: THE KILL LIST AND THE DEVICE CEILINGS. BUILT (CURES REDS 2)

Run first on the tip `1fa104ed`: `deepCraftKillList` 4 red (borderRadius 45 under 46, boxShadow 51 over 49, rgbaLiterals 136
under 141, tintedCallouts 140 under 148); `dossierDeviceCeilings` 2 red (84 cells FELL, none ROSE; the anchor's box on the
city's Relationships now nought).

| case | what was done |
|---|---|
| boxShadow 51 over 49 | TWO SHADOWS STRUCK where the paper stands: the draft's dark bar (`generate/WizardOutputToolbar.jsx`: the head of the sheet in flow; every page it stands on already laid the shadow aside, only print drew it) and the welcome-back card on Home (`home/WelcomeBackCard.jsx`: Home draws no shadow). 49, the ceiling, unchanged. Their two rgba inks went with them. |
| borderRadius, rgbaLiterals, tintedCallouts under their ceilings | LOWERED to the tree's measure, 46 to 45, 141 to 134, 148 to 140 (the merges' own falls and the two rgba above) |
| `dossierDeviceCeilings` 84 cells fell | BANKED by the test's own switch (`DOSSIER_CEILINGS_RECORD=1`), no cell rising: every cell's boxes, stripes, pills and bars at nought, sizes fewer |
| its anchor (boxes on the city's Relationships) | RE-AIMED: no live tab draws a device now, so the counter is shown not blind on a drawing of one of each device read by the same `devicesOf` ([1, 1, 1, 1, 1]); the tab still mounted and counted |

RUNS: both files green; eslint clean. OPTIONAL FOLLOW-UP, NOT BUILT: `--dark-bar-shadow` in `styles/siteWash.css` (lines 154 and
222) has no reader now; another lane's sheet, left.

## UNIT 6: THE TWO FIRST-PAINT BUDGETS. MEASURED; STOPPED FOR THE CHAIR (CURES REDS 2)

THE MEASURE, on the tip `6a0949b4` (one `npm run build`, then `VERIFY_DIST=1` on `tests/build/vendorPdfLazy.test.js` and
`tests/build/firstPaintNonJs.test.js` by name; a second build with the config's own `ANALYZE=1` for the module map):

| budget | figure | over |
|---|---|---|
| first-paint closure, raw (1,175,492) | 1,311,509 | +136,017 |
| gzip (373,999) | 412,513 | +38,514 |
| Brotli (313,994) | 345,438 | +31,444 |
| render-blocking CSS (19,800) | 22,702 | +2,902 |

By chunk: index 498,864; engine-core 347,044; data 240,790; vendor-react 193,176; vendor-state 17,046; kernel 5,648;
content-identity 5,362; vendor-icons 3,579. The closure is FIRST PAINT 2's end (1,307,589, 2026-12-14) plus about 4 KB:
it stood 48 KB over before merge 15 (1,223,357) and its `data` grew by the supply's tables then (JOIN CURES 5: +64,556 raw),
the rise LISTED FOR THE JOIN'S ONE SIGNING and never signed (X-7 point 2 (k): carried by name, signed by no one).

WHY STOPPED (the start file's cure, "by what loads first", meets kept stop (2)): THE BYTES RIDE THE STORE AT BOOT. The static
chains, read from the module map: `main.jsx -> store/index.js -> store/settlementSlice.js -> domain/events/
canonRelationshipLinkage.js -> domain/region/graph.js -> region/deriveRegionalState.js`, and `store/settlementSlice.js ->
store/settlementGenerateAction.js -> lib/structuralFingerprint.js -> domain/supply/listEntryGoods.js -> data/supplyGoods.js`.
FIRST PAINT 2 found the same (its NAMED, NOT BUILT: "the region's code rides the first page while the Realm's door is shut")
and did not cut: the helpers read the tables at once, "a cut would make a path wait". A cut here makes a store action and the
generate action's fingerprint wait on a chunk: engine-side, where births run, not the surface the fast track covers.

THE CSS HALF, MEASURED, NOT BUILT: the sheet is `index.css`, `a11y.css`, `organic.css`, `organicVars.css`. About 6 KB of
`organic.css`'s source (the families `oc-arrival`, `oc-surface`, `oc-rule`, `oc-prose`, `oc-colophon`, `oc-dropcap`,
`oc-register`, `oc-margin-note`, `oc-cartouche`, `oc-grain` and the motion classes but `oc-m-press` and `oc-m-warmdim`) is
printed by no module of the first page; moved into a sheet that the kit's lazy modules import (`organic/Manuscript.jsx`,
`Register.jsx`, `Rule.jsx`, `Ornament.jsx`, `HouseColophon.jsx`), it would likely clear the 2,902 B. Not built: two map
files (`map/WorldPulsePanel.jsx`, `map/AdvanceReport.jsx`, the map being tabled), the shell's `primitives/Toast.jsx` and
`design/organic/motion.js` (class names built at run time) print some of those families, so a move must leave theirs or
touch the map; for the chair to order with the JS half or apart.

### UNIT 6, AS RULED (the chair's message of 03:26 UTC on 2026-12-16)

THE RULING: the script overage is neither cut nor signed: TO FIX AFTERWARDS (below), the chair carries it to the owner's list;
no ceiling raised, no cut in the engine's store or generate path. THE STYLE HALF BUILT NOW.

THE THIRD MERGE FIRST (the ruling's (c)): `eafdbfab9d96` merged into the lane (`c6fd7182e`), one collision
(`tests/ui/lookSiteSignOut.test.jsx`, taken whole from the merged side: ACCOUNT SHEET 1 moved "Sign out" into its menu); on
the merged tree `washWrapper`'s calm painted example moved from `account` (now on its own wash) to `admin`, and the kill list
banked the merged lanes' falls (rgbaLiterals 134 -> 123, tintedCallouts 140 -> 138).

THE STYLE HALF, BUILT: the rules of `organic.css` that no module of the first page prints moved whole and in their order to
`src/styles/organicKit.css`, imported by each lazy module that prints one of them. FAMILIES MOVED: `oc-surface` (the role vars
and `oc-field`), `oc-prose`, `oc-display`, `oc-eyebrow`, `oc-ink*`, `oc-rubric`, `oc-entry`, `oc-register`, `oc-margin-note`,
`oc-dropcap`, `oc-dropcap-prose`, `oc-rule`, `oc-ornament`, `oc-cartouche`, `oc-colophon`, `oc-grain`. STAYED in `organic.css`:
the motion grammar (every `oc-m-*`, which the map's two files, Toast and `motion.js` print), the arrival (`GenerateWizard.jsx`;
the reduced-motion block reads it) and reduced motion. IMPORTERS: `organic/Manuscript.jsx`, `Register.jsx`, `Rule.jsx`,
`Ornament.jsx`, `HouseColophon.jsx`, `TonightSheet.jsx`, `session/SessionMode.jsx`, `organic/samples/look/LookOverview.jsx`
(the other samples print through Manuscript or Register). No prerendered page prints a moved class (the built HTML searched).
THE FIGURE: render-blocking CSS 28,361 B on the merged tree (the third merge brought about 5.7 KB) -> 22,742 B; the kit's
sheet 5,620 B, loaded with the kit. Still 2,942 over the 19,800 budget: TO FIX AFTERWARDS. THE PICTURES (desk 1440 x 900 and
phone 390 x 844, reduced motion, the built preview, before = the merged tree): nine routes (/, /create, /gallery,
/settlements, /compendium, /pricing, /about/guide, /account, /terms) EQUAL TO THE PIXEL, 18 of 18 (a phone /create difference
of 8 pixels was shown noise: two takes of one build differ by it, and the retake equals the before). The made dossier
(Create, "Visit Cnocby": a fresh town each press, so no pixel compare) compared by computed style: every class set present in
both builds draws the same, every moved `oc-*` class among them; the two sets that differ (`lk-entry`, one `lk-verb`) are of
the unchanged kit sheet and of content only one town printed. RE-AIMED, each to read the rules where they stand:
`organicMaterial` (the grain's tiles in `organicKit.css`), `organicVerb` (the prose link rule read from both sheets in order),
`organicSamples` (the sheet read back as one by splicing the kit at the cut: byte-equal to the old `organic.css`, proved, so
no fixture moves). RUNS: every test that reads the sheets or prints the families (68 files) red only where the tip was red
before the change (22, the same cases); eslint clean.

TO FIX AFTERWARDS (unit 6 and the merge): the first-paint SCRIPT closure 1,312,088 raw (budget 1,175,492; gzip and Brotli over
in step; measured after the merge), FIRST PAINT 2's named cut (the region's code and the supply's tables leaving the store's
boot path) for the owner's list; the render-blocking CSS 22,742 against 19,800; `tests/build/washOutlines.test.js` "phone:
the noise is stitched..." red on the merged tree (the third merge's, not this seat's); `createFirstScreen.guards` 12 red.

## THE CHAIR'S UNITS OF 04:03 UTC ON 2026-12-16 (CURES REDS 2): (1) the phone's wash-outline red; (2) the render-blocking CSS
under its budget, by moving rules out of the first paint; (3) the fourth merge when its sha comes, its reds outside the
security folder cured or listed; (4) after CURES LOOK B 1's (26) and (36) join, the 12 reds of `createFirstScreen.guards`.

### (1) THE PHONE'S WASH-OUTLINE RED. BUILT

`tests/build/washOutlines.test.js` "phone: the noise is stitched...": the generator (`scripts/generate-wash-outlines.mjs`)
gives the phone the desk's wandering foot since CURES LOOK 1 unit (9) (`86830e160`, the chair's X-8 point 6 (9), in the
third merge): the phone's paper's sides begin `above` (9) rows higher and its core is cut from the image's first row, as the
desk's. The case still computed the phone by the old drawing (the noise 586 tall, the cut from row 117). RE-AIMED to the
generator's recipe on both faces (the noise 595 tall, the cut from row 0); the generator's own `--check` green; 55 of 55.

### (2) THE RENDER-BLOCKING CSS UNDER ITS BUDGET. BUILT: 22,742 -> 19,762 B (budget 19,800)

THE CAUSE OF THE REST: the third merge's 5.7 KB is LINK REACH 1's section of `styles/a11y.css` (the link's sign), another
seat's section of a shared sheet: not touched. THE METHOD, unit 6's: rules of `src/index.css` that no module of the first page
prints and no prerendered page prints (the built HTML searched for each) moved whole and in their order to
`src/styles/siteLate.css`, imported by the lazy modules that print them. MOVED: the landing's scrollable welcome (the hero and
closer scene scrims, the cream, the cue and its keyframes, the journey's legs, the brief's fade; `.hero-dark` stays, a
first-page module prints it), Create's mode card, the readability helpers and the proof pair, the one door and the small-cap
line, and `.tab-strip`'s scrollbar and `.output-tab-btn` (printed by no module today: moved, not deleted). IMPORTERS:
`HomeLanding.jsx`, `home/LandingBelowFold.jsx`, `home/LandingArtifacts.jsx`, `generate/ModeSelector.jsx`,
`gallery/GalleryTopbar.jsx`, `AiAnalystPanel.jsx`, `InterviewPanel.jsx`, `surveyor/SurveyorDoor.jsx`,
`surveyor/SurveyorWorkshop.jsx`, `surveyor/surveyorPanelKit.jsx` (`SurveyorTextIntentShell.jsx`, guarded by an exact
allowlist of its imports, takes none: its one importer, the door, carries the sheet). THE CASCADE: the door's tab carries a
class of its own, so the shared Button never draws it as a blot (no tie with `blot.css`); `surveyorChat.css` outranks the
base door rule by doubled selectors in any order. THE PICTURES (the same nine routes, desk and phone, the built preview,
against the merged tree's): EQUAL TO THE PIXEL, 18 of 18. The door is drawn for a signed-in member alone, so no picture shows
it (no account is signed in, by COMMON point 1); its rules moved unchanged. RE-AIMED, each to read the rule where it stands:
`pinnedFooter` (the phones' 86vh of the landing hero in `siteLate.css`), `surveyorDoorPress` (the door's `translate`).
`tests/build/firstPaintNonJs.test.js` 8 of 8 with `VERIFY_DIST=1`. RUNS: every test that names a printer or a moved class (51
files) red only where the tip was red before the change (`createFirstScreen.guards` 12, `phoneChromeFloor` 3, `proseNumerics`
2, `landingFixtureFreshness` 2); eslint clean.

### (3) AND (4): WAITING. (2) ACCEPTED at 04:28 UTC (it joins the fifth merge). (3) waits on the fourth merge's sha by the
chair's message. (4) waits on CURES LOOK B 1's (26) and (36) joining: the chair's word, "build unit (4)'s groundwork only if it
needs no merged tree". GROUNDWORK, READ ONLY (the 12 reds of `tests/components/createFirstScreen.guards.test.jsx` on the
lane's tip): (a) the first screen's census counts one control more than the guard's five; (b) seven cases of "Visit <name>"
(`generate/FoundingWorlds.jsx`) find no button by that accessible name; (c) TWO STORED SNAPSHOTS of the old component's
markup mismatch: a re-recording is a kept stop (a golden), owed the chair's word before any change; (d) the ground's table
lists `settlement` under Create's pages (VIEW_GROUNDS `generate.settlement`, DOSSIER GROUND), which the guard says it must
not. Nothing changed for (4).
THE CHAIR'S WORD OF 04:36 UTC ON (c): SIGNED ON CONDITIONS. Re-record each of the two snapshots only once (26) and (36) are
merged into this lane, and only if each diff shows nothing but the owner's ordered changes to Create's first screen: forge and
Designer mode on one row, the line "Set the details yourself." and the rules between them gone ((26)); the size rail's chosen
option the black blot, its line gone ((36)). Any other change in a snapshot's diff is a STOP (send its words). Each snapshot's
diff, old beside new, goes into this STATE. (a), (b) and (d) are cured in the code or by re-aiming a case to the ordered
markup, never by deleting, skipping or weakening one.

### (3) THE FOURTH MERGE (the chair's message of 04:49 UTC): MERGED; ITS REDS PART READ; THE SEAT CLOSED AT ITS LINE

MERGED: `495d06e12fc2` into the lane at `0ba92955f` (a merge). One collision, `src/index.css`: CURES LOOK 1 unit (22) added the
desk's slim bookmark door to the door's rules, which unit (2) had moved: the lane's side kept in `index.css` and the merged
block carried whole to its place in `src/styles/siteLate.css` (before the door's slip), its text unchanged. Every printer of a
moved class still loads its sheet (checked after the merge). The merge commit differs from `495d06e12` only in this lane's
own files. THE SECURITY RUN'S TWO REDS (houseDescReadCensus 1, playerFilesAtRest 1) are the join's own: left, by the chair.

THE RUN, PARTIAL: every folder of `tests/` but `tests/security`, one run from 04:51 UTC, stopped by this seat at 05:58
UTC at its line with the files below red (81 so far; the default reporter names only red files, so the run's coverage at the
stop is unknown). NOT YET SORTED into the merge's own and the tree's older reds, and none cured. Many are of the engine, the
generators' births, stored figures and the prose corpora (goldens and kept stops: left unless the chair signs); the look's and
the surface's among them are the ones to cure. FIRST, this lane's own: `tests/components/primitives/editorHalo.test.jsx` 3 and
`tests/components/arrowHeader.test.jsx` 1 (both green at this lane's tip before the merge: the merged tree moved them).
  - `tests/architecture/layerBoundaries.test.js` (8 tests | 1 failed)
  - `tests/architecture/powerKindNameReads.test.js` (3 tests | 1 failed)
  - `tests/build/engineBundleReplay.test.js` (7 tests | 3 failed)
  - `tests/build/generationWorkerLazy.test.js` (11 tests | 1 failed)
  - `tests/components/arrowHeader.test.jsx` (28 tests | 1 failed)
  - `tests/components/createFirstScreen.guards.test.jsx` (28 tests | 12 failed)
  - `tests/components/createFormFrame.test.jsx` (33 tests | 1 failed)
  - `tests/components/crisisStoppedRows.test.jsx` (11 tests | 2 failed)
  - `tests/components/dossierPhoneFloorAllViews.test.jsx` (2 tests | 2 failed)
  - `tests/components/handlerNotCrossed.test.jsx` (9 tests | 2 failed)
  - `tests/components/phoneChromeFloor.census.test.js` (9 tests | 4 failed)
  - `tests/components/primitives/editorHalo.test.jsx` (10 tests | 3 failed)
  - `tests/components/publicChromeFloor.census.test.js` (12 tests | 3 failed)
  - `tests/copy/voiceMechanics.test.js` (34 tests | 2 failed)
  - `tests/data/dossierStateProseProjection.contract.test.js` (79 tests | 4 failed)
  - `tests/design/organicHousesTowns.test.jsx` (6 tests | 2 failed)
  - `tests/design/organicPeopleTowns.test.jsx` (9 tests | 2 failed)
  - `tests/design/organicSamples.test.js` (6 tests | 1 failed)
  - `tests/docs/deployRunbookFreshness.test.js` (15 tests | 1 failed)
  - `tests/docs/enforcement-claims.test.js` (23 tests | 2 failed)
  - `tests/domain/crisisRenameCascade.test.js` (9 tests | 1 failed)
  - `tests/domain/display/tensionCause.test.js` (18 tests | 1 failed)
  - `tests/domain/editWorldFactResources.test.js` (6 tests | 2 failed)
  - `tests/domain/faultsBirth.test.js` (20 tests | 1 failed)
  - `tests/domain/mergeLadderHeldKeys.test.js` (8 tests | 4 failed)
  - `tests/domain/recordMerge.test.js` (8 tests | 2 failed)
  - `tests/domain/settlementQuickGuide.test.js` (18 tests | 1 failed)
  - `tests/domain/townCartographyCalibration.test.js` (32 tests | 2 failed)
  - `tests/domain/voices/voicePlan.test.js` (123 tests | 1 failed)
  - `tests/domain/worldFactRederive.test.js` (7 tests | 1 failed)
  - `tests/generators/bar4RecordHouseInput.test.js` (7 tests | 2 failed)
  - `tests/generators/bar4ScenePresumption.test.js` (8 tests | 1 failed)
  - `tests/generators/bar8People.test.js` (12 tests | 1 failed)
  - `tests/generators/bar8Scenes.test.js` (25 tests | 1 failed)
  - `tests/generators/faultsNeed.test.js` (12 tests | 1 failed)
  - `tests/generators/generationForkCensus.test.js` (7 tests | 2 failed)
  - `tests/generators/hookThemeDraws.test.js` (13 tests | 1 failed)
  - `tests/generators/institutionBudgetPromise.test.js` (1 test | 1 failed)
  - `tests/generators/nameHeldThroughAssembly.test.js` (7 tests | 1 failed)
  - `tests/generators/people/goalSentencesOnceInTown.test.js` (9 tests | 7 failed)
  - `tests/generators/pipelinePinnedChoosers.test.js` (7 tests | 2 failed)
  - `tests/generators/pipelinePinnedMode.test.js` (15 tests | 3 failed)
  - `tests/generators/powerEconomyFreshness.test.js` (10 tests | 2 failed)
  - `tests/generators/rosterFinalUnderHeldRoster.test.js` (7 tests | 1 failed)
  - `tests/generators/tailNarrativeRows.test.js` (19 tests | 1 failed)
  - `tests/generators/x46NpcBand.test.js` (24 tests | 1 failed)
  - `tests/joins/crisisTripleSync.test.js` (11 tests | 1 failed)
  - `tests/joins/supplyGoods.test.js` (322 tests | 1 failed)
  - `tests/lib/instantWorld/mundaneRealmAcceptance.test.js` (21 tests | 1 failed)
  - `tests/lint/chartProportionCensus.walker.test.js` (11 tests | 2 failed)
  - `tests/lint/contractTestAntiVacuity.walker.test.js` (15 tests | 1 failed)
  - `tests/lint/domainAnyCastBaseline.test.js` (19 tests | 4 failed)
  - `tests/lint/factLayers.walker.test.js` (18 tests | 1 failed)
  - `tests/lint/negativeAssertionAnchor.walker.test.js` (9 tests | 1 failed)
  - `tests/lint/newsHeadlineContract.walker.test.js` (8 tests | 8 skipped)
  - `tests/lint/observedShapeReaders.walker.test.js` (47 tests | 6 failed)
  - `tests/lint/presumedThings.walker.test.js` (47 tests | 4 failed)
  - `tests/lint/proseComposed.walker.test.js` (87 tests | 1 failed)
  - `tests/lint/proseCorpusBytes.test.js` (18 tests | 2 failed)
  - `tests/lint/proseDrawnAnchors.walker.test.js` (6 tests | 1 failed)
  - `tests/lint/proseFamilyContract.walker.test.js` (8 tests | 3 failed)
  - `tests/lint/proseNumerics.test.js` (29 tests | 2 failed)
  - `tests/lint/proseWiringCensus.walker.test.js` (79 tests | 9 failed)
  - `tests/lint/samenessHideable.walker.test.js` (31 tests | 1 failed)
  - `tests/lint/seedLoopTotality.walker.test.js` (9 tests | 1 failed)
  - `tests/lint/siteCoherenceRatchet.test.js` (9 tests | 1 failed)
  - `tests/lint/sovereigntyLightingContract.walker.test.js` (34 tests | 2 failed)
  - `tests/lint/styleShorthandLonghand.walker.test.js` (4 tests | 1 failed)
  - `tests/lint/testRatchet.test.js` (86 tests | 1 failed)
  - `tests/lint/tuningRegister.walker.test.js` (76 tests | 6 failed)
  - `tests/lint/writerReach.walker.test.js` (52 tests | 9 failed)
  - `tests/ops/migrationRehearsal.test.js` (0 test)
  - `tests/pdf/restoredSubsections.test.js` (31 tests | 1 failed)
  - `tests/property/dmLayerGoldenIsolation.test.js` (15 tests | 1 failed)
  - `tests/property/dossierProseManifest.test.js` (20 tests | 3 failed)
  - `tests/property/editCorpusRatchet.test.js` (8 tests | 4 failed)
  - `tests/property/espionageDormancyFence.test.js` (21 tests | 1 failed)
  - `tests/property/generatorGoldenMaster.test.js` (3 tests | 1 failed)
  - `tests/property/heraldKnowledgeDeskGolden.test.js` (3 tests | 1 failed)
  - `tests/scripts/implementationPackets.test.js` (21 tests | 1 failed)
  - `tests/store/personRenameHeldForms.test.js` (20 tests | 1 failed)


THE RED CASES BY NAME (the same partial run, read from the runner's lines under each red file; file > case, as the runner names them; a long name is cut by no one):
  - tests/lint/sovereigntyLightingContract.walker.test.js > ⛔ THE EACH-FAMILY PARK DEBT ONLY SHRINKS — and the false reformat reds here
  - tests/lint/sovereigntyLightingContract.walker.test.js > THE CENSUS IS AN ASSERTION, NOT A SENTENCE — every stated figure is executed
  - tests/lint/testRatchet.test.js > ⚠ an OWNER-GATED row leaves the census only against a NAMED GRANT
  - tests/lint/proseWiringCensus.walker.test.js > one table, and the join between them is total
  - tests/lint/proseWiringCensus.walker.test.js > the tiers name the block, the field, the reading function and the COUNT
  - tests/lint/proseWiringCensus.walker.test.js > ⭐ NOT ONE RELATION ROW JOINS TWO FIELDS A DESK READS, and that is the car's finding
  - tests/lint/proseWiringCensus.walker.test.js > the draft over the SHIPPED endpoints and read paths, with its evidence and its debt
  - tests/lint/proseWiringCensus.walker.test.js > ⭐ THE RECORD-SERVICE LISTS ARE THE SHIPPED ROSTER'S OWN WORDS, re-measured here
  - tests/lint/proseWiringCensus.walker.test.js > the 'stateOrgan' column names the rows a captured town can move, and only those
  - tests/lint/proseWiringCensus.walker.test.js > ⭐ THE DRY READ: both modes, and the one that writes is not among them
  - tests/lint/proseWiringCensus.walker.test.js > the committed census is byte-identical to a fresh build, and the stamp is live
  - tests/lint/proseWiringCensus.walker.test.js > the COMMITTED census carries the column, and it agrees with the module
  - tests/data/dossierStateProseProjection.contract.test.js > is not stale against the two authored annexes
  - tests/data/dossierStateProseProjection.contract.test.js > MUTANT: the sha interlock refuses a census taken over a composer that has since moved
  - tests/data/dossierStateProseProjection.contract.test.js > ⭐ recomputes every pin from the leaves themselves — a pin is a measurement, not a promise
  - tests/data/dossierStateProseProjection.contract.test.js > MUTANT: a mechanism that moves without its row moving reds naming the mechanism
  - tests/property/espionageDormancyFence.test.js > THE DRIVEN GOLDEN: 360 settlements at this tip hash to the PRE-COUPLING corpus
  - tests/lint/observedShapeReaders.walker.test.js > the producers ran and the corpus is not empty
  - tests/lint/observedShapeReaders.walker.test.js > SHRINK-ONLY: no file exceeds its frozen ceiling, and no row has vanished
  - tests/lint/observedShapeReaders.walker.test.js > THE ERASURE GUARD: no frozen row has vanished from the DETECTOR while its read still stands
  - tests/lint/observedShapeReaders.walker.test.js > THE LIVE ESTATE INSTANCE: a freshly re-minted baseline has NO drift at all
  - tests/lint/observedShapeReaders.walker.test.js > A1/A7: schema-7 filters narrow ordinary noise while explained writers stay banked live
  - tests/lint/observedShapeReaders.walker.test.js > the UNREVIEWED-UI cohort is ENFORCED, banked, and exactly its measured size
  - tests/lint/proseComposed.walker.test.js > ⭐ THE SHIPPED CORPUS READING, printed and held SHRINK-ONLY
  - tests/property/generatorGoldenMaster.test.js > every config produces byte-identical output to the golden master
  - tests/domain/voices/voicePlan.test.js > a line marked, at the LINE, with a card word its house does not hold is refused there; the whole group marked, the kind's line or no liar
  - tests/lint/tuningRegister.walker.test.js > every measured table has a declared row
  - tests/lint/tuningRegister.walker.test.js > the measured tree matches the committed inventory exactly
  - tests/lint/tuningRegister.walker.test.js > no file carries more bare decimals than the inventory banked
  - tests/lint/tuningRegister.walker.test.js > no file carries more unregistered named constants than the inventory banked
  - tests/lint/tuningRegister.walker.test.js > the six ceilings never rise
  - tests/lint/tuningRegister.walker.test.js > units are all-or-none per table
  - tests/domain/townCartographyCalibration.test.js > every sampled row reproduces its manifest record exactly
  - tests/domain/townCartographyCalibration.test.js > LIVE: each tier's argmax row re-measures at ZERO stacked buildings, and matches its record
  - tests/scripts/implementationPackets.test.js > discharges a row whose subject an authorized ruling removed, and refuses an uncited retirement
  - tests/lint/samenessHideable.walker.test.js > TOTALITY: every pool-shaped table a draw site reads is reached by corpusPools or on the hand list
  - tests/lint/writerReach.walker.test.js > the frozen shapesDigest EQUALS the in-process digest of corpus.shapes — two executions of one builder are one corpus by bit, not by count
  - tests/lint/writerReach.walker.test.js > the surfaceReach grammar round-trips: parse(format(reach)) equals reach for every LIT identity
  - tests/lint/writerReach.walker.test.js > the producers ran and the write population is not empty
  - tests/lint/writerReach.walker.test.js > every DARK identity is REGISTERED or BANKED — the shrink-only comparison is clean
  - tests/lint/writerReach.walker.test.js > the banked cohort is exact — a member now LIT or no longer written is stale, never silently spent
  - tests/lint/writerReach.walker.test.js > THE MUTANT REDS: a synthetic written key on a judged shape with no reader is DARK, unregistered, ceiling 0
  - tests/lint/writerReach.walker.test.js > THE SWAP MUTANT: a new dark identity at constant count reds with its identity named
  - tests/lint/writerReach.walker.test.js > THE GROWTH LAW IS EXECUTED: a live-derived register is green and ONE planted dark identity reds
  - tests/lint/writerReach.walker.test.js > the lit arm changes no draw: the walker corpus is byte-identical beside the lit one, and the dials are passed on the arm’s own configs
  - tests/domain/worldFactRederive.test.js > A7 — THE GOLDENS CANNOT SEE ANY OF IT: both fixtures are byte-identical and a no-layer re-derivation is still the committed golden
  - tests/generators/generationForkCensus.test.js > A1 — the instrument reaches the generator graph: mints split 4 direct / 106 via fork, no golden moves, 493 draws unpinned and 0 pinned
  - tests/generators/generationForkCensus.test.js > A4 — both landing triples re-executed: the six varies rows, the sixteen disagreements, and zero differing landing paths
  - tests/lint/proseNumerics.test.js > path + line + category + snippet debt exactly matches the committed baseline
  - tests/lint/proseNumerics.test.js > a regenerated exact baseline cannot make an executed +1 leak green
  - tests/build/generationWorkerLazy.test.js > the generation worker bundle stays under its measured ceiling (monotone-down; WORKER_BUNDLE_CEILING_BYTES)
  - tests/components/dossierPhoneFloorAllViews.test.jsx > every line in every tab clears its floor (prose 14px, chrome 12px) at phone width
  - tests/components/dossierPhoneFloorAllViews.test.jsx > desktop is untouched — the SAME walk, pinned to DESKTOP_BASELINE
  - tests/copy/voiceMechanics.test.js > per-file JSX debt exactly matches the baseline (grew ⇒ rewrite; fell ⇒ bank the win)
  - tests/copy/voiceMechanics.test.js > total JSX debt never grows past its committed budget
  - tests/components/phoneChromeFloor.census.test.js > the walk is live: it derived routes, parsed their trees, and found sub-floor sizes to judge
  - tests/components/phoneChromeFloor.census.test.js > each surface matches its registry row, and an owned surface may only shrink
  - tests/components/phoneChromeFloor.census.test.js > every written ruling is registered, with its reason and its count
  - tests/components/phoneChromeFloor.census.test.js > no line the rendered walk would call PROSE sits on the chrome helper
  - tests/property/dossierProseManifest.test.js > ⭐⭐ THE DRIFT CORPUS CARRIES FOUR SEEDS, and the tally is derived rather than described
  - tests/property/dossierProseManifest.test.js > ⭐ THE DRIFT ARM: no row added, no row removed, no row moved
  - tests/property/dossierProseManifest.test.js > ⭐ THE MIXED-POOL AUDIENCE ARM: the two faces differ only where a pool is mixed
  - tests/lint/negativeAssertionAnchor.walker.test.js > no NEW un-anchored negative assertion anywhere in the test corpus
  - tests/lint/proseFamilyContract.walker.test.js > A1 reconstructs the exact four-family AO-0 corpus twice from one build
  - tests/lint/proseFamilyContract.walker.test.js > A3 freezes all 58 identities counts bytes digest and movement polarities
  - tests/lint/proseFamilyContract.walker.test.js > A5 closes twelve pulse-history records and pins overlapping headline aliases
  - tests/property/editCorpusRatchet.test.js > A3 no merged object mixes a taken leaf with a settled leaf outside a declared consistency group
  - tests/property/editCorpusRatchet.test.js > A4 the town keeps its invariants, the layer channel escalates nothing, and the config channel is named
  - tests/property/editCorpusRatchet.test.js > A7 the honesty figures are re-measured and the ride-along has its first population in the chain
  - tests/property/editCorpusRatchet.test.js > A8 the family declared instruments hold at this seam
  - tests/lint/presumedThings.walker.test.js > ⛔ every source literal that names a thing declares it, or has its row
  - tests/lint/presumedThings.walker.test.js > ⛔ no stale row: a cured line leaves the register in its own commit
  - tests/lint/presumedThings.walker.test.js > ⛔ no strip without its row: a new unwrap of a pool, in a shape the ban names, is red (draw it through a door)
  - tests/lint/presumedThings.walker.test.js > ⛔ no stale strip row, and every row names one of the two reasons (or a ruled after-base reason of the register)
  - tests/lint/domainAnyCastBaseline.test.js > no file exceeds its baseline (new files get 0) — fix the types, do not widen
  - tests/lint/domainAnyCastBaseline.test.js > baseline exactly matches the tree (airtight against any drift mode)
  - tests/lint/domainAnyCastBaseline.test.js > ⛔ no UNDECLARED file exceeds its baseline (the ledger is the only widening path)
  - tests/lint/domainAnyCastBaseline.test.js > ⛔ every LIVE declared row is refused against the LIVE register
  - tests/generators/hookThemeDraws.test.js > pin:no-hook-is-lost — the count the DM sees is byte-for-byte what it was
  - tests/domain/editWorldFactResources.test.js > A2 — THE NO-EDIT PATH IS UNMOVED: a dormant re-derivation is byte-identical to the PRE-CHANGE step's own output
  - tests/domain/editWorldFactResources.test.js > A6 — THE MARK IS NOT THE ECHO: the step's own resolved write-back, handed back in as a generation input, resolves exactly as before
  - tests/domain/mergeLadderHeldKeys.test.js > A2 · the escalation census by channel: the layer channel is silent and the config channel EXHAUSTS
  - tests/domain/mergeLadderHeldKeys.test.js > A3 · the mirror: the two counted rows equal the merged record, and no other character moves
  - tests/domain/mergeLadderHeldKeys.test.js > A5 · THE PROMISE: the repairs sub-path is never read and never written by the restatement
  - tests/domain/mergeLadderHeldKeys.test.js > A6 · where no rung fires the merged record IS the post-pass pipeline, byte for byte
  - tests/generators/faultsNeed.test.js > the towns: v1 refused and v6 admitted where the list holds a need; the same facts with the list empty, v1 and not v6
  - tests/lint/chartProportionCensus.walker.test.js > ARM 1b — the census is non-trivial and every row is well-formed
  - tests/lint/chartProportionCensus.walker.test.js > ARM 4 — a derived run comes through a leaf that reads the figure’s own field
  - tests/lib/instantWorld/mundaneRealmAcceptance.test.js > the recorded census figures are the ones the harness actually produces
  - tests/property/dmLayerGoldenIsolation.test.js > A7 — THE ISOLATION PROPERTY: a dormant layer is the committed golden on EVERY corpus row, and a one-root layer moves that root
  - tests/docs/enforcement-claims.test.js > every completeness claim carries an @enforced-by tag with ≥1 target
  - tests/docs/enforcement-claims.test.js > the banked naked-claim debt is frozen PER CLAIM — a seventh cannot hide inside it
  - tests/lint/siteCoherenceRatchet.test.js > C1 — the live row set equals the frozen baseline in both directions
  - tests/domain/settlementQuickGuide.test.js > names the seat of government in place of "the hall" when the roster has a seat building (X-43, the owner 2026-11-02)
  - tests/domain/faultsBirth.test.js > FR21 (3): on a river the fishing grounds a landing proves give fish and no salt; on the sea they give salt
  - tests/joins/crisisTripleSync.test.js > the twin actions are referenced only by their definitions and the directive consumer
  - tests/components/crisisStoppedRows.test.jsx > S5, the keep pairs: a row whose house the input reaches prints unmarked, and a town with no such gap prints no line of it
  - tests/components/crisisStoppedRows.test.jsx > S8, the houses added: each takes its crisis's mark in a census town under that crisis
  - tests/docs/deployRunbookFreshness.test.js > names the current migration head file
  - tests/architecture/powerKindNameReads.test.js > every file that reads a power's name by a regex or a name table is listed, at its count
  - tests/generators/bar8Scenes.test.js > bar0-metropolis-calm-rand-29: a prosperous metropolis whose food band is pressured
  - tests/components/createFirstScreen.guards.test.jsx > a visitor: the hero's station and its action, and the three "Visit <name>" (five: the trailing "Sign in" is cut)
  - tests/components/createFirstScreen.guards.test.jsx > anon: "Visit Cnocby" forks that sample's identity, configuration and seed, then navigates
  - tests/components/createFirstScreen.guards.test.jsx > anon: "Visit Mossgate" forks that sample's identity, configuration and seed, then navigates
  - tests/components/createFirstScreen.guards.test.jsx > anon: "Visit Black Crag" forks that sample's identity, configuration and seed, then navigates
  - tests/components/createFirstScreen.guards.test.jsx > free: "Visit Cnocby" forks that sample's identity, configuration and seed, then navigates
  - tests/components/createFirstScreen.guards.test.jsx > free: "Visit Mossgate" forks that sample's identity, configuration and seed, then navigates
  - tests/components/createFirstScreen.guards.test.jsx > free: "Visit Black Crag" forks that sample's identity, configuration and seed, then navigates
  - tests/components/createFirstScreen.guards.test.jsx > a refusal (no town made) never navigates
  - tests/components/createFirstScreen.guards.test.jsx > a throw never navigates
  - tests/components/createFirstScreen.guards.test.jsx > idle
  - tests/components/createFirstScreen.guards.test.jsx > with a refusal raised on this surface
  - tests/components/createFirstScreen.guards.test.jsx > the product's own table lists 'first' by its pages, on the outline 'create' at the working width, and not 'settlement'
  - tests/components/createFormFrame.test.jsx > Disclosure without 'sheet' is today's, byte for byte
  - tests/generators/bar4ScenePresumption.test.js > REACHABLE (MU1): every twin of the trades at work prints where its original is drawn and the town's state refuses it
  - tests/generators/pipelinePinnedMode.test.js > A1 — the null change: no pins and pins {} leave the golden corpus byte-identical
  - tests/generators/pipelinePinnedMode.test.js > A2 — the lift moves nothing: the golden corpus, the draw count and the one-stream shape
  - tests/generators/pipelinePinnedMode.test.js > A5 — EM-R1b: a supplied transient chooser is still handed back, and the unpinned path is inert
  - tests/generators/tailNarrativeRows.test.js > the founder and the Origin row agree; the founder that could not be is gone or its row moved (every row)
  - tests/architecture/layerBoundaries.test.js > dependency-cycle set equals the checked-in baseline (shrink-only)
  - tests/generators/powerEconomyFreshness.test.js > A4 — the golden is unmoved by construction, and a held bag does move it
  - tests/generators/powerEconomyFreshness.test.js > A5 — no new stream, no new draw, and the later mint disappears
  - tests/components/handlerNotCrossed.test.jsx > Uaxachuitz, the view: neither leader handles the other's agents; The Black Circle keeps its "led by"; own people still handle
  - tests/components/handlerNotCrossed.test.jsx > Uaxachuitz, the owner's page: no crossed "handled by"; the front reads whole
  - tests/design/organicHousesTowns.test.jsx > each tab and twin prints from each frozen state what it prints from a fresh birth of the same seed
  - tests/design/organicHousesTowns.test.jsx > field by field, for every field the stored players' state keeps
  - tests/design/organicSamples.test.js > each committed fixture is byte-identical to a fresh SSR render (drift guard)
  - tests/pdf/restoredSubsections.test.js > every backed house prints its powers, keyed by the display name the chapter prints
  - tests/generators/bar8People.test.js > THE POSITIVE: the line is still dealt where the power holds four (r2r-hamlet-8)
  - tests/design/organicPeopleTowns.test.jsx > each tab and twin prints from each frozen state what it prints from a fresh birth of the same seed
  - tests/design/organicPeopleTowns.test.jsx > field by field, for every field the stored players' state keeps
  - tests/generators/bar4RecordHouseInput.test.js > the detector reads zero in every census town where it fired at c4ac1ef84a
  - tests/generators/bar4RecordHouseInput.test.js > KEEP: the gap line the record now asks for prints, and the mark has its line
  - tests/components/arrowHeader.test.jsx > phone: the compact arrow, no painted nav, a five-seat bar, and 44 px home and plate targets
  - tests/components/publicChromeFloor.census.test.js > the walk is live: every roster file exists, parsed, and gave the walk work
  - tests/components/publicChromeFloor.census.test.js > the roster baselines are exact in both directions
  - tests/components/publicChromeFloor.census.test.js > DESKTOP IS UNTOUCHED: both helpers are the identity above the breakpoint
  - tests/lint/proseDrawnAnchors.walker.test.js > no NEW file carries a literal state-prose anchor, and no frozen row grows
  - tests/lint/contractTestAntiVacuity.walker.test.js > Rule 2 — no exhaustive claim is backed by a local literal in a non-deriving file
  - tests/lint/seedLoopTotality.walker.test.js > no NEW bare seed loop anywhere in the test corpus
  - tests/build/engineBundleReplay.test.js > every golden-corpus config: the committed bundle's settlement JSON equals the in-process pipeline's, byte for byte
  - tests/build/engineBundleReplay.test.js > the espionage fence's 360-settlement driven corpus: bundle equals in-process byte for byte, and its hash meets the fence constant (known-stale rule)
  - tests/build/engineBundleReplay.test.js > the engine-generate birth: for the three service cases, the bundle's stamped birth equals the in-process birth under the STORE's runtime
  - tests/generators/pipelinePinnedChoosers.test.js > A1 — the null change: an unpinned run and pins {} leave the golden corpus byte-identical
  - tests/generators/pipelinePinnedChoosers.test.js > A6 — the pin bag is never written through, and the uncloned control keeps that honest
  - tests/generators/x46NpcBand.test.js > sixty seeds (ten a tier) generate byte-identically to the dark digests captured at the window tip (2026-11-04)
  - tests/generators/institutionBudgetPromise.test.js > every one of sixty seeds is byte-identical with the density factor forced to 1.0
  - tests/lint/factLayers.walker.test.js > READERS: every file reads exactly its banked LINES (by content, each with its reason), and no file reads outside the register
  - tests/generators/rosterFinalUnderHeldRoster.test.js > A1 — inert with no pins: the golden corpus and the coherence tail are byte-unmoved
  - tests/joins/supplyGoods.test.js > no file under src imports the table but src/data/supplyRecipes.js and files under src/domain/supply/
  - tests/lint/proseCorpusBytes.test.js > RAW is EXACT: above fails, below demands the row be lowered
  - tests/lint/proseCorpusBytes.test.js > GZIP sits inside the 1 % band around its committed figure
  - tests/generators/nameHeldThroughAssembly.test.js > A1 — EM-R4: inert with no pins: the golden corpus and an empty bag leave every byte where it was
  - tests/lint/styleShorthandLonghand.walker.test.js > the walk is live: it parsed the tree and found co-occurrences to judge
  - tests/store/personRenameHeldForms.test.js > C dp-hamlet-8: a person renamed "Petrov" (another man's later mention), then renamed again: Vasili Petrov's later mention never moves
  - tests/domain/display/tensionCause.test.js > each is reborn with payCut on the owner record, and its crime_wave sentence is the same on plain toPublicSafe
  - tests/components/primitives/editorHalo.test.jsx > A1 the desktop popup is byte-identical to its pre-change capture when the prop is absent
  - tests/components/primitives/editorHalo.test.jsx > A2a the phone sheet is byte-identical for the gallery consumer, closed and opened, when the prop is absent
  - tests/components/primitives/editorHalo.test.jsx > A2b the phone sheet is byte-identical for the library consumer, closed and opened, when the prop is absent
  - tests/domain/recordMerge.test.js > A3 · absent is a value, and nothing is merged by position
  - tests/domain/recordMerge.test.js > A4 · keyed by the declared key: a permuted collection joins by name and the order arm is counted
  - tests/generators/people/goalSentencesOnceInTown.test.js > (p) hamlet: every sentence printed twice is held by an 'exhausted' card, and the count is at most 0
  - tests/generators/people/goalSentencesOnceInTown.test.js > (p) village: every sentence printed twice is held by an 'exhausted' card, and the count is at most 0
  - tests/generators/people/goalSentencesOnceInTown.test.js > (p) town: every sentence printed twice is held by an 'exhausted' card, and the count is at most 0
  - tests/generators/people/goalSentencesOnceInTown.test.js > (p) city: every sentence printed twice is held by an 'exhausted' card, and the count is at most 1
  - tests/generators/people/goalSentencesOnceInTown.test.js > (p) metropolis: every sentence printed twice is held by an 'exhausted' card, and the count is at most 2
  - tests/generators/people/goalSentencesOnceInTown.test.js > (u) over the six sizes: read on at least 264 of the 300 towns, at most 20 set aside on a withholding land, and exactly 18 by D-4's pass
  - tests/generators/people/goalSentencesOnceInTown.test.js > (u) D-4's set-aside bites (the U-ARM ruling's planted cases, on the towns just born)
  - tests/property/heraldKnowledgeDeskGolden.test.js > THE REFILE MOVES NO CONTENT BYTE, AND EXACTLY THE DECLARED ITEMS CHANGE DESK
  - tests/domain/crisisRenameCascade.test.js > the criminal service label is NOT a handle: where it names a house, its own institution is a different house

## UNIT 7: THE SECOND MERGE'S OWN LIST. BUILT (nothing to change) (CURES REDS 2)

- THE HERO'S SECOND BUTTON: no test or browser case pins it (every spec and test searched by its names); `homeLanding`
  already reads it gone (its re-aims of rows M1, M2 and ruled line 4); the buttons' lane's two commits that drew it
  (`23d4f4716`, `82fa94b8d`) touched no test. Nothing to re-aim.
- THE WASH GENERATOR'S OWN CHECK on this tree: `node scripts/generate-wash-outlines.mjs --check` exit 0, "12 outline(s) are the
  generator's own"; `tests/build/washOutlines.test.js` 49 of 49. Nothing to cure.

## CHOICES MADE, FOR STRIKING

1. UNIT 2, the bar's inset written as `clamp(1rem, 4%, 2.5rem)` (the kit page's own clamp with a percentage in place of cqi), not
   by a container on the bar's parent. Look: the name moves right to the search line (32 px at 1440, 8 px at 390).
2. UNIT 2, the frame panel's case reads Plot Hooks as its tab with no list.
3. UNIT 4, the fold marks' direction read as the kit draws it (above). (Ruled since: the kit's pair stands.)
4. UNIT 4 (CURES REDS 2), `lookChromeIndexTabs`: the cure is in the harness (the veil's module loaded whole before the mount),
   not in the page, the page being right in a bundle; the other road (an import moved in `ManageGallery.jsx`) is a file of the
   share panel, out of reach.
5. UNIT 4 (CURES REDS 2), `lookSiteGallery`: the filter case re-aimed to the tick boxes; the count beside a facet's head,
   drawn no more, is not asked for (the applied line prints the chosen values).
6. UNIT 4 (CURES REDS 2), the population label at 14 px, not LOOK SITE 4's 11 px, so that both lanes' pins hold.
7. UNIT 4 (CURES REDS 2), the DM Screen as the example of today's ground in `arrowHeader` and `washWrapper`.
8. UNIT 4 (CURES REDS 2), `lookPanelsPageHead`: "the way back still goes back" re-aimed to "the page draws no way back of its
   own and never leaves by itself" (the site's Library is the way back, which the case cannot mount).
9. UNIT 5, which two shadows: the dark bar's and the welcome-back card's (both on the paper, neither of the map, the share
   panel or a paid dialog); the dossier's ladder dialog (a purchase) and the help popover (the map's toolbar shares it) left.
10. UNIT 5, the device counter's anchor re-aimed to a drawing of the devices, not removed.


## SIGNED BY THE SEAT (N-96)

1. `tests/components/primitives/editorHalo.test.jsx`, CAPTURE `sheetGallery.opened` and `sheetLibrary.opened`: each one line,
   six token kinds each (the A2 PROOF above), by LOOK PANELS 6 and 7; signed by the chair's word, recorded here as it ordered.
2. `tests/components/lookPanelsEditStack.test.jsx`: the polish's name "Polish with AI" to "Narrate with AI" (FRAME WORDS 1).
3. `tests/design/deepCraftKillList.test.js`: borderRadius 46 to 45, rgbaLiterals 141 to 134, tintedCallouts 148 to 140 (falls
   only; the merges' falls and this unit's two struck shadows' inks).
4. `tests/design/dossierDeviceCeilings.base.json`: 84 cells banked lower by the test's own switch, none higher (the new look's
   tabs draw no box, stripe, pill or bar). A stored record; falls only; FOR THE CHAIR TO STRIKE if a record is not the seat's.

## FOR THE OWNER'S SIGNING

1. (Signed by the chair since; re-recorded under its condition: SIGNED BY THE SEAT, 1.)

## KEPT FOR THE CHAIR'S READING, NOT BUILT

1. THE SHARE FLAG'S FIRST READ (X-7 point 4 (b); DRAFT ACTIONS' STATE, TO FIX AFTERWARDS): `SettlementDetail.jsx` takes the
   flag's first value from `shareAskedOnArrival()`, which strips the address; under a double first render the second read finds
   it stripped. Named, left.

## RESUME PLAN (a successor ON ANOTHER ACCOUNT starts here alone)

1. Full clone, `npm ci`. Read COMMON-TWENTIETH.md, COMMON-TWENTY-FIRST.md, this seat's seating in `seats/` and
   `prompts/START-CURES-REDS-1.txt` with `prompts/START-SUCCESSOR.txt`, and the chair's file X-7 onward on
   `lane/chair-2026-11-08`, then this file. Fetch this lane by name; its tip is the last push (the commit that wrote this plan).
2. DONE: units 1 to 7 of the start file (6: the style half built, the script half ruled TO FIX AFTERWARDS); the chair's units
   of 04:03 UTC (1) and (2), ACCEPTED; the fourth merge MERGED (above).
3. NEXT, the chair's unit (3): sort the reds of the merged tree. For each red file of the list above, run it by name on this
   tip and on the tip before the merge (`275e37ea6`, a worktree outside the tree, `node_modules` linked): red on both is the
   tree's older red (list it, left); red here alone is the merge's: cure it in the code or by re-aiming a case to the ordered
   look, never deleting, skipping, weakening or giving a case more time; no ceiling raised; a golden or a move of births only
   with the chair's signature (a STOP). Start with this lane's own two files (editorHalo, arrowHeader). Then finish the run of
   every folder but `tests/security` (it is long: hours; run it in the background, its exit code appended, waits under ten
   minutes) for the files the partial run did not reach. List each red by file, cured or left with its reason, in this
   STATE; push by `git push origin HEAD:refs/heads/lane/cures-reds-2026-12-16`; one line to the chair.
4. THEN the chair's unit (4), after CURES LOOK B 1's (26) and (36) join this lane: the 12 reds of
   `tests/components/createFirstScreen.guards.test.jsx` by the groundwork and the chair's conditions above (the two snapshots
   re-recorded only on those conditions, each diff old beside new here; any other change a STOP).
5. Browser cases: a scratch config never committed (CURES REDS 1's form: `node_modules/.pw-scratch.config.mjs` importing
   `playwright.config.js`, workers 1, traces off, `/opt/pw-browsers/chromium`). Pictures: `npm run build`, `npx vite preview`,
   then Playwright at 1440 x 900 and 390 x 844, reduced motion; compare pixel by pixel.
6. Not this seat's: the organic fixtures' reds (stored fixtures); `lookPatternGuard` x2 (what a shared page shows).
