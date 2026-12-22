> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

SITE-PAGE GALLERY 12: THE LISTING'S FORM BUILT (seated 2026-12-15 at 02ffcbe99510; its section below, its RESUME PLAN point 12). Before it: SITE-PAGE GALLERY 10 BUILT (the hubs' form, units (a) to (d); seated 2026-12-15 at 4676aabe3bd4; its section below, its RESUME PLAN point 10). Before it: SITE-PAGE GALLERY 9 BUILT (units (a) to (e); the twenty-first chair, session_019yED1Q88q87QZZumdG6rAK; seated 2026-12-15 at a840e65356f000e3faf1061753d1d4031596950c). Its predecessor: SITE-PAGE GALLERY 8 CLOSED AFTER UNIT 3 (the base, the merge of the join at 997fec6966c6, its gates; the merge pushed on the chair's ruling). The lane's tip at seating: ebcc1c7f68f654f510e8f87dfe89eb0e810c6d04 (2026-12-15)

The lane's old STATE, read as SITE-LANES-COMMON section B says and not rewritten:
`docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md` (SITE-PAGE GALLERY 2 to 7, seventeenth chair).
Start file: `docs/chair/2026-12-14/twentieth/prompts/START-SITE-PAGE-GALLERY-8.txt` on the record at
`04efce86ff2fcb81518988f9de332864520a0360`, sha256 9cc878fa...443ec, matched. The chair: session_01ACmDYYYmz4JBoaSY4q4gBe.

## UNIT 1, THE BASE (06:05 to 06:16 UTC)

- The lane's tip read by name: ebcc1c7f68f6, equal to the seating message; checkout equal.
- The join read by name: `lane/fifth-join-2026-12-13` at 997fec6966c65266c34c8b2279fd423162f2f9c0 (unmoved).
- History deepened to the merge base c9d474ebd5e6 (the fourth join's JOINER 13, 2026-12-08). The lane held 35
  commits the join lacked; the join 1,628 the lane lacked.
- `npm ci` exit 0; the build exit 0.
- THE LANE'S NAMED FILES (the eleven its old STATE names and its commits touch), 153 of 153:
  `tests/design/galleryListGuards.test.jsx` 41, `tests/design/siteGrammarSheet.test.js` 19,
  `tests/components/aboutSplit.test.jsx` 38, `tests/components/galleryListErrorSurface.test.jsx` 10,
  `tests/components/galleryPage.test.jsx` 6, `tests/components/galleryFilterParity.test.jsx` 4,
  `tests/design/galleryFocusOrder.test.jsx` 4, `tests/design/galleryFilterNames.census.test.jsx` 2,
  `tests/ui/gallerySidebarRestore.test.jsx` 2, `tests/lint/economyReadModelCoverage.walker.test.js` 15,
  `tests/lint/lucideTotality.test.js` 12.
- The three gates of the push's hook: `typecheck:ratchet` 0, `typecheck:domain:strict` 0, `lint` 0.

## UNIT 2, THE MERGE

`git merge` of the join's tip 997fec6966c6 into the lane: git's own merge, no rebase, no squash. Three conflicts; every
other file took git's own merge, and the merged tree differs from the join's only in the lane's own files and in the
one re-aimed case below (measured: `git diff --name-only` join..merge minus base..lane = that one file).

### THE TABLE OF CONFLICTS

| file | what met | side kept |
|---|---|---|
| `src/components/GalleryPage.jsx` | the lane's head in the grammar (h1, the line under it, one gold "Forge your own") against the join's PageHeader with its line under the title cut (plain rest 1, unit 3) | THE LANE'S FORM (D (i)); THE JOIN'S WORDS (D (ii)): the line under the title leaves, as the join cut it; the lane did not rule on that line |
| `src/components/gallery/GallerySidebar.jsx` | the lane's folds of tick boxes against the join's door (DOORS 28, U3: "Has patron deity" neither drawn, counted nor sent while the Realm and custom content are closed) | THE LANE'S FORM; THE JOIN'S DOOR CARRIED (D (iii)): the Surface rows drawn and the applied line both ask `galleryFilterWithheld`, read at each render |
| `src/config/pageBackgrounds.js` | the lane's `gallery` outline and the list's ground against the join's `signin` and `create` outlines and their grounds | BOTH: the nine outlines; the generator's check OK at nine |

### THE MEETING'S RED, CURED IN THE LANE'S FORM

`tests/components/doorsCuresGalleryFilters.test.jsx` (the join's, not under the security folder) read the join's
sidebar form: a heading "Filters", a button "Clear" inside the sidebar, every checkbox of the sidebar. On the merged
tree its four cases were red by form, none by a leak. Re-aimed on T-25 point 2 (b)'s four conditions:
1. THE POSITIVE CONTROL in the same file: the two arms that open a door (custom content; the Realm) find "Has patron
   deity" drawn and the clear offered; green.
2. THE PLANT: the Surface rows drawn without the door's question (the withheld row put back): the closed-door case
   "the sidebar does not draw it" reds (1 failed, 3 passed); the plant taken out, `GallerySidebar.jsx` sha256
   34aa38af...8686769 equal.
3. EVERY LINE CHANGED, old beside new (the file is not under the security folder):
   - `import { cleanup, render, screen }` -> `import { cleanup, render, screen, within }`; one import of `GalleryList`
     added beside the sidebar's.
   - `offersClear`: rendered the sidebar and read `heading "Filters"` and `button "Clear"` -> renders the list
     (`GalleryList`, empty, every handler a no-op) and reads `complementary "Filters"` (the lane's `aside`) and
     `button "Clear all"` (the applied line's, drawn only when a filter is counted); its anchor message unchanged.
   - `toggles`: every checkbox of the sidebar -> the checkboxes inside the fold whose summary is "Surface" (in the
     join's form the only checkboxes were those rows; in the lane's every group is tick boxes).
   - A comment of three lines and the list's props (`LIST`) added.
4. NOTHING ELSE MOVED: the doors, the states (`NAMING`, `DEITY_ONLY`), the four cases and every `expect` are as they
   were.

AND ONE ARM OF THE LANE'S OWN (`tests/design/galleryListGuards.test.jsx`, arm 7): while both doors stand closed (the real
doors, no seam), `appliedValues` for a state naming "Has patron deity" and "Has image" prints "Has image" alone. Green;
RED with the door's question taken off the applied line alone (1 failed, 41 passed); taken out, sha256 equal.

## UNIT 3, THE GATES ON THE MERGE

- (i) The build: exit 0 on the merged tree and at the join's tip (a worktree of its own outside the tree).
- (ii) The lane's named files and every file that names the Gallery's files (36 files): on the merged tree 983 cases,
  red only the meeting's (cured above) and the join's own two (below); at the join's tip the same two.
- (iii) `tests/lint` WHOLE: 3,490 cases in 861 files on each tree; red 65 on the merged tree and 65 at the join's tip,
  THE SAME CASES BY NAME, every message equal but three figures:
  - THE LANE'S OWN, CURED: `sourceCitationIntegrity.walker` ARM 2 read 20 new rows on the merged tree against the
    join's 11: nine line citations in the lane's own part 0 records (`part0/SOURCE.md`, `part0/WORDS-F.md`, and
    `tools/wordsTable.mjs` that writes the latter) addressed lines of `GalleryList.jsx` and `AlivenessBadge.jsx` that
    the lane's rebuild took away. Each now reads "at the base, line N" (the same fact): 11, the join's own. (A
    HISTORICAL banner was tried first and reddened the walker's archival-set arm: taken out, not kept.)
  - THE JOIN'S OWN, ITS FIGURE MOVED BY THE LANE'S FILES, NOT A CEILING: `sovereigntyLightingContract.walker`, the
    estate's file count 4,379 at the join, 4,380 merged, against 3,996 (red on both, as the lane's old STATE named it
    standing); `styleShorthandLonghand.walker`, a FLOOR of pairs found, 158 at the join, 159 merged, against 186.
  - The rest, the join's own, not chased: the 65 by name are in this seat's scratch log; one of them,
    `ledgerCitationIntegrity`, fails in any cloud checkout for want of the read-only ledger branch.
- (iii) `tests/design` WHOLE: 457 cases merged (the lane adds files), 414 at the join; red 8 on each, the same
  cases, every message equal (the kill list's radius and shadow, the dossier's devices, the houses' and the people's
  towns, the samples' drift guard): THE JOIN'S OWN.
- (iv) THE SECURITY FOLDER WHOLE (07:03 to 07:51 UTC), 2,897 cases in 863 files on each tree: at the join's tip red 2,
  the join's own two; ON THE MERGED TREE RED 3: the same two AND ONE MORE, green at the join's tip in its whole run.
  That one case alone, three times on each tree: green 3 of 3 on both. By N-141 point 1 (b) IT IS A STOP: THE MERGE IS
  NOT PUSHED. Sent to the chair by a label and a word; its particulars by message alone. Nothing of the case is in
  the lane's files: the merged tree differs from the join's only in the Gallery's own files and the one re-aimed case
  of unit 2.
  THE CHAIR'S WORD ON THE STOP (by message, about 08:03 UTC): the folder whole twice more on each tree, turn about;
  push only if the merged runs show the join's two alone, or the case red on both trees in a whole run. RUN (08:03 to
  09:30 UTC), merged then join each round: ROUND 2, merged red 3 (the two and the case), join red 2; ROUND 3, merged
  red 2, join red 2. IN ALL: the case red in the merged tree's whole run 2 of 3, at the join's 0 of 3; alone 3 of 3
  green on each. ROUND 2 IS RED ON THE MERGED TREE AND GREEN AT THE JOIN: THE STOP STANDS, nothing pushed, sent to the
  chair by a label and a word.
  THE CHAIR'S RULING (by message, about 09:34 UTC; T-49 point 12 (d) (ii), the joiners' rule, one rule for every merged
  tree): such a case is read twice more before it stops a push, its file alone three times (done: 3 of 3 green on each
  tree) and THE FOLDER WHOLE ONCE WITH THE RUNNER HELD TO ONE WORKER (`--maxWorkers=1`, nothing else changed, nothing
  skipped, no time given), on the merged tree with the machine otherwise idle. RUN 09:34 to 10:42 UTC at be32f04d846b:
  2,897 cases, RED 2, THE JOIN'S OWN TWO ALONE. The case's red is its own wait under load: THE MERGE IS PUSHED.
- (v) THE FIRST PAINT, the entry's static closure by `tests/build/vendorPdfLazy.test.js`'s own method, eight files on
  each tree: raw 1,307,895 -> 1,308,038 (+143); gzip 411,429 -> 411,438 (+9); Brotli 344,409 -> 344,369 (-40). The
  masked bytes DIFFER, in the entry chunk alone, in two places, BOTH THE LANE'S PAGE'S OWN: (1) the Gallery list's row
  of `VIEW_GROUNDS` (`gallery: { pages: { list: { wash: 'gallery', width: 'working' } } }`, the lane's line in
  `src/config/pageBackgrounds.js`); (2) one more entry of the lazy preload map (the Gallery's own sheets beside its lazy
  chunk), every later index moved by one. FOR THE ONE SIGNING (the gzip figure rises by 9).

## FOR THE OWNER'S SIGNING

- THE FIRST PAINT AT GALLERY 10's close (unit (d)): raw 1,308,038 -> 1,308,090 (+52), gzip 411,453 -> 411,491 (+38),
  Brotli 344,548 -> 344,441 (-107), against 4676aabe3bd4 built in the same container; cause: the hub's row of
  `VIEW_GROUNDS` in the entry (the hub on the list's ground, ordered by the seating), the one masked difference.

- THE FIRST PAINT AT GALLERY 9's close (unit (e)): gzip 411,438 -> 411,442 (+4), Brotli 344,369 -> 344,604 (+235), raw
  equal; cause: the lazy chunks' hashed names in the entry, the entry masked for them equal.

- THE FIRST PAINT (unit 3 (v)): gzip 411,429 -> 411,438, raw 1,307,895 -> 1,308,038, Brotli 344,409 -> 344,369; cause:
  the Gallery list's ground row and its sheets' preload entry.

## SIGNED BY THE SEAT (N-96)

- GALLERY 10, CHOICES BETWEEN TWO HONEST READINGS (N-96 (b)), each the cheaper the release bar allows, for the chair to
  strike: (1) the hub's "plain link back" is an `a href="/gallery"` (the mesh's own pattern, the grammar's link ink),
  not the list's face-less Button: it needs no inline style, which the seating forbids on the hub; its words and its
  `navigate('gallery')` unchanged; its role moves from button to link (`galleryHubBackLink` re-aimed). (2) "Browse the
  full gallery" keeps its gold face and handler; its size `sm` is dropped to the Button's default, as the list's
  notice buttons stand. (3) "Load more" keeps its `secondary`, `md` and busy state, now inside `.gx-more` in place of
  an inline flex box.
- GALLERY 10, registers counting the file this unit adds (N-96 (a)): `scripts/mutation-coverage-manifest.json`, a
  rationale entry for `tests/design/galleryHubForm.test.jsx` (old: none; new: its red on the parent, 5 of 5, and its
  plant); `scripts/mutation-sweep.sh` number 165, the plant of the re-aimed back-link case re-aimed to the link (old: the
  button's source; new: the link's; executed red, restored, sha256 equal).
- GALLERY 10, the re-aimed cases: `galleryHubBackLink.test.jsx` and the GROUND arm of `galleryListGuards.test.jsx`
  (unit (b) above: old, new and the cause), signed in the seating.

- GALLERY 9: `tests/components/galleryPage.test.jsx`, the dismiss case: old `toBe('×')`, new `toBe('Dismiss')`,
  its title and comment with it; cause: the ruled word (T-45 point 2 (d)).

- `tests/components/doorsCuresGalleryFilters.test.jsx`: the two helpers re-aimed to the lane's form (above); the
  chair's read is owed (T-25 point 2 (b) (3)).
- The nine citations of the lane's part 0 records (above): old "`GalleryList.jsx:217`", new "`GalleryList.jsx` at
  the base, line 217", and so for each; the cause, the gate's own remedy.

## WORDS A VISITOR READS, CHANGED BY THE MERGE (for OLD-NEW.md at unit 6)

- Under the Gallery's title: "Settlements other DMs have shared. Click a tile to read its dossier." -> (gone), the
  join's own cut (plain rest 1, unit 3), carried into the lane's head.

## SITE-PAGE GALLERY 9 (from 15:30 UTC on 2026-12-15)

Seating message held; it stands in `docs/chair/2026-12-15/twenty-first/seats/` on the record. Start file
`prompts/START-SUCCESSOR.txt` on the record at `74061a471d77`, sha256 53f5e946...6647f2, matched; by it
`START-SITE-PAGE-GALLERY-8.txt` and `SITE-LANES-COMMON.txt` bind this seat. THE ORDER OF WORK IS THE SEATING
MESSAGE'S POINT 5: the RESUME PLAN's point 4 (a) to (e) below; the strict pass's unit D is NOT this seat's (the chair
seats it when the page's look stands joined), and no word moves but the one ruled ("Dismiss").

### UNIT (a), THE BASE (15:30 to 15:45 UTC)

- The lane's tip read by name: a840e65356f0, equal to the seating message; checkout equal.
- `npm ci` exit 0. The three gates of the push's hook through `scripts/gate-tail.sh`: `typecheck:ratchet` 0,
  `typecheck:domain:strict` 0, `lint` 0.
- The predecessor's base figures taken by name (N-96 (d)): unit 3 above (lint 65 and design 8, the join's own;
  the security folder's two, the join's own; the first paint's figures). Files a unit touches are run before it
  changes them.

### UNIT (b), THE ROADMAP'S ROWS (4.F1, with 7.1's decided column), measured on the lane's tip

| row | the roadmap's line | on this page |
|---|---|---|
| Add 1 | one line of the filters applied, with "Clear all" | BUILT ("Filters: <values>" and "Clear all", RULED-1 G6); a value is taken off by its own tick box in its fold, not by a control on the line |
| Add 2 | while nothing is public, one line saying so, and the founding worlds as the first plates | NOT BUILT: the empty state prints today's line ("A shared dossier gets its own page that anyone can find.") with "Dismiss" and "Forge your own". Needs a word ("No public dossiers yet.", a key no component prints) and a function (Create's founding worlds): the old lane's Q4, page 2. PROPOSAL, NOT BUILT |
| Take out 1 | filters at once, 41 down to headings that open | BUILT: six folds (Size, Terrain, Magic, Culture, Prosperity, Surface; "Yours" a seventh when signed in), each open on load only when it holds an applied value; a ceiling on values shown at once (`galleryListGuards`, only falls). Six, not the roadmap's five: the lane's ruled groups |
| Take out 2 | the hubs' second header and their differing link back | NOT BUILT: the hubs (`GalleryHubPage.jsx`) keep their old form; the old lane's page 3, its form accepted (old STATE, HUBS), never begun. Form only, no new word: buildable on the chair's word |
| Take out 3 | body text of 11 px | unit (c) |
| Take out 4 | the date and the second vote count on each card | BUILT: no date on the card; the count printed once, in the vote control |
| Words | the small capitals "FROM THE COMMUNITY" | BUILT (cut) |
| Words | one name for a filter value and Create's | BUILT (Terrain and Culture read Create's words; `galleryFilterNames.census`) |
| Words | the maker named on the card (item 14) | NOT BUILT: of what a page shows of a person; not this lane's |
| Words | "Settlements" ending 13 of 14 hub links under "More collections" | NOT BUILT: a word change on the hubs; PROPOSAL, NOT BUILT |
| Ruled | the invitation's dismiss prints "Dismiss" | BUILT in this unit (below) |

THE RULED ROW, BUILT. `GalleryList.jsx`: the empty state's dismiss was `IconButton` drawing the cross alone; it is now
the shared `Button` in the applied line's quiet link form (`LINK`, the page's own: no fill, no edge, underlined, the
size of the line it stands in), printing "Dismiss"; its spoken name "Dismiss the gallery invitation" (aria-label and
tip) unchanged by one letter; handler, condition and place unchanged. The file no longer imports `IconButton`.
RED FIRST: `tests/components/galleryPage.test.jsx`, its dismiss case re-aimed from the cross to the word: red on the
base ("expected '×' to be 'Dismiss'", 1 failed, 5 passed), green with the cure (6 passed). The page's files by
name (`galleryPage`, `galleryListGuards`, `galleryFocusOrder`, `aboutSplit`, `doorsCuresGalleryFilters`,
`galleryPageErrorBoundary`, `guidanceOrigin.walker`, `lucideTotality`): 128 passed. The one security case that mounts
the page, by name, before and after: 3 passed each.
THE TWO PROPOSALS (Add 2; the hubs' links), each old beside new, went to the chair by message; NOT BUILT.

### UNIT (c), THE FLOOR OF WRITING (14 px), MEASURED FIRST: NOTHING OF THE PAGE'S OWN FILES TO RAISE

Measured on the lane's tip served by the configured dev server (mock backend, the proof tool's six listings), every
visible text run inside `main`, every fold opened, at 1,440 and 390, in four states (listed; a filter applied; the
empty gallery; filtered to nothing). Runs under 14 px:

| width | state | runs | under 14 | sizes and what they are | set by |
|---|---|---|---|---|---|
| 1,440 | listed / applied | 129 / 132 | 13 / 13 | 11 px x12: each card's vote count and "Share"; 12 px x1: the head's "Forge your own" | `Button` (primitives): its sizes sm 11, md 12 |
| 1,440 | empty / filtered nothing | 54 / 56 | 2 / 2 | 12 px: "Forge your own" (the head's and the notice's) | `Button` (primitives) |
| 390 | listed / applied | 130 / 133 | 19 / 19 | 12 px: the buttons above and the six fold heads ("Size" ... "Surface") | `Button` (primitives; the phone floor 12) and `siteGrammar.css` (`.sg-filters summary` at the phone, 12) |
| 390 | empty / filtered nothing | 55 / 57 | 8 / 8 | 12 px: "Forge your own" and the six fold heads | the same two |

EVERY RUN UNDER THE FLOOR IS SET BY A SHARED PART: the `Button` primitive (no size of it reaches 14: xs 11, sm 12,
md 13; the phone floor 12) and the site grammar's sheet (`siteGrammar.css`, the group label's phone rule, shared by
every site page). LISTED FOR THE CHAIR, NOT OPENED (SITE-LANES-COMMON F). The page's own files set no run under 14
("Dismiss" and "Clear all" inherit the line's 14 or more). NO PRODUCT FILE CHANGED IN THIS UNIT. At 390 nothing scrolls
sideways (the document's width 390 on the list and on a hub).

THE HUBS (`/gallery/tier/town` measured): 116 runs under 14 at 390 and 116 at 1,440 (10, 11 and 12 px: the back link,
the blurb, the count, every card's facts, date and figures), set inline by `GalleryHubPage.jsx` and `GalleryCard.jsx`,
which are not among this lane's eight files: the hubs' rebuild (the old lane's page 3, row Take out 2 of unit (b))
would carry them. LISTED, NOT BUILT.

### UNIT (d), PICTURES AND OLD-NEW.md

Two pictures of the new form (`pictures/`, beside this STATE), taken on the configured dev server with the mock
backend, the site's faces (Nunito, Lora) asserted loaded before each shot, each looked at: the empty gallery at 1,440
("Dismiss" printed on the line, underlined, no box) and a filter applied at 390 (the applied line and "Clear all"
above the count; one fold open on its value). Seen and named: a full-page capture lays the sticky footer (and on a
phone the sticky bar) over the page, an artifact of the capture (the footer measured scrolled: top 1,815, below the
last card at 1,524); a desk card whose foot is one word too wide puts "Share" on a second line beside a card that
does not (the Button primitive's sizes; listed, not opened). No rule, band or box of the page's own runs to the
paper's edge. `OLD-NEW.md` beside this STATE: the words old beside new (its first row the line under the title, cut
at the merge by the join's words) and what the old page did that the new one does not. None goes to the owner.

### UNIT (e), THE CLOSE

- `tests/lint` WHOLE at this tip: 3,490 cases in 241 files, RED 65, the join's own figure. None is the Gallery's: the
  raw-button and the economy readers' rows that move are `src/components/new/tabs/institutionsHelpers.js` (the join's);
  `sourceCitationIntegrity` reads 11 rows, the join's own (GALLERY 8 cured the lane's nine); `styleShorthandLonghand`
  159, GALLERY 8's merged figure; `sovereigntyLightingContract` as GALLERY 8 named it. The rest the join's own, not
  chased.
- `tests/design` WHOLE: 457 cases, RED 8, the same five files GALLERY 8 named as the join's own (the kill list, the
  dossier's devices, the houses' and the people's towns, the samples' drift guard).
- THE FIRST PAINT, `tests/build/vendorPdfLazy.test.js`'s own method (`VERIFY_DIST=1`), at this tip and at a840e65356f0
  built in a worktree of its own: raw 1,308,038 -> 1,308,038 (equal); gzip 411,438 -> 411,442 (+4); Brotli 344,369 ->
  344,604 (+235). CAUSE, MEASURED: the eight files of the closure are byte-equal but the entry (`index-*.js`), and the
  entry MASKED FOR THE LAZY CHUNKS' HASHED NAMES IS EQUAL (the same 495,411 bytes); the lazy chunks' names moved with
  this lane's change and their new random letters compress differently. No content of the first paint moved. FOR THE
  ONE SIGNING (below).
- `tests/security`: no line changed by this seat; the one case that mounts the page, by name, 3 of 3 before and after
  unit (b).

### FOR THE JOINER (the meeting rule of T-45; the page's eight files)

What each other lane of the look changed in this lane's eight files, from where it meets the join's tip 997fec6966c6
(or its own merge base with it), read at the tips fetched between 15:48 and 16:12 UTC:

| lane (tip) | file | what it did | at the join |
|---|---|---|---|
| `lane/look-site-2026-12-14` (b0ea45552db5) | `GallerySidebar.jsx` | the old form's filter chips: no gold fill when pressed, `galleryChipFace` | THIS LANE'S FORM HAS NO CHIPS (tick boxes in folds): nothing to build again; `GalleryFilterShell.jsx` is not this lane's |
| `lane/look-site-2026-12-14` | `GalleryTopbar.jsx` | the default `GalleryTopbar`'s count strip square and flat (`borderRadius: 0`, `boxShadow: 'none'`) | BUILD AGAIN: this lane keeps the default export (the Maps and Campaigns tabs mount it); the four lines go into it as they are |
| `lane/fifth-join-c-2026-12-15`, `lane/dossier-ground-2026-12-14`, `lane/draft-actions-2026-12-15` | `pageBackgrounds.js` | the settlement's page on the wash (the dossier's ground) | BOTH SIDES: every outline and row kept beside the Gallery's `list` row |
| `lane/fifth-join-d-2026-12-15`, `lane/site-page-create-first-2026-12-08`, `lane/site-page-pricing-2026-12-08`, `lane/site-page-compendium-2026-12-08` | `pageBackgrounds.js` | Create's first screen, the plans' page and the Compendium's pages on the wash (names and rows) | BOTH SIDES, as GALLERY 8's merge did at nine outlines; the generator's check run after |
| `lane/look-panels-2026-12-14`, `lane/look-panels-b-2026-12-15`, `lane/fifth-join-2026-12-13`, `lane/site-page-landing-2026-12-08` | none of the eight | | |

The shared `IconButton.jsx` (LOOK PANELS 4, P4-1) prints a word outside the map; this lane's dismiss no longer uses it,
so the two meet in no file.

### AFTER THE CLOSE: THE CHAIR'S RULING OF 15:59 UTC (by message; received 16:16 UTC)

(1) P2 BUILT AS PROPOSED, (2) P1 ON ONE PROOF, (3) the hubs' form named for a successor, (4) the order P2 then P1.

P2, BUILT: on a hub, under "More collections", each link prints the value alone (`GalleryHubPage.jsx`: the hub's
title with a trailing " Settlements" taken off at the link only): old "Town Settlements", "River Settlements" and their
like, new "Town", "River"; "Settlements at War", "The Most Alive Worlds" and each hub's own title (the h1, the sitemap,
the head) unchanged. RED FIRST: `tests/components/gallery/galleryHubPage.test.jsx`, its crawl-mesh case gains the
words (red on the base: "expected [ 'Plains Settlements', ... ] to include 'Town'"; green after). The hub's files by
name (`galleryHubPage`, `galleryHubBackLink`, `smallestSizeOneWord`, `galleryHubs`, `errorCopyBaseline`): 21 passed.
No security case mounts the hub.

P1, ITS PROOF FIRST, THEN BUILT. THE PROOF: `tests/components/shareToGalleryPublicWords.test.jsx` (new) renders the
share-to-gallery dialog as a DM meets it, never yet published: made canon, it reads "Public dossiers appear in the
gallery." and "publicly visible on the gallery page"; not yet canon, "before sharing the dossier publicly."; 2 passed.
Its plant ("Public dossiers" written "Dossiers" in `ShareToGallery.jsx`): red (1 failed, 1 passed); taken out, the
file's sha256 acb543cf36ff25ec... equal. THEN P1: the empty Gallery's one line (`GalleryList.jsx`), old "A shared
dossier gets its own page that anyone can find." (`gallery.emptyBody`), new "No public dossiers yet."
(`gallery.emptyTitle`, the product's own string); "Dismiss" and "Forge your own" stay; the line stays dismissible as
before. RED FIRST: `galleryPage.test.jsx`'s empty case reads the new line and not the old (red on the base, green
after). RE-AIMED (N-96 (a)): `tests/components/galleryListErrorSurface.test.jsx`, its empty-panel anchor and its two
negatives read `emptyTitle` in place of `emptyBody` (the same fact: the empty notice is drawn, or is not during an
error). By name, 133 passed (the page's files, the proof, `appVoice.walker`, `guidanceOrigin.walker`, the one
security case that mounts the page). NOTED, NOT CHANGED: `src/domain/display/guidanceRegistry.js` (not this lane's)
still names `gallery.emptyBody` as the body of the dismissible `gallery_empty_invitation`; its walker is green.

THE HUBS' FORM, FOR A SUCCESSOR (the chair's point 3). THE ACCEPTED FORM is written in the old STATE,
`docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md`, section "HUBS (the chair's point 4)", lines 67 to 85
(the three-line proposal, lines 79 to 85), accepted at line 270 ("THE HUBS: the three-line proposal above (HUBS) is
ACCEPTED as this lane's page 3, a later seat's"). WHAT IT CHANGES ON A HUB (`GalleryHubPage.jsx`, `GalleryCard.jsx`):
the hub becomes the list's sheet (`.sg`) without the search, the switch and the filters; the ghost "Back to gallery"
and the hub's own second head give way to the grammar's head (h1, the blurb as the line under it); the cards become
the list's own card (`GalleryListCard`); "More collections" becomes a rubric head over a ruled list of links (device
12, `sg-roll`); the notice, empty and unknown-hub lines take the notice device (13), "Browse the full gallery" its one
way onward; Load more plain; the hub takes the outline `gallery` at the working width through `pages: { hub: ... }` in
`pageBackgrounds.js`; the hub's words unchanged (P2 above stands); its writing then stands at 14 px and over. THE CASES
THAT PIN THE OLD FORM: `tests/design/galleryHubBackLink.test.jsx` (the back link's form); `tests/design/
galleryListGuards.test.jsx`, its GROUND arm (a hub keeps today's ground, field for field); `tests/components/gallery/
galleryHubPage.test.jsx` (the heading, the mesh as a nav with 14 anchors); `tests/copy/smallestSizeOneWord.test.jsx`
(the hub titles); `tests/components/aboutSplit.test.jsx` (N4, the shared page header on the facet hub, a source
negative). Read each before the build.

## SITE-PAGE GALLERY 10 (from 16:50 UTC on 2026-12-15; the twenty-first chair, session_019yED1Q88q87QZZumdG6rAK)

Seating message held; it stands in `docs/chair/2026-12-15/twenty-first/seats/` on the record. Start file
`prompts/START-SUCCESSOR.txt` on the record at `15b84bfc42d0`, sha256 53f5e946...6647f2, matched; by it
`START-SITE-PAGE-GALLERY-8.txt`, `SITE-LANES-COMMON.txt` and `LOOK-ALL-COMMON.txt` bind this seat. THE UNIT IS THE HUBS'
FORM (RESUME PLAN point 9), in the seating message's order: (a) the base, (b) the hubs' form, (c) pictures and
OLD-NEW.md, (d) the close.

### UNIT (a), THE BASE (16:50 to 17:02 UTC)

- The lane's tip read by name: 4676aabe3bd4, equal to the seating message; checkout equal.
- `npm ci` exit 0. The three gates of the push's hook through `scripts/gate-tail.sh`: `typecheck:ratchet` 0,
  `typecheck:domain:strict` 0, `lint` 0.
- The predecessor's base figures taken by name (N-96 (d)): GALLERY 8's unit 3 and GALLERY 9's unit (e) above (lint 65
  and design 8, the join's own; the security folder's two, the join's own; the first paint's figures).
- THE FILES UNIT (b) TOUCHES OR THAT READ THE HUB, by name at the base: `galleryHubPage`, `galleryHubBackLink`,
  `galleryListGuards`, `smallestSizeOneWord`, `aboutSplit`, `viewPages`, `viewGrounds`, `pageBackgrounds`,
  `errorCopyBaseline`, `galleryHubs`, `washOutlines`, `galleryPage`: 12 files, 464 of 464 passed. No case under
  `tests/security` names or mounts the hub (searched by the hub's file, its routes and `galleryHubs`).

### UNIT (b), THE HUBS' FORM (17:02 to 17:12 UTC)

BUILT AS WRITTEN (old STATE, HUBS, lines 67 to 85, accepted at 270), in `GalleryHubPage.jsx`, with one rule in
`galleryPage.css` and one row in `pageBackgrounds.js`:
- the hub is the grammar's sheet (`.sg > .sg-sheet`, the sheets GalleryPage already loads) without the search, the
  switch and the folds;
- ONE plain link back above the title: an `a` to `/gallery` printing `gallery.backToList` ("Back to gallery") as
  before, its click the same `navigate('gallery')` (a real href for crawlers, as the mesh's links); its one rule
  `.sg .gx-back` (14 px, Nunito);
- the grammar's head: the h1 the hub's title, the blurb as `.sg-deck`; the count as `.gx-count` ("N settlement(s)",
  unchanged);
- each listing drawn by the list's own card (`GalleryListCard`) in the list's columns (`.gx-results .sg-cards`), keyed
  and handled as before (`openDossier`, `voteOn`, `voteBusyId`); the results block mounted only when it holds a card
  or Load more, so an empty hub's notice meets the rule and its own hairline stands for it (seen doubled in the first
  picture; cured before the push);
- "More collections" a rubric head (`.sg-roll-group`) over a ruled list of links (`ul.sg-roll`), after the grammar's
  rule; the nav's spoken name and P2's words unchanged; 14 links;
- loading ("Opening the settlement archive..."), failed (the alert, `errors.galleryLoadFail`), empty ("No public
  settlements here yet. Share one to found this collection.") and not found ("That gallery collection does not
  exist." with "Browse the full gallery", gold, the one way onward) in the notice's form (`.sg-notice`), every word
  unchanged by one letter; the vote's live region the same persistent node, `sr-only` idle and `.sg-notice` when set;
- Load more plain (`.gx-more`, the same Button, handler and busy state);
- the hub on the Gallery's outline at the working width: `VIEW_GROUNDS.gallery.pages.hub` (the frame keeps today's
  ground);
- no size, colour or spacing set inline by the hub's file (no `style=`, no theme import).
THE GUARANTEE HOLDS: a hub's card prints of a listing exactly what the list's card prints (proved by text equality in
the new case); the fetch, the vote's handler and the routes are unchanged. `GalleryCard.jsx` IS LEFT WITH NO CALLER:
the file stays where it is. `GALLERY_RESPONSIVE_CSS` keeps its two other callers (Maps, the dossier).

RED FIRST: `tests/design/galleryHubForm.test.jsx` (new, five cases: the sheet, the link back above the title and the
head; the list's card and the guarantee; the mesh's form; the notices; the hub's source sets nothing inline, mounts
no old card and no shared page header): RED ON THE BASE 5 of 5 by form; green after. THE PLANTS: (1) an inline
`style={{ fontSize: 12 }}` on the link back: the source case red; (2) the `hub` row taken out of `pageBackgrounds.js`:
the re-aimed GROUND arm red (its ten hub keys). Both taken out; `GalleryHubPage.jsx` and `pageBackgrounds.js` sha256
equal (`sha256sum -c`: OK, OK).

THE CASES THAT PINNED THE OLD FORM (signed by the chair in the seating, N-96):
- `tests/design/galleryHubBackLink.test.jsx`: pinned a button "Back to gallery" with no arrow sign; RE-AIMED to the
  link: role link, its words, its one printing, its place above the h1, no arrow sign. Nothing loosened.
- `tests/design/galleryListGuards.test.jsx`, the GROUND arm alone: pinned a hub on today's ground field for field;
  RE-AIMED: a hub stands on the list's ground (wash `gallery`, working, the base painting's seven fields equal), the
  frame and the players' link still today's field for field, and a case that a frame is among those pages. Its title
  and head comment say so.
- `tests/components/gallery/galleryHubPage.test.jsx`: NOT CHANGED; its five cases (the heading, the blurb, the cards,
  the 14 anchors and P2's words, the locked queries, the vote's sign-in notice, the not-found, the paging) green on
  the new form as written.
- `tests/copy/smallestSizeOneWord.test.jsx`: NOT CHANGED; it reads the hubs' titles from `GALLERY_HUBS`, whose words
  do not move; green.
- `tests/components/aboutSplit.test.jsx` (the seating's N4): NOT CHANGED. It names no hub file: its Gallery arm walks
  the list's files from `GalleryList.jsx` and guards that no shared page header (`primitives/PageHeader`) is imported
  or rendered there. The hub's own new case carries the same source negative for the hub's file, so the hub is now
  guarded where it was not; green.
- `tests/lint/errorCopyBaseline.test.js`: not changed; green.

BY NAME AFTER (17 files: the base's twelve, the new case, `siteGrammarSheet`, `prerenderRoutes`, `sitemap`,
`doorsCuresSearchLines`): 512 passed, 7 skipped (the build-only arms, skipped without a build as at the base), none
red. `tests/security`: no line changed; no security case names or mounts the hub.

THE FLOOR OF WRITING ON THE HUB, measured on the configured dev server (mock backend, the proof tool's six listings;
an empty hub answered with no rows), every visible text run inside `.sg`, faces asserted loaded:

| state | width | runs | under 14 | what they are | set by |
|---|---|---|---|---|---|
| listed | 1,440 | 99 | 12 | 11 px: each card's vote count and "Share" (6 each) | `Button` (primitives), as on the list |
| listed | 390 | 99 | 13 | 12 px: the same twelve and "More collections" | `Button`; `siteGrammar.css` (`.sg-roll-group` phone rule, 12) |
| empty | 1,440 | 19 | 0 | | |
| empty | 390 | 19 | 1 | 12 px: "More collections" | `siteGrammar.css` |

At the base the hub held 116 runs under 14 at each width, set inline by the hub and `GalleryCard.jsx`: NONE OF THE
HUB'S OWN REMAINS. The shared runs are listed, not opened. Nothing scrolls sideways at 390 (the document 390 wide in
both states); the hub's wrapper carries `data-wash="gallery"` and `data-sheet="working"`.

WORDS: none changed. "More collections" is drawn in capitals by the grammar's label voice as the old inline style drew
it.

### UNIT (c), PICTURES AND OLD-NEW.md (17:12 to 17:16 UTC)

Four pictures of the hub's new form (`pictures/hub-listed-1440.png`, `hub-listed-390.png`, `hub-empty-1440.png`,
`hub-empty-390.png`), taken on the configured dev server (mock backend; an empty hub answered with no rows), the site's
faces (Nunito, Lora) asserted loaded before each shot, each looked at. Seen and named: on the first capture the empty
hub drew two hairlines (the notice's and the rule's), CURED in unit (b) before its push; the footer and the phone's bar
laid over the page are the full-page capture's artifact; the mock answers every hub with the same six listings. None
goes to the owner. `OLD-NEW.md`: the hub's rows (what changes for a person, part by part; what the old hub did that the
new one does not: the date and the second count on each card, the list's own cut). No word moved.

### UNIT (d), THE CLOSE (17:19 to 17:42 UTC)

- `tests/lint` WHOLE at this tip (before the two cures below): 3,490 cases in 241 files, RED 65, the join's own figure.
  TWO OF ITS RED CASES HELD A ROW OF THIS UNIT'S NEW FILE, CURED IN THE CLOSE'S COMMIT: `negativeAssertionAnchor.walker`
  (four source negatives of `galleryHubForm.test.jsx` unanchored: each now carries a one-line `// anchored:` marker
  naming its positive in the same source) and `mutationCoverageManifest` (the new file had no entry: a rationale entry
  added, naming its red on the parent and its plant). Both cases stay red on the join's own rows (the security folder's
  served-record files; `simulationDrawerPresentation`, `dossierFrameSwitch`) and name no file of this lane; run by name
  after the cure, my file is in neither message. The rest the join's own, not chased: `styleShorthandLonghand` 159 and
  `sourceCitationIntegrity` 11 rows as GALLERY 9 read them; `rawButtonBaseline`'s moved rows are
  `src/components/new/tabs/ServicesTab.jsx` and `src/data/rumors/rumorLines.js` (the join's);
  `sovereigntyLightingContract`'s estate file count reads 4,382 (4,380 at GALLERY 8's merge; one more for each test file
  GALLERY 9 and this seat add), red against 3,996 on the join at its own figure, not a ceiling of this lane's.
