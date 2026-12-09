BASE `ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25` (lane/fourth-join-2026-12-06 at its tip, 2026-12-08). Branch `lane/site-page-compendium-2026-12-08`.

# SITE-PAGE COMPENDIUM: STATE

## SITE-PAGE COMPENDIUM 10

Started at `git rev-parse HEAD` = `e91b7e43ee25777d1ffae33b2326d24d68d94812` (the checkout stood at `92bb14d2a`, an
ancestor; fast-forwarded, nothing local), 2026-12-09 04:40 UTC. The lane's one writer. Builds the chair's rulings on
the reader PAGE CHECK COMPENDIUM's findings (its branch `lane/page-check-compendium-2026-12-09` at `0278cd3f2`), in
the chair's order. BASE of every measure: the join `cdd43784ba` (the reader's base), beside the lane's tip `e91b7e43ee`
("tip 0") and this seat's tree ("tip 1"). Builds: `rebuild-guard/tools/proofPages.mjs build` of each, once, into the
seat's scratch (base 04:44, tip 0 04:47, tip 1 04:50 UTC; exit 0; tip 1 built from the working tree of unit 1).

### UNIT 1 (R1-1): UNDER A SEARCH THE INSTITUTIONS PAGE SHOWS EXACTLY THE BASE'S ROWS

