SITE-PAGE GALLERY 4 IN HAND <(e) pushed; (f) next>. `git rev-parse HEAD` at the seat's start: 24be3e1791ca5a5477122a2c968f7e04598a5d74 (2026-12-08)
BASE ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25 (the join `lane/fourth-join-2026-12-06`; `git rev-parse HEAD` at the seat's start, 2026-12-08)

# SITE-PAGE GALLERY: STATE

Seat: SITE-PAGE GALLERY of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Branch
`lane/site-page-gallery-2026-12-08`, cut from the join at the base above. Family word `gallery`. Pages, in order, one a
push: (1) the Gallery `/gallery` (search, filters, cards); (2) the Gallery empty, and when a search or a filter finds
nothing. Not this seat's: the public frame `/gallery/<slug>`, the players' link, the dead-address notice, the report
dialog, the hubs.

Sample: sample 5, `docs/chair/2026-12-05/sixteenth/site-look-research/samples/gallery/` on the chair's record
(`gallery-new.html`, `gallery-empty-new.html`, `extra.css`; SECOND-PASS rows 1 and 8; the rulings `samples/rulings/gallery.md`).

## WHERE IT STANDS

SITE-PAGE GALLERY STOP <the Gallery, part 1, step 2 (the guard first)>. PART 0 is whole and pushed (below and in
`part0/`). NO PRODUCT FILE CHANGED. The seat stopped at its context line (the sampled brief's 90,000 before a page's
proofs). Q1 is RULED; Q2 to Q4 and the GONE rows below wait on the chair. A successor starts at RESUME PLAN step 1.

WORDS (f), by script (`part0/WORDS-F.md`; SAME 21, RULED 7, THE PRODUCT'S 2, SAMPLE-NEW 7, GONE 13). THE PRODUCT'S
(no ruling; the product's holds): the group head "Culture" (the fragment "Cultural tradition"); the switch's spoken
name "Gallery view" (the fragment "Gallery"). SAMPLE-NEW (not built until ruled): the card's maker line "by <name>";
"No public dossiers yet." (a key no component prints); the Founding Worlds section (head, three cards, their pictures'
descriptions, teasers, "Visit <name>"). GONE (STAY in the nearest device until ruled, except where a ruling cuts):
the kicker "From the community" (Q2); the card's gold "N votes" badge (the first of the two printings, Q3); the card's
date; the card's population ("141 pop."); "0 public settlements" on the empty page; the empty lead "Be the first to
publish one..." (RULED-4 GL1 governs its words); the dismiss "x"; the empty page's second "Forge your own"; the
filtered-nothing line and "Clear filters" (no fragment draws that state: composed by the same devices on page 2); the
lines shown only for some listings (description, reactions, "Living world N").

## THE REDS ON THE BASE THAT ARE NOT THIS LANE'S (said once, not chased)

`presumedThings.walker` (Privacy's row; the joiner re-keys it); `phoneChromeFloor` (rows waiting on the owner's signing);
`voiceMechanics` (two, cured by a lane not yet joined); `architectureFreshness`'s doc counts (the final tree's);
`tests/copy/hallWordsPin.test.jsx` (another lane); `tests/design/siteGrammarSheet.test.js`'s manifest totality
(another lane's unit).

## QUESTIONS TO THE CHAIR

- Q1 (sent 2026-12-08): THE GROUND IS KEYED BY VIEW. `VIEW_GROUNDS` lists views; the view `gallery` renders the list AND
  the public frame `/gallery/<slug>`, the hubs `/gallery/(terrain|tier)/<v>`, `/gallery/(at-war|most-alive)` and the
  players' link (`src/lib/routes.js:187-189`). Listing `gallery` (prompt 5g) moves those pages too (the wash's veil,
  main's padding taken away), which must stay to the pixel. Asked: (a) list it and let them move; (b) scope the ground to
  the list's route (a change outside this lane's lines: `resolveViewBackground` or `App.jsx`); (c) another way. Until
  ruled, `VIEW_GROUNDS` is left unlisted.
  RULED by the chair (2026-12-08, message): (b), NOT BUILT BY THIS LANE. The ground's lane builds a per-page form of a
  view's entry; the chair sends the join's sha. Until then: (i) build the composition; (ii) list `gallery` WHOLE in ONE
  COMMIT OF ITS OWN marked TEMPORARY, take the list's pictures on it and send their sha; (iii) NO long proofs on that
  tree. When the sha comes: merge the join, replace the temporary line by the scoped form (`gallery: { pages: { list:
  { wash: 'gallery', width: 'working' } } }`, or what the ground lane's STATE names under "HOW A VIEW LISTS ITS
  PAGES"), THEN the proofs, every other page of the view equal to the pixel. The frame, the players' link and the
  notice keep today's ground. The hubs: part 0 says what a hub is made of and proposes how it takes the list's form
  (below, HUBS); a hub is this lane's page (3) only after the chair's ruling.
- Q2: THE KICKER "From the community" (`gallery.eyebrow`, `en.js:1046`, printed by `PageHeader`). The roadmap (4.F1,
  Words) proposes it cut and the chair accepted the first cut without it, but no words ruling (RULED-1 to RULED-10)
  cuts it. By the sampled brief a GONE row no ruling names STAYS: it is kept as `sg-kicker` until ruled.
- Q3: THE VOTE CONTROL ON A CARD. The fragment's card shows no vote button (the foot reads "0 votes, 12 views, 0
  comments" and Share). The product's card has a vote button that prints the count (the "doubled vote figure"). A
  control the fragment does not show is a question; it is kept until ruled.
- Q4: THE EMPTY GALLERY'S FOUNDING WORLDS (page 2). The accepted sample shows "No public dossiers yet." then a
  "Founding Worlds" section (three cards, forking into a draft). Today the empty list prints `gallery.emptyBody` with
  "Forge your own"; `gallery.emptyTitle` exists in `en.js:1051` and no component prints it. Founding Worlds is Create's
  component (`src/components/generate/FoundingWorlds.jsx`): carrying it onto the Gallery is behaviour, not layout.
  Ruling wanted before page 2.

## HUBS (the chair's point 4): WHAT A HUB IS MADE OF, AND A PROPOSAL

`GalleryHubPage.jsx` (204 lines), routes `/gallery/(terrain|tier)/<v>`, `/gallery/at-war`, `/gallery/most-alive`
(`src/lib/galleryHubs.js` GALLERY_HUBS). Top to bottom: a ghost button "Back to gallery" (`gallery.backToList`); h1
the hub's title (28 px inline); its blurb (14 px, max 640); "N settlements"; a polite live region (a bordered tinted
box when a notice shows); "Opening the settlement archive…" / an alert / "No public settlements here yet. Share one to
found this collection."; a grid of `GalleryCard` (auto-fill, min 260 px); "Load more" (secondary); a nav "More
collections" (14 px capitals label over a top border) with a link to every other hub. Unknown hub: "That gallery
collection does not exist." with a gold "Browse the full gallery". SHARED WITH THE LIST: `GalleryCard.jsx` and
`galleryUtils.js`'s `GALLERY_RESPONSIVE_CSS`; nothing else. This lane's page (1) gives the list a card of its own
(`GalleryListCard.jsx`) and leaves `GalleryCard.jsx` and `GALLERY_RESPONSIVE_CSS` unchanged, so NO HUB MOVES under page (1).

PROPOSAL (three lines, for the chair's ruling): (1) a hub is the list's sheet without the search, the switch and the
folds: head (`sg-kicker`-less: "Back to gallery" as a plain link-button above the h1, the blurb as `sg-deck`, the count
as `gx-count`), then the list's own cards (`GalleryListCard`) in the same two columns. (2) "More collections" becomes a
rule and a rubric head over a ruled list of links (device 12, `sg-roll`), and the notice/empty/unknown-hub lines become
the notice (device 13), "Browse the full gallery" its one way onward. (3) Load more plain; the hub takes the list's
outline `gallery` and working width through the scoped entry (`pages: { hub: ... }`), and the hub's words unchanged.

## PART 0 (pushed before any change to the product)

(a) the page today, measured: `part0/MEASURE.md` (with the tools in `tools/`; command in `tools/README.md`).
(f) the words, by script: `part0/WORDS-F.md` (`tools/wordsTable.mjs`).

HEADLINE (CONFIRMED, executed at the base; L listed with the proof tool's six stub listings on the configured build,
`e2e/support/pageProof.js :: stubGalleryBackend`, served from a copy outside the tree with `tools/withMockBackend.mjs`
so the site-ground tools run unchanged; E empty on the plain build; F filtered-nothing, a search naming none of the six,
`tools/lib/backend.mjs`):

| State | Words 1440 / 390 | Screens | Signs (elements: corners, tints, 2 shadows; no stripe, no gradient) | Filter values shown at once on opening | Dropped frames, worst of 3 |
|---|---|---|---|---|---|
| L | 201 / 144 | 1.8 / 3.7 | 97 / 63 | 40 / 0 (34 chips + 6 tick boxes; on a phone behind "Filters") | 10 / 2 |
| E | 124 / 67 | 1.8 / 1.4 | 46 / 12 | 40 / 0 | 4 / 0 |
| F | 111 / 54 | 1.8 / 1.3 | 45 / 11 | 40 / 0 | not run |

Tab stops from main's top to the first card (L): 47 at 1440, 8 at 390. THE NEW CEILING (prompt 5d): today 40 at 1440,
0 at 390; the tip's aim 0 at both with nothing applied.

WHAT PART 0 FOUND THAT BINDS PART 1 (from `part0/SOURCE.md`, CONFIRMED by reading; walkers executed):
- FILTERING IS THE SERVER'S (`list_gallery_dossiers`, migration 147): OR within a group, AND across groups; "Featured
  only", "My settlements only" and "My unlisted only" swap the RPC and ignore the rest. NOTHING IS WRITTEN TO THE
  ADDRESS BAR (no filter, search, sort or tab); a reload restores the defaults; only `?slug=` is read. The behaviour
  arm (resume step 4) therefore records the RPC call and its arguments for each choice, base beside tip.
- One name for one thing (5b): Size, Terrain and Culture values are Create's words (SAME). Differences to say: the
  Terrain ORDER differs from Create's (Plains, Rolling Hills, Forest... against Plains, Forest, Rolling Hills...);
  Create's "Mixed" culture has no filter value; Magic and Prosperity have no Create control; THE CARD prints terrain
  as "Riverside" / "Plains", unlike the filter and Create (a word: for the chair, not built by layout). Votes in words
  (`voteCountLabel`: "1 vote", "N votes"), printed twice on a card (the badge and the vote button: Q3).
- `gallery.emptyTitle` ("No public dossiers yet.") is never printed today.
- PINS THAT A LAYOUT CHANGE WILL MEET (each to be run by name before and after): `tests/lint/uiA11yContract.walker`
  (passes at the base, 14 tests, reads nothing gallery-specific); `phoneChromeFloor` (`/gallery` floored 669, already
  red on the base at 670: not this lane's); the loading pin (exactly 29, two sites in these files); the lucide frozen
  list (names `GalleryPage.jsx`); the raw-button baseline (exact, names `GalleryCard.jsx`); the mutation sweep's three
  exact-text anchors (GalleryList's Topbar-before-Sidebar, galleryUtils' `'Rolling Hills'` and its `pop.` line); the
  filter-names census (reads the chips as buttons under h3 group titles: it moves when chips become tick boxes, so it
  is re-read, never loosened); the focus-order test (pins the source order); the error-surface test (one
  `role=status` on screen with the error). `safetyReaderBytes` hashes the frame's tabs and the exports, no list file.
  Door sites: the walker passes, 47 rows in 4 tables, none naming a gallery file (`GalleryPage.jsx` and
  `useGalleryPageState.js` are exempt as door mounts).
- The list's own `<main>` sits inside App's `main#main-content` (two mains): the recomposition drops the inner one.
(c) anchors, (d) pins, (e) who else renders, (g) controls and behaviour, (h) states: `part0/SOURCE.md`.

### (b) THE MAP: what a visitor sees today, top to bottom, beside the device it becomes

| # | Today (the visitor's words) | Becomes | Source |
|---|---|---|---|
| 1 | Small capitals line "From the community" | 2 head: `sg-kicker` (kept, Q2) | `GalleryPage.jsx` GalleryHeader, `PageHeader` |
| 2 | Title "Gallery" | 2 head: `h1` | same |
| 3 | The line under the title | 2 head: `sg-deck` | same |
| 4 | "Forge your own" (secondary button, sparkle icon) | 7 action row: the ONE gold action, at the head's right (`gx-headrow`) | same |
| 5 | The view switch Settlements / Maps / Campaigns (a segmented pill box) | A RULE OF THE PAGE'S OWN: words in a row, the current one in strong ink over a rubric underline (`gx-tabs`, the sample's); same control and state as today | `GalleryPage.jsx` Segmented |
| 6 | Search box "Search settlements" | 8 form field (a text field is the sample's `gx-input`, a rule of the page's own) | `GalleryTopbar.jsx` |
| 7 | Sort select | 8 form field: native `select` | same |
| 8 | The count "N public settlements" (live region) | `gx-count` line over the results (the sample's) | same |
| 9 | Filters at the left: a bordered box headed "Filters" with Clear; groups Size, Terrain, Magic, Culture, Prosperity as chips; Surface as six tick boxes; signed in, "Yours" with two tick boxes. On a phone, a "Filters" button opening a sheet from the bottom | 9 folded filters: each group a native fold with a rubric head, its values as tick boxes; desk in a left column (`gx-side`), phone behind one "Filters" fold (`gx-phonefilters`) | `GallerySidebar.jsx`, `GalleryFilterShell.jsx` |
| 10 | (none today) | 9: the applied line "Filters: <values>" with "Clear all" (RULED-1 G6) | new, ruled |
| 11 | Cards in three columns, each a box | 11 cards at +1 (`sg-cards`, two columns on desk, one on a phone): picture, name, "Town, River Valley" (RULED-1 G3), facts, maker, figures | `GalleryCard.jsx` (shared with the hubs: the list gets a card of its own) |
| 12 | "Load more" (gold) | 7: a plain button (one gold action a page) | `GalleryList.jsx` |
| 13 | "Loading more settlements..." | the same line, `gx-line` | same |
| 14 | Error line with a red left stripe and "Try again" | 13 notice: the house line, the retry beside it (stripe gone) | same |
| 15 | Action error / notice lines (left stripe) | 13 notice (stripe gone), roles kept | same |
| 16 | Empty: a tinted box, italic line, dismiss "x", "Forge your own" | 13 notice (page 2; Q4) | same |
| 17 | Filtered nothing: "No settlements match your filters." with "Clear filters" | 13 notice with its one way onward (page 2) | same |
| 18 | First load: six blank boxes | the same placeholders as cards at +1, aria-hidden | same |

No row is a question of devices; Q2 to Q4 are questions of words and controls.

## DECIDED FOR THIS FAMILY (the prompt, point 5), AND WHERE EACH STANDS

| Item | Stands |
|---|---|
| (a) RULED-1 G3 (card line "Town, River Valley") and G6 ("Filters: Town" with "Clear all") built with the layout | NOT BUILT (part 1) |
| (b) every filter value spelled as Create spells it; votes in words | checked on the base in `part0/SOURCE.md` (g) |
| (c) a filter filters as today; an arm proves same choices give same cards base and tip | NOT BUILT (part 1) |
| (d) a new guard first: a ceiling on filter values shown at once on opening, only falling | today's figure in `part0/MEASURE.md`; NOT BUILT |
| (e) `tests/lint/uiA11yContract.walker.test.js` before and after; `safetyReaderBytes` hashes unmoved | before: `part0/SOURCE.md` (d) |
| (f) cards from the server: the proof tool's configured build (mock backend, six listings) | `part0/MEASURE.md` header |
| (g) one outline named `gallery`; the view at the working width | Q1 RULED: temporary whole listing for the pictures; the scoped form after the ground lane's join |

## RESUME PLAN (a successor starts here, by STATE alone)

1. Read the two start files on the chair's record (`docs/chair/2026-12-08/seventeenth/prompts/START-SITE-PAGE*.txt`),
   this STATE, `part0/`, and the chair's answers to Q1 to Q4.
2. THE GUARD FIRST (prompt 5d): `tests/design/galleryFilterCeiling.test.jsx` (or an arm in an existing gallery test):
   render `GalleryList` with no filter applied at a desk and a phone width and count the filter values a visitor sees
   without opening anything (inputs not inside a closed `details`, plus chips). Ceiling: today's figure
   (`part0/MEASURE.md`, measure 7), may only fall; the tip's figure is 0 with nothing applied (every fold closed; a fold
   opens on load only when it holds an applied value).
3. RED FIRST, one arm for the list page (`tests/design/siteGrammarSheet.test.js`, AT THE END under a heading comment
   `// gallery`): the list's root is `.sg`; no element of its body carries an inline font-size, a left stripe, a
   radius, a shadow or a fill; each anchor of `part0/SOURCE.md` (c) is present (`#gallery-search` at least). Red at the
   base, green at the tip; one plant each, restored byte for byte.
4. THE BEHAVIOUR ARM (prompt 5c): for a fixed set of choices (none; Size Town; Size Town + Terrain River Valley;
   Surface Has image; search "moss"; sort Newest), drive `useGalleryPageState` (or the list with a stubbed
   `src/lib/gallery.js`) and record the query the server is asked for, and the address bar; the record at the tip
   equals the base's (store the base's record as the arm's expectation, made at the base by execution).
5. COMPOSE (layout only, no word): `GalleryPage.jsx` renders, ONLY when `tab === 'settlements'` on the list path, a
   `<div className="sg">` with one `sg-sheet`: `gx-headrow` (head with kicker, h1, deck; `Button variant="gold"`
   "Forge your own" calling `onNavigate('generate')` as today), `gx-tabs` (the same three buttons and the same state and
   ARIA as `Segmented` gives today), then `GalleryList` recomposed: `gx-find` (search with id `gallery-search`, sort,
   phone "Filters" fold), `gx-browse` (`gx-side` with the folds; `gx-results` with the applied line, the count live
   region with its `countRef`, notices, cards, Load more as a plain button). The Maps and Campaigns tabs (closed doors)
   keep today's header, switch and body to the pixel (branch on `tab`). New files: `src/components/gallery/GalleryListCard.jsx`
   (the list's own card; `GalleryCard.jsx` stays for the hubs), `src/styles/galleryPage.css` (the sample's `extra.css`
   gallery rules, every selector under `.sg`, minus the rules that exist only because the fragment is a drawing), with
   its arm in `siteGrammarSheet.test.js`. `GalleryTopbar.jsx` and `GalleryFilterShell.jsx` are shared with Maps and
   Campaigns: not changed; the list stops using them. Imports in the page's module: `siteGrammar.css`, `siteWash.css`,
   `wash/wash-gallery.css` (after Q1).
6. THE GROUND (after Q1): `WASH_NAMES` + `gallery`; `node scripts/generate-wash-outlines.mjs` then `--check`; the view's
   row in `VIEW_GROUNDS` with `width: 'working'`; the phone position (`PHONE_POS` gallery 64% 0%) looked at and said.
7. PICTURES (one commit under `pictures/`, at once to the chair by sha), then the proofs: the recipe's steps 7 and 8,
   off-paper 0 with its plant, scroll and print base beside tip, the proof tool on the Gallery family and the fixed set,
   `tests/design/contrast.test.js`, `tests/lint/pageClashCensus.walker.test.js`, the door tables' tests and
   `tests/components/doorSites.walker.test.js` before and after, `uiA11yContract.walker` before and after.
8. Page 2 (empty, filtered nothing) after Q4.

## FOR THE OWNER

Nothing on the site has changed yet. ON THIS LANE (not merged): the Gallery's list stands on clear paper over its
painting, in the accepted drawing's order: the title and its line with one gold "Forge your own" at the right; the three
tabs as words over a rule; search, then sort; the filters closed at the left in named groups of tick boxes (on a phone
behind one "Filters" button that folds them down); the chosen filters named in one line with "Clear all"; two cards a
row at a desk, one on a phone, each with its picture, name, facts, the lines some towns have, and its vote, views,
comments and Share at the foot. Empty and nothing-found say what they say today, as a notice.

## FOR THE OWNER'S SIGNING

Nothing yet.

## FOR THE OWNER'S VETO (words), wave 7, old beside new, where a visitor sees it

- CUT: the small line over the title, "From the community" (every state). Q2.
- CUT: the gold "N votes" badge over a card's picture; the vote button in the card's foot is the count's one printing. Q3.
- CUT: a card's date (e.g. "Nov 1, 2026"); it stays on the town's own page; the sorts "Newest" and "Recently
  updated" remain.
- CHANGED: a card's facts "Town / 141 pop. / Riverside" (the terrain `riverside`) becomes "Town, River Valley, 141
  pop." (commas; the terrain in the filter's and Create's word: Riverside to River Valley, Plains to Plains /
  Farmland, Hills to Rolling Hills, Forest to Forest / Woodland, Desert to Desert / Arid; the population after the
  terrain). RULED-1 G3.
- CHANGED: the filter box's "Clear" (shown when a filter is on) becomes a line over the count, "Filters: <the applied
  values>", with "Clear all". RULED-1 G6.
- GONE WITH THE BOX: the desk's printed heading "Filters" (now the column's spoken name only); the gold figure beside
  a group's head and beside the phone's "Filters" (the applied line names the values instead).
- CHANGED FORM, SAME WORDS: the tags print as one line joined by commas ("Merchant Council, Low Magic, River Fish") where
  each was its own chip; the reactions as one line ("Worth exploring 3, Well made 1"); the curated, unlisted and
  living-world marks as one line in the card's body ("Curated, Living world 72"), off the picture.

## SITE-PAGE GALLERY 2

`git rev-parse HEAD` at the seat's start: 53a5dca541551918fee1fee070e407652a23d876 (2026-12-08, the expected tip).
Seat: SITE-PAGE GALLERY 2, successor, this lane's one writer. Unit: PAGE 1 ALONE, the Gallery's list at `/gallery`, in
every state it has, in the order (a) guards, (b) composition, (c) ground, (d) pictures, (e) proofs, (f) measures and close.

### THE CHAIR'S RULINGS ON PART 0 (recorded whole, 2026-12-08, from the seating prompt)

- Q2, THE KICKER "From the community": CUT. The accepted sample has it gone and the governing plan orders it. A CUT
  row for the owner's veto, wave 7.
- Q3, THE VOTE CONTROL: THE VOTE BUTTON STAYS, in the card's foot, as the ONE printing of the count: the fragment's
  "0 votes" in the foot IS that control. The same component's behaviour to the letter: its pressed state, its spoken
  name, its handler, its disabled state, its 44 px target. It takes the product's plain button face; the voted state
  is told by weight or a rule, never by a hue of its own. THE GOLD "N votes" BADGE OVER THE PICTURE IS CUT (the doubled
  figure). The foot's order: the vote button, the views, the comments, Share ("Copied" as today).
- THE DATE ON A CARD: CUT (the plan's order; it stays on the town's own page). A CUT row for his veto, wave 7; the two
  sorts by date ("Newest", "Recently updated") remain.
- THE POPULATION: STAYS, in the card's facts line after the terrain, as today's function prints it (two sorts order by it).
- THE CARD'S FACTS LINE, RULED-1 G3: "Town, River Valley, 141 pop.": commas, not strokes. THE TERRAIN'S WORD on a card
  is the SAME label the filter and Create print for that value (one name for one thing): "River Valley", not
  "Riverside"; "Plains / Farmland", not "Plains". Drawn from the one source the filter draws it from. Each changed
  word a row for his veto, wave 7.
- THE APPLIED LINE, RULED-1 G6: "Filters: <the applied values>" with "Clear all" as its own button, in place of the
  filter box's "Clear". A row for his veto.
- EVERY LINE A CARD PRINTS FOR SOME LISTINGS ONLY (the curated mark, the living-world mark, the description, the
  reactions, the tags as one plain line of the same words): STAYS, with its words unchanged, in the card's body. A mark
  laid over the picture today moves into the body. The stub listings show one of each.
- THE MAKER'S LINE ("by <name>"): NOT BUILT BY THIS SEAT (it names a person in public; the frames' seat reads the
  record first). The card is built without it, as the fragment's second card stands.