- `tests/design` WHOLE: 463 cases (457 and the six this unit adds), RED 8, the same five files as the join's own (the
  kill list, the dossier's devices, the houses' and the people's towns, the samples' drift guard); none names the
  Gallery.
- THE SWEEP'S PLANT FOR THE RE-AIMED BACK-LINK CASE (`scripts/mutation-sweep.sh`, number 165): its pattern read the old
  button's source and would have planted nothing; re-aimed to the link (it writes "← Full gallery" into the link back).
  EXECUTED: planted, `galleryHubBackLink` red (1 failed); restored, sha256 of `GalleryHubPage.jsx` equal; clean, green.
- THE FIRST PAINT, the entry's static closure by `tests/build/vendorPdfLazy.test.js`'s own method, eight files on each
  tree, this tip against GALLERY 9's close 4676aabe3bd4 built in a worktree of its own: raw 1,308,038 -> 1,308,090
  (+52); gzip 411,453 -> 411,491 (+38); Brotli 344,548 -> 344,441 (-107). CAUSE, MEASURED: seven files byte-equal; the
  entry 495,411 -> 495,463, and the entry masked for the lazy chunks' hashed names differs in ONE place, the hub's row of
  `VIEW_GROUNDS` (`hub:Object.freeze({wash:"gallery",width:"working"})`), 52 bytes. FOR THE ONE SIGNING (below). (This
  container's gzip of 4676aabe reads 411,453 where GALLERY 9's read 411,442: the same raw bytes, the lazy names'
  letters differing between builds.)