THE CAUSE: the panel's in-place filter (unchanged, `CompendiumPanel.jsx`) keeps or hides each child of the page whole
and narrows only a list of five children or more. At the base each institution was a card in one grid (narrowed: a card
whose printed text lacked the word was hidden). The rebuilt page sets each class as one `section` (its heading and its
roll: two children), which the filter keeps whole, so inside a kept class no row was hidden.
THE CURE (`src/components/compendium/CatalogTabs.jsx`, `InstitutionsTab`): the rows a search shows are the rows the
section's own match keeps AND whose card, as the base printed it, holds the string the filter reads (trimmed, case
folded): `printedCardText` rebuilds the base card's printed text in its order, joined as the browser joined it (the
name, "Core", the class, the description, each fact line "<label>: <value>"). The index's counts and the count line
are counted from those rows. The description is read through one accessor (`catalogText`) for the search's two readers,
so `houseDescReadCensus`'s pinned count for this file (3) does not move. Nothing printed, no control, no address
changed.
MEASURE, BY EXECUTION (Chromium, `e2e` builds served as the host serves them, each page set up by
`e2e/support/pageProof.js :: prepare`, the section's field filled, 500 ms; 1440 and 390; the seat's scratch tool):
| Search | Base `cdd43784ba` | Tip 0 `e91b7e43ee` | Tip 1 (this unit) |
|---|---|---|---|
| trade | 30 | 91 | 30 |
| Rel | 32 | 32 | 32 |
| Magic | 16 | 16 | 16 |
| Guild | 29 | 30 | 29 |
| Economy | 80 | 80 | 80 |
| farm | 6 | 6 | 6 |
| Village | 14 | 14 | 14 |
| core | 1 | 1 | 1 |
| size: | 0 | 0 | 0 |
| Lighthouse | 0 | 0 | 0 |
Rows shown, equal at both widths on every side. TIP 1 AGAINST THE BASE, BY ROW ID: the ten sets EQUAL at both widths
(0 of 20 differ). Every displayed count equals the rows displayed under its heading on all three sides at both widths.
ONE DIFFERENCE NOT OF ROWS, FOUND AND LEFT (it is tip 0's, unchanged by this unit): under "core" the count line
("1 results") is displayed at the tip, where the base hid it (the base's count line stood alone; the rebuilt page sets
it with the "Core entry" line in one block, which the filter keeps whole). Its figure equals the rows shown (1). Listed
in FOR THE OWNER.
THE ARM (`tests/ui/compendiumGrammar.test.jsx`, "under a search, shows exactly the rows the page showed before its
rebuild (pinned by id), its counts equal to them"), with its pin `tests/ui/compendiumInstitutionsSearch.base.json` (the
base's displayed rows by id for the ten searches, read by execution above): RED at tip 0 (the test and pin copied into
a scratch worktree of `e91b7e43ee`: "trade" receives 61 rows more); GREEN at tip 1 (19 of 19 in the file).
THE PLANT (the narrowing taken out, the match's rows returned whole): RED (1 failed, 18 passed); the file restored
from its bytes, sha256 `d14c9cb37c82410de8564037fd3f2427352a5461eaf2e1b92fa5b6d6bdf2935e` read equal.
GATES (by name, `sh scripts/gate-tail.sh npx vitest run <48 files>`): every test that names `CatalogTabs` or
`CompendiumPanel` (42 files) and the recipe's step 7 (`viewGrounds`, `pageBackgrounds`, `washOutlines`,
`washWrapper`, `siteGrammarSheet`, `viewPages`, `viewPageGround`): 48 files green, 765 passed, 2 skipped. (A first run
read `houseDescReadCensus` red, "CatalogTabs.jsx BARE: pinned 3, found 4", from the new reader's own read of the
description; cured by the one accessor above, not by the pin.) No test file added: the walkers not owed.

### UNIT 2 (R1-4): AN ARRIVAL AT A ROW'S ADDRESS BY A HASH CHANGE ON THE SAME PAGE SHOWS THE ROW'S TEXT

MEASURE FIRST, BY EXECUTION (Chromium, the builds above, `/compendium/institutions` loaded, then `location.hash` set
on the same page, 700 ms; 1440 and 390): THE BASE showed the row's text without a further press: `#inst-fuller` read
421 characters ("Fuller CRAFTS Finishes woven cloth ..."), `#inst-mill` 398 (its description among them), no fold.
TIP 0 landed on the row with its fold SHUT: 19 and 21 characters ("Fuller Size Village", "MillCore Size Village").
So the tip must show it: built.
THE CURE (`src/components/CompendiumPanel.jsx`): one effect listens for `hashchange` and opens the fold of the row the
new hash names (`revealFold`, as a fresh load does); the browser scrolls to the anchor itself, as before. No address,
search, control or word changed.
THE ARM (`e2e/compendium-hash-fold.spec.js`, NEW, Chromium, 1440 and 390): a fresh load of `#inst-mill` opens its fold
and shows its text; a change of the hash on the same page to `#inst-fuller` then `#inst-mill` opens each fold, its text
visible. RED at tip 0 (the spec copied into a scratch worktree of `e91b7e43ee`: 2 failed, the two hash arms; 2 passed,
the fresh-load arms); GREEN at this tree (4 of 4). Run by the repository's Playwright config with the pre-installed
Chromium (a scratch config adds only `launchOptions.executablePath`, one project, the first dev server).
THE PLANT (the listener not added): RED (2 failed, 2 passed); the file restored from its bytes, sha256
`882d066e98375ff28af03fedb314bcbb956cd21215f22b1ca76672186de5c421` read equal.
GATES (by name): the 48 files of unit 1 (every test naming `CatalogTabs` or `CompendiumPanel`, and the recipe's step
7): 48 green, 767 passed. A TEST FILE ADDED: `negativeAssertionAnchor.walker`, `sovereigntyKindPools.walker`,
`sovereigntyLightingContract.walker` by name: before (tip 0) 95 passed, 1 failed; after 95 passed, 1 failed, the same
arm ("THE CENSUS IS AN ASSERTION, NOT A SENTENCE", `sovereigntyLightingContract`), red alike, not this lane's: named,
not chased. Nothing re-recorded.

### FOR THE OWNER (COMPENDIUM 10; in his terms)

1. Institutions, under a search: the page again shows exactly the institutions it showed before the rebuild (under
   "trade" 30, not 91), and every count beside a class link is the number of rows shown under it.
2. Institutions, under the search "core": the line "1 results" shows above the rows; before the rebuild it was hidden
   under that search. (Found, not changed by this seat.)
3. Institutions: following a link that changes only the part after "#" on the same page now opens that institution's
   text, as a fresh visit to the address does (before the rebuild every institution's text stood open).

### FOR THE OWNER'S SIGNING (COMPENDIUM 10)

Nothing new yet; COMPENDIUM 9's list stands.

### RESUME PLAN 10 (a successor starts here; supersedes RESUME PLAN 9)

CLOSE: `SITE-PAGE COMPENDIUM 10 STOP <unit 3, not started>`. THE CHAIR STOPPED EVERY SEAT AT THE USAGE LINE (2026-12-09 04:58 UTC). BUILT: unit 1 (`58cf351a7`), unit 2 (the commit
carrying this line). NOT STARTED, in the chair's order (the seat's prompt holds each ruling; the reader's STATE on
`lane/page-check-compendium-2026-12-09` at `0278cd3f2` holds the findings):
- unit 3 (R2-1): `tests/components/phoneChromeFloor.census.test.js`, the `/compendium` row back to 203 (the lane
  re-recorded it 203 -> 199 -> 193 in `f7e01c419`, `0fdd271d0`); the move 203 -> 193 listed in FOR THE OWNER'S
  SIGNING, old beside new (pattern: `cdd43784b`); the census then reads one drift row more than at the base: a listed
  red, not cured.
- unit 4 (R1-3): `RollRow` in `src/components/compendium/CompendiumRoll.jsx` speaks the name and the Core mark run
  together (50 of 282 folds, "MillCore"); make them separate words with nothing printed moving; list the census's
  names old beside new.
- unit 5 (R2-2): the description's size arm (`compendiumInstitutionsPage` a2) and the phone's two tile columns
  (`compendiumHubPhone`) must read what the browser computes (an e2e arm in Chromium, as unit 2's spec runs) or every
  rule of every sheet for that element and property; each must go red on the reader's two plants (their form is in the
  chair's prompt, not here).
- unit 6 (R2-4): an arm holding the hub's four tile columns at a desk; red by a plant.
- unit 7 (words only, STATE): R1-5's sentence corrected (a jump on Economy, Powers, Magic and Religion, Stress and
  Neighbours lands with its target at the header's edge, as at the base); the reader's table made whole (five edits);
  FOR THE OWNER's rows of R3-1, R1-2, R1-6, R1-7, and the lane's "none new" struck; the scroll table's runs printed from
  readings in hand.
HOW: build the base `cdd43784ba` and the tip by `rebuild-guard/tools/proofPages.mjs build --tree <tree> --work <dir>`
(about 3 minutes each); e2e specs run by `npx playwright test --config <scratch config> <spec> --trace off`, the
scratch config being the tree's own `playwright.config.js` with `launchOptions.executablePath: /opt/pw-browsers/chromium`
(the repository pins another Playwright), one chromium project, the first dev server. Gates by name as units 1 and 2.

## SITE-PAGE COMPENDIUM 9

Started at `git rev-parse HEAD` = `efa40e4aa864175b86f2b450d5bbae1e2320c420` (the checkout stood at `92bb14d2a`, an
ancestor; fast-forwarded, nothing local). The lane's one writer from 2026-12-09 01:56 UTC. BUILDS NOTHING NEW: unit 0
(the taking away), unit 3 (the join), unit 4 (the pictures out, the close).

### UNIT 0, THE TAKING AWAY (the chair's seating prompt; the rule of T-53)

Builds: base `be48e037e` beside the tip `efa40e4aa` (whose product is `d04c00023`'s, STATE alone after it), each built
by `rebuild-guard/tools/proofPages.mjs build`, each `e2e/` served as its `serve` does on a fixed port (tip 4301, base
4302). THE MASK OFF: the tip's own build served on a third port (4303) by the same server, which adds to every HTML
response, as the last child of `head`, ONE rule and nothing else:
`.page-wash main#main-content::before{-webkit-mask:none !important;mask:none !important}`. Read in the page at 1440
on both pages: `getComputedStyle(main#main-content, '::before')` mask `none` on 4303 (on 4301 the `url("data:image/svg+xml...")`
mask), content `""`, background 251,245,230, main's height equal on both (Institutions 14,749, operations 7,168).
A CONTROL, the tip as it is (4301), sat in the same sitting as a third target. The three turned about (mask off, base,
tip; Institutions then operations), `tools/scrollPasses.mjs --width 1440 --runs 10`, 02:02 to 02:27 UTC. This
container is slower than COMPENDIUM 8's (the base's raster about 19.5 ms a frame against 14.1): only the sides of one
sitting are compared. BOTH LISTS OF TEN (and the control's):
| Reading | Tip, mask off, ten runs | Base, ten runs | Means; difference; 2 SE | Verdict |
|---|---|---|---|---|
| Institutions @1440 raster ms a frame | 19.227 18.705 19.162 18.72 19.535 18.511 19.248 18.341 18.106 19.858 | 19.77 19.734 20.139 19.712 19.67 19.413 19.31 19.108 19.03 20.404 | 18.941 / 19.629; -0.688; 0.444 | NO DIFFERENCE (lower) |
| Institutions @1440 dropped (of 1,407 / 1,800) | 86 81 94 65 100 72 128 62 46 136 | 319 350 429 364 358 331 318 280 286 471 | 87.0 / 350.6; -263.6; 42.08 | no difference (fewer) |
| operations @1440 raster ms a frame | 18.795 20.212 18.84 18.681 17.707 17.689 18.332 18.28 17.56 18.787 | 18.98 19.526 19.453 19.484 20.186 18.603 18.109 18.65 19.375 19.765 | 18.488 / 19.213; -0.725; 0.631 | NO DIFFERENCE (lower) |
| operations @1440 dropped (of 648 / 489) | 22 48 30 23 10 11 11 13 8 20 | 27 34 36 38 31 20 13 19 34 32 | 19.6 / 28.4; -8.8; 9.383 | no difference (as a share 0.0302 / 0.0581) |
THE CONTROL (the tip, mask on) against the same base, same sitting: Institutions raster 24.15 24.042 23.798 23.202 23.307 23.139 22.931 23.914 23.775 23.945 (mean 23.620;
+3.991 against 2 SE 0.387: REAL, reproduced); dropped 112 122 131 82 83 81 72 85 102 130 (fewer than the base);
operations raster 23.339 23.328 24.137 24.502 24.859 23.938 23.273 25.225 24.013 23.165 (23.978; +4.765 against 0.600:
REAL, reproduced); dropped 35 34 48 36 52 38 23 68 43 33 (41.0 / 28.4; +12.6 against 9.52: REAL as a count, as a share
0.0633 / 0.0581 no difference). The mask taken away, the raster falls to the base's or under it on both pages: (2),
the paper not drawn, was not needed and not run. (Judged by `judge.mjs` in the seat's scratch: the chair's rule, a
mean above the base's by more than twice the standard error of the difference, n 10 a side.)

THE SCROLL FINDING AT 1440 IS THE GROUND'S (the paper's mask), PROVED BY TAKING IT AWAY; IT MOVES TO THE GROUND'S LANE
AND HOLDS THE RELEASE, NOT THIS LANE'S JOINING.
(The rows were sent to the chair by message at 02:28 UTC.)

### UNIT 3, THE JOIN: MERGED `e4aaf5b5120cf82c7fdcf858964f4cb07a727dcd`

The join `lane/fourth-join-2026-12-06` at `cdd43784ba505aab9a3b9dbe4c02002aa6e83abd` (its tip at the fetch, 02:28 UTC;
the sha the chair named). `git merge-tree --write-tree --name-only` BEFORE the merge named THE SAME THREE CONFLICTS
RESUME PLAN 8 names (`src/components/CompendiumPanel.jsx`, `src/config/pageBackgrounds.js`,
`tests/design/siteGrammarSheet.test.js`) and auto-merged `tests/components/phoneChromeFloor.census.test.js`; 99 files
in all. Each settled keeping both sides' entries:
| File | Settled |
|---|---|
| `src/components/CompendiumPanel.jsx` | the lane's front page (the hub grid on the paper, no card) with the join's door condition at the panel's custom count, `customCount={doorClosed(DOOR.CUSTOM_CONTENT) ? 0 : customContentCount}` (the chair's ruling (D)) |
| `src/config/pageBackgrounds.js` | `WASH_NAMES` = the join's six and `compendium`; `VIEW_GROUNDS` = the join's four reading pages and the Compendium's `pages` (hub, section, entry) |
| `tests/design/siteGrammarSheet.test.js` | both own-rules arms, `compendiumPage.css` and `guidePage.css` |
The merge's tree differs from merge-tree's own only in those three files (lint-staged changed nothing).
THE RECIPE'S STEP 9: `node scripts/generate-wash-outlines.mjs` rewrote no byte (the five outlines are seeded by name);
`--check` exit 0.

THE GATES ON THE MERGE (dist rebuilt on the merge first; `sh scripts/gate-tail.sh npx vitest run <43 files by name>`):
the lane's fifteen arms (RESUME PLAN 8's list), every test that reads a conflicted file (28 more: the doors' arms
`doorsCuresCompendiumCount`, `underDevelopmentDoors`, `doorMounts.walker`, `doorSites.walker` among them),
`tests/store/customContentReaders.walker.test.js` and `tests/components/phoneChromeFloor.census.test.js`. 41 files
green, 863 tests; 2 files red, 5 tests. No test file added: the anchor and sovereignty walkers not owed.
| Red on the merge | On the join's tip `cdd43784ba` | On the lane's tip `efa40e4aa` | Whose |
|---|---|---|---|
| `dossierProseManifest.test.js`, three arms (DRIFT ARM, FOUR SEEDS, MIXED-POOL AUDIENCE) | red alike | red alike | not this lane's: named, not chased |
| `phoneChromeFloor.census` "each surface matches its registry row": 23 rows (`/create` floored 624 -> 625 ... `/refunds` files 5 -> 3) | red, THE SAME 23 ROWS (diffed: equal) | red, 14 of them | the join's (its reading pages and the other lanes): named, not chased; no `/compendium` row moves |
| `phoneChromeFloor.census` "the walk is live": the sizes judged 1995 against its floor of 2000 | GREEN (2005) | GREEN (2010) | THE MERGE'S SUM, listed for the owner (below); re-recorded nothing |
THE ANTI-VACUITY FLOOR, measured (chrome + prose + bare + ruled, read by a line added in scratch worktrees only, each
restored): `be48e037e` 2020 (1434 + 472 + 109 + 5); the lane's tip 2010 (1427 + 469 + 109 + 5); the join's tip 2005
(1421 + 470 + 109 + 5); THE MERGE 1995 (1414 + 467 + 109 + 5). Both lanes cured sub-floor sizes (the lane ten, the
join fifteen against `be48e037e`); together they fall under the floor the census sets "never relaxed". The census is a
pin of exact figures and floors: not re-recorded; it stays red and goes to the owner. Not a STOP of this lane: the
lane's own arms are green, and the census is the shared list.

### UNIT 4: THE PICTURES OUT `b5e5e962e`

The 60 pictures and their README (`pictures/`: entry 14, front 10, inst 12, section 2, wave6 22; 61 files by explicit
paths) taken out in a commit of their own. History keeps them (`5361f4f1c`, `f15880bbb`, `06d8a3298`, `e5e46c4e3` and
the earlier commits this STATE names). Nothing in `src`, `tests`, `scripts` or `e2e` named them.

### FOR THE OWNER (in his terms)

WAVE 6, OLD BESIDE NEW (the rows of the wave-6 pictures; old = the site today, new = this lane):
| Page | Today | With this lane |
|---|---|---|
| The front page `/compendium` | the search and the twelve painted tiles in a white card | the same search and tiles straight on the washed paper, the painting faded at the edges |
| Tiers & Routes | the tiers, trade routes and threats each in its own ink, on the card | the rows in the grammar on the paper, one colour for the tiers |
| Institutions | a wall of cards, the class word on each | names under eleven class headings, a count beside each class link, each institution's size on its row, its text opening under its name |
| An entry (`/compendium/tier-village`, `arch-arcane-academy`) | the section page opened at the entry, in the card | the same page landed on the entry's row, on the paper; the path line ends with the section and the entry ("Powers / Arcane Academy") |
| The other nine sections (Economy, Powers, Magic & Religion, Stress, Calamity, Neighbours, Operations, Living World, A to Z) | the body in a white card with a border | the body unchanged, on the paper; the shared frame (Back, the path line "Compendium / <section>", the title, a plain search field); plain text in the warm brown ink and the serif; the A to Z links lose the browser blue |
| The custom content page | today's | today's (not touched) |
THE DEBT'S OWNER LINE: on the eight Compendium sections not yet rebuilt, small gold and grey labels that were already
faint read a little fainter until each section's rebuild re-sets them.
THE PRINT'S LINE: printed (background graphics off) the pages print the same or fewer pages, Institutions 13 -> 10
(desk) and 29 -> 15 (phone); TWO PAGES PRINT ONE PAGE MORE AT THE PHONE WIDTH, Tiers & Routes and the entry
tier-village (2 -> 3), the grammar's type being larger. No print rule holds the count.
THE SCROLL: on the two long working pages at desk width the paper costs about 4 ms more drawing a frame under the
fourfold slowed processor; taken away, the paper's soft edge (its mask) is the cause; it is the ground's lane's to
cure, and it holds the release.
FIGURES THAT MOVED (each a ceiling that fell, or a count; base = `ea155aa2ad`, the lane's tip, the join's tip, the merge):
| Figure | Base | Lane's tip | Join's tip | Merge |
|---|---|---|---|---|
| raw colour literals (`rawColorLiteral` BUDGET, exact) | 1193 | 1166 | 1193 | 1166 (green: the lane's -27; the join moved none) |
| phone floor `/compendium` floored lines (census row) | 203 | 193 | 203 | 193 (no drift on the merge) |
| the census's sizes judged (anti-vacuity floor 2000) | 2020 at `be48e037e` | 2010 | 2005 | 1995 (RED, below) |
| the Compendium's entries (`compendiumEntryCensus`) | 556 | 556 | | 556 (green) |
| the pages' printed lines (COMPENDIUM 7 (i)) | | a section prints its word as the path line's last item ("ECONOMY"); an entry its section and its own word ("POWERS", "ARCANE ACADEMY"); no line removed | | unchanged by the merge |

### FOR THE OWNER'S SIGNING

1. THE PHONE CENSUS'S ANTI-VACUITY FLOOR: `tests/components/phoneChromeFloor.census.test.js` "the walk is live" holds
   the sizes judged at 2000 or more; the merge reads 1995 (the lane's ten cured sizes and the join's fifteen together).
   Old 2000, new (if signed) 1995 or lower; the test that holds it is that arm. Re-recorded nothing.
2. The census's 23 drifted rows are the join's (red alike on its tip), not this lane's to sign.
3. THE SCROLL FINDING AT 1440 is the ground's lane's (unit 0); it holds the release, not this joining.

### THE READER'S TABLE (whole; the arms whose guarantee this lane re-cast; the merge re-cast none)

Word for word from COMPENDIUM 6 (before = `7550a3613`, after = `102092abb`):
| Arm | The guarantee before | The guarantee after | What it read before | What it reads now |
|---|---|---|---|---|
| The size on the Mill's card | "expect(mill.querySelector('[data-inst-fact=\"Size\"]').textContent).toBe('Size: Village')" | "the eye reads the size word, and the row's spoken label carries \"Size\" and the size (\"Size Village\")": the row's text outside `.sr-only` is "Village", its whole text "Size Village" | the fold's field line's text | the row's `.cx-fact` span: its seen text and its spoken text |
| COMPENDIUM-INSTITUTIONS-2 a2 | "the description's size is at least every fact line's (desktop here; the phone floor lifts the description to 14 px there)" | "the description's size is at least every fact line's, at every width", the description `.cx-body p` against the fold's fact line `.cx-facts dd` and the row's fact `.cx-fact` | an inline style on the element (`style.fontSize`); the description over 20 characters | the page's own stylesheet `src/styles/compendiumPage.css`: each selector's `font-size` at rest and under each `@media` that restates one (none does today: 16 / 16 / 16 px at rest), tokens resolved from the sheet under `src/styles` that declares them, no number typed; the description over 20 characters kept |

### RESUME PLAN 9 (a successor starts here; supersedes RESUME PLAN 8)

The lane is CLOSED. Nothing is owed by a builder. What waits: the owner's word on the census's floor (above); the
ground's lane's cure of the mask's raster, then the long pages re-read at 1440 (`tools/scrollPasses.mjs`, ten runs a
side, the tip beside its base) before the release; the pull request's merge, which is the owner's.

SITE-PAGE COMPENDIUM FOUR PAGES BUILT b5e5e962e (the lane's tree; this STATE on it); NINE SECTIONS ON THE FRAME (debt counted)
THE SCROLL FINDING AT 1440 IS THE GROUND'S (the paper's mask), PROVED BY TAKING IT AWAY; IT MOVES TO THE GROUND'S LANE
AND HOLDS THE RELEASE, NOT THIS LANE'S JOINING.

## SITE-PAGE COMPENDIUM 8

Started at `git rev-parse HEAD` = `caa3ab7f7d97fb2721b21c642096fbc9d7b6651d` (the checkout stood at `92bb14d2a`, an
ancestor; fast-forwarded, nothing local). The lane's one writer from 2026-12-09 00:41 UTC.

### THE CHAIR'S RULING ON COMPENDIUM 7'S STOP (the seating prompt, recorded word for word)

"RULED ON YOUR PREDECESSOR'S STOP (the contrast rows of the re-cast proof; record it in STATE word for word): ACCEPTED
AS A DEBT OF EACH SECTION'S OWN REBUILD, COUNTED, AND IT DOES NOT HOLD THIS LANE. On the eight sections not yet
rebuilt, 360 small labels and notes stand under 4.5 to 1 on the paper; every one was already under 4.5 on today's card,
in the bodies' own colours, and the paper takes each about a tenth lower (2.33 to 2.12; 3.57 to 3.25). The lane neither
cured nor caused them: the cure of each is its section's rebuild, which re-sets the size and the ink of those very
lines (the type floor and one meaning for a hue). Putting today's card back under those bodies would keep a box the
owner has asked to see gone. SO: (a) the proof's sentence gains one clause: \"A TEXT THAT WAS UNDER 4.5 TO 1 ON TODAY'S
CARD MAY STAND ON THE PAPER UNTIL ITS SECTION IS REBUILT; NO TEXT THAT PASSED ON TODAY'S CARD FAILS ON THE PAPER.\"
`tools/bodyProof.mjs` holds the second half as its STOP (a text at or above 4.5 at the base and under it at the tip),
and LISTS the first; plant one of each to show the tool tells them apart. (b) In STATE a table THE DEBT, by section:
the count of texts under 4.5 at the tip, the lowest ratio, base beside tip. It is the bar of each section's rebuild: a
section is not called rebuilt while one text of it stands under 4.5 on its ground. (c) One line for the joiner and one
for the owner in a person's words (on the eight sections not yet rebuilt, small gold and grey labels that were already
faint read a little fainter until each section's rebuild re-sets them)."

### THE PAPER UNDER THE BODIES: 251,245,230 (the token) IS TRUE; 247,240,228 WAS A GROUND OF THE FRAME'S OWN

CONFIRMED by execution. COMPENDIUM 7's tool composed each text's ground from the `background-color` of the element and
its ancestors only. Up that chain the first opaque colour is the painted wrapper's own, `#f7f0e4` = 247,240,228
(`src/index.css:168`, the wrapper `.page-painted.parchment-bg` that the wash paints over). The paper is not an element's
background but `main#main-content::before` (`src/styles/siteWash.css`, section 2: flat page tone, opaque over the
sheet's core, dissolving outside it), `background-color: rgb(251, 245, 230)` = `--sem-page-bg` #FBF5E6, which covers the
wrapper. Neither a reading through the veil nor a body on the dissolving part: the tool missed a pseudo-element.
THE PIXELS SAY THE SAME: `site-ground/tools/offPaper.mjs` on the tip (the content root hidden, every pixel under every
text line box, control and picture read screen by screen) reads 0 pixels off the paper (each channel within 2 of
251,245,230) on all 28 rows: the four rebuilt pages, the nine sections and the fixed entry `arch-merchant-republic`, at
1440 and 390, every box measured (economy 108 / 151, operations 880 / 914, a-z 710 / 710, institutions 963 / 970...).
NO TEXT STANDS ON THE DISSOLVING PART: no STOP row for the chair. THE PLANT BITES (economy): the body moved 200 px left
at 1440, 49,095 px off in 51 boxes; the paper taken away (`main::before` transparent), 579,093 px in 108 of 108 boxes
at 1440 and 2,964 px in 5 boxes at 390.
THE TOOL CURED (`d04c00023`): an ancestor's drawn `::before` is composed over that ancestor's own ground. With it the
ratios on the paper rise a little: 2.33 -> 2.20 (not 2.12), 3.57 -> 3.39 (not 3.25). The counts do not move.

### (a) THE RULE IN THE TOOL, PLANTED BOTH WAYS (CONFIRMED by execution, economy@1440, `d04c00023`)

`--plant-base <css>` / `--plant-tip <css>` add a stylesheet on that side once the page rests. The plant
`[data-compendium-filter-root] * { color: rgb(170,170,170) !important }`:
| Plant | Verdict | Fell (>= 4.5 -> < 4.5) | Listed (< 4.5 at both) |
|---|---|---|---|
| none | holds | 0 | 27 (2.33 -> 2.20) |
| on the tip only | STOP "40 text(s) at or above 4.5 at the base fall under it at the tip (the lowest 2.14:1)" | 40 | 27 |
| on both sides | holds | 0 | 67 (2.25 -> 2.14) |
THE WHOLE RE-PROOF on the tool's 48 rows (nine sections, fifteen entries, 1440 and 390): no text fell on any row (0).
STOP rows: only the Tiers family's four entries (`tier-village`, `tier-city`, `threat-active-frontier`,
`route-crossroads`, both widths), whose body is the rebuilt Tiers page (169 elements differ by the rebuild, as
COMPENDIUM 7 read them): outside "not yet rebuilt", not a STOP of this rule.

### (b) THE DEBT (the bar of each section's rebuild; texts under 4.5 to 1 on the paper, each under 4.5 on today's card)

| Section | Texts under 4.5 at the tip | Lowest ratio, base (the card) -> tip (the paper) | What they are |
|---|---|---|---|
| Economy | 27 | 2.33 -> 2.20 | gold 201,162,76 at 11 px bold ("Subsistence") |
| Powers | 33 | 3.57 -> 3.39 | grey 156,128,104 at 10 px (30) and 11 px (3) |
| Magic & Religion | 13 | 2.33 -> 2.20 | gold at 11 px (12), grey at 11 px (1) |
| Stress | 40 | 2.33 -> 2.20 | gold at 11 px (25), grey at 11 px (15) |
| Calamity | 5 | 3.57 -> 3.39 | grey at 11 px ("flood"...) |
| Operations | 4 | 3.57 -> 3.39 | grey at 16 px (2, the "·"), 11 px (1), 10 px (1) |
| The Living World | 11 | 3.57 -> 3.39 | grey at 10 px (9) and 11 px (2) |
| A to Z | 227 | 3.57 -> 3.39 | grey at 10 px, each entry's section word ("Operation") |
| Neighbours | 0 | (lowest of all 5.61 at the base) | none |
| THE EIGHT | 360 | | the same at 1440 and 390; each entry as its section |
A section is not called rebuilt while one text of it stands under 4.5 on its ground.

### (c) TWO LINES

FOR THE JOINER: the lane leaves 360 texts under 4.5 to 1 on eight unrebuilt Compendium sections, every one under 4.5
before the lane (the debt table above); none that passed before fails now (`bodyProof.mjs`, 0 fell on 48 rows).
FOR THE OWNER: on the eight Compendium sections not yet rebuilt, small gold and grey labels that were already faint
read a little fainter until each section's rebuild re-sets them.

### (2) UNIT 2, THE PROOFS ON THE TIP (base `be48e037e` beside tip `d04c00023`, whose product is `7550a3613`'s)

Both built by `rebuild-guard/tools/proofPages.mjs build` (`--tree ../base`, `--tree .`), each `e2e/` build served as
`proofPages.mjs` serves it (a file, `.html`, `index.html`, else the root `index.html`), tip on one port, base on another.

OFF THE PAPER: 0 on all 28 rows, plant red at both widths (the section above). The nine sections are LISTED by their
debt, not cured.

THE PRINT (`site-ground/tools/printMeasure.mjs`, base beside tip; the default print, background graphics off, is the
measure; with background graphics on, the share of main's pixels that are ground, not plain):
| Page | 1440: PDF pages base -> tip | 390: PDF pages | ground share with graphics, 1440 | 390 |
|---|---|---|---|---|
| Front page | 2 -> 2 | 2 -> 2 | 0.878 -> 0.186 | 0.754 -> 0.350 |
| Tiers & Routes | 2 -> 2 | 2 -> 3 | 0.811 -> 0.001 | 0.792 -> 0.026 |
| Institutions | 13 -> 10 | 29 -> 15 | 0.810 -> 0.0002 | 1.000 -> 0.005 |
| /compendium/tier-village | 2 -> 2 | 2 -> 3 | 0.744 -> 0.017 | 0.770 -> 0.036 |
The print with graphics differs from the base on every page (far less ground printed: the veil and the card are gone,
the front page keeps its tiles' paintings); figures said, no print rule added. Tiers and tier-village print one page
more at the phone width (the grammar's type is larger); said, not a STOP (no rule holds the page count).

THE SCROLL, THREE RUNS, ONE SITTING A WIDTH (`tools/scrollPasses.mjs --runs 3`, 14 targets turning about; 1440 from
00:51 to 00:59 UTC, 390 to 01:15 UTC). Dropped / frames each run; raster ms a frame, the mean of three. A page passes
when the tip's worst share is at most twice the reference's worst AND its raster time a frame at most a quarter above;
where one dropped frame alone exceeds the bar, when its worst run dropped at most one, its middle run none and its
raster at most a quarter above. References: a base page under two screens is held against base /terms and /pricing.
| Page @ width (screens base -> tip) | Tip runs | Reference runs | Raster tip / ref | Verdict |
|---|---|---|---|---|
| front page @1440 (1.16 -> 1.38) | 0/39 0/39 0/39 | /terms 1/324 1/324 3/324; /pricing 3/270 2/270 1/270 | 16.22 / 14.78 (x1.10), 13.76 (x1.18) | passes |
| Tiers @1440 (1.70 -> 3.21) | 2/204 1/204 0/204 | /terms, /pricing as above | 14.31 / 14.78, 13.76 (x1.04) | passes |
| tier-village @1440 (1.70 -> 3.21) | 0/204 1/204 0/204 | /terms, /pricing | 14.08 / 14.78, 13.76 | passes |
| Institutions @1440 (18.98 -> 16.57) | 11/1407 72/1407 21/1407 | own base 60/1800 75/1800 89/1800 | 17.95 / 13.33 (x1.35) | FAILS THREE RUNS (raster) |
| operations @1440 (6.40 -> 8.14) | 8/648 9/648 7/648 | own base 5/489 4/489 8/489 | 17.45 / 13.37 (x1.31) | FAILS THREE RUNS (raster) |
| living-world @1440 (3.43 -> 4.15) | 0/288 1/288 1/288 | own base 1/222 x3 | 14.23 / 13.73 (x1.04) | passes |
| front page @390 (1.58 -> 2.07) | 0/93 0/93 1/93 | /terms 2/465 0 0; /pricing 4/507 2 2 | 0.55 / 1.37, 4.37 | passes (one frame; middle run 0) |
| Tiers @390 (2.83 -> 4.14) | 0/270 1/270 0/270 | own base 0/159 x3 | 0.66 / 3.95 | passes if "middle" is the median run (0); the second run in order dropped 1: ten runs ordered |
| tier-village @390 (2.83 -> 4.16) | 0/270 x3 | own base 0/159 x3 | 0.31 / 4.35 | passes |
| Institutions @390 (95.28 -> 18.01) | 12/1440 12/1440 8/1440 | own base 144/6888 199/6888 50/6888 | 1.86 / 4.31 | passes |
| operations @390 (25.22 -> 24.46) | 2/1983 3/1983 4/1983 | own base 3/2049 1/2049 1/2049 | 1.76 / 3.97 | passes (0.0020 against 2 x 0.0015) |
| living-world @390 (12.53 -> 11.66) | 2/903 1/903 2/903 | own base 2/978 1/978 0/978 | 1.87 / 4.19 | passes |

THE TEN-RUN SITTINGS (the chair's rule: a REAL FINDING when the page's mean exceeds the reference's by more than twice
the standard error of the difference, the square root of the sum of each side's variance over ten; the tip and its
own base turning about; 1440 from 01:16 to 01:32 UTC, 390 to 01:34 UTC). BOTH LISTS OF TEN:
| Reading | Tip, ten runs | Base, ten runs | Means; difference; 2 SE | Verdict |
|---|---|---|---|---|
| Institutions @1440 raster ms a frame | 17.674 17.844 17.915 17.835 18.999 18.736 19.021 20.31 18.303 18.531 | 13.701 13.988 14.134 13.891 14.675 14.223 14.6 13.97 13.813 14.413 | 18.517 / 14.141; +4.376; 0.549 | REAL FINDING |
| Institutions @1440 dropped (of 1,407 / 1,800) | 19 14 24 18 34 45 44 73 33 35 | 80 70 121 90 134 94 154 84 73 133 | 33.9 / 103.3; -69.4; 21.745 | no difference (fewer) |
| operations @1440 raster ms a frame | 17.658 17.513 17.846 19.063 18.314 17.95 18.863 17.427 17.547 18.403 | 14.284 12.965 13.722 13.994 13.76 12.605 13.423 13.512 14.396 14.46 | 18.058 / 13.712; +4.346; 0.532 | REAL FINDING |
| operations @1440 dropped (of 648 / 489) | 7 14 9 11 12 7 16 7 7 10 | 5 2 3 3 5 1 1 4 7 8 | 10.0 / 3.9; +6.1; 2.538 | REAL FINDING (as a share 0.0154 / 0.0080) |
| Tiers @390 raster ms a frame | 0.776 0.77 0.746 0.845 0.759 0.69 0.78 0.65 0.778 0.681 | 4.55 4.555 3.843 3.885 4.166 3.715 3.862 4.501 3.9 4.291 | 0.748 / 4.127 | no difference (lower) |
| Tiers @390 dropped (of 270 / 159) | 0 0 0 0 0 1 0 0 0 1 | 0 0 0 0 0 1 0 1 0 1 | 0.2 / 0.3; -0.1; 0.406 | no difference |
THE FINDING, READ: at 1440 the paper costs about 4.4 ms more raster a frame on the two long working pages (Institutions,
operations; about three tenths above the base) under the four-times slowed processor; the phone is lighter than the
base on every page (the card's shadowed box gone). By the ruling it holds the lane's JOINING, not the building: the
chair's. Not cured, nothing loosened. Not this lane's to judge the cause; a likely place to look (a guess, not
measured): the paper `main::before` is the page's full height with its dissolving mask, re-rastered as tiles scroll.

THE LANE'S ARMS BY NAME, at the tip `d04c00023`, each through `sh scripts/gate-tail.sh` to its own file, all exit 0:
`tests/ui/compendiumGrammar.test.jsx` 18; `tests/design/compendiumHubPhone.test.jsx` 1;
`tests/design/compendiumTierWord.test.jsx` 3; `tests/ui/compendiumPanel.smoke.test.jsx` 8;
`tests/design/siteGrammarSheet.test.js` 15; `tests/lint/rawColorLiteral.test.js` 18; `tests/components/washWrapper.test.jsx`
12; `tests/config/viewGrounds.test.js` 42; `tests/config/pageBackgrounds.test.js` 13;
`tests/build/pageBackgroundsAssets.test.js` 14; `tests/build/washOutlines.test.js` 8; `tests/design/contrast.test.js` 78;
`tests/lint/pageClashCensus.walker.test.js` 4; `tests/ui/compendiumEntryCensus.test.jsx` 2 (556 entries);
`tests/ui/compendiumInstitutionsPage.test.jsx` 5. The push of `d04c00023` passed its hook's three gates.

### RESUME PLAN 8 (a successor starts here; supersedes RESUME PLAN 7)

1. Set up as RESUME PLAN 6 point 1 (`npm ci`; `git worktree add --detach ../base be48e037e`, `node_modules` symlinked;
   both built by `proofPages.mjs build --tree <t> --work <dir>`; each `<dir>/e2e` served as `proofPages.mjs` serves it,
   a small server of its `serve` function on a fixed port). Unit 2 is DONE above; its tables stand unless the tip's
   product changes. The scroll's real finding at 1440 waits on the chair's word; it does not hold the building.
2. UNIT 3, THE JOIN: `git fetch origin lane/fourth-join-2026-12-06`; its tip was `4945e44954647be866e0e7238b57006b961229eb`
   at 2026-12-09 00:50 UTC (read by ancestry of that sha; a later tip holds it). `git merge-tree --write-tree --name-only
   HEAD FETCH_HEAD` names THREE CONFLICTS: `src/components/CompendiumPanel.jsx`, `src/config/pageBackgrounds.js`,
   `tests/design/siteGrammarSheet.test.js` (and auto-merges `tests/components/phoneChromeFloor.census.test.js`). Settle
   each keeping both sides' entries; in CompendiumPanel the chair's ruling (D): keep the doors' condition at the panel's
   custom count (the doors' cures merged into the join at `d31c879a84`); the doors' arms by name with
   `customContentReaders.walker.test.js` (find its path). Then the recipe's step 9 (the shared lists of outlines and grounds: keep
   every lane's entries, `node scripts/generate-wash-outlines.mjs` then `--check` OK). Then the gates by name: the
   lane's arms (the list under "THE LANE'S ARMS" above), every test reading a conflicted file, the anchor and
   sovereignty walkers if a test file is added. Say the join's sha merged.
3. UNIT 4: the pictures out in their own commit (`pictures/`: 60 pictures, entry 14, front 10, inst 12, section 2,
   wave6 22 (`e5e46c4e3`, with the chair), and the README; by explicit paths); STATE FOR THE OWNER (wave 6 rows old beside new; the figures
   that moved: raw colour 1178 -> 1166, the phone floor /compendium 199 -> 193, the printed lines added (COMPENDIUM 7
   (i)); THE DEBT's owner line); the reader's table whole; close `SITE-PAGE COMPENDIUM FOUR PAGES BUILT <sha>; NINE
   SECTIONS ON THE FRAME (debt counted)`.

SITE-PAGE COMPENDIUM 8 STOP <3, the join: not begun> (unit 2 done; the seat's own context estimate would not carry
the join's three conflicts, step 9 and the gates with room for STATE)

## SITE-PAGE COMPENDIUM 7

Started at `git rev-parse HEAD` = `b1eaa268916c6b742bbe9037af1b8db2a8199991` (the checkout stood at `92bb14d2a`, an
ancestor; fast-forwarded, nothing local). The lane's one writer from 2026-12-08 23:56 UTC.

### (1) THE RE-CAST PROOF (the chair's ruling (A)): STOP AT (iii), the contrast; (i), (ii), (iv) and the rules hold

TOOL: `tools/bodyProof.mjs` (this push), base `be48e037e` beside tip `b1eaa2689` (the product of `7550a3613`), both built
by `proofPages.mjs build`, served and stilled as it does; the body is `[data-compendium-filter-root]` on both trees.
The whole reading, every row and every kind with its rule: `proofs/body-proof-7.md`. Taken on the nine sections and
the 15 sampled entries, at 1440 and 390 (48 rows). CONFIRMED by execution; the tool ran base beside base first
(calamity@1440): every figure equal, nothing named.

(i) THE WORDS: on every row the body's textContent and innerText EQUAL to the character. The page's printed lines
added: a section, its word as the path line's last item ("ECONOMY", "MAGIC & RELIGION", "A-Z INDEX"...); an entry, its
section and its own word ("POWERS", "ARCANE ACADEMY"). No line removed.
(ii) THE ELEMENTS: every body tree equal (tag, class, role, accessible name, href, every attribute): economy 103,
powers 326, magic-and-religion 103, stress 158, calamity 58, neighbours 39, operations 1,141, living-world 249, a-z 738,
each entry as its section; 0 differ on every row.
(iii) THE DRAWING: font size 0 differ and background 0 differ on every row. What differs, and the rule that makes it,
all of the ground's and the frame's sheet `src/styles/siteGrammar.css`: the line height (normal -> 1.5 of the size,
`.sg`); the colour of the elements with none of their own (black -> `--oc-ink-body` 74,59,34, `.sg`); the A to Z
index's 227 links (the browser's blue -> the ink, `.sg a:not(.sg-btn)`); the face where a line names none of its own
(Nunito -> Lora, `.sg`); the box width (desk: the body 1,138 -> 944, `.sg .sg-sheet`'s max-width, where today the
Page's inline width; phone: 304 -> 350, `.sg .sg-sheet`'s padding 20 px, where today the card's inline 14 px).
THE CONTRAST: every text whose ground moved (the body now on the paper 247,240,228; at the base the card 255,251,245).
THE LOWEST MOVED TEXT, A PAGE (base -> tip; the same at both widths; each entry as its section): economy 2.33 -> 2.12
("Subsistence", gold 201,162,76 at 11 px bold); magic-and-religion 2.33 -> 2.12; stress 2.33 -> 2.12; powers 3.57 ->
3.25 (the grey notes 156,128,104 at 10 px); calamity 3.57 -> 3.25; operations 3.57 -> 3.25; living-world 3.57 -> 3.25;
a-z 3.57 -> 3.25; neighbours 5.61 -> 5.13 (holds). Moved texts under 4.5 at the tip: economy 27, powers 33,
magic-and-religion 13, stress 40, calamity 5, operations 4, living-world 11, a-z 227, neighbours 0; EVERY ONE OF THEM
WAS UNDER 4.5 AT THE BASE TOO (on the white card); the paper takes each about a tenth lower. 123 distinct texts.
(iv) THE CONTROLS: links / buttons / fields equal in count, name, destination and attributes on every row (powers 0 / 7
/ 0, operations 0 / 5 / 0, living-world 0 / 1 / 0, a-z 227 / 0 / 0, the rest none); no body of the nine has a fold.
THE TIERS FAMILY'S FOUR ENTRIES render the rebuilt Tiers page: outside "not yet rebuilt", not read as a STOP.

WHY A STOP: the ruling's "a text under 4.5 to 1 on its new ground is a STOP with the row". Seven of the nine sections
and their entries (all but neighbours) hold texts under 4.5 on the paper; none is new to the paper (each was under 4.5
on the card), and the colours are the bodies' own (not this lane's). Cured nothing; loosened nothing.

(B) THE PICTURES: `e5e46c4e3`, pushed alone, the sha sent: 22 files `pictures/wave6-*.jpg`, README's last section.

### RESUME PLAN 7 (a successor starts here; supersedes RESUME PLAN 6)

1. Set up as RESUME PLAN 6 point 1 (`npm ci`; `../base` at `be48e037e` with `node_modules` linked; both built by
   `proofPages.mjs build`). The re-cast proof: `node tools/bodyProof.mjs --base <base work> --tip <tip work> --tip-tree
   . --out <dir>` (about 6 minutes; exit 1 names each STOP row).
2. Take the chair's ruling on the contrast rows above. Then unit (2): off the paper (four rebuilt pages; the nine
   sections LISTED, not cured); the scroll by the chair's (C) (`tools/scrollPasses.mjs`, one sitting, the reference
   measured: base pages under two screens against /terms and /pricing; the two longest of the nine by their own base;
   by today's proof heights operations 5,757 / 21,282 and living-world 3,089 / 10,572 at 1440 / 390, measure again);
   the print on the four; the lane's arms by name.
3. Unit (3): the join merged (read by ancestry of a named sha), step 9, the chair's (D) (keep the doors' condition at
   the panel's custom count; the doors' arms by name, `customContentReaders.walker`), gates by name.
4. Unit (4): the pictures out in their own commit; STATE for the owner (wave 6 rows old beside new; the figures that
   moved: raw colour 1178 -> 1166, the phone floor /compendium 199 -> 193, the added lines of (i) above); the reader's
   table whole; the next section in `src/lib/compendiumSections.js`'s order (after Tiers & Routes: Economy).

SITE-PAGE COMPENDIUM 7 STOP <1, the re-cast proof: (iii) moved texts under 4.5 on the paper, each under 4.5 at the base>

## SITE-PAGE COMPENDIUM 6

Started at `git rev-parse HEAD` = `7550a36139e62779caa1e747473d4445aeb64c3e` (the checkout stood at `92bb14d2a`, an
ancestor; fast-forwarded, nothing local). The lane's one writer from 2026-12-08 23:16 UTC.

### (1) THE PIN H7 RE-CAST (the chair's ruling (B) and its ruling of 23:20 UTC): BUILT (`102092abb`)

`tests/ui/compendiumInstitutionsPage.test.jsx` "H7, the page": red since `7e4db70d5`, green at `102092abb` (5 of 5).
Re-casting the size line alone left H7 red at its next arm (COMPENDIUM-INSTITUTIONS-2 a2), which read the first
`[data-inst-fact]` (now the row's size) and an inline `style.fontSize` (the grammar removed it); the chair ruled both
arms re-cast in the one commit, nothing else of H7 changed.

THE READER'S TABLE (word for word; before = `7550a3613`, after = `102092abb`):
| Arm | The guarantee before | The guarantee after | What it read before | What it reads now |
|---|---|---|---|---|
| The size on the Mill's card | "expect(mill.querySelector('[data-inst-fact=\"Size\"]').textContent).toBe('Size: Village')" | "the eye reads the size word, and the row's spoken label carries \"Size\" and the size (\"Size Village\")": the row's text outside `.sr-only` is "Village", its whole text "Size Village" | the fold's field line's text | the row's `.cx-fact` span: its seen text and its spoken text |
| COMPENDIUM-INSTITUTIONS-2 a2 | "the description's size is at least every fact line's (desktop here; the phone floor lifts the description to 14 px there)" | "the description's size is at least every fact line's, at every width", the description `.cx-body p` against the fold's fact line `.cx-facts dd` and the row's fact `.cx-fact` | an inline style on the element (`style.fontSize`); the description over 20 characters | the page's own stylesheet `src/styles/compendiumPage.css`: each selector's `font-size` at rest and under each `@media` that restates one (none does today: 16 / 16 / 16 px at rest), tokens resolved from the sheet under `src/styles` that declares them, no number typed; the description over 20 characters kept |
The browser reading (the chair's condition 3) is under (2).

PLANTS (CONFIRMED by execution, each red, each restored to an equal sha256):
| Plant | Red |
|---|---|
| `.sg .cx-body p` 15px at rest | "at rest: expected 15 to be greater than or equal to 16" |
| `.sg .cx-body p { font-size: 14px }` added under `@media (max-width: 600px)` | "@media (max-width: 600px): expected 14 to be greater than or equal to 16" |
| the description cut to 20 characters | "expected 20 to be greater than 20" |
| every row's size dropped | "expected +0 to be 282" |
| the Mill's row loses its size | "expected 281 to be 282" |
| the row's spoken "Size " dropped | "expected 'Village' to be 'Size Village'" |

### (2) THE PROOFS: STOP AT THE PROOF TOOL (the pages outside the four moved); the rest not run

BASE `be48e037e` (the join the lane merged at `73426ac75`; `git diff be48e037e 7550a3613` outside `docs/chair` is this
lane's 18 files and no other), TIP `7550a3613` (the product is unchanged since; `102092abb` is a test). Both built by
`proofPages.mjs build`; the base in a worktree `../base`.

THE PROOF TOOL (CONFIRMED by execution; the tool's tables whole in `proofs/proof-tool-6.md`): 150 page-widths, 27
differ. Equal to the pixel and the character: every page outside the Compendium, and `/compendium/custom` at both
widths. `gallery-hub-terrain@1440` differed by 4,440 px (the floating "↓" button present at the base, absent at the
tip); taken again alone on both trees it is EQUAL (0 px): a one-off of the button, not a move. MOVED, OUTSIDE THE FOUR
(the ruling says equal to the pixel): the nine other section pages at both widths, each by the lane's frame and ground
(COMPENDIUM 2's frame, the section's word as its heading; COMPENDIUM 3's ground, `compendium { pages: { hub, section,
entry } }` on the working sheet), the body's own text unchanged:
| Page | 1440: pixels (height), text, words | 390: pixels (height), text, words |
|---|---|---|
| economy | 91.7% (2,254 -> 2,603), +1 line "ECONOMY", 677 -> 678 | 93.8% (3,622 -> 3,482), +1, 677 -> 678 |
| powers | 92.3% (3,148 -> 3,707), +1, 1,013 -> 1,014 | 98.1% (7,105 -> 7,026), +1, 1,013 -> 1,014 |
| magic-and-religion | 91.7% (2,270 -> 2,585), +1, 592 -> 594 | 88.9% (3,239 -> 3,247), +1, 592 -> 594 |
| stress | 91.7% (3,155 -> 3,475), +1, 1,139 -> 1,140 | 97.8% (5,417 -> 5,159), +1, 1,139 -> 1,140 |
| calamity | 93.2% (1,168 -> 1,456), +2 ("↓", "CALAMITY"), 118 -> 119 | 87.4% (1,443 -> 1,607), +1, 118 -> 119 |
| neighbours | 94.3% (1,039 -> 1,347), +2, 181 -> 183 | 85.6% (1,797 -> 1,823), +1, 181 -> 183 |
| operations | 93.1% (5,757 -> 7,329), +1, 3,377 -> 3,378 | 99.4% (21,282 -> 20,642), +1, 3,377 -> 3,378 |
| living-world | 92.5% (3,089 -> 3,739), +1, 2,096 -> 2,098 | 99.0% (10,572 -> 9,837), +1, 2,096 -> 2,098 |
| a-z | 93.0% (2,916 -> 3,720), +1, 1,025 -> 1,028 | 98.5% (7,379 -> 7,588), +1, 1,025 -> 1,028 |
And every entry address: an entry renders its section's page with the path line ending on its word (COMPENDIUM 5).
The fixed entry `arch-merchant-republic` 92.3% / 96.5%, +2 lines; fifteen more taken (tier-village and the first
of each other family, the tool's `--entries all` on a build folder holding only them): 30 of 30 differ, each as its
section plus the path line (+2 or +3 lines; the Tiers family's as `/compendium/tiers`). The four pages themselves:
front page 95.0% / 95.0%; Tiers & Routes 95.0% / 97.0% (303 -> 305 words); Institutions 92.9% / 99.8% (1,407 -> 980
words at 1440: the folds take their text out of the printed text; 311 -> 980 at 390); tier-village 95.0% / 97.0%.
WHY A STOP: the seating prompt's unit (2) holds "every page that is not one of these four equal to the pixel; the eight
other section pages among them". They are not, and the cause is the lane's own built frame and ground, not a defect.
Loosened nothing, re-recorded nothing. NOT RUN, held for the ruling (a ruling that sends the sections back to today's
ground changes the tip they would measure): off the paper, the scroll (by (A); its tool is written, `tools/
scrollPasses.mjs`, `7203d64cd`), the print. RUN AND GREEN at the tip, by name: `tests/design/contrast.test.js` 78 of 78;
`tests/lint/pageClashCensus.walker.test.js` 4 of 4; the census `tests/ui/compendiumEntryCensus.test.jsx` 2 of 2 (556
entries reachable); the lane's arms `compendiumGrammar` 18, `compendiumHubPhone` 1, `compendiumTierWord` 3,
`compendiumPanel.smoke` 8, `siteGrammarSheet` 13 (2 skipped), `rawColorLiteral` 18, `washWrapper` 12, `viewGrounds` 42,
`pageBackgrounds` 13, `washOutlines` 8; `phoneChromeFloor.census` red on the base's rows only (no `/compendium` row).
THE BROWSER READING (the chair's condition 3 on H7; the tip's e2e build, Institutions, the Mill's fold open): computed
font size at 1440: description 16px (123 characters); fold lines Priority slider, Backing, Services, Flows into 16px
each; the row's fact 16px. At 390: the same, 16px each. EQUAL to the arm's sheet figures (16 / 16 / 16 at rest).

### RESUME PLAN 6 (a successor starts here; supersedes RESUME PLAN 5's points 2 to 4)

1. Set up: `npm ci`; `git worktree add --detach ../base be48e037e` with `node_modules` symlinked; build both with
   `proofPages.mjs build --tree <t> --work <dir>`; serve `<dir>/e2e` for the site-ground tools as `proofPages.mjs`'s
   `serve` does (a file, `.html`, `index.html`, else the root `index.html`).
2. Take the chair's ruling on the moved section and entry pages. If the tip changes, take the proof tool again.
3. The rest of (2) by the seating prompt and ruling (A): off the paper at 1440 and 390 with a plant; the scroll by
   `tools/scrollPasses.mjs --targets <tip page>,<reference>,... --width <w> --runs 3` in one sitting per width
   (references: the base page where it is two screens or more; measured base heights: front page 1,042 / 1,336, Tiers
   1,531 / 2,385, tier-village 1,531 / 2,385, Institutions 18,864 / 69,687 against 900 / 844 screens; so /terms and
   /pricing for the front page at both widths and for Tiers and tier-village at 1440, the own base otherwise); the
   print (default print the measure).
4. (3) the join (its tip was `36da4bddd` at 23:30 UTC; the doors' cures lane NOT in it, its merge aborted), step 9,
   (C), gates; (4) the pictures out in their own commit, STATE for the owner, the next section's plan
   (`src/lib/compendiumSections.js` order).

SITE-PAGE COMPENDIUM 6 STOP <2, the proof tool: nine section pages and every entry address moved>

## SITE-PAGE COMPENDIUM 5

Started at `git rev-parse HEAD` = `2de7961abf59c3d1a8a7add215a6b866edffa129` (the checkout stood at `92bb14d2a`, an
ancestor; fast-forwarded, nothing local). The lane's one writer from 2026-12-08 22:25 UTC.

### (0) THE COUNTS UNDER A SEARCH (the chair's ruling): BUILT

A count beside a class link is the number of rows the page prints under that heading now: `count: k.rows.length`
(`InstitutionsTab`, `CatalogTabs.jsx`), the rows the search keeps in that class; the whole-section `classCounts` is gone.
At rest the figures are as built (each class's whole count, summing to 282).
RED FIRST (CONFIRMED by execution): `tests/ui/compendiumGrammar.test.jsx` "under a search, each class link's count is
the rows the search keeps under that heading, summing to the count line" (searches "Guild", 31 results over 8 classes,
and "Crafts", where the index itself prints): red at `2de7961ab` ("class-economy: expected 80 to be 7"), green at the
tip; the at-rest arm green both sides. PLANT (CONFIRMED): the count left whole under a search (`all` filtered by class)
reds the arm with the same figure; restored, sha256 `64b9e5d3847563ac` equal.
FOUND, FOR THE CHAIR (not changed; behaviour, not layout): under a search the page's in-place filter
(`CompendiumPanel.jsx` 216-246) hides every child of the body whose text lacks the typed word. So under "Guild" the
count line ("31 results") and the whole class index are hidden, and so is the Defense section (its one row, Free Company
Hall, is kept by the search on a word it does not print). Inside a section that prints, every row the search keeps
prints, so the counts are true wherever a visitor can see them; the index prints under a search only when the typed
word is in it (a class's name, "Crafts").
PINS BY NAME (67 files that name `CatalogTabs`, `InstitutionsTab` or the Institutions route): 595 passed, 8 failed;
4 are unit (2)'s entry arms, written red; the other four are red at `2de7961ab` too, by name: `phoneChromeFloor`'s
other rows (the join's), `silentFamilyRenders` (income silent), `writerReach.walker` (`stressTypes` on `_config`), and
`compendiumInstitutionsPage` H7 ("Size Village" against its "Size: Village"; red since `7e4db70d5`, seat 3's fold).

FOR THE OWNER'S VETO (wave 6; old beside new):
| Where it prints | Before | After |
|---|---|---|
| Institutions, the class index, with a search typed | "Economy 80" over the 7 rows the search keeps | "Economy 7": under a search the counts follow the search, adding to the "results" line |

### (0b) THE CHAIR'S MEASURE OF UNIT (0) (its message, 2026-12-08 23:00 UTC): EVERY DISPLAYED COUNT EQUALS ITS DISPLAYED ROWS

Measured on the built Institutions page (`proofPages.mjs build` of `0fdd271d0`, whose counts are `96e78b748`'s), 1440 x
900, each search typed and read 400 ms after (past the filter's second pass at 60 ms). Displayed: no `display: none`
on the element or an ancestor (computed). "Hidden" is a count the filter hides with the index. The count line
("N results") is hidden under all four.
| Search | Class: count (displayed or hidden), rows displayed under its heading |
|---|---|
| "Economy" (a class's whole name) | Economy 80 displayed, 80 |
| "Rel" (a three-letter fragment) | Religious 24 displayed, 24; Economy 2, Crafts 3, Defense 1, Criminal 1, Adventuring 1 hidden (their rows displayed: 2, 3, 1, 1, 1) |
| "Magic" (one class's name, printed in rows of others) | Crafts 1, 1; Magic 11, 11; Entertainment 1, 1; Exotic 3, 3 (all displayed) |
| "Crafts" (beside) | Economy 1, 1; Crafts 55, 55; Magic 1, 1 (all displayed) |
So the first branch of the ruling: the arm now counts displayed rows only, holds each DISPLAYED count against them, and
runs the three searches ("Economy", "Rel", "Magic"; under "Magic" four counts displayed); every count, displayed or
not, still adds to the count line's figure. The plant (the count left whole) still reds it ("32 results" against
"206 results"); restored, sha256 `2fb0ed38d7e5578e` equal. 18 of 18 green. The veto row stands: "under a search the
counts follow the search". THE CHAIR'S RULINGS OF THE SAME MESSAGE: the "Weekly market" link NOT BUILT (the owner's to
ask for); the in-place filter STAYS to the character (the owner's ruling of 2026-11-10), named for him as it is.

### (2) THE ENTRY PAGE `/compendium/tier-village`: BUILT, PICTURED (guards `49f3f1b66`, layout `0fdd271d0`, pictures `06d8a3298`)

THE PAGE (`TiersTab`, `CatalogTabs.jsx`; `REBUILT_SECTIONS.tiers = { reading: true }`, so `/compendium/tiers` takes the
same body on the reading sheet, no deck): the line on tiers as `div#tiers.sg-prose.cx-note`; four `dl.sg-fields.cx-side`
(the tiers, each `div#tier-<id>` with `dt` the size word and `span.cx-pop` "<band> pop." under it, `dd` its line; the six
trade routes; the three threats, each `div.cx-long` so its label stays above on a phone; the seven terrains, the raw id
set in capitals by the grammar's label voice, as before by case alone); the three headings `h2.cx-sec` keeping
`trade-routes`, `threat`, `terrain`. ONE COLOUR: the tier, route and threat inks are gone (raw colour 1178 -> 1166,
banked in `rawColorLiteral`). THE PATH LINE on an entry page (`CompendiumPanel.jsx`): "Compendium / <section> /
<the entry's term>", the section step a link to `/compendium/<slug>` (`openSection`), the last `aria-current`. Every
entry address takes it (an institution's too: "Compendium / Institutions / <name>"). Back kept. CSS (`compendiumPage.css`
E, tokens only, from `extra.css`): `cx-pop`, `cx-note`, `h2.cx-sec`, `.sg-fields.cx-side > div[id]` scroll margin, and at
600 px and under the label column 112 px beside its value (`cx-long` above).
WORDS: the body's text equal to the base's to the character (the arm: 2,142 characters, sha256 `e39a4a66...`). Kept,
GONE in the sample with no ruling naming it: "The engine has three arms (heartland, frontier, plagued)." NOT BUILT,
SAMPLE-NEW, sent to the chair: "Weekly market" as a link to `/compendium/institutions#inst-weekly-market`.
NUMBERS: each band from `CD.tiers` through `formatCount` (as before); no number typed.
RED FIRST (CONFIRMED by execution): `tests/ui/compendiumGrammar.test.jsx` describe "the entry page
/compendium/tier-village in the sample's form", five arms: 4 red at `96e78b748` (frame and path; field lists with
headings and anchors; no inline paint or colour; the stylesheet with the 390 rule), the words arm green there by
construction; 18 of 18 green at `0fdd271d0`. PLANTS (CONFIRMED, each reds its own arm, each restored to an equal
sha256): the entry step dropped; the tiers' `cx-side` dropped; an inline `color` on a threat label; the 390 column
`1fr`; "Trade route access" (reds the field-list and words arms).
PINS BY NAME (12 files: the 7 that name `TiersTab`, `tier-village` or `compendium-entry`, `rawColorLiteral`,
`houseDescReader.walker` (its `meta.desc` count 1 kept), `finalLinesPrintGate.walker`, `institutionLabelSeam.census`,
`copyCorruption`): 97 passed, 5 skipped, 0 failed. ESLint on the four changed files: clean. `negativeAssertionAnchor.walker`
and `phoneChromeFloor.census`: red at `2de7961ab` and at the tip on the same rows, none this lane's, once `/compendium`
is banked: CEILING FELL, `phoneChromeFloor` `/compendium` floored 199 -> 193 (the Tiers page's lines left their phone
sizes), banked with STATE.
PICTURES: `pictures/README.md`, "SITE-PAGE COMPENDIUM 5, unit 2". Page height today / rebuilt / the sample on the
build: desk 1,531 / 2,887 / 2,878 px; phone 2,385 / 3,512 / 3,467 px (the reading type and the painted head, as the
sample; the chair's second-pass note on the phone's first screen stands).

FOR THE OWNER (what a visitor sees changed): on Tiers & Routes, and on every tier's own address, the tiers, routes,
threats and terrains are plain ruled lists on the paper: each name in small red capitals with a tier's population
under it and its line beside it, no colour per tier; the section headings are plain titles with no coloured bar. The
path at the top ends on the thing the address names ("... / Tiers & Routes / Village"), and "Tiers & Routes" in it
goes back to the section. On a phone each short name sits beside its line.

FOR THE OWNER'S VETO (wave 6; old beside new):
| Where it prints | Before | After |
|---|---|---|
| Any entry's address, the path line | "Compendium / Tiers & Routes" (the last step plain) | "Compendium / Tiers & Routes / Village" (the section a link; the entry's own word last) |
| Tiers & Routes, the tier names | six colours, one a tier | one colour (the label's red) |

FOR THE OWNER'S SIGNING: nothing rose (raw colour 1178 -> 1166 and the phone floor's /compendium 199 -> 193 fell).

THE OWNER'S, NAMED NOT CHANGED: on a phone the floating scroll button stands over the line column while it scrolls
(`entry-390-tip-landed.jpg`, over "Port").

### RESUME PLAN 5 (a successor starts here; supersedes RESUME PLAN 4's points 2 to 4)

1. Set up as RESUME PLAN 4 point 1 (`npm ci`; `../chair`; a base worktree). Pictures and builds: `proofPages.mjs build
   --tree <t> --work <dir>`; Playwright with `executablePath: '/opt/pw-browsers/chromium'` (the bundled shell is absent);
   the seat's picture script (not kept) served `<dir>/e2e` as `proofPages.mjs`'s `serve` does, `reducedMotion`, fonts
   awaited and 1.8 s, JPEG 70; the sample mounted by replacing `.sg > .sg-sheet` with the fragment and adding `extra.css`.
2. (3) THE PROOFS, none run yet, as RESUME PLAN 3 point 3, on the front page, Institutions, Tiers & Routes and
   `/compendium/tier-village`, base `bf24464a4` rebuilt on the merge's first parent. THE SCROLL PROOF READ AS A SHARE:
   dropped frames over frames scrolled, the worst of at least three runs, raster time a frame beside it; a page passes
   when the tip's worst share is at most twice the base's AND its raster time at most a quarter above. THE CHAIR ADDS
   (2026-12-08): "Where a run scrolled so few frames that ONE dropped frame is by itself a larger share than the bar,
   the share cannot be read. Such a page passes when its worst run dropped no more than one frame, the middle run of
   its three dropped none, and its raster time a frame is no more than a quarter above the base's." A base page under
   two screens is held against /terms and /pricing in the same run; counts beside every share. THE PRINT: the default
   print is the measure; if the print with background graphics differs from the base, say the figures and add no print
   rule. A failed proof is a STOP with the figures.
3. THE NEXT SECTION in the front page's order (`src/lib/compendiumSections.js`; Institutions and Tiers & Routes done):
   write its resume plan (its tab in `CatalogTabs.jsx` or its own file; its rows beside `CompendiumRoll.jsx`'s
   `SectionIndex`, `RollGroup`, `RollRow`, `RollFacts`; a field list where a row is a label and a line, as `TiersTab`
   now; its guards: frame, body devices, anchors once each, words equal to the base's by a hash of the body's text, no
   inline paint, the stylesheet's rules).
4. Close: merge the join (it stood at `25593112d2`; read what it holds by ancestry of a named sha; say the sha merged),
   the recipe's step 9 on the merge (keep every lane's entries in the shared lists, run the generator and its check),
   gates again by name; STATE; `SITE-PAGE COMPENDIUM <n> STOP <next section>`. The lane does not close with that seat.

SITE-PAGE COMPENDIUM 5 STOP <3, not begun> (the seat's own context estimate reached its line after (0) and (2);
(0) `96e78b748`; (2) guards `49f3f1b66`, layout `0fdd271d0`, pictures `06d8a3298`; STATE and the phone floor's fall
banked in the commit after).

## SITE-PAGE COMPENDIUM 4

Started at `git rev-parse HEAD` = `7e4db70d560e94944705625194fbed2f1a40bd48` (the checkout stood at `92bb14d2a`, an
ancestor; fast-forwarded to the lane's tip, nothing local). The lane's one writer from 2026-12-08 21:53 UTC. The
chair ruled BOTH SAMPLE-NEW things BUILT (its seating prompt).

### (1) THE TWO THINGS THE ACCEPTED SAMPLE PRINTS: BUILT, PICTURED (arm `84a53a2e2`, layout `b97591b63`, pictures `f15880bbb`)

(i) THE COUNT beside each class link (`span.cx-count` in `.cx-ix`, `SectionIndex`'s item `count`): computed by
`InstitutionsTab` from the list it prints with no search (`classCounts`, a Map over `all`), never a literal. WITH A
SEARCH IN FORCE: the sample is silent (a static page), so the counts count the whole section and do not move with the
search; the index still lists only the classes the search keeps (as before), so a link never points at a missing heading.
(ii) THE SIZE ON THE ROW: `RollGroup`'s `head` draws `li.cx-rollhead[aria-hidden=true]` > `span.sg-label` "Size" at the
top of each class's roll (right, as the sample); `RollRow`'s `fact` draws the summary as `span.cx-row` (name and Core
left, `span.cx-fact[data-inst-fact=Size]` right). The fold's field list no longer prints Size. WHAT A SCREEN READER HEARS
is no less: the row's fact carries `span.sr-only` "Size " before the value (the house utility, `a11y.css`), so a row
reads "Size Thorpe"; the head is hidden from the reader so the word is not said twice and the list's item count stays
the rows'. CSS: `cx-count`, `cx-rollhead`, `cx-row`, `cx-fact` from `extra.css` rule C into `compendiumPage.css` (`.sg`,
tokens only).
RED FIRST (CONFIRMED by execution): `tests/ui/compendiumGrammar.test.jsx` two arms ("prints beside each class link the
count of the rows under that class, the counts summing to the count line"; "prints each institution's size once, on its
row under the roll's head Size, heard as Size"): 2 failed / 10 passed at `7e4db70d5`; 12 of 12 green at the tip.
PLANTS (CONFIRMED, each red on its own arm, restored sha256 equal `b1e6bb491fd5b60b` / `b3b3873e43e94b7b`): count + 1 reds
the count arm; the row's value as the raw token reds `compendiumTierWord`; the hidden label dropped reds the size arm.
`compendiumTierWord` RE-POINTED (its guarantee word for word: "a row's Size reads Thorpe"): `summary .cx-fact
[data-inst-fact="Size"]` reads "Size Thorpe" (was the fold's `dt`+`dd`, "SizeThorpe").
PINS BY NAME (the 27 files that read `CatalogTabs.jsx`, `CompendiumRoll.jsx` or `compendiumPage.css`, plus
`doorSites.walker`, `siteGrammarSheet`, the census, `rawColorLiteral`, `phoneChromeFloor.census`): base 26 of 27 files,
159 passed, 1 failed, 2 skipped; tip the same. The one red both sides is `phoneChromeFloor`'s other rows (/create,
/settlements, /realm, /map, /account, /gallery, /terms, /privacy, /refunds; not this lane's); `/compendium` holds 199.
LINTS AND RECIPE STEP 7 BY NAME (tip, 12 files, 521 passed, 1 failed): `negativeAssertionAnchor.walker` red on six files
not this lane's, the same six at `7e4db70d5` (`washOutlines` 79, 80; `accountMenuRows`; `accountSeatTransferPanelSilent`;
`copy`; `phantomQuota`; `rootCardProduction`); this lane's one new site anchored. `styleLaw`, `sameness` x2, `contrast`,
`pageClashCensus`, `viewGrounds`, `pageBackgrounds`, `washOutlines`, `washWrapper`, `viewPages`, `viewPageGround` green.
CEILINGS: none moved (no raw colour, no floored line added).
PICTURES (`pictures/README.md`, "SITE-PAGE COMPENDIUM 4, unit 1"): the page's height at 1440 is 14,911 px (the sample
mounted on it, its first fold open, 15,286).

FOR THE OWNER (what a visitor sees changed): on the Institutions page each class link has its count beside it
("Economy 80"), the counts adding to the 282 above; each class's list has a small head "SIZE" at its right, and every
institution's size prints on its own row there ("Thorpe", "Hamlet" ...), no longer inside the opened entry.

FOR THE OWNER'S VETO (wave 6; old beside new):
| Where it prints | Before | After |
|---|---|---|
| Institutions, the class index | "Economy", "Crafts" ... (links alone) | "Economy 80", "Crafts 55" ... (a NEW printing: the count beside each link) |
| Institutions, each entry's size | the label "Size" on each of 282 entries, inside its fold ("SIZE Thorpe") | the head "Size" over each of the 11 class rolls; the size on the row, once ("Thorpe"); heard "Size Thorpe" |

FOR THE OWNER'S SIGNING: nothing (no figure rose).

### RESUME PLAN 4 (a successor starts here; supersedes RESUME PLAN 3's points 2 to 4)

1. Set up: `npm ci`; the chair's record as a worktree in `../chair` (`git worktree add --detach ../chair FETCH_HEAD` after
   fetching `lane/chair-2026-11-08`); a base worktree `../base` at `7e4db70d5` with `node_modules` symlinked. Pictures:
   build with `proofPages.mjs build --tree . --work <dir>`, then a Playwright script on `<dir>/e2e` (the sample mounted by
   replacing `.sg > .sg-sheet` with the sample's fragment and adding `extra.css`).
2. (2) THE ENTRY PAGE as RESUME PLAN 3 point 2, with the chair's 390 rule (a one- or two-word label beside its value, a
   label column of about 112 px). Guards first (red at the base, green at the tip, a plant each); pictures (today beside
   rebuilt, the sample beside the build, 1440 and 390) pushed ALONE, the sha to the chair at once.
3. (3) THE PROOFS as RESUME PLAN 3 point 3, the scroll proof read AS A SHARE (the chair, 2026-12-08 21:55 UTC): dropped
   frames over frames scrolled on the worst of at least three runs, raster time a frame beside it; a page passes when
   the tip's worst share is at most twice the base's AND its raster time at most a quarter above; a base page under two
   screens is held against /terms and /pricing in the same run; counts beside every share. A failed proof is a STOP.
4. Close: merge the join, recipe step 9, gates again; STATE; report.

SIZING FOR (2), measured: the sample `entry-new.html` is 4,052 bytes; `TiersTab` is 40 lines (`CatalogTabs.jsx:64`);
8 test files name `TiersTab`, `tier-village` or `compendium-entry` (run each by name). Find first how the entry route
draws its frame (the small capitals line it replaces) in `CompendiumPanel.jsx`.

SITE-PAGE COMPENDIUM 4 STOP <2, not begun> (the seat's own context estimate would not carry (2) with room for STATE;
(1) built, pictured `f15880bbb`, STATE `a107ef008` pushed).


## SITE-PAGE COMPENDIUM 3

Started at `git rev-parse HEAD` = `bf24464a48efe4ae51b28af9139920105f0115d1`. The lane's one writer from 2026-12-08 21:16 UTC.

### (a) THE GROUND: SCOPED (merge `73426ac75` of the join `be48e037e`; scoped form `47685411e`)

The first look (21:16 UTC, join `abf124ea2`) printed 0; the look before (c) (21:33 UTC, join `be48e037e3faa304a1d468331358c342d1ddeec4`)
printed 1. Merged `be48e037e` with `git merge --no-edit`: NO CONFLICT (the custom count line merged clean; it reads
`customCount={customContentCount}` at `CompendiumPanel.jsx:372`, the doors' lane's condition being in
`customContentCount`'s own definition, kept). The TEMPORARY line replaced by `compendium: { pages: { hub, section,
entry } }`, each `{ wash: 'compendium', width: 'working' }`; `custom` unnamed, today's ground. Generator `--check` OK (3
outlines). Recipe step 7 by name: `viewGrounds`, `pageBackgrounds`, `washOutlines`, `washWrapper`, `siteGrammarSheet`,
`viewPages`, `viewPageGround`: 7 of 7 files, 362 of 362. `washWrapper`'s today row for `compendium` (recipe step 7)
now renders `/compendium/custom` (params `{ section: 'custom' }`): the one Compendium page the scoped form keeps on
today's ground, so the row holds that promise (vetoable). On the merge, the pins and lints of (b) by name: 33 files,
344 passed, 2 failed: `negativeAssertionAnchor.walker` (`washOutlines.test.js` lines 79, 80) and `phoneChromeFloor`'s
other rows, both the join's; `/compendium`'s row and the raw colour budget green.
THE FRONT PAGE'S PROOFS (RESUME PLAN 2 point 2): see (d).

### (b) THE INSTITUTIONS SECTION'S BODY: BUILT, PICTURED (commits `d0dd14250` arm, `f7e01c419` layout, `5361f4f1c` pictures)

What a visitor sees at `/compendium/institutions`: the reading sheet; the head (path line, "Institutions", and the
product's own line "Every institution the simulator can generate, and what selects it." as the deck, moved up from
under the search); the section's field; the lead (`div.sg-prose.cx-lead`: the count "282 institutions" or "N results",
and the line on the roll); the index by class (`nav.sg-index`, eleven links "Economy" ... "Exotic" to `#class-<word>`);
one `section` per class: `h2#class-<word>` and a ruled roll `ul.cx-roll`; each institution an anchored row
`li#inst-<slug>[data-filter-entry]` > `details.cx-fold` > `summary` (`.cx-name`, `.cx-core` "Core" with today's title)
and the fold's body (`.cx-body`: the description `p`, the facts `dl.cx-facts`: Size, Priority slider, Backing, Services,
Flows into, today's order and sources). The load failure and the no-match line are `sg-notice`s (same words).
BEHAVIOUR: folds closed; a search opens every row it keeps (`open={!!search}`); landing on a row's address (the hash,
the entry route, the whole Compendium's search) opens its fold (`revealFold` at the panel's three scroll sites). The
panel's in-place filter keeps a whole class when its heading holds the typed word (the class is a `section` of two
children), as today's cards each printing their class did; a row is shown or hidden whole.
NOT BUILT (SAMPLE-NEW, for the chair's ruling): the count beside each class link (`.cx-count`); the row's fact column
with the roll's head "Size" (`.cx-row`/`.cx-fact`/`.cx-rollhead`): the head would replace today's "Size" label on each
entry, a word change, so the size stays a labelled fact in the fold.

THE SHARED FILE, FOR THE OTHER TEN SECTIONS: `src/components/compendium/CompendiumRoll.jsx`: `SectionIndex({label,
items:[{id,text}]})`, `RollGroup({id, heading})`, `RollRow({id, name, core, coreTitle, open})` (children: the fold's
body), `RollFacts({rows:[[label,value]]})` (a null value prints no line), `classAnchor(word)`, `revealFold(el)`, and
`REBUILT_SECTIONS` (slug -> `{ reading, deck }`): a section joins the form by an entry there (the frame in
`CompendiumPanel.jsx` reads it for the sheet class and the deck) and by drawing its body with these four parts. The
look is `src/styles/compendiumPage.css` rule C (every selector under `.sg`).

RED FIRST (CONFIRMED by execution): `tests/ui/compendiumGrammar.test.jsx` "the Institutions section in the sample's
form", 4 arms: 4 red at `bf24464a4` (with the 6 earlier arms green), 10 of 10 green at the tip. Plant (CONFIRMED):
`CompendiumRoll.jsx` `cx-roll` to `cx-rollx` reds the row arm (1 failed / 9 passed); restored, sha256 equal (`8c271babc5f7b3cd`).

PINS (CONFIRMED, by name; the 24 tests that read `CatalogTabs.jsx` plus `doorSites.walker`, the census, the grammar
arm and `siteGrammarSheet`): base 25 of 25 files, 136 passed, 2 skipped; tip 25 of 25, 140 passed, 2 skipped. The
census: 556, every anchor present (`inst-*` 282 and the eleven new `class-*` beside them). The door table that names
`CatalogTabs.jsx` (`tests/helpers/doorSites/guide.js`): `doorsGuideCatalogFaith` and `doorSites.walker` green before
and after. MOVED (the old layout's own assertion; the promise kept; vetoable): `tests/design/compendiumTierWord.test.jsx`
was `textContent` matches `/Size:\s*Thorpe/`; now a row's `[data-inst-fact="Size"]` reads "SizeThorpe" (the colon was
the old card line's). `tests/lint/institutionLabelSeam.census` stays green (the raw key read kept on its own line).

CEILINGS LOWERED (base / tip / difference; the joiner sets the sum):
- `tests/lint/rawColorLiteral.test.js` BUDGET: committed 1193; walk 1184 at `bf24464a4` (the front page's shrink,
  unbanked by the seat before), 1178 at the tip; -6 this step, -15 banked (1193 -> 1178).
- `tests/components/phoneChromeFloor.census.test.js` `/compendium` floored: committed 203; 201 at `bf24464a4`, 199 at
  the tip; -2 this step, -4 banked (203 -> 199). The register's other rows stay red as at the base (not this lane's).
LINTS BY NAME (tip): `styleLaw.walker`, `samenessCensus.walker`, `samenessHideable.walker`, `contrast`,
`pageClashCensus.walker` green; `negativeAssertionAnchor.walker` 1 red (`tests/build/washOutlines.test.js` lines 78,
79: the join's, not this lane's).


### FOR THE OWNER (what a visitor sees changed, in his terms)

The Institutions page is a list now, not a wall of boxed cards: under the title, the page's own line "Every
institution the simulator can generate, and what selects it."; the count and the one sentence on how an entry is
chosen; a row of links, one per class (Economy, Crafts, ... Exotic); then each class under its own heading, one ruled
row per institution with its name (and "Core" where it always generates). A click or tap opens a row to its
description and its facts, label beside value. A search opens every row it keeps; the Compendium's search, or any
link to an institution, lands on its row with the row open. The ground is now scoped: the front page, every section
and every entry stand on the washed paper; the custom content page keeps today's ground.

### FOR THE OWNER'S VETO (old beside new; wave 6)

| Where it prints | Before | After |
|---|---|---|
| Institutions, each entry | its class as a coloured tag ("Economy") on every card | printed once, as the heading over its class and as a link in the class index |
| Institutions, each entry's facts | "Size: Thorpe", "Priority slider: Economy" ... (a colon after each label) | "SIZE  Thorpe" ... (label beside value in a field list; case by the class; the colon gone) |
| Institutions, the line "Every institution..." | under the search, small italic | under the title, as the page's deck |
| Institutions, each entry's description and facts | always shown | shown when the row is opened (or a search keeps it, or a link lands on it) |
NOT BUILT, for the chair's ruling (SAMPLE-NEW): the count beside each class link; the row's size column with the head "Size".

### FOR THE OWNER'S SIGNING

Nothing (two ceilings fell; none rose).

### THE TEN SECTIONS LEFT (each takes `CompendiumRoll.jsx` and `REBUILT_SECTIONS`; body file; what it shares)

1. tiers (`TiersTab`, CatalogTabs.jsx): NOT the roll: the sample's entry form, `dl.sg-fields.cx-side` with `.cx-pop`
   and `h2.cx-sec` (step (c)); shares the frame and `REBUILT_SECTIONS` (reading); the path's third step for an entry.
2. economy (`EconomyTab`, CatalogTabs.jsx): band ladders; `RollFacts` for a pair list, `h2.cx-sec` for headings.
3. powers (`PowerTab_`, CatalogTabs.jsx): 32 entries: `SectionIndex` + `RollGroup` + `RollRow`.
4. magic-and-religion (`ArcaneTab`, CatalogTabs.jsx): 8 entries: `RollRow` and `RollFacts`.
5. stress (`StressTab`, CatalogTabs.jsx): 10 entries; its lead box (stripe, tint) becomes `cx-lead`; `RollRow`.
6. calamity (`CalamityHub`, CatalogHubs.jsx): 4 entries: `RollRow`.
7. neighbours (`NeighbourTab`, CatalogTabs.jsx): 12 entries: `RollFacts` under `h2`s.
8. operations (`OperationsHub`, RegistryHubs.jsx): 158 entries, 159 ids: `SectionIndex` + `RollGroup` + `RollRow`.
9. living-world (`SystemsHub`, RegistryHubs.jsx): 25 entries, 34 ids: `RollGroup` + `RollRow`.
10. a-z (`AtoZIndex`, CompendiumDashboard.jsx): an index of links: `SectionIndex` by letter + plain ruled lists.
The left-striped `SectionHeading` (CatalogTabs.jsx:43) goes in each section's own push.

### RESUME PLAN 3 (a successor starts here)

1. Set up: `npm ci`; the chair's record in `../chair`; a base worktree for comparisons (`node_modules` symlinked).
2. (c) THE ENTRY PAGE `/compendium/tier-village` in the sample's `entry-new.html`: path "Compendium / Tiers & Routes /
   Village" (the second step a link to `/compendium/tiers`), `h1` the section's label; `TiersTab` as `div.sg-prose.cx-note`
   + `dl.sg-fields.cx-side` (each tier a `div#tier-<id>` with `dt` name + `span.cx-pop` the band, `dd` the line), the
   `SectionHeading`s as `h2.cx-sec` keeping their ids (`trade-routes`, `threat`, `terrain`), `.cx-long` for long labels;
   the rules `cx-pop`, `cx-note`, `h2.cx-sec` and the second pass's 390 rule from `extra.css`; `REBUILT_SECTIONS.tiers`
   (reading). Guard first (red), build, pictures (sha to the chair), STATE, push.
3. (d) THE PROOFS on this scoped tree (none run yet): the site-ground recipe step 8 (offPaper 0 at 1440 and 390 with
   its plant; scrollCost and printMeasure base beside tip, `/terms` and `/pricing` as the baseline where the base page is
   under two screens); the proof tool on the Compendium pages (the front page and Institutions: printed text and words;
   Institutions' closed folds take their text out of `innerText`: measure and explain) and every other page to the
   pixel (`/compendium/custom` among them); `contrast`, `pageClashCensus`; the census and the anchors' arm; the door
   tables' tests and `doorSites.walker` by name. Base for the proofs: `bf24464a4` rebuilt on the merge's first parent.
4. (e) STATE and close. THE LANE DOES NOT JOIN UNTIL ALL TWELVE SECTIONS ARE IN THE GRAMMAR.

SITE-PAGE COMPENDIUM 3 STOP <c, not begun> (the seat's own context estimate reached its line after (a) and (b)).

## SITE-PAGE COMPENDIUM 2

Started at `git rev-parse HEAD` = `92bb14d2a890d988165bb66ae7e2fea15faf5e28` (895f9809ab plus the predecessor's one
STATE-only commit recording the chair's ruling on the ground). The lane's one writer from 2026-12-08.

SITE-PAGE COMPENDIUM 2 STOP <institutions> (the seat's own context estimate passed 90,000 with page 1's proofs
waiting on the join's sha). Page 1 (the front page and the sections' common frame) is BUILT and PICTURED on the
TEMPORARY ground (pictures `28b16260a0`, lane `f9dc8b141`); its proofs are OWED after the join. A successor starts at
RESUME PLAN 2 just below, from this file alone.

### RESUME PLAN 2 (supersedes the predecessor's RESUME PLAN at the foot of this file)

1. Set up: `npm ci`; the chair's record in `../chair` as the seating prompt says. Read this section, the predecessor's
   tables below ((a1), (a2), (b) to (h)), the sample's `section-new.html` BY SEARCH (it is 182 KB: grep its head and
   one class at a time), `extra.css` rule C, and `InstitutionsTab` in `src/components/compendium/CatalogTabs.jsx`.
2. IF the chair has sent the join's sha: `git fetch origin <join branch> && git merge --no-edit <sha>`; keep every lane's
   `WASH_NAMES` / `VIEW_GROUNDS` lines; replace the TEMPORARY `compendium` line (commit `d55ca4409`) by the scoped form
   the ground lane's STATE names under "HOW A VIEW LISTS ITS PAGES" (hub, section, entry; custom unnamed); generator
   and `--check`; `tests/components/washWrapper.test.jsx` green again. THEN PAGE 1's PROOFS on that tree: the plant of
   `compendiumGrammar.test.jsx` (e.g. drop `className="sg"` in the grammar frame; red; restore byte for byte);
   offPaper 0 at 1440 and 390 with its plant; scrollCost and printMeasure base beside tip; the proof tool
   (`rebuild-guard/tools/proofPages.mjs`) on the Compendium pages (printed text and word count equal: (a1)'s table is
   the base) and the fixed set (every other page equal to the pixel; `/compendium/custom` EQUAL TO THE PIXEL);
   contrast and pageClashCensus by name; the five lints of "Pins (d)" by name; MEASURES rows beside the sample's
   (hub 1 screen at 1440). Base build: `npm run build` on `ea155aa2ad` (or the merge's first parent for the base).
3. PAGE 2, Institutions (`/compendium/institutions`): its body in the grammar per `section-new.html` (rule C, the folded
   roll with its index by class and one `h2` per class; the sheet is the fragment's `sg-sheet--reading`, so the frame
   takes a reading flag for a rebuilt section); the deck "Every institution the simulator can generate, and what
   selects it." prints ONLY if the product prints it today (else leave it out and list it); the "Size" column head is
   SAMPLE-NEW, not built; all 282 `inst-<slug>` anchors stay (the census arm); the search still filters each card
   whole (`data-filter-entry`). Red first, build, pictures (sha to the chair at once), proofs, STATE, push.
4. Page 3, the entry `/compendium/tier-village` (`entry-new.html`: path "Compendium / Tiers & Routes / Village", the
   tiers as `dl.sg-fields.cx-side`); then the other sections in the front page's order while under 90,000.

### The chair's answers (2026-12-08, the seating prompt of SITE-PAGE COMPENDIUM 2)

Q1: "RULES AND DATA REFERENCE" KEPT as the grammar's kicker. Q2: the custom tile's name on paper in ink; the launch
scrim and the shimmer gone; `data-skin="launch"` kept. THE SHARED PILL OFFERS NO PLAIN-WORDS FACE
(`primitives/AvailableAtLaunchPill.jsx` draws one form, the gold Pill; it takes only a `style`), so the pill is KEPT AS
DRAWN on this tile and is LISTED FOR THE SHARED CONTROLS' LANE (the sample's face: plain words in `--color-launch-700`,
Nunito 14). Q3: the sections' common frame comes with the front page (DONE); each section's body in a push of its own;
the lane does not join until all are in; the custom content page is not rebuilt and keeps today's ground (by the
ground lane's scoped listing, pending: see THE GROUND below).

### What this push built (commits `fac257dbc` arm, `76575ce2a` build, `d55ca4409` TEMPORARY, `28b16260a` pictures)

- THE FRONT PAGE (`CompendiumPanel.jsx` standalone, no section): `.sg` > `.sg-sheet.cx-hub`; `header.sg-head` with
  `.sg-kicker` "Rules and data reference", `h1` "Compendium", `.sg-deck` (the product's line); the whole Compendium's
  field (`CompendiumGlobalSearch.jsx`: `.cx-hubsearch.cx-field` > `input.cx-search`, its clear control in `.cx-clear`,
  the drop list `.cx-drop` a ruled list on the paper, the category in ONE ink `--oc-ink-secondary` (decided (e): the
  fragment is silent; the eleven per-category colours `CAT_COLOR` removed), the no-match line `.cx-drop--none` with its
  Clear); the tiles (`CompendiumHubGrid`): `nav.cx-hub-groups`, one `section` per kicker with `h2.cx-group` ("The
  world" 8 tiles, "How it works" 2 tiles, half row), the headless half row (A–Z, custom); each tile `a` > `img` (the
  painting whole, hairline ring) + `.cx-tile-line` (`.cx-tile-name`, `.cx-tile-count`); the custom tile's pill in
  `.cx-tile-pill`. Behaviour unchanged: typing, arrows, Enter, Escape, click-outside, Clear; the tile links.
- THE SECTIONS' FRAME (every section and entry page, not custom): `.sg` > `.sg-sheet` (working); `.cx-back` with the
  product's `Button` (secondary, chevron, "Back"); `ol.cx-path` "Compendium" (a link to `/compendium`, the router's
  navigate) / the section's label (`aria-current="page"`); `h1` the label; the section's field `input.cx-search`
  "Search this section" with its Clear. The old panel box and the search band are gone. THE BODY BELOW IS TODAY'S,
  inside `[data-compendium-filter-root]` (its own inline styles untouched), until its own push.
- NOT CHANGED: the custom content page (`/compendium/custom`, door closed or open) and the embedded panel
  (`standalone=false`, which no view renders) keep `Page` + `PageHeader` + the panel box exactly.
- THE COUNT'S SOURCE (point 4(b)): ONE expression, `customCount={customContentCount}`, at
  `src/components/CompendiumPanel.jsx:368` (the hub's body block, the line's text unchanged; its wrapper `div` with the
  CARD fill, the line before and after it, removed: a merge with the door lane's change to that line may show those
  two neighbours as a conflict, resolved by keeping both). `customContentCount` is defined at :207 as before.
- Stylesheet `src/styles/compendiumPage.css` (sample rules A, B, D and the hub's tail, no fallback literals; plus the
  field's clear control and the drop list), arm `COMPENDIUM` at the end of `tests/design/siteGrammarSheet.test.js`.
- Ground: `WASH_NAMES` + `'compendium'`; `src/styles/wash/wash-compendium.css` generated (seed 58605), `--check` OK;
  no phone position (centre top). Imports in `CompendiumPanel.jsx` (grammar, wash, outline, page sheet).

### THE GROUND (TEMPORARY)

`VIEW_GROUNDS.compendium = { wash: 'compendium', width: 'working' }` WHOLE, in commit `d55ca4409` of its own, message
TEMPORARY. On this tree `tests/components/washWrapper.test.jsx`'s two rows "compendium (desk|phone): no wash class"
are RED BY DESIGN (the custom page will be on today's ground again by the scoped form); not edited. No proof of
"every other page" run. WHEN THE CHAIR SENDS THE JOIN'S SHA: merge it, replace the temporary line by the scoped form
(the ground lane's STATE, "HOW A VIEW LISTS ITS PAGES"), the generator and `--check`, then page 1's proofs below.

### Red first (CONFIRMED by execution)

`tests/ui/compendiumGrammar.test.jsx`, 6 tests: at the base 5 red / 1 green (the green is the custom page's guard:
no `.sg`); at the tip 6 green. Plant for the sweep: OWED with the proofs.

### Pins (d), today's figures and after (CONFIRMED, by name)

At the base the 27 files of the list plus the kill list, viewGrounds, washOutlines, siteGrammarSheet: 29 of 30 files
green; the one red `tests/lint/observedShapeReaders.walker.test.js` (2 tests; "violations 1"), THE SAME with the base's
three files restored: not this lane's. `deepCraftKillList`, `samenessCensus.walker`, `samenessHideable.walker`,
`contrast`, `pageClashCensus.walker`: 150 of 150 green at the base (after: with the proofs).
MOVED WITH THE LAYOUT (the old layout's own assertions; each promise kept; vetoable):
`tests/ui/compendiumPanel.smoke.test.jsx`: was "the grid's inline `gridTemplateColumns` is three columns", "a kicker
on each tile", "the first tile's text 'The worldTiers & Routes6'"; now "three tile lists of 8, 2, 2", "each tile's
group head: eight 'The world', two 'How it works', two none", "'Tiers & Routes6'". `tests/design/compendiumHubPhone.test.jsx`:
was "inline `repeat(2, minmax(0, 1fr))` with the phone flag"; now "the lists carry `cx-tiles` and the stylesheet's
rule under 900 px sets `repeat(2, minmax(0, 1fr))`", twelve tiles. The census (556) and the anchors' arm: green.
Walkers for the new test file, by name, tip: `negativeAssertionAnchor.walker` 1 red / 8, `sovereigntyKindPools.walker`
53 / 53, `sovereigntyLightingContract.walker` 1 red / 33: the base's figures; neither red names a file of this lane.

### Words (f): the front page's printed words equal to the character (by the arm and reading); the path line's "/"
is drawn by the stylesheet (`::before`, the sample's rule A), not printed text. FOR THE OWNER'S VETO: none new.

### FOR THE SHARED CONTROLS' LANE
`AvailableAtLaunchPill` has no plain-words face (the sample's "Available at launch" in the launch hue on the custom
tile). Kept as drawn.


SITE-PAGE COMPENDIUM STOP <hub, part 1 (red-first arms), not begun>. Part 0 is measured and pushed; no product file is
changed. The seat reached its context line in part 0 (reading the start files, the sample and the code took most of it).
A successor starts at RESUME PLAN below, from this file alone.

## THE SECTIONS (the front page's order; `src/lib/compendiumSections.js` COMPENDIUM_SECTIONS)

Entries: reachable entries by the census (part 0 (a2)). Component: what draws the section's body inside the panel.

| # | Slug | Tile label | Component (file) | Entries | Page order | Done |
|---|---|---|---|---|---|---|
| 0 | (hub) `/compendium` | - | `CompendiumPanel.jsx` landing + `CompendiumHubGrid` and `CompendiumGlobalSearch` (`compendium/CompendiumDashboard.jsx`, `compendium/CompendiumGlobalSearch.jsx`) | - | page 1 | BUILT, pictured; proofs wait for the join |
| - | the sections' frame (Back, path, h1, field) | - | `CompendiumPanel.jsx` | - | with page 1 | BUILT (every section but custom) |
| 1 | `tiers` | Tiers & Routes | `TiersTab` (`compendium/CatalogTabs.jsx`) | 15 | page 3 (THE ENTRY: `/compendium/tier-village`) | no |
| 2 | `economy` | Economy | `EconomyTab` (CatalogTabs) | 10 | after | no |
| 3 | `powers` | Powers | `PowerTab_` (CatalogTabs) | 32 | after | no |
| 4 | `institutions` | Institutions | `InstitutionsTab` (CatalogTabs) | 282 | page 2 (THE SECTION) | no |
| 5 | `magic-and-religion` | Magic & Religion | `ArcaneTab` (CatalogTabs) | 8 | after | no |
| 6 | `stress` | Stress | `StressTab` (CatalogTabs) | 10 | after | no |
| 7 | `calamity` | Calamity | `CalamityHub` (`compendium/CatalogHubs.jsx`) | 4 | after | no |
| 8 | `neighbours` | Neighbour System | `NeighbourTab` (CatalogTabs) | 12 | after | no |
| 9 | `operations` | Operations | `OperationsHub` (`compendium/RegistryHubs.jsx`) | 158 | after | no |
| 10 | `living-world` | Living World | `SystemsHub` (RegistryHubs) | 25 | after | no |
| 11 | `a-z` | A–Z Index | `AtoZIndex` (CompendiumDashboard) | 0 own (an index of links into the others) | after | no |
| 12 | `custom` | My Custom Content | behind the CUSTOM_CONTENT door: `UnderDevelopment` | - | NOT REBUILT (decided (c)) | n/a |

Sum of entries: 556 (274 search-index entries, each with its own address `/compendium/<id>`, plus 282 institutions,
each an anchored row `inst-<slug>` of the Institutions page with no address of its own).

## PART 0 (measured on the base; CONFIRMED = executed)

### (a1) Each page today (proof tool `rebuild-guard/tools/proofPages.mjs take`, base build `ea155aa2ad`)

Run folder (scratch, not committed, lost with this container): words and heights as the tool printed them. Signs today, from the sample's MEASURES.md (V2 `tell`, house/12 to 14): hub 19 at 1440 and
8 at 390 (nesting 12, gradients 5, gradient text 1, motion 1); a section 4 and 5; an entry 7 and 6.

| Page@width | Page words | Height px |
|---|---|---|
| compendium@1440 | 58 | 1042 |
| compendium@390 | 36 | 1336 |
| compendium-tiers@1440 | 303 | 1531 |
| compendium-tiers@390 | 303 | 2385 |
| compendium-economy@1440 | 677 | 2254 |
| compendium-economy@390 | 677 | 3622 |
| compendium-powers@1440 | 1013 | 3148 |
| compendium-powers@390 | 1013 | 7105 |
| compendium-institutions@1440 | 1407 | 18864 |
| compendium-institutions@390 | 311 | 69687 |
| compendium-magic-and-religion@1440 | 592 | 2270 |
| compendium-magic-and-religion@390 | 592 | 3239 |
| compendium-stress@1440 | 1139 | 3155 |
| compendium-stress@390 | 1139 | 5417 |
| compendium-calamity@1440 | 118 | 1168 |
| compendium-calamity@390 | 118 | 1443 |
| compendium-neighbours@1440 | 181 | 1039 |
| compendium-neighbours@390 | 181 | 1797 |
| compendium-operations@1440 | 3377 | 5757 |
| compendium-operations@390 | 3377 | 21282 |
| compendium-living-world@1440 | 2096 | 3089 |
| compendium-living-world@390 | 2096 | 10572 |
| compendium-a-z@1440 | 1025 | 2916 |
| compendium-a-z@390 | 1025 | 7379 |
| compendium-entry@1440 | 1013 | 3148 |
| compendium-entry@390 | 1013 | 7105 |
| compendium-custom@1440 | 5 | 1021 |
| compendium-custom@390 | 5 | 1125 |

CONFIRMED (the take, exit 0, 28 of 28). `compendium-institutions@390` reads 311 words against 1407 at 1440: its cards
carry `contentVisibility: auto`, so the tool reads only the cards drawn; the same at the tip is the like-for-like.

Body text today (code, CONFIRMED by reading): hub tile names Lora (serif_) FS.lg at desk / FS.sm on a phone in gold-400
on an ink scrim; the section search 12 px icon + FS.sm input; tab bodies Nunito FS.sm (12 px, MEASURES.md). Line length:
no body paragraph of three lines on the hub; the sections' figures are the sample's MEASURES.md "today" column.
Signs in the code of the hub (CONFIRMED by reading): the panel box (CARD fill, 1 px border, `overflow:hidden`) = a tinted
box; the global search's band (PARCH fill) and its boxed input (CARD fill); 12 tile scrims (ink 80 %; the custom tile's
launch-900 86 %); the custom tile's `launchSkin.shimmer` (gradient text); no rounded corner, no shadow, no left stripe
on the hub. The sections: `SectionHeading` in CatalogTabs.jsx:45 is a LEFT STRIPE (`borderLeft: 3px solid accent`) with
a per-heading accent ink (gold, rubric, ink); the stress lead box (CatalogTabs.jsx:226) is a tinted box with a left
stripe; the institution cards (CatalogTabs.jsx:357) are boxes.

### (a2) THE CENSUS OF ENTRIES (CONFIRMED by execution; the arm is written and green at the base)

`tests/ui/compendiumEntryCensus.test.jsx` with its pin `tests/ui/compendiumEntryCensus.base.json`. It renders the hub,
reads its section links, renders each linked section page from its own address, and counts an entry REACHABLE when its
anchor stands in its section's DOM and its own address `/compendium/<id>` opens that section with the anchor present.
Count at the base: **556** = tiers 15, economy 10, powers 32, magic-and-religion 8, living-world 25, stress 10,
neighbours 12, operations 158, calamity 4 (274 = every entry of `COMPENDIUM_INDEX`), institutions 282. The roadmap
counted 289 (INV:21); the index today holds 274 and the institutions are a second list of 282: the 289 is an older
count of another set, said here, not chased. The second arm pins every element id of the hub (0) and of each section
page (a-z 1, calamity 5, custom 1, economy 1, institutions 282, living-world 34, magic-and-religion 3, neighbours 1,
operations 159, powers 3, stress 1, tiers 10): every anchor that resolves today must resolve at the tip.
Plant (CONFIRMED): `CatalogTabs.jsx` `id={`tier-${t.id}`}` to `tierx-` reds the census; restored, sha256 equal
(`480d7d27…`).

### (b) THE MAP, THE HUB (today, top to bottom, beside the device)

| # | What the visitor sees | Device (grammar / the sample's rule) |
|---|---|---|
| 1 | small capitals line "RULES AND DATA REFERENCE" | `sg-kicker` (device 2). The fragment drops it: GONE, no ruling cuts it, so it STAYS until the chair rules (QUESTION 1) |
| 2 | "Compendium" | `h1` in `sg-head` |
| 3 | "How the simulator builds and runs a settlement." | `sg-deck` (RULED K1: the product's line holds over the fragment's longer one) |
| 4 | the search box "Search the whole Compendium" in a tinted band, with its drop list of results (a category chip in a colour per category) and its empty line | `cx-search` field (the sample's rule B, page's own stylesheet); the drop list as a ruled list under the field, the category in ONE ink (decided (e): the fragment is silent) |
| 5 | the panel's tinted box with a border around the grid | goes (the paper is the ground) |
| 6 | twelve dark tiles, flush, three to a row (two on a phone), each a painting under a scrim, a kicker "THE WORLD" / "HOW IT WORKS" (desk only), the name and the count in gold | two group heads `h2.cx-group` "The world" and "How it works" (the tiles' own kickers, printed once each: case changes no word); tiles four to a row at the working width (two at 390), the painting whole with a hairline ring, name and count on the paper under it (the sample's rule D). Counts from `BOX_COUNTS` as today (decided (d)) |
| 7 | the A–Z tile and the custom tile (no kicker) | the sample's headless half-row (`cx-nohead`) |
| 8 | the custom tile: launch scrim, shimmer on its name, the "Available at launch" chip | the chip `AvailableAtLaunchPill` and `data-skin="launch"` kept as the doors' lanes built them (decided (c)); the name on paper in ink like every tile; the scrim and the shimmer go with the scrims (QUESTION 2) |

Sections and the entry (pages 2 and 3), map in short (to be completed by the successor before page 2): Back button
(kept, `sg-btn--plain` as the fragment, the product's own `Button` per the recipe) and a PATH LINE (the sample's rule A:
"Compendium / <section>" and on an entry "/ <entry name>"); `PageHeader` eyebrow "COMPENDIUM" + title becomes the path
line + `h1` (the eyebrow's word is the path's first step); the search bar "Search this section" becomes `cx-search`;
the panel box goes; Institutions: 282 cards in five columns become the folded roll with an index by class and one `h2`
per class (rule C; a "Size" column head in `.cx-rollhead` is SAMPLE-NEW and is not built until ruled); Tiers: the rows
become `dl.sg-fields.cx-side`, the left-striped `SectionHeading`s become `h2.cx-sec` under the grammar's rule, the five
tier inks become one (the roadmap's 4.E2 take out 3).

### (c) IDS, ANCHORS AND ADDRESSES (CONFIRMED by execution: the census's second arm holds them)

Addresses: `/compendium` (hub), `/compendium/<section>` (12), `/compendium/<entryId>` (274), and the old forms the
panel redirects (`legacyCompendiumTarget`: `?tab=`, `?mode=custom`, `?cat=`, a bare `#anchor` of `ANCHOR_TO_TAB`),
untouched by a layout change. Links into the Compendium from outside it (search under `src`): `HowToUse.jsx` (3),
`howto/AboutManifesto.jsx` (2), `guidance/SurveyorGlossary.jsx` (2), `settlement/eventComposer/EventComposerDeityField.jsx`
(navigate with a search), `lib/seoCompendium.js`, `lib/routes.js` (the route builders). All land on an address above.

### (d) THE PINS (tests that read a file the hub's page would change; search, 27 files read the panel, dashboard or
global search; 24 read CatalogTabs)

The hub's change touches `CompendiumPanel.jsx`, `compendium/CompendiumDashboard.jsx`, `compendium/CompendiumGlobalSearch.jsx`,
`src/config/pageBackgrounds.js` (shared lines), a new `src/styles/compendiumPage.css` and its generated wash outline.
Run each BY NAME before and after (the list is `grep -rln "CompendiumPanel\|CompendiumDashboard\|CompendiumGlobalSearch" tests`):
among them `tests/ui/compendiumHubNavigation.test.jsx`, `tests/ui/compendiumPanel.smoke.test.jsx`,
`tests/ui/compendiumHubs.test.jsx`, `tests/design/compendiumHubPhone.test.jsx` (pins the phone's two columns and the
kicker hidden on a phone: WILL MOVE, its assertions on inline styles), `tests/design/compendiumSearchWords.test.jsx`,
`tests/components/launchLock.libraryHeaderLanding.test.jsx` (the custom tile's lock), `tests/lint/launchPillHostWrap.walker.test.js`,
`tests/components/washWrapper.test.jsx`, `tests/config/viewGrounds.test.js`, `tests/build/washOutlines.test.js`,
`tests/compendiumGlobalSearch.test.jsx`; and the lints `deepCraftKillList`, `samenessCensus.walker`, `contrast`,
`pageClashCensus.walker`. Today's figures of each: NOT YET RUN (the successor's first step).

THE WALKERS FOR THE NEW TEST FILE (CONFIRMED, by name, base = without the file, tip = with it): 
`negativeAssertionAnchor.walker` 1 failed / 8 passed at both (the same red, "no NEW un-anchored negative assertion",
neither log names the census file); `sovereigntyKindPools.walker` 53 passed at both; `sovereigntyLightingContract.walker`
1 failed / 33 passed at both (the same red, "THE CENSUS IS AN ASSERTION"; the census file not named). Both reds stand on
the base and are not this lane's; said once, not chased.

### (e) WHO ELSE RENDERS THEM

`CompendiumPanel` is rendered by `AppViews.jsx` (the page) and in the non-standalone form (a panel, `standalone=false`)
by no other view today (search: the other files naming it are imports of its exports, `legacyCompendiumTarget`,
and comments: `HowToUse.jsx`, `dossier/useNavigateToEntity.js`, `EntityPicker.jsx`, `legal/TermsPage.jsx`, `App.jsx`:
to be confirmed per file by the successor before the change). `CompendiumHubGrid` and `AtoZIndex` are rendered only by
the panel. `CatalogTabs`'s tabs: only by the panel (to confirm by search).

### (f), (g), (h) (the sampled family's three tables)

(f) THE WORDS, the hub (by reading; the script for every page is the successor's, under `tools/`):
SAME: "Compendium", "Search the whole Compendium", the twelve labels, the counts (6, 30, 282, 158, 21, 4, 8; drawn from
`BOX_COUNTS`), "Available at launch". RULED: the deck (K1, the product's line). GONE: "RULES AND DATA REFERENCE"
(QUESTION 1); the per-tile kickers stand once each as group heads (same words). SAMPLE-NEW: none on the hub.
(g) THE CONTROLS, the hub: the search field (typing filters the drop list of the index; Enter / a click opens the entry's
section at its anchor, pre-filling that section's search; Escape and "Clear search" clear it): kept, same behaviour;
twelve tile links (a click opens the section page; the custom tile opens its door page while the door is closed):
kept. Signed in or out, tier, purchases: only the custom tile changes (its chip while purchases are closed; its count
only when `customContentCount > 0`, which another lane is making zero while the door is closed: the count's source
stays ONE expression, `customCount={customContentCount}` in `CompendiumPanel.jsx`, so the two changes merge).
(h) THE STATES, the hub: search empty / with results / no match (the empty line and its Clear) / the custom tile locked
(purchases closed) or open, with or without a count. The fragment shows the first; the rest take the same devices (the
drop list and the no-match line as ruled lines under the field, a notice for none).

## QUESTIONS FOR THE CHAIR (sent by message)

1. The hub's small capitals line "RULES AND DATA REFERENCE": the fragment drops it and no ruling cuts it. Kept as the
   kicker until ruled?
2. The custom tile: decided (c) keeps the chip and the lock; the fragment sets the name on paper in ink. Reading taken:
   the chip `AvailableAtLaunchPill` as drawn and `data-skin="launch"` kept; the launch scrim and the shimmer on the
   name go with the other scrims. Right?
3. The wash is keyed by VIEW: taking it for `compendium` changes the ground of every Compendium address at once,
   the custom door page included, and the wash takes main's padding, so the sections' frame must come into the grammar
   in the same push as the hub (their bodies each in their own push after). The door page's line itself unchanged.
   Accepted?

## THE CHAIR'S RULING ON THE GROUND (its message, 2026-12-08 20:38 UTC; answers QUESTION 3)

The ground's table is keyed by view and `compendium` renders the custom door pages too, which must stay to the pixel.
RULED: the ground's lane builds a scoped listing (a view's entry names its pages; any other page keeps today's ground).
Neither `resolveViewBackground` nor `src/App.jsx` is this lane's. UNTIL the chair sends the join's sha: (i) build the
composition; (ii) list `compendium` WHOLE in ONE COMMIT OF ITS OWN whose message says TEMPORARY, take the pictures on
it and send their sha; (iii) NO long proofs on that tree. WHEN the sha comes: merge the join, replace the temporary
line by the scoped form (`compendium: { pages: { hub, section, entry } }` or what the ground lane's STATE names under
"HOW A VIEW LISTS ITS PAGES"), then the proofs.
Answered to the chair (its point 5): custom content is reached ONLY by the section address `/compendium/custom`
(routes.js:185, `params.section === 'custom'`); its sub-state is the query `?cat=<key>` on it; the old
`/compendium?mode=custom` and `?cat=<key>` redirect there (`legacyCompendiumTarget`; EventComposerDeityField.jsx:116).
No entry address, no store-only page. Hub = no params; section = `params.section`; entry = `params.entry`.

## THE REDS ON THE BASE THAT ARE NOT THIS LANE'S (not chased)

`presumedThings.walker` (one row of Privacy; the joiner re-keys it); `phoneChromeFloor` (rows waiting on the owner's
signing); `voiceMechanics` (two, cured by a lane not yet joined); `architectureFreshness`'s doc counts (the final
tree's); `tests/copy/hallWordsPin.test.jsx` (cured on another lane); the manifest's totality for
`tests/design/siteGrammarSheet.test.js` (another lane's unit).

## FOR THE OWNER

Nothing a visitor sees has changed on this lane yet.

## FOR THE OWNER'S SIGNING

Nothing.

## RESUME PLAN (a successor starts here)

1. Set up (COMMON-FOURTEENTH point 4), `git fetch origin lane/site-page-compendium-2026-12-08` and check it out; read
   this file, the two start files, the seating prompt's points 1 to 10 (the chair re-sends them), GRAMMAR.md, the
   sample (`hub-new.html`, `extra.css`, MEASURES.md, SECOND-PASS.md) and site-ground STATE "HOW A PAGE TAKES THE GROUND".
2. Run `tests/ui/compendiumEntryCensus.test.jsx` (green, 556) and every pin of (d) by name, saying today's figures here.
3. Read the chair's answers to QUESTIONS 1 to 3.
4. THE HUB: red-first arms (a new test: the hub's root is `.sg`, its sheet `sg-sheet`, its body in the devices with no
   inline size, stripe, corner, shadow or fill; the census arm stays green); then the recipe's steps 3 to 6: `WASH_NAMES`
   + `compendium`, `node scripts/generate-wash-outlines.mjs` and `--check`; `VIEW_GROUNDS.compendium = { wash:
   'compendium', width: 'working' }` (decided (f)); `src/styles/compendiumPage.css` from the sample's `extra.css` (rules A,
   B, D and the hub's tail; every selector under `.sg`), with its arm at the END of `tests/design/siteGrammarSheet.test.js`
   under a heading comment "COMPENDIUM"; the hub composed as `hub-new.html` in `CompendiumPanel.jsx` and
   `CompendiumHubGrid`; the sections' frame (Back, path line, `h1`, `cx-search`) in the same push (QUESTION 3).
5. Pictures (start file: one commit under `pictures/`, base beside tip and the fragment mounted, JPEG 70), push, the sha
   to the chair in one line; then the proofs (offPaper, scrollCost, printMeasure, the proof tool base beside tip on the
   Compendium pages and the fixed set; contrast and pageClashCensus by name), STATE, push.
6. Then page 2 (Institutions, `sample section-new.html`) and page 3 (`/compendium/tier-village`, `entry-new.html`), one a push.