- THE FILTER GROUPS' HEADS, the switch's spoken name: THE PRODUCT'S hold ("Culture"; "Gallery view"). The Terrain
  filter's order stays as it is.
- Q4, THE EMPTY GALLERY: the accepted form ("No public dossiers yet.", then the Founding Worlds) IS PAGE 2 AND NOT THIS
  SEAT'S. For this push the empty state and the filtered-nothing state are set by the notice device with TODAY'S WORDS
  AND CONTROLS, every one (the lead, the dismiss control with its spoken name, "Forge your own" in the notice on the
  plain face since the head holds the page's one gold action, "No settlements match your filters." with "Clear
  filters", the count line). Nothing of them is cut.
- THE HUBS: the three-line proposal above (HUBS) is ACCEPTED as this lane's page 3, a later seat's. No hub moves under
  this push: proved in (e).
- THE OTHER TWO TABS (Maps, Campaigns): if a tab can be reached with its door closed, what it prints then is a state of
  THIS page, set on the sheet by the notice device with the product's words (the door's line as the doors' lanes built
  it). A tab's open-door body is behind a closed door and takes nothing. The tab is not in the address, so the wash
  holds under all three.

THE TWO TABS WITH THEIR DOORS CLOSED (the launch state), from part 0 (`part0/SOURCE.md` (g) row 2 and (h) last row):
both tabs are reachable (the switch shows all three; a press is local state, nothing in the address). Maps prints the
page's head and the switch, then the door: the two words "Under development" drawn in gold lettering on one square
dark panel (`UnderDevelopment door=share-maps`); no search, no filters, no count, no fetch. Campaigns is the same with
`door=share-campaign`. So both are states of this page: built on the same sheet under the same head and switch, the
door's panel set as the page's notice, the panel itself unchanged.