- `tests/security`: no line changed by this seat; no security case names or mounts the hub.
- FOR THE JOINER, read again at the day's tips (17:20 UTC) with the hub's two files added to the page's eight:
  NO OTHER LANE CHANGED `GalleryHubPage.jsx` OR `GalleryCard.jsx`. The rest as GALLERY 9's table reads: `look-site`
  (b0ea45552db5) changed `GallerySidebar.jsx` (the old chips: nothing to build again) and `GalleryTopbar.jsx` (BUILD
  AGAIN: the default topbar's count strip square and flat); `fifth-join-c` (727aff9f828f), `dossier-ground`
  (cafdc61adf94), `draft-actions` (32786caff531), `fifth-join-d` (241a76c762f6), `site-page-create-first`
  (fb8f98777e9e), `site-page-pricing` (271e70258217) and `site-page-compendium` (ad70e15f3e00) changed
  `pageBackgrounds.js` (their own pages' rows): BOTH SIDES, and THE GALLERY'S ENTRY NOW HOLDS `list` AND `hub`;
  `fifth-join` (395ab804fee0), `join-wait` (5c68fba8423f), `look-panels` (c22af7a7573c), `look-panels-b`
  (ccdcb8912f2a), `site-page-landing` (371316b3089c): none of the files. `frame-words` and `next-steps` were not on
  the remote at 17:20 UTC. `fifth-join-d` does not yet hold this lane (its Gallery merge stood on a local ref, X-3).

## SITE-PAGE GALLERY 11 (from 18:04 UTC on 2026-12-15; the twenty-first chair, session_019yED1Q88q87QZZumdG6rAK; SECURITY CLASS)

Seating message held; it stands in `docs/chair/2026-12-15/twenty-first/seats/` on the record. Start file
`prompts/START-SUCCESSOR.txt` on the record at `15b84bfc42d0`, sha256 53f5e946...6647f2, matched; by it
`START-SITE-PAGE-GALLERY-8.txt`, `SITE-LANES-COMMON.txt` and `LOOK-ALL-COMMON.txt` bind this seat. THE UNITS are the
four things the chair found on its joined build at 17:39 UTC with the owner, in this order: (a) the base; (b) the
fold's mark; (c) the count's word for one; (d) the card's 'Share' prints 'Copy link' and stays in the foot row;
(e) the vote on a card, one up triangle and the figure (the chair's to strike: the record is read before it);
(f) the visitor's page of one settlement, NOT ORDERED (no file of it opened until an X entry names this seat);
(g) the close.

### UNIT (a), THE BASE (18:04 to 18:09 UTC)

- The lane's tip read by name: eee66a9b97a6, equal to the seating message; checkout equal.
- `npm ci` exit 0. The three gates of the push's hook through `scripts/gate-tail.sh`: `typecheck:ratchet` 0 (167 of
  ceiling 167), `typecheck:domain:strict` 0 (1,113 of ceiling 1,113), `lint` 0.
- The predecessor's base figures taken by name (N-96 (d)): GALLERY 10's unit (d) above (lint 65 and design 8, the
  join's own; the security folder: no case names or mounts the Gallery's list or hub; the first paint's figures).

### UNIT (b), THE FOLD'S MARK (18:09 to 18:15 UTC; corrected from the commit times: the first labels were not read from `date -u`)

MEASURED: the list's seven folds of filters (`GallerySidebar.jsx`, `Fold`) are native folds whose summary the grammar
draws as a list item (`siteGrammar.css`, `.sg .sg-filters summary { display: list-item }`), so the browser drew its own
sideways marker. The phone's 'Filters' fold (mounted only at 900 px and under) is a plain button with `list-style:
none` and the webkit marker hidden: IT DRAWS NO MARKER, read in the browser; nothing to do there. `.sg-filters` is drawn
by the Gallery alone, but `siteGrammar.css` is a shared sheet: NOT OPENED.

BUILT in the page's own sheet (`galleryPage.css`, loaded after the grammar's, so its rule outranks): THE SAME TWO GLYPHS
IN THE PAGE'S OWN SHEET (the kit's rule could not be shared without loading `organicDevices.css` on the list and
classing the folds as the dossier's, whose padding and rule would come with them): `.sg .sg-filters summary` a flex row,
`list-style: none`, the webkit marker hidden; `::after` '▾' folded, `details[open] > summary::after` '▴' open, in
Nunito and the secondary ink. THE MARK STANDS AT THE ROW'S RIGHT END (chosen: the column of folds reads as one ruled
list, and the marks line up at the column's edge as the section heads' do across the dossier; today's left place was
the browser's list marker). No word moved.

RED FIRST: `tests/design/galleryFoldMark.test.jsx` (new, six cases: the kit's pair read; the browser's marker not drawn
and the mark at the right end; folded '▾', open '▴', equal to the kit's and no sideways triangle in the sheet; the
page's sheet loaded after the grammar's; the phone's fold draws no marker; the folds mounted, Size open on an applied
value and Terrain folded, each meeting its rule's selector): RED ON THE BASE 2 of 6; green after. THE PLANT: the open
rule's mark set to '▸': 1 red; restored, `galleryPage.css` sha256 equal (`sha256sum -c`: OK).
READ IN A REAL BROWSER (the container's chromium, a scratch page holding the two sheets and the folds' markup, at 1,440
and 390): folded summary `::after` "▾", open "▴", display flex, list-style none; the phone fold's summary inline-flex,
no `::after`, no marker.
BY NAME AFTER: `galleryFoldMark`, `siteGrammarSheet`, `galleryListGuards`: 68 passed, 2 skipped (build-only), none
red. `mutationCoverageManifest`: the new file's rationale entry added (`scripts/mutation-coverage-manifest.json`); the
case's remaining red rows are the join's own (the security folder's served-record files), as at GALLERY 10's close.
`negativeAssertionAnchor.walker`: the new file is not in its message (its reds the join's own two files).
`tests/security`: no line changed.

### UNIT (c), THE COUNT'S WORD FOR ONE (18:15 to 18:21 UTC; corrected from the commit times)

MEASURED: the card's foot printed `{formatNumber(n)} views` and `{formatNumber(n)} comments` INLINE in
`GalleryListCard.jsx`, in no shared helper; a hub draws the same card (GALLERY 10), so one place holds both. The vote's
count reads through `voteCountLabel` (galleryUtils), which already says '1 vote': not touched. No test pinned the two
strings (searched across the Gallery's and the copy folder's cases).
BUILT: a local `counted(value, one, many)` in the card, on the figure as printed (`formatNumber`): '1' takes the word for
one, every other figure its word as before.
WORDS, OLD BESIDE NEW (FOR THE OWNER'S VETO): "1 views" -> "1 view"; "1 comments" -> "1 comment". Every other count
unchanged. No pin moved (none held the strings).
RED FIRST: `tests/design/galleryCardCountWord.test.jsx` (new, four cases: one view and one comment; 0, missing, 12 and
1,200 as before; the vote's spoken name 'Upvote (1 vote)' unchanged; a hub imports this card): RED ON THE BASE 1 of 4;
green after. THE PLANT: the views' word for one put back to 'views': 1 red; restored, `GalleryListCard.jsx` sha256
equal (OK).
BY NAME AFTER (10 files: the new case, `galleryPage`, `galleryHubPage`, `galleryHubForm`, `galleryListGuards`,
`galleryFocusOrder`, `aboutSplit`, `galleryCountWords`, `errorCopyBaseline`, `guidanceOrigin.walker`): 130 of 130.
Manifest: one rationale row for the new file. `tests/security`: no line changed.

### UNIT (d), THE CARD'S 'Copy link' (18:21 to 18:31 UTC)

MEASURED in a real browser on the configured server (:5174, `stubGalleryBackend`'s six listings; the container's
chromium through a scratch config, never committed), every card's foot row: ON THE LIST AT 1,440 the foot is 282 px
and its four controls need about 285 px, so 'Share' dropped to a line of its own on 5 of 6 cards; the hub's card at
1,440 (418 px) and both at 390 (308 px) held one row. With the words 'Copy link' (66 px at the small button's padding)
the list at 1,440 broke on 6 of 6 and both pages at 390 on 5 of 6. Candidates tried in the browser before any was
written: the foot kept to one row with a 12 px gap alone still ran 9 px past the list's card at 1,440; with 'Copy
link' drawn as a word (no inline padding) every card of both pages at both widths held one row.
BUILT: `GalleryListCard.jsx` prints 'Copy link' (after the press 'Copied', as before); its spoken name is its words
(the control has no `aria-label`); the caller's style `AS_WORD` (`paddingInline: 0`, Button's documented override, as
`BARE` above it) draws it as a word, its height (the primitive's 32 px small size), handler and title unchanged.
`galleryPage.css`: the card's foot `flex-wrap: nowrap`, its gap 8 px by 12 px (was 8 by 16), and its two controls
`flex: none`, so a count's words may break under its figure before anything leaves the row (the case below holds that
they do not at the measured counts).
WORDS, OLD BESIDE NEW (FOR THE OWNER'S VETO): the card's 'Share' -> 'Copy link' (its spoken name 'Share' -> 'Copy
link'). After the press: 'Copied', unchanged. No pin moved (none held the word).
CHOSEN, FOR THE CHAIR TO STRIKE: the control's title (its hover note) stays "Share this dossier" (the seating moves
this control's printed words and its spoken name; the title is neither, and the cheaper reading keeps it).
RED FIRST: `e2e/gallery-card-foot.spec.js` (new, a browser case under the repository's own config, opting into the
configured server as `flow-e` does; four arms: the list and a hub at 1,440 and 390; on every card the foot's last
control prints and is named 'Copy link', every control stands on the vote's line, none breaks over two lines, the foot
no wider than its card): RED ON THE BASE 4 of 4 ('Copy link' not found; the base's layout red measured above). Green
after, 4 of 4. THE PLANT: `style={AS_WORD}` taken off: the 1,440 list arm red (the counts break over two lines), 3
green; restored, `GalleryListCard.jsx` sha256 equal (OK).
BY NAME AFTER (10 files: `galleryCardCountWord`, `galleryPage`, `galleryHubPage`, `galleryHubForm`,
`galleryListGuards`, `galleryFocusOrder`, `siteGrammarSheet`, `galleryFoldMark`, `aboutSplit`, `errorCopyBaseline`):
132 passed, 2 skipped (build-only), none red. The lint walkers that enumerate files (`domainStrictBaseline`,
`chainPrintSites`, `deadCodeDisposition`, `settlementMapSurfaceAllowlist`, `mutationCoverageManifest`,
`negativeAssertionAnchor`): 50 passed, 2 red, the join's own two, naming no file of this lane. `tests/security`: no
line changed.

### UNIT (e), THE VOTE ON A CARD (18:31 to 18:37 UTC)

THE RECORD READ FIRST (18:31 UTC): X-4 point 2 (j) orders it, the owner's to strike; no X entry strikes it.
MEASURED: the card's vote (`GalleryListCard.jsx`, `ListVoteButton`) printed `voteCountLabel(n)` ("14 votes"); its
spoken name `Upvote (14 votes)` / `Remove upvote (1 vote)`, its title `Upvote` / `Remove upvote`, `aria-pressed`, its
handler (`onVote(item)` with the card's open not reached), `disabled` while a vote is in flight, `minHeight: 44`. ONE
PIN held the printed string: `tests/components/galleryPage.test.jsx` ("4 votes").
BUILT: the control prints `<span class="gx-vote-mark" aria-hidden="true">▴</span>` and the figure
(`<span class="gx-vote-n">`, the count as it was, without its word); `galleryPage.css` one rule: the voted mark in
`--color-gold-500` (the grammar's one gold, `.sg-btn--main`'s); the pressed figure's weight and underline as before.
NOTHING ELSE OF THE CONTROL MOVED: the spoken names (still `voteCountLabel` inside the `aria-label`), the title, the
handler, the disabled state and the height. The voting itself (handler, rules, counting) is not this lane's and is
not touched.
WORDS, OLD BESIDE NEW (FOR THE OWNER'S VETO): the card's "14 votes" -> "▴ 14" ('▴' and the figure; the button's own
6 px gap between). Spoken names unchanged.
THE PIN MOVED WITH ITS STRING (N-96 (a)): `tests/components/galleryPage.test.jsx`, old `getAllByText('4 votes')`,
new `getByRole('button', { name: 'Upvote (4 votes)' }).textContent` is '▴4': the same card's vote, its new printing,
its spoken name pinned beside it.
RED FIRST: `tests/design/galleryCardVote.test.jsx` (new, five cases: '▴' and '14'; one and none as figures; voted, the
gold rule and the pressed state; the spoken names and titles at the parent's values; the handler, the disabled state
and the 44 px height at the parent's values): RED ON THE PARENT 3 of 5 (the two holds green there, as they must be);
green after. THE PLANT: the voted mark's gold rule taken out: 1 red; restored, `galleryPage.css` sha256 equal (OK).
IN THE BROWSER (configured server, six stub listings): the vote 44 px high at 1,440 and 390 (its `minHeight`, as
before), its text '▴0', '▴1', '▴2', its spoken names 'Upvote (0 votes)', 'Upvote (1 vote)', 'Upvote (2 votes)';
pressed, the mark's colour rgb(201, 162, 76). `e2e/gallery-card-foot.spec.js` again: 4 of 4. One picture for this
STATE (`pictures/card-voted-1440.png`), looked at: the gold triangle and "1" bold and underlined, the row whole.
BY NAME AFTER (12 files: `galleryCardVote`, `galleryCardCountWord`, `galleryPage`, `galleryHubPage`,
`galleryHubForm`, `galleryListGuards`, `galleryFocusOrder`, `siteGrammarSheet`, `galleryFoldMark`, `aboutSplit`,
`errorCopyBaseline`, `galleryCountWords`): 140 passed, 2 skipped (build-only). Manifest: one rationale row.
`tests/security`: no line changed.

### UNIT (f), THE VISITOR'S PAGE OF ONE SETTLEMENT: NOT ORDERED

The record read at 18:31 UTC: X-4 point 2 (k) says the page is NOT ORDERED; no X entry names this seat for it. No file
of that page was opened. Gone to (g).

### UNIT (g), THE CLOSE (18:38 to 19:09 UTC)

- `tests/lint` WHOLE at c19d55b15f89: 3,490 cases in 241 files, RED 65, the join's own figure (as at GALLERY 10's
  close). No red message names a file of this seat (the full log searched for the new cases, `GalleryListCard` and
  `galleryPage.css`: none). The three new cases' rationale rows keep them out of `mutationCoverageManifest`'s message.
- `tests/design` WHOLE: 478 cases (463 and the fifteen this seat adds: 6, 4 and 5), RED 8, the same five files as the
  join's own (the kill list, the dossier's device ceilings, the houses' and the people's towns, the samples' drift
  guard); none names the Gallery.
- THE FIRST PAINT, the entry's static closure (`dist/index.html`'s module and its static imports, followed through
  the chunks), at this tip after `npm run build` (exit 0): 8 files, raw 1,308,090, EQUAL TO GALLERY 10'S CLOSE
  (1,308,090); gzip 411,447 and Brotli 344,600 by this container's compressors (GALLERY 10 read 411,491 and 344,441:
  the same raw bytes, the lazy chunks' hashed names' letters and the compressor settings differing). NO RISE: this
  seat's changes stand in the Gallery's lazy chunk and sheet. `tests/build/vendorPdfLazy.test.js` on the build: 41
  passed, 14 skipped.
- `tests/security`: NO LINE CHANGED by this seat; no security case names or mounts the Gallery's list, hub or card.
- FOR THE JOINER, read again at the day's tips (fetched at 18:40 UTC), THE PAGE'S TEN FILES (the eight, `GalleryHubPage.jsx`,
  `GalleryCard.jsx`), `git log 997fec6966c6..<tip> -- <files>` and the commits not on this lane:
  `look-site` (b0ea45552db5): `GallerySidebar.jsx` (the old chips: nothing to build again), `GalleryTopbar.jsx`
  (BUILD AGAIN: the default topbar's count strip square and flat), as before.
  `fifth-join-d` (241a76c762f6), `site-page-pricing` (271e70258217), `site-page-compendium` (ad70e15f3e00),
  `site-page-create-first` (86772da5ce70): beside their own pages' rows of `pageBackgrounds.js` (BOTH SIDES; the
  Gallery's entry holds `list` and `hub`), they carry `aa686f9a45` (WORDS-BUILD A3, 2026-12-08), whose one Gallery
  line is the old sidebar's group "Tier" -> "Size": THIS LANE'S SIDEBAR ALREADY PRINTS "Size": nothing to build again.
  `fifth-join-d` does not yet hold this lane (none of this lane's tips is its ancestor).
  `fifth-join-c` (ac73f00e5b82), `dossier-ground` (cafdc61adf94), `draft-actions` (0179c083b9b8), `next-steps`
  (4f3b282b01ca), `box-folds` (45b5d50355d5), `frame-words` (f93b55df335c): `pageBackgrounds.js` alone, their own
  pages' rows: BOTH SIDES.
  `fifth-join` (395ab804fee0), `look-panels` (6e3a262ebce8), `look-panels-b` (ccdcb8912f2a), `site-page-landing`
  (bd3b03160ed8), `join-wait` (5c68fba8423f): none of the files.
  THIS SEAT'S FILES OUTSIDE docs: `src/components/gallery/GalleryListCard.jsx`, `src/styles/galleryPage.css`,
  `tests/components/galleryPage.test.jsx` (one pin), `scripts/mutation-coverage-manifest.json` (three rows), and new
  `tests/design/galleryFoldMark.test.jsx`, `tests/design/galleryCardCountWord.test.jsx`,
  `tests/design/galleryCardVote.test.jsx`, `e2e/gallery-card-foot.spec.js`. No other lane's file.

### SIGNED BY THE SEAT (N-96), SITE-PAGE GALLERY 11

- `tests/components/galleryPage.test.jsx`: old `getAllByText('4 votes')`; new the button named 'Upvote (4 votes)'
  prints '▴4'. Cause: the vote's printing ruled by X-4 2 (j), the pin moved with its string.
- `scripts/mutation-coverage-manifest.json`: three rationale rows, one per new case file, each worded by what the file
  is, its red on the parent and its plant.
CHOICES, FOR THE CHAIR TO STRIKE: (1) the fold's mark at the row's RIGHT END; (2) the same two glyphs in the page's own
sheet, not the kit's rule; (3) the 'Copy link' control's hover title kept "Share this dossier"; (4) 'Copy link' drawn
as a word (the caller's `paddingInline: 0`) and the foot's gap 12 px, so the row holds at 1,440; (5) the foot's case
written as a browser case under `e2e/` (a row's width cannot be read in jsdom), opting into the configured server as
`flow-e` does; it runs under the repository's config in both its projects; (6) the vote's figure is the count as it
was ('1200' stays '1200', no 'k' form), its word alone taken off.
A SLIP, CORRECTED: the time labels first written for (b) and (c) were not read from `date -u`; corrected from the
commit times in (d)'s push, and (e)'s before its push.

SITE-PAGE GALLERY 11 BUILT.

### UNIT (b2), THE CHAIR'S CORRECTION OF 18:41 UTC (received 19:13 UTC; built 19:13 to 19:15 UTC)

THE CHAIR'S MESSAGE (rule 18, the owner's words): ONE PAIR FOR THE WHOLE SITE, A PART THAT IS OPEN SHOWS THE DOWN
TRIANGLE, A PART THAT IS FOLDED THE UP ONE; and the 'Copy link' control's hover title "Share this dossier" GOES; (e)
stands; (f) still not ordered.
BUILT: `galleryPage.css` the two glyphs swapped (folded '▴', open '▾'; the place, the seven folds and the press
unchanged); `GalleryListCard.jsx` the control's `title` removed (it prints and speaks "Copy link").
RED FIRST: `galleryFoldMark` re-aimed in the same commit (its pair case now reads folded '▴', open '▾', no longer the
kit's sheet, which its own lane brings to the ruled pair) and `galleryCardCountWord` one case added (the control carries
no title): RED ON THE PARENT 2 of 11; green after. THE PLANTS (the open mark put back to '▴'; the title put back): 2
red; restored, both files' sha256 equal (OK, OK). By name after (7 files): 91 of 91. `tests/security`: no line changed.
WORDS FOR THE OWNER'S VETO: the control's hover title "Share this dossier" -> none. CHOICE (3) OF THE CLOSE IS STRUCK
BY THIS RULING; (1) and (2) stand as ruled.

## SITE-PAGE GALLERY 12 (from 22:04 UTC on 2026-12-15; the twenty-first chair, session_019yED1Q88q87QZZumdG6rAK; SECURITY CLASS)

Seating message held. Start file `prompts/START-SUCCESSOR.txt` on the record at `8cf0c4746c88`, sha256 53f5e946...6647f2,
matched; by it `START-SITE-PAGE-GALLERY-8.txt`, `SITE-LANES-COMMON.txt` and `LOOK-ALL-COMMON.txt` bind this seat. ONE
UNIT, THE OWNER'S ORDER OF 21:52 UTC ("you see how in the attached the sample settlements are formatted with no boxes?
i want that emulated for the firstr screen on the gallery when people enter"), drawn by the chair in eight points: THE
LISTING'S FORM on the list and every hub. The record read at seating: no X entry newer than the seating names this seat.

### UNIT (a), THE BASE (22:04 to 22:07 UTC)

- The lane's tip read by name: 02ffcbe99510, equal to the seating message; checkout equal.
- `npm ci` exit 0. The three gates through `scripts/gate-tail.sh`: `typecheck:ratchet` 0, `typecheck:domain:strict` 0,
  `lint` 0.
- The predecessor's base figures taken by name (N-96 (d)): GALLERY 11's unit (g) above (lint 65 and design 8, the join's
  own). `tests/components/doorSites.walker.test.js` red 1 at the base as on the tip (it names two files under `src/lib/`,
  none of this lane's): the tree's own, not chased. `negativeAssertionAnchor` and `mutationCoverageManifest`: 2 red at
  the base, the same 2 after.

### UNIT (b), THE LISTING'S FORM (22:07 to 22:15 UTC)

THE REFERENCE: Create's "Founding Worlds" on its first screen's paper (`FoundingWorldsCards.jsx`, `onPaper`, the column
`.sg-fw-col` in `foundingWorldsCards.css`; on the join, not on this lane: read there, no file of it touched): no fill and
no frame, the picture in the kit's plate and ring at 120 px, the name, the tier line parted by ' · ', the prose, and a
foot under the house hairline.
BUILT (`GalleryListCard.jsx`, `galleryPage.css`, `GalleryList.jsx`):
(1) NO BOX: the listing is `li.gx-card` (no longer the kit's `.sg-card`): no border, ground, shadow or padding; the
    body's padding gone. (2) THE PICTURE: `figure.sg-plate > .sg-plate-ring` (the kit's classes) holds the same press
    (`.gx-pic`, its spoken name 'Open <name>', its handler), the picture 120 px and covering (was 132); the maker's own
    picture or the size's, as before (`GalleryImage`, untouched). (3) the name as before. (4) the quiet line parted by
    ' · '. (5) THE DESCRIPTION directly under the quiet line (it stood after the marks' line), Lora 16 px at 1.5, the
    body's ink, cut after three lines (was two, in Nunito 14). (6) under it, in the quiet ink (`--oc-ink-secondary`, was
    the body's) at 14 px: the marks and the figure, then the tags, then the reactions, each parted by ' · '. (7) THE
    FOOT: the kit's hairline above it (`border-top: 1px solid var(--oc-ink-hairline)`, as `.sg-fw-foot`); the vote drawn
    as its mark and figure alone (the primitive's face taken off by the caller's style: no border, no fill, the foot's
    14 px), its target 44 by 44, its handler, spoken name, title, pressed state, gold mark and disabled state
    unchanged; the views and comments in the quiet ink; 'Copy link' in the links' form (the body's ink, underlined at
    the grammar's offset, the foot's 14 px; was the small button's 11 px) at the right end. (8) THE LIST: two columns
    beside the filters, one at 900 px and under, as before; rows 48 px apart, columns 32 (the kit's steps nearest the
    chair's 44 and 32; was 24 both ways); the column fills its row and the foot takes the space left, so the feet of
    one row stand level. A listing with no description, tags, marks or reactions draws no line for them (as before).
    THE PLACEHOLDER while the list loads: the same `li.gx-card`, holding the plate's ring standing empty at 120 px (was
    a boxed card of 280 px).
NOTHING ELSE: no field added or removed, no request, nothing of `src/lib/gallery.js`, of the filters, tabs, search,
sort, the sign-in, a settlement's own page or its comments; no button's form but the two the order names.
WORDS, OLD BESIDE NEW (FOR THE OWNER'S VETO; the separators alone): the quiet line "Town, River Valley, 141 pop." ->
"Town · River Valley · 141 pop."; the marks "Curated, Living world 62" -> "Curated · Living world 62"; the tags
"council, trade" -> "council · trade"; the reactions "Well made 2, Good map 1" -> "Well made 2 · Good map 1". No other
word, spoken name or title moved.
RED FIRST: `tests/design/galleryListingForm.test.jsx` (new, eight cases: no box; the plate; the quiet line's separator;
the description's place and type; the lines under it; the foot, the vote and 'Copy link'; the list's gaps; no empty
line): RED ON THE PARENT 7 of 8 (the empty-line hold green there, as it must be); green after. THE PLANT: the plate's
class taken off the figure: 2 red; restored, `GalleryListCard.jsx` sha256 equal (OK).
`e2e/gallery-listing-form.spec.js` (new, a browser case under the repository's own config on the configured server,
as `gallery-card-foot` is; the stub's own handler wrapped so three of its six listings carry a description, tags and
a mark; five arms: the list and a hub at 1,440 and 390, and the list's placeholders while its answer is held back):
no listing has a border, ground, shadow or padding; each picture in the plate's ring, 120 px; no writing on a listing
under 14 px; the feet of a row level; no sideways scroll; each with its presence control (six listings; at 1,440 a row
of two). RED ON THE PARENT 5 of 5 (in a scratch worktree at 02ffcbe99510); green after 5 of 5;
`e2e/gallery-card-foot.spec.js` 4 of 4 after. Run through a scratch config pointing at the container's chromium, never
committed.
BY NAME AFTER: the gallery's own files (`galleryListingForm`, `galleryCardVote`, `galleryCardCountWord`,
`galleryListGuards`, `galleryHubForm`, `galleryFoldMark`, `galleryPage`, `galleryFocusOrder`, `siteGrammarSheet`,
`galleryHubPage`): 104 passed, 2 skipped (build-only). Every other file that names the list, the page or the hub (22
files, among them `doorsCuresGalleryFilters`, `galleryListErrorSurface`, `useGalleryPageState`, `gallery`,
`aboutSplit`, `errorCopyBaseline` and the one security case that mounts the page): 482 passed, 1 red, the tree's own
(`doorSites.walker`, above). `tests/security`: NO LINE CHANGED.
PICTURES for the seat's own eye (not pushed): the list at 1,440 and 390, looked at: no boxes; each picture in its
ring; the long description cut after three lines with its ellipsis; the feet of each row on one hairline; 'Copy link'
at the right end; no sideways scroll.
FIRST PAINT: NOT MEASURED (no build made): this unit's changes stand in the Gallery's lazy chunk and its sheet alone.
`tests/design` WHOLE after: 487 cases, RED 8 in 5 files, the join's own figure (GALLERY 11's close: 8, the same five files); none names the Gallery.

### SIGNED BY THE SEAT (N-96), SITE-PAGE GALLERY 12

- `tests/design/galleryListGuards.test.jsx`, two pins of the facts line: old 'outpost, river, 141 pop.' and 'Town, River
  Valley, 141 pop.'; new with ' · '. Cause: the separator ordered by point (4).
- `tests/design/galleryHubForm.test.jsx`: old `li.sg-card.gx-card`; new `li.gx-card`. Cause: the listing is no longer the
  kit's boxed card (point (1)); the same fact (the list's own card in the list's columns) pinned.
- `scripts/mutation-coverage-manifest.json`: one rationale row for the new case file, its red on the parent and plant.
CHOICES, FOR THE CHAIR TO STRIKE: (1) the listing drops the kit's `.sg-card` class rather than overriding its box;
(2) the vote's target is 44 by 44 (its width too), the mark at its left edge, its ink the foot's quiet ink; (3) 'Copy
link' stays the shared primitive with its face taken off by the caller's style (as the applied line's 'Clear all'),
not a new element; (4) a description's own paragraphs carry no margin inside the three lines; (5) the plate keeps the
kit's own reading width (no override); (6) the placeholder is the plate's ring alone, empty, with no lines under it;
(7) the description is cut after three lines in the serif (the order's figure) where it was two in Nunito.

### AFTER THE PUSH: THE CHAIR'S MESSAGES OF 22:23 AND 22:49 UTC (the owner's "fast track", look-only work)

22:23 UTC: the eight points ACCEPTED, the seven choices STAND, the two pins and the manifest row SIGNED; the branch
named at b4e49850ab6b to the site pages' merger. 22:49 UTC: the owner's words "Speed it up. Do one merge for all of
it" and "Fast track it all and then we can fix it afterwards": for look-only work no red first, no plant, no walker
run; choices listed under CHOICES MADE, FOR STRIKING; a look test red that the hook does not demand listed under TO
FIX AFTERWARDS and left; nothing deleted, skipped or weakened; nothing under the security folder, the database's
folder or the Gallery's reader. Two units:
UNIT A (22:47 UTC): BUILT. On one column (900 px and under, where the list is one column) the listings stand 32 px
apart (`--space-7`; was 48). The desk's 48 by 32 unchanged.
UNIT A PUSHED at 949913f3d0dd2fcba16b8b012abee94ff7c042f8.
UNIT B (22:49 to 22:52 UTC), THE PRICES' PAGE, THE PLANS' TABLE IN TWO COLUMNS (the owner's "move capabilities above
wanderer and cartogrphaer so that it remains two columns"): BUILT AS A SHEET ALONE. THE PLACE: the page the owner saw is
the join's (SITE-PAGE PRICING's form: `src/components/pricing/PricingBands.jsx`, `ComparisonTable`, and
`src/styles/pricingPage.css`); on this lane the pricing files are the old ones, and taking the join's JSX here would
drag in its copy, config and the shared button. So this lane ADDS `src/styles/pricingPage.css`: THE JOIN'S FILE TO THE
BYTE (equal on the join and on `lane/site-page-pricing-2026-12-08`) WITH ONE SECTION, G, APPENDED. Nothing on this lane
imports it, so this lane's build is untouched; FOR THE MERGER: an add/add meeting in that one file, this lane's side
taken whole (the join's lines and section G). No JSX, no word, price, mark or button touched.
SECTION G: at every width each row of the plan table is a grid of the two plan columns; a capability's row header
spans both and stands on its own line above its two answers; the empty label cells are not drawn; the first column's
heading stays in the table for a screen reader, out of sight (clipped, as `.sg-vh` is); the group heads and the
realm's note span both columns. The phone form E already laid rows as grids: G makes the same form the desk's.
MEASURED in a real browser on a worktree of the join at c337fb94d with the sheet applied (port 5180, the container's
chromium): at 1,440 and 390 two columns under WANDERER and CARTOGRAPHER, every capability above its answers, no
sideways scroll (0 at both); the accessibility tree keeps the table: three column heads ("Capability" out of sight,
"Wanderer", "Cartographer"), each ladder row a row header and two cells, the buttons' row its "Action" header, the
"Under development" marks and "Available at launch" where they stood. In the join's tree, the four files that read the
sheet or the table (`publicChromeFloor.census`, `launchLock.pricing`, `pricingGround`, `siteGrammarSheet`): 52 passed,
2 skipped. Pictures for the seat's own eye (not pushed), looked at: as said.
CHOICES MADE, FOR STRIKING: (B1) a sheet alone, no JSX (the table's elements and scopes as they are); (B2) the first
column's heading kept for a screen reader, out of sight, rather than removed, so each answer is still heard with its
plan by its column; (B3) the two plan columns equal halves at every width, 24 px apart (the phone's were 104 and 108 px
beside the label); (B4) the file added whole on this lane rather than the join's JSX taken.
TO FIX AFTERWARDS: none found.


### THE CHAIR'S MESSAGE OF 00:27 UTC ON 2026-12-16: THE COLUMNS RULED, AND UNIT C

THE COLUMNS, RULED: two across beside the filters, as built at c9190021ad38 (the owner may strike it; until then it
stands, unchanged). UNIT B (c9190021ad38) was pushed and named.
UNIT C (00:28 to 00:40 UTC; look only, under the fast track), two faults the owner saw on the first merged copy:
(a) THE FILTERS' FOLD MARKS stood against their words. CAUSE: the page's head rule and the kit's
    `.sg .sg-filters summary { display: list-item }` weigh the same, and on the merged build the kit's sheet loaded last,
    so the head was a list item and the mark ran on after its word. BUILT: the page's three rules written as
    `.sg .sg-filters details > summary` (and its marker and `::after`), one step weightier than the kit's, so the head is
    a row with the mark at its right end whatever the load order; the pair as ruled (folded '▴', open '▾').
(b) AT 390, "Forge your own" at the head was the line's width (the grammar's phone `.sg-actions` stretches its items).
    BUILT: on the phone the head's actions align to the start (`.sg .gx-headrow .sg-actions`), so the control takes its
    words' width with its own padding. No button's own form touched.
PROOF: `e2e/gallery-fold-head.spec.js` (new; configured server, stub listings): (a) at 1,440 and 390 with the kit's
summary rule injected LAST (the merged copy's order): every visible fold head a flex row, space-between, its mark drawn,
more than 12 px between the word and the mark, the pair by state; (b) at 390 the control under three quarters of its
line. RED ON THE PARENT 3 of 3 ("the head is a row"; "the control is drawn the line's width"); green 3 of 3 after;
`gallery-listing-form` 5 of 5 after.
PIN RE-AIMED (N-96 (a)): `tests/design/galleryFoldMark.test.jsx`, its three selectors `.sg .sg-filters summary...` ->
`.sg .sg-filters details > summary...` (the same rules, weightier). By name after (`galleryFoldMark`,
`galleryListingForm`, `siteGrammarSheet`, `galleryListGuards`, `galleryPage`): 82 passed, 2 skipped.
CHOICES MADE, FOR STRIKING: (C1) the cure by weight (`details > summary`), not by moving the sheets' load order;
(C2) at 390 the head's action at the line's start (left), its words' width; (C3) the browser case injects the kit's
rule last to stand for the merged copy, rather than building the merged tree.
TO FIX AFTERWARDS: none found. NO WORD, HANDLER OR FIELD MOVED.

## RESUME PLAN (a successor on another account starts here, by this STATE alone)

1. Read COMMON-TWENTIETH.md and COMMON-TWENTY-FIRST.md (`docs/chair/2026-12-15/twenty-first/` on the record), your
   seating message, `SITE-LANES-COMMON.txt` and `START-SITE-PAGE-GALLERY-8.txt`; fetch the record and read the entries
   of `CHAIR-HANDOFF-TWENTY-FIRST.md` (X-1 and after) and T-46 to T-52 of the twentieth chair's file that name this
   seat or this lane.
2. DONE AND PUSHED: units 1 to 3 of GALLERY 8 (the base, the merge of the join at 997fec6966c6, its gates); GALLERY 9's
   unit (a), the base (above). The lane's tip at a840e65356f0 was named to the site's pages' joiner (FIFTH JOIN D 2):
   THIS LANE MERGES NO JOIN AGAIN; the joiner takes later pushes when the chair names them.
3. THE ORDER (the twenty-first chair's seating of GALLERY 9, point 5; the owner's order, T-49 point 12 (b)): the new
   look first, then the wording. THE STRICT PASS'S UNIT D IS NOT THIS LANE'S NEXT UNIT; `START-STRICT-PASS.txt` and
   `STRICT-D-GALLERY.txt` are not read as work. No word moves but the one ruled.
4. THE UNITS, each pushed alone, one line to the chair with the full sha:
   (a) THE BASE: DONE.
   (b) DONE (the table above; the ruled row built). WAS: THE ROADMAP'S ROWS (4.F1, with 7.1's decided column) as one table to the chair by message, each line of Add and
       Take out built or not built. RULED: the invitation's dismiss prints "Dismiss" (`GalleryList.jsx`, the control
       whose spoken name is "Dismiss the gallery invitation": its spoken name unchanged by one letter); red first. A
       row that needs a new word: one proposal, old beside new, NOT BUILT; the message asks nothing.
   (c) DONE (measured; nothing of the page's own to raise; shared runs and the hubs listed). WAS: THE FLOOR OF WRITING (14 px) on the page's own files, measured first on the built page at 1,440 and 390; a
       shared part's run listed and not opened.
   (d) DONE (two pictures, OLD-NEW.md). WAS: At most four pictures of the new form for the seat's own eye and STATE (none goes to the owner), and
       OLD-NEW.md, whose first row is the line under the title, cut at the merge by the join's words.
   (e) DONE (above). WAS: THE CLOSE: `tests/lint` and `tests/design` whole beside the join's own reds, the first paint, and THE LIST FOR
       THE JOINER (point 6); `SITE-PAGE GALLERY 9 BUILT <full sha>` or `... STOP <where>`.
5. THE FADE IS NOT THIS LANE'S (the chair's message of 06:15 UTC, point 4): leave `wash-gallery.css` as the generator
   writes it; a rule, band or box of the page that runs to the paper's edge is listed for the chair with its measure.
6. FOR THE JOINER, THE MEETING RULE OF T-45: on the files this lane changed, the lane's side is kept whole; what another
   lane of the look changed in those same files since the join's tip 997fec6966c6 IS LISTED (FOR THE JOINER, above;
   to be read again at the tips of the day the joiner merges): `git log 997fec6966c6..<each look lane's tip> -- <the page's eight files: GalleryPage.jsx, GalleryList.jsx,
   GalleryListCard.jsx, GallerySidebar.jsx, GalleryTopbar.jsx, galleryPage.css, wash-gallery.css, pageBackgrounds.js>`.
7. NOT THIS LANE'S: the page that shows one town to a visitor, the party's link, the voting, the listing's rules, the
   publishing, the comments. Under `tests/security` no line is expected to change; one that must is a STOP by
   message, by a label alone.
8. WHAT IS LEFT, NOT BUILT, each the chair's to rule: the two proposals of unit (b) (P1, the empty gallery's line;
   P2, the hubs' links), the hubs' rebuild (Take out 2, with their writing under 14 px), the founding worlds as plates
   (a function, Create's), the maker on the card (not this lane's); the shared runs under 14 px (the Button primitive,
   `siteGrammar.css`'s phone label), listed for their owners. Then the strict pass's unit D, seated by the chair when
   the page's look stands joined.
9. AFTER THE CLOSE, BY THE CHAIR'S RULING OF 15:59 UTC: P2 BUILT, P1 BUILT ON ITS PROOF (both above). LEFT: THE HUBS'
   FORM (named above, file and lines, its changes and the cases that pin the old form), for a successor from a fresh
   start; the floor of writing on the hubs goes with it.
10. SITE-PAGE GALLERY 10 (seated 2026-12-15 at 4676aabe3bd4) HOLDS THE HUBS' FORM, its units in this order: (a) THE
   BASE: DONE (above). (b) THE HUBS' FORM, as the seating message orders it (the accepted form, old STATE lines 67 to
   85, accepted at 270): DONE (above). (c) at most four pictures of the hub's new form and the hub's rows in
   OLD-NEW.md: DONE (above). (d) the close (`tests/lint` and `tests/design` whole beside 65 and 8; the first paint; the list
   for the joiner, point 6, read again at the day's tips): DONE (above). SITE-PAGE GALLERY 10 BUILT. WHAT IS LEFT OF
   THE LANE, each the chair's to rule or seat: the founding worlds as plates (a function, Create's); the maker on the
   card (not this lane's); the shared runs under 14 px (the Button primitive's sizes; the grammar's phone label rule,
   which now also sets "More collections" on a hub at 12 px), for the type floor's lane; `GalleryCard.jsx`, left with
   no caller (remove only on a ruling); then the strict pass's unit D when the page's look stands joined.
11. SITE-PAGE GALLERY 11 (seated 2026-12-15 at eee66a9b97a6) HOLDS FOUR UNITS FOUND BY THE CHAIR AND THE OWNER ON THE
   JOINED BUILD, in this order, each pushed alone: (a) THE BASE: DONE (above). (b) THE FOLD'S MARK: DONE (above). WAS: the list's folds of
   filters (and the phone's 'Filters' fold if it draws a marker) draw ONE PAIR, the dossier's section heads' pair
   (`src/styles/organicDevices.css`, `.lk-secfold__summary::after`): the small up triangle while open, the small down
   triangle while folded, never a sideways one, the browser's own marker not drawn; red first by a design case; one
   plant; no word moves. (c) THE COUNT'S WORD FOR ONE: DONE (above). WAS: a list's or a hub's card prints '1 comment', '1 view' (every
   other count as today); red first; a shared helper cured with its other callers proved. (d) THE CARD'S 'Share': DONE (above). WAS:
   prints 'Copy link' (after the press as today), its spoken name follows, and it stays in the card's foot row at
   1,440 and 390; red first by a case that measures the row. Each pin moves with its string, old beside new in STATE
   and OLD-NEW.md. (e) THE VOTE ON A CARD: DONE (above). WAS: LAST, THE CHAIR'S TO STRIKE (read the X entries first): the small up triangle
   and the figure ('14') in place of '14 votes'; voted, the triangle in the page's own gold, pressed as today; its
   spoken names, its signed-out title, handler, disabled state and touch height unchanged by one letter or one pixel.
   (f) NOT ORDERED AT THE CLOSE (X-4 2 (k)): the visitor's page of one settlement (`/gallery/<slug>`): no file of it opened until an X entry
   names this seat; if reached before, go to (g). (g) THE CLOSE: DONE (above). WAS: as GALLERY 10's: `tests/lint` and `tests/design`
   whole beside 65 and 8, the first paint, the list for the joiner (point 6) at the day's tips, STATE and this plan.
   SITE-PAGE GALLERY 11 BUILT. WHAT IS LEFT OF THE LANE, each the chair's to rule or seat: (f) the visitor's page of one
   settlement (`/gallery/<slug>`), when an X entry orders it (SECURITY CLASS BY GUARANTEE: it shows of a settlement
   nothing it does not show today); the founding worlds as plates (a function, Create's); the maker on the card (not
   this lane's); the shared runs under 14 px (the Button primitive's small size, which also sets 'Copy link' at 11 px;
   the grammar's phone label rule), for the type floor's lane; `GalleryCard.jsx`, left with no caller (remove only on a
   ruling); then the strict pass's unit D when the page's look stands joined. A SUCCESSOR's first act: read COMMON,
   COMMON-TWENTY-FIRST, its seating message and the chair's X entries newer than this close.
   AFTER THE CLOSE, BY THE CHAIR'S MESSAGE OF 18:41 UTC: (b2) BUILT (above): the fold's pair reversed to the ruled one
   (open '▾', folded '▴') and the 'Copy link' title removed.
12. SITE-PAGE GALLERY 12 (seated 2026-12-15 at 02ffcbe99510, SECURITY CLASS) HOLDS ONE UNIT, THE OWNER'S ORDER OF 21:52
   UTC: THE LISTING'S FORM (no box; the Founding Worlds' form), on the list and every hub. (a) THE BASE: DONE. (b) THE
   FORM, the chair's eight points: BUILT AND PUSHED (above). THE CHAIR SHOWED THE OWNER THE EIGHT POINTS AT 22:01 UTC,
   HIS TO STRIKE: a point he strikes reaches this lane by the chair's message or by an X entry; a successor's first act
   is to fetch the record and read the X entries newer than 22:15 UTC on 2026-12-15 that name this seat or this lane,
   and to build a strike red first, its pins moving in the same commit. NOT BUILT, NOT ORDERED: the visitor's page of
   one settlement and its comments (X entry 9 (c): the next seat, after the Gallery's tip stands in group D); the word
   pass; `GalleryCard.jsx`, left with no caller. THIS LANE MERGES NO JOIN: FIFTH JOIN D 2 takes the push when the chair
   names it.
13. AFTER THE CHAIR'S MESSAGE OF 22:49 UTC (the owner's fast track): UNIT A (one column's gap 32 px) PUSHED at
   949913f3d0dd; UNIT B (the plans' table in two columns, `src/styles/pricingPage.css` added with section G) PUSHED with
   this STATE. NOTHING MORE ORDERED: a successor reads the chair's X entries newer than 22:52 UTC and builds only what
   names this lane. Still the owner's: two columns of listings beside the filters, or three with the filters above.
14. THE CHAIR'S MESSAGE OF 00:27 UTC ON 2026-12-16: the columns RULED two across (unchanged); UNIT C (the folds' marks
   at the head's right end on any load order; "Forge your own" its words' width at 390) BUILT AND PUSHED with this
   STATE. NOTHING MORE ORDERED: a successor reads the chair's X entries newer than 00:40 UTC on 2026-12-16 and builds
   only what names this lane, from this lane's tip, merging nothing in.