THE JOIN'S FORM (step (c)): `git show <lane/fourth-join-2026-12-06 at abf124ea21>:src/config/pageBackgrounds.js | grep -c
"export function viewPage"` printed 0 (2026-12-08). So: `gallery` listed WHOLE in one commit of its own marked
TEMPORARY; the pictures are taken on it; no "every other page" proof on that tree until the chair sends the join's sha.

### WHERE IT STANDS (SITE-PAGE GALLERY 2)

(a) THE GUARDS: BUILT (`tests/design/galleryListGuards.test.jsx`, its base record `galleryListGuards.base.json`, a
rationale row in `scripts/mutation-coverage-manifest.json`). Executed at the base (53a5dca541 plus the test alone):
- THE CEILING (filter values a visitor sees at once on opening, nothing applied, signed out; may ONLY FALL: the figure
  must EQUAL the ceiling): desk 40, phone 0, GREEN at the base. Plant: ceiling 39, red (1 failed); restored, `cmp` equal.
- THE COMPOSITION (root `.sg` with one `.sg-sheet`; no inline font size, left stripe, corner, shadow or fill in its
  body; `#gallery-search`, the group "Gallery view", the polite count line "2 public settlements"): RED at the base,
  desk and phone (2 failed: the root is not `.sg`). This is its plant.
- THE BEHAVIOUR (six choices: none; Size Town; Town + River Valley; Has image; search "moss"; sort Newest; every RPC
  name and argument in order, the address, every navigate call): recorded at the base by execution
  (`GALLERY_GUARD_RECORD=1`); every choice asks `list_gallery_dossiers` only, the address stays `/gallery`, nothing
  navigates. Plant: one argument altered in the record ("newest" to "relevant"), red (1 failed); restored, `cmp` equal.
- `tests/lint/mutationCoverageManifest.test.js`: the new file has its row; the one red left is the base's own
  (`tests/design/siteGrammarSheet.test.js` has none: another lane's, said once).
(b) THE COMPOSITION: BUILT. Layout `d5346c462` (words unchanged), words `0a8ee1043` (the rulings), a layout fix
`4a6f542b4` (the head's action on the product's solid gold face, `primary`, where `gold` drew a pale face; the card's
picture edge to edge). Files: `GalleryPage.jsx` (all three tabs on one `.sg` working sheet: `gx-headrow` head with the
one gold action, `gx-tabs` switch with Segmented's ARIA, the tab's body; a closed tab's door set in a `.sg-notice`,
the door's panel unchanged), `gallery/GalleryList.jsx` (find row, folds, applied line, count line, notices, cards, Load
more plain), `gallery/GallerySidebar.jsx` (folds of tick boxes; `appliedValues`), NEW `gallery/GalleryListCard.jsx`
(the list's own card; GalleryCard stays the hubs'), `gallery/GalleryTopbar.jsx` (adds `countWords`, `searchOffWords`,
`GalleryFindFields`, `GalleryCountLine`; its own render unchanged, so Maps and Campaigns are as they were), NEW
`src/styles/galleryPage.css` (the sample's list rules under `.sg`; not carried: `.gx-cards3` with `!important` and the
frame's rules). The desk/phone switch is `useIsMobile(901)` (the sample's 900 px): one form of the filters is mounted.
THE GUARDS AT THE TIP: the ceiling 0 at a desk and 0 on a phone (lowered from 40 and 0 in the layout commit, the
commit that lowers the count); the composition arm GREEN at both widths (the arm's exclusion, said here: a shared
primitive, `.sf-btn`, and the picture, `.gx-pic`, are used as drawn and are not the page's body text); the behaviour
record EQUAL for all six choices.
EVERY PIN RUN BY NAME, base `2cba2da58` beside tip (31 files, `sh scripts/gate-tail.sh npx vitest run <files>`): base
3 red (presumedThings 2, safetyReaderBytes 1: the base's own, the same failing lines at the tip, none in a gallery
file); tip after re-keying the same 3 and no other (405 passed). PINS RE-KEYED (the accepted composition moves them;
old beside new, none loosened):
- `galleryFocusOrder` source order: old `gallery-main-layout` then `<GalleryTopbar` then `<GallerySidebar`; new for
  GalleryList `gx-find` then `<GalleryFindFields` then `<GallerySidebar` (Maps and Campaigns keep the old). The sweep's
  #160 anchor re-keyed to swap the find row's two lines; planted it reds the re-keyed test, restored `cmp` equal.
- `galleryFilterNames.census`: old chips (buttons) under an h3 in a section; new tick boxes under a `summary` in its
  `details`. Same expectation (Create's words, the vocabulary's order).
- `gallerySidebarRestore`: old a pressed chip / a bottom sheet behind "Filters"; new a checked tick box in a fold open on
  load / one "Filters" fold closed on opening that shows "Size" once opened.
- `galleryFilterParity` (Settlements arm only): old the shell's bordered aside and h2 "Filters"; new `aside.gx-side`
  named "Filters", no style of its own, folds, no glyph. The Maps arm unchanged.
- `galleryPage.test` `getByText('Filters')` to the column named "Filters"; `galleryListErrorSurface` the chip "Town"
  to the tick box "Town".
- `aboutSplit` header parity: GalleryPage leaves the PageHeader list; a new arm holds that it writes ONE head, the
  grammar's (`sg-head` once, no `<PageHeader`).
- `lucideTotality`: GalleryPage's frozen row deleted (it no longer imports `Sparkles`), a shrink.
- `economyReadModelCoverage`: GallerySidebar's classification deleted (no longer a reader), a shrink.
UNMOVED, said: `loadingNarrationRatchet` 29 (the two literals stay, one each in GalleryList and GalleryTopbar);
`rawButtonBaseline` (no raw `<button>` added: every control is the Button primitive); `tierWord.census`,
`uiA11yContract.walker`, `doorSites.walker`, `doorMounts.walker`, `copy.test`, `mobileTapFloor`, `contrast`,
`pageClashCensus.walker` green both sides. `siteGrammarSheet`: a `// gallery` arm reads `galleryPage.css` (green; plant
`border-radius: 4px` reds it; restored `cmp` equal).
NUMBERS AND THEIR SOURCES: the count (`countWords`: `total` from the RPC's `total_count`); votes `voteCountLabel`;
views, comments `formatNumber`; population `populationLabel`; living world `clampAliveness`; reactions'
names `REACTION_LABELS`, top three as the card's summary; terrain `TERRAIN_LABELS`; tier `TIER_LABELS`. None typed.
(c) THE GROUND: the outline `gallery` named and GENERATED (`e85e6b3e8`, seed 11246, `--check` OK; `PHONE_POS.gallery
64% 0%` kept: at 390 the painting's figures stand right of centre under the header, as the pictures show), and the view
listed WHOLE in `f80dcc145` (TEMPORARY). Gates: viewGrounds, pageBackgrounds, washOutlines, washWrapper,
siteGrammarSheet: 76 + 11 passed. NO "every other page" proof on this tree.
(d) THE PICTURES: `824d5e3f3`, twelve frames and a README under `pictures/` (`tools/pictures.mjs`).
(e) THE PROOFS: NOT BEGUN; they wait for the join's scoped form (see the STOP below).

### SITE-PAGE GALLERY 2 STOP <(e), the proofs: they wait for the join's scoped form>

The seat stops at its context line with (a) to (d) pushed. BUILT: the guards, the composition (layout, words), the
outline, the TEMPORARY whole listing, the pictures (`824d5e3f3`, sent to the chair). LEFT, BY LETTER, for a successor:
- (c) finish: when the chair sends the join's sha holding `export function viewPage` in `src/config/pageBackgrounds.js`:
  `git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD` (keep both sides of `WASH_NAMES` and
  `VIEW_GROUNDS` on a conflict, then `node scripts/generate-wash-outlines.mjs` and `--check`); REPLACE the TEMPORARY
  line (`f80dcc145`) by `gallery: Object.freeze({ pages: Object.freeze({ list: Object.freeze({ wash: 'gallery', width:
  'working' }) }) }),`; run `tests/config/viewPages.test.js` and `tests/components/viewPageGround.test.jsx` with the
  recipe's gates.
- (e) THE PROOFS on that tree: every other page of the view (a hub, a frame `/gallery/dunham`, the players' link) and
  of the site equal to the pixel, base `2cba2da58` beside tip, at 1440 and 390 (the proof tool, `rebuild-guard/tools/
  proofPages.mjs`); off the paper 0 at both widths with its plant (`site-ground/tools/offPaper.mjs`, served with
  `tools/withMockBackend.mjs` for the listed state); scroll and print base beside tip (`scrollCost.mjs`,
  `printMeasure.mjs`; where the base's page is shorter than two screens, hold the tip against `/terms` and `/pricing`
  in the same run); the walkers by name before and after (`uiA11yContract.walker`, `doorSites.walker` with its count of
  sites, `doorMounts.walker`, `contrast`, `pageClashCensus.walker`); NO HUB MOVES (the hubs render `GalleryCard` and
  `GalleryHubPage`, neither changed: prove it by the pixel).
- (f) THE MEASURES beside the sample's (`MEASURES.md` rows, grep only), FOR THE OWNER'S SIGNING (nothing yet), the
  pictures removed in a commit of their own, close `SITE-PAGE GALLERY BUILT <sha>`.
Tools: `tools/pictures.mjs` (four previews: base plain 4181, tip plain 4182, base configured 4183, tip configured 4184;
configured = `VITE_SUPABASE_URL=https://mock.supabase.co VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e
VITE_E2E_LOCAL_DATA=false npm run build -- --mode e2e`; Chromium at `/opt/pw-browsers/chromium`).
REDS NOT THIS LANE'S (said once): `presumedThings.walker` (2), `safetyReaderBytes` (1), `mutationCoverageManifest`
(siteGrammarSheet's row), and those the first seat listed; on the join, `moduleScopeCwdRatchet` and the
negative-assertion walker on `washOutlines.test.js` (the ground's lane cures both).

## SITE-PAGE GALLERY 3

Seat: SITE-PAGE GALLERY 3, this lane's one writer, from 8517b0723d (2026-12-08 21:53 UTC). Units in order: (c) the join
and the scoped entry, (e) every proof on the scoped tree, (f) the close. No word and no layout of SITE-PAGE GALLERY 2's
is changed.

### (c) THE JOIN AND THE SCOPED ENTRY: BUILT

- THE JOIN HOLDS THE GROUND FOR ONE PAGE WITHIN A VIEW, by ancestry: `git merge-base --is-ancestor f4f458a8c7
  741fe2e3c0` HELD (and 8b1a832543 HELD).
- MERGED: `lane/fourth-join-2026-12-06` at 741fe2e3c0a8ba622a1b4dca9682f96effb62551, the merge
  f3580860670b89f2b69e4cb533da5d6bb1c437b5. One conflict, `src/config/pageBackgrounds.js`, no word judged: both sides of
  `WASH_NAMES` kept (`['terms', 'privacy', 'about', 'roadmap', 'gallery']`) and of `VIEW_GROUNDS` (About's and the
  Roadmap's entries beside the gallery's). `node scripts/generate-wash-outlines.mjs` rewrote the five outlines with no
  change; `--check` OK, 5 outlines.
- THE SCOPED ENTRY (8399afb3e): the TEMPORARY line of f80dcc145 replaced by
  `gallery: Object.freeze({ pages: Object.freeze({ list: Object.freeze({ wash: 'gallery', width: 'working' }) }) }),`.
- THE ARM OF THIS SEAT (arm 4 of `tests/design/galleryListGuards.test.jsx`, no new file): in the real `VIEW_GROUNDS`
  the list washed (`gallery`, `working`, the base's painting fields) and every other `gallery` key of
  `tests/config/viewPages.today.json` (hubs `/gallery/terrain/coastal`, `/gallery/at-war`; the frame
  `/gallery/some-slug`; five store states each: 25 keys) equal to the base field for field. RED FIRST, by plant: the
  whole-view entry put back, 25 failed, 2 passed; restored, sha256 equal.
- GATES by name at the tip (`sh scripts/gate-tail.sh npx vitest run ...`): the recipe's step 7 (`viewGrounds`,
  `pageBackgrounds`, `washOutlines`, `washWrapper`, `siteGrammarSheet`) with `viewPages`, `viewPageGround` and
  `galleryListGuards`: 8 files, 424 passed, 2 skipped (`siteGrammarSheet`'s two build arms, no `dist` in the tree),
  exit 0. `viewPages` 284, `viewPageGround` 12, `galleryListGuards` 37.
- EVERY OTHER TEST THAT READS `pageBackgrounds.js`, by name (`pageBackgroundsAssets`, `aboutGrammar`, `roadmapGrammar`,
  `boundBookReport`, `negativeAssertionAnchor.walker`, `dossierProseManifest`, `landingRealmTwins`, with
  `mutationCoverageManifest`): 5 red at the tip, THE SAME 5 at the join 741fe2e3c0, none in a gallery file
  (`mutationCoverageManifest`: `wordsBuildC.pins.test.js` has no row; the negative-assertion walker: `aboutSplit`,
  `accountMenuRows`, `accountSeatTransferPanelSilent`, `copy.test`, `phantomQuota`; `dossierProseManifest` 3). Said
  once, not chased.

### (e) THE PROOFS: STOPPED AT THE PROOF TOOL (2026-12-08 22:26 UTC)

THE PROOF TOOL, base the join 741fe2e3c0 (the tree this lane changes, so every difference is the lane's) beside the
tip 3a39dd90a, every page of its list at 1440 and 390 (`rebuild-guard/tools/proofPages.mjs` build, take, compare;
the report `proofs/proof-741fe2e3c0-3a39dd90a.md`): 150 page-widths, 141 equal to the pixel and the character, 9 differ.
- EQUAL, 0 pixels: the fixed set (create, compendium-entry, public-frame, pricing, terms, both widths); every other page
  of the view (gallery-hub-war, gallery-hub-terrain, gallery-hub-tier, public-frame, party-link, gallery-report, both
  widths); the dead address; every page of the site but the nine below.
- `create-member-back@1440`, 4,440 px (0.252%), one "↓" line: THE BASE RUN'S FLAKE. Retaken twice each side: base beside
  tip 0 and 0 at both widths; the base's first take beside the base's own retake differs by the same 4,440 px.
- THE LIST'S FOUR STATES, 8 page-widths (gallery 2,707,044 px 95.474% and 1,187,586 px 96.516%; gallery-empty
  2,043,609 px 89.425% and 433,529 px 87.049%; gallery-maps and gallery-campaigns 83.0% and 63.7%), the composition
  ruled. Their text, line by line: every difference is a ruled row (the kicker cut, Q2; the gold "N votes" badges cut,
  Q3; the dates cut; the filter values in closed folds and the box's heading "Filters" gone, G6 and the ceiling; the
  tags as one line, same words; the facts line in commas, G3; the empty page's "↓", the shell's arrow, gone with the
  page's height 1,587 to 1,108 px) EXCEPT ONE:
- THE DIFFERENCE NOT RULED: the facts line of all six cards at both widths, "Town / 141 pop. / River" becomes "Town,
  river, 141 pop." (12 printings). The fixture's terrain is `river` (`e2e/support/pageProof.js`), a value outside the
  vocabulary (`TERRAIN_LABELS`: plains, forest, hills, riverside, coastal, mountain, desert, the seven Create writes;
  `src/domain/resolveTerrain.js`). The base drew it "River" by the old card's `textTransform: 'capitalize'`; the list's
  card (`GalleryListCard.jsx` line 97, `TERRAIN_LABELS[item.terrain] || human(item.terrain)`) prints the raw key with
  no case, where the same seat cased every other unlabelled value by `.gx-cap` (the tick boxes, the applied line, the
  tags). The veto row above ("/ River" becomes "River Valley") does not hold for this value: only `riverside` becomes
  "River Valley". A word's case on the card is the predecessor's layout; this seat changes none: STOP.
- THE CHAIR'S CHOICE (my recommendation first): (1) a seat wraps the facts line's unlabelled terrain in `.gx-cap` as
  the tick boxes are (one span; the seven labelled values unchanged; the base's "River" restored); or (2) rule the raw
  key ("river") as the page's print for a value outside the vocabulary, a row for the owner's veto. Either way the veto
  row's "(or "/ River", ...)" is corrected to name `riverside` alone.

RUN AND GREEN, base beside tip, by name: `uiA11yContract.walker`, `doorSites.walker` (47 sites both sides, its tables
equal to the join's), `doorMounts.walker`, `contrast`, `pageClashCensus.walker`: 109 passed both sides, exit 0. THE
BEHAVIOUR RECORD of the six choices: EQUAL at the tip (arm 3 of `galleryListGuards`, 37 passed, in (c)'s gates).
NOT RUN (they wait on the chair's choice, since choice (1) changes the tree): off the paper with its plant, the scroll
share, print.

RESUME PLAN (SITE-PAGE GALLERY 4, from STATE alone): on the chair's choice, (1) the span in its own layout commit with
the guards and the pins by name again, or (2) the ruled row written; then (e) whole on the new tip: the proof tool
again, base the join 741fe2e3c0 (or the join then merged) beside the tip (`node <T> build --tree <base checkout> --work
/home/user/pb`, `take ... --chromium /opt/pw-browsers/chromium`, `compare`; about 25 minutes for both takes); off the
paper at 1440 and 390 with its plant (`site-ground/tools/offPaper.mjs` on the configured build served by `npx vite
preview --outDir /home/user/pt/configured`, under `--import ./docs/.../gallery/tools/withMockBackend.mjs`); THE SCROLL
SHARE (the chair, 21:55 UTC: dropped of scrolled frames on the worst of at least three runs, raster ms a frame beside
it; passes at no more than twice the base's worst share and raster a frame no more than a quarter above; a base page
shorter than two screens held against `/terms` and `/pricing` in the same run; counts beside every share); print;
then (f): the pictures out in a commit of their own, the gathered veto rows (wave 7) and moved figures, close
`SITE-PAGE GALLERY 4 BUILT <sha>`.

## SITE-PAGE GALLERY 4

Seat: SITE-PAGE GALLERY 4, this lane's one writer, from 24be3e179 (2026-12-08 22:44 UTC). Units in order: (c') the join
merged first, (d') the span the chair ruled (CHOICE (1)), (e) every proof on that tip, (f) the close. No other word and
no layout of the predecessors' is changed.

THE CHAIR'S RULING ON GALLERY 3's CHOICE (2026-12-08, the seating prompt, point 3), recorded whole: CHOICE (1). A value
outside the vocabulary is cased on the card as the base cased it. In the facts line of `GalleryListCard.jsx`, a tier
or a terrain that has no label prints through `.gx-cap` (as the tick boxes, the applied line and the tags); a value
that has a label prints its label to the character, unwrapped. The fixture's line reads "Town, River, 141 pop."; its
only difference from the base is the ruled commas (G3). The veto row is corrected: "River Valley" is `riverside`'s
label alone.

### (c') THE JOIN MERGED: BUILT

- MERGED: `lane/fourth-join-2026-12-06` at c9d474ebd5e625547bc32a77dddbab1dc85182e4 (57 commits past 741fe2e3c0: About
  and the Roadmap, the ground's unit 1b and closing STATE, lane C's cure, the Guide at d9f1f9137, the Hall at
  84055aa23), the merge 227bb84314eb73a135fc66728ecaf4d33c102d8d. What the join holds is read by ancestry:
  `git merge-base --is-ancestor c9d474ebd5 227bb84314` HELD.
- TWO CONFLICTS, both shared lines, no word judged: `src/config/pageBackgrounds.js` (`WASH_NAMES` now
  `['terms', 'privacy', 'first-hundred', 'about', 'roadmap', 'guide', 'gallery']`; `VIEW_GROUNDS` keeps the join's
  `first-hundred` and `about-guide` entries beside the gallery's scoped entry) and `tests/design/siteGrammarSheet.test.js`
  (the Gallery's step-6 arm and the Guide's step-6 arm, both kept whole, one after the other).
  `node scripts/generate-wash-outlines.mjs` wrote the seven outlines, `wash-gallery.css` unchanged (seed 11246);
  `--check` OK, 7 outlines.
- THE RECIPE'S TESTS by name (`sh scripts/gate-tail.sh npx vitest run` `viewGrounds`, `pageBackgrounds`, `washOutlines`,
  `washWrapper`, `siteGrammarSheet`, `viewPages`, `viewPageGround`, `galleryListGuards`): at the merge 8 files, 429
  passed, 2 skipped (`siteGrammarSheet`'s two build arms, no `dist`), exit 0 (`viewPages` 284, `galleryListGuards` 37,
  `siteGrammarSheet` 17, `viewPageGround` 12). At the join c9d474ebd5 (its own checkout; `galleryListGuards` is not
  there): 7 files, 390 passed, 2 skipped, exit 0. Green alike.

### (d') THE SPAN (CHOICE (1)): BUILT

- THE LAYOUT COMMIT 6c32f25785617319a796bfb67e600c785c8fba08 (`GalleryListCard.jsx` and its arm, nothing else): the
  facts line is built of three parts, each with its label and whether its class cases it; a tier or a terrain with no
  label (`TIER_LABELS`, `TERRAIN_LABELS`) prints inside `<span className="gx-cap">`; a labelled one, and the
  population, print as bare text. The commas and the order are as G3 ruled. The fixture's `river` prints "River" again
  through `.gx-cap` (`text-transform: capitalize`, `galleryPage.css` line 33).
- THE ARM (arm 5 of `tests/design/galleryListGuards.test.jsx`, no new file), on the real card: an unlabelled tier
  (`outpost`) and an unlabelled terrain (`river`) each inside `.gx-cap`, the line's text "outpost, river, 141 pop.";
  a labelled tier and terrain (`town`, `riverside`) print "Town, River Valley, 141 pop." with no element in the line.
  RED FIRST at d39d88149: 1 failed (the unlabelled arm), 38 passed. At the span: 39 passed. PLANT (the wrapper removed,
  the cased branch printing the bare label): 1 failed, 38 passed; restored, sha256 equal.
- THE GUARDS AND THE PINS BY NAME, before the span (d39d88149, its own checkout) beside the span (31 files:
  `aboutSplit`, `doorMounts.walker`, `doorSites.walker`, `galleryCampaignsTab`, `galleryFilterParity`,
  `galleryListErrorSurface`, `galleryPage`, `galleryPageErrorBoundary`, `phoneChromeFloor.census`,
  `underDevelopmentDoors`, `viewPageGround`, `contrast`, `galleryFilterNames.census`, `galleryFocusOrder`,
  `galleryListGuards`, `guidanceOrigin.walker`, `lucideTotality`, `mutationCoverageManifest`,
  `negativeAssertionAnchor.walker`, `observedShapeBaseline`, `observedShapeCorpus.graph`, `observedShapeMigration`,
  `observedShapeReaders.walker`, `observedShapeSentinel`, `pageClashCensus.walker`, `presumedThings.walker`,
  `rawButtonBaseline`, `uiA11yContract.walker`, `campaignRuntimeRouteGate`, `gallerySidebarRestore`,
  `safetyReaderBytes`): before 5 failed, 552 passed; after 5 failed, 554 passed (the two new). THE SAME FIVE, their
  failure text equal line for line (diffed): `phoneChromeFloor.census` (1), `negativeAssertionAnchor.walker` (1),
  `observedShapeReaders.walker` (2), `safetyReaderBytes` (1); none names a gallery file and none moved. Said once,
  not chased. The veto row on the facts line now names `riverside` alone (FOR THE OWNER'S VETO, above).

### (e) EVERY PROOF ON THE TIP: PASSED (2026-12-08, 23:00 to 23:21 UTC)

The tip measured is 5e21bbadd2 (the span ab079c942 plus `tools/scrollCostPasses.mjs`, no product file); the base is
the join merged, c9d474ebd5, in its own checkout.
- THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs` build, take, compare; report
  `proofs/proof-c9d474ebd5-5e21bbadd2.md`): 150 page-widths, 142 equal to the pixel and the character (the fixed set,
  both widths; every other page of the view: gallery-hub-war, gallery-hub-terrain, gallery-hub-tier, public-frame,
  party-link, gallery-report; every other page of the site; `create-member-back`, the earlier base run's flake, equal
  this time). 8 differ, the list's four states at both widths (gallery 2,707,044 px 95.474% and 1,187,586 px 96.516%;
  gallery-empty 2,043,609 px 89.425% and 433,529 px 87.049%; gallery-maps 83.000% and 63.708%; gallery-campaigns
  82.994% and 63.686%), the composition ruled. THEIR TEXT, line by line: every difference is a ruled row (the kicker
  cut, Q2; the "N votes" badges cut, Q3; the dates cut; the filter values in closed folds and the box's heading
  "Filters" gone, G6 and the ceiling; the tags as one line, same words; the empty page's shell arrow "↓" gone with the
  page's height). The facts line reads "Town, River, 141 pop." (base "Town / 141 pop. / River"), its only difference
  the ruled commas and order (G3). NO TEXT DIFFERENCE LEFT UNRULED.
- OFF THE PAPER (`site-ground/tools/offPaper.mjs`, the tip's configured build under `tools/withMockBackend.mjs`): 1440,
  0 of 133 boxes (3 screens, 1,026,734 px read); 390, 0 of 124 boxes (6 screens, 955,606 px). PLANTS: 1440
  `.sg .gx-card-body { transform: translateX(-600px) }` 9,065 px, 14 boxes; 390 (the sheet is the full width there,
  so the only wash is the band over it) `.sg h1 { transform: translateY(-90px) }` 3,626 px, 1 box ("Gallery").
- THE SCROLL PROOF, by the chair's wording of 22:42 UTC, ONE SITTING 23:17:35 to 23:20:04 UTC, turn about, three runs
  each (base gallery, tip gallery, /terms, /pricing at 1440; base gallery, tip gallery at 390). The lane's copy of the
  tool, `tools/scrollCostPasses.mjs` (the counting unchanged: it names each dropped frame [pass, place, ms]); every
  run's line in `proofs/scroll-sitting-5e21bbadd2.jsonl`. A FACT FOR THE CHAIR: the base list at 1440 is 1,587 px on
  a 900 px screen, 1.76 screens, under the two the wording names; at 390 it is 3,155 on 844. So at 1440 the tip is
  read against the base AND against /terms and /pricing; every reading passes against all three.
  1440, frames a run: base 72, tip 111 (the tip page is 1,969 px), terms 324, pricing 273.
  (i) RASTER A FRAME, worst run: tip 16.098 ms (1,786.8 ms over 111 frames) against base 14.880 (limit 18.600),
  terms 17.221 (21.526), pricing 16.573 (20.716). PASS.
  (ii) THE REST OF A PASS, worst share: tip 1 of 99 (1.01%; at most one dropped, passes by itself) against base 3 of 60
  (5.00%), terms 2 of 312 (0.64%), pricing 6 of 261 (2.30%). PASS.
  (iii) THE START OF A PASS, middle run: tip 2 of 12 (0.67 a pass) against base 2 of 12, terms 2 of 12, pricing 2 of
  12. PASS.
  390, frames a run: base 237, tip 228. (i) tip 0.794 ms (181.0 over 228) against base 6.101 (limit 7.626). (ii) tip 1
  of 216 (0.46%) against base 5 of 225 (2.22%). (iii) tip 0 of 12 against base 1 of 12. PASS.
- PRINT (`site-ground/tools/printMeasure.mjs`, base beside tip): 1440 ground 64.09% to 32.32% (PDF 2 pages to 2); 390
  68.75% to 70.46% (PDF 2 pages to 3). The 390 share rose, so its source was read (a scratch probe under print media,
  text transparent): THE TIP PRINTS NO PAINTING at either width (no element paints a background image; the base's
  `.parchment-bg.page-painted` painting is gone); its non-plain pixels are the grammar card's own fill (`li.sg-card`,
  rgb(244, 234, 208), six cards), which the base's cards did not have (theirs rgb(255, 251, 245)). The print shows no
  painting: PASS.
- CONTRAST AND THE CENSUS: `contrast` and `pageClashCensus.walker` green at the span (in (d')'s 31 pins). THE BEHAVIOUR
  RECORD of the six choices: EQUAL (arm 3 of `galleryListGuards`, 39 passed).

