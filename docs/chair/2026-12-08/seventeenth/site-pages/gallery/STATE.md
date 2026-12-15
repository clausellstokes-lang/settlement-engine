SITE-PAGE GALLERY 5 BUILT b8533c7de175bf5a5ab25185a1174156422368d6 (SITE-PAGE GALLERY 4 BUILT 1ef145d4d778bc460fe90543c2ec99b9800b2210). `git rev-parse HEAD` at the seat's start: 24be3e1791ca5a5477122a2c968f7e04598a5d74 (2026-12-08)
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
  not chased. CORRECTED (SITE-PAGE GALLERY 5, the reader's finding 2.2): the "before" d39d88149 already held this
  lane's edit of `aboutSplit` (d5346c462), so the walker's red was THIS LANE'S OWN (green on the base c9d474ebd5,
  red at the tip naming `aboutSplit` line 317); the reds not the lane's are FOUR, not five:
  `phoneChromeFloor.census` (1), `observedShapeReaders.walker` (2), `safetyReaderBytes` (1). The walker is cured in
  SITE-PAGE GALLERY 5 (2.2). The veto row on the facts line now names `riverside` alone (FOR THE OWNER'S VETO, above).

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

### (f) THE CLOSE

- THE PICTURES LEFT THE LANE in a commit of their own, 1ef145d4d778bc460fe90543c2ec99b9800b2210 (the twelve frames
  and their README; the owner has them; commit 824d5e3f3 keeps them). The join carries no picture.
- THE LANE AT ITS CLOSE: the join c9d474ebd5 merged (227bb8431); the span (6c32f2578); every proof passed on
  5e21bbadd2 (the span and a lane tool, no product file after it). No word changed by this seat; no layout of the
  predecessors' changed but the one ruled span.

### FOR THE OWNER: EVERY VETO ROW, OLD BESIDE NEW (wave 7)

| Old (today, on `/gallery`) | New (the rebuilt list) | Where a visitor sees it | Wave |
|---|---|---|---|
| "From the community", the small line over the title | cut (Q2) | every state of the list, Maps and Campaigns too | 7 |
| the gold "N votes" badge over a card's picture | cut; the vote button in the card's foot is the count's one printing (Q3) | every card | 7 |
| a card's date ("Nov 1, 2026") | cut from the card; it stays on the town's own page; the sorts "Newest" and "Recently updated" stay | every card | 7 |
| a card's facts "Town / 141 pop. / Riverside" (the terrain `riverside`) | "Town, River Valley, 141 pop." (commas; the terrain in the filter's and Create's word: Riverside to River Valley, Plains to Plains / Farmland, Hills to Rolling Hills, Forest to Forest / Woodland, Desert to Desert / Arid; the population after the terrain) (RULED-1 G3). A tier or terrain outside the vocabulary keeps the base's case: "Town / 141 pop. / River" becomes "Town, River, 141 pop." (the chair's CHOICE (1)) | every card | 7 |
| the filter box's "Clear" (shown when a filter is on); its SPOKEN NAME "Clear" at a desk, "Clear all N active filters" in the phone's sheet | a line over the count, "Filters: <the applied values>", with "Clear all" (RULED-1 G6); its SPOKEN NAME at a desk the words it shows, "Clear all", nothing more; on a phone what the base's sheet spoke, "Clear all N active filters" (the chair's ruling on the reader's finding 1.1, SITE-PAGE GALLERY 5) | when a filter is on | 7 |
| the desk's printed heading "Filters"; the gold figure beside a group's head and beside the phone's "Filters" | gone with the box: "Filters" is the column's spoken name only; the applied line names the values instead | the filters | 7 |
| the tags as chips; the reactions as chips; the curated, unlisted and living-world marks over the picture | same words, new form: one line joined by commas ("Merchant Council, Low Magic, River Fish"; "Worth exploring 3, Well made 1"; "Curated, Living world 72"), the marks in the card's body | every card that has them | 7 |

### FOR THE OWNER: EVERY FIGURE THAT MOVED, OLD BESIDE NEW

| Figure | Old (base) | New (tip) |
|---|---|---|
| filter values shown at once on opening, nothing applied (the ceiling; may only fall) | 40 at a desk (34 chips, 6 tick boxes), 0 on a phone | 0 and 0 |
| the list's page words (proof tool), 1440 / 390 | 201 / 144 | 134 / 129 |
| the empty list's page words, 1440 / 390 | 124 / 67 | 69 / 64 |
| Maps and Campaigns page words, both widths | 22 | 19 (the kicker) |
| the list's height, 1440 / 390 | 1,587 / 3,155 px | 1,969 / 3,074 px |
| the empty list's height, 1440 / 390 | 1,587 / 1,156 px | 1,108 / 1,277 px |
| Maps and Campaigns height, 1440 | 1,021 px | 1,077 px |
| text off the paper, 1440 / 390 | (not on the wash) | 0 of 133 boxes / 0 of 124 |
| scroll, raster a frame on the worst run, 1440 / 390 | 14.880 / 6.101 ms | 16.098 / 0.794 ms |
| scroll, dropped frames after the fourth of a pass, worst run, 1440 / 390 | 3 of 60 / 5 of 225 | 1 of 99 / 1 of 216 |
| scroll, dropped in the first four frames of a pass, middle run, 1440 / 390 | 2 of 12 / 1 of 12 | 2 of 12 / 0 of 12 |
| print: share of main not plain, 1440 / 390 | 64.09% / 68.75% (the painting) | 32.32% / 70.46% (the cards' own fill; no painting) |
| print: PDF pages, 1440 / 390 | 2 / 2 | 2 / 3 |
| the wash outlines in the tree | 5 (at the earlier join) | 7 (the join's six names and the gallery) |

### NOT THIS LANE'S: WHAT EACH LATER PAGE SHARES WITH THE LIST (point 5)

- THE EMPTY GALLERY (page 2): the same `GalleryList` and `galleryPage.css`, the same scoped ground (`list`), the
  same find row, filter column and applied line; only the cards' place differs (`gallery.emptyTitle` is printed
  nowhere today).
- THE HUBS (page 3): nothing of the list's layout; they render `GalleryHubPage` and `GalleryCard`, unchanged, and keep
  today's ground by the scoped entry (arm 4 of `galleryListGuards` pins them field for field); they share the
  vocabulary (`TERRAIN_LABELS`, `TIER_LABELS`) the list's facts line prints.
- THE PUBLIC FRAMES (`/gallery/<slug>`): the view's `frame` page, today's ground (arm 4); they share only the
  listing's data the card reads (src/lib/gallery.js) and the vote's behaviour.
- THE MAKER'S LINE ("by <name>"): not on the list's card (it names a person in public); the card was built so a line
  can join its facts and marks lines later, in the card's body, without a change to the layout.

### FOR A READER SEAT: EVERY TEST WHOSE TEXT A SEAT OF THIS LANE EDITED

Each row is the lane's own commits on the file (first parent, no merge), the lines removed and added, word for word
(a long dash in a test's text is written "[long dash]", the rule of a pushed file). The lane's own new arms are in
`galleryListGuards.test.jsx` (five arms: the ceiling, the composition, the behaviour, the ground, the case) and the
`// gallery` arm of `siteGrammarSheet.test.js`; every other row is a re-key named in SITE-PAGE GALLERY 2's "PINS
RE-KEYED", none loosened.

| Test (file) | Commits of this lane | Before (the lines removed, word for word) | After (the lines added, word for word) |
|---|---|---|---|
| `scripts/mutation-coverage-manifest.json` | 2cba2da58 | (none) | `"gallery-list-guards-red-first-2026-12-08": "The Gallery list's guards (SITE-PAGE GALLERY 2): each arm was shown to bite by a plant in the lane's sweep, restored byte for byte (the ceiling set one below its figure reds; the behaviour record altered at one argument reds), and the composition arm is red at the base and green at the tip by execution; recorded in docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md.",`<br>`"tests/design/galleryListGuards.test.jsx": {`<br>`"kind": "rationale",`<br>`"ref": "gallery-list-guards-red-first-2026-12-08"`<br>`},` |
| `scripts/mutation-sweep.sh` | d5346c462 | `perl -0pi -e 's/(        <GalleryTopbar\n.*?\/>\n)(        <GallerySidebar\n.*?\/>\n)/$2$1/s' src/components/gallery/GalleryList.jsx`<br>`check_caught "site-defects-c/P11 the Gallery search box comes first in the keyboard order" src/components/gallery/GalleryList.jsx "npx vitest run tests/design/galleryFocusOrder.test.jsx --no-file-parallelism" "the search box is the first stop of the Settlements tab, before any filter"` | `# RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the list stands in the site grammar; the phone's filter fold is written`<br>`# before the search and sort (the find row's two lines swapped).`<br>`perl -0pi -e 's/(        <GalleryFindFields [^\n]*\/>\n)(        \{folded && <GallerySidebar form="phone" [^\n]*\n)/$2$1/s' src/components/gallery/GalleryList.jsx`<br>`check_caught "site-defects-c/P11 the Gallery search box comes first in the keyboard order" src/components/gallery/GalleryList.jsx "npx vitest run tests/design/galleryFocusOrder.test.jsx --no-file-parallelism" "GalleryList.jsx: the search strip is written before the filter sidebar"` |
| `tests/components/aboutSplit.test.jsx` | d5346c462 | `'src/components/GalleryPage.jsx',` | `// RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): GalleryPage left this list for the site grammar's head (below).`<br>`it('the Gallery writes ONE head, the site grammar\'s (the owner accepted sample 5)', () => {`<br>`const src = read('src/components/GalleryPage.jsx');`<br>`expect(src.match(/className="sg-head"/g)?.length).toBe(1);`<br>`expect(src).not.toMatch(/<PageHeader\b/);`<br>`});` |
| `tests/components/galleryFilterParity.test.jsx` | d5346c462 | `test('the Settlements panel renders the shared bordered shell + Filters header', () => {`<br>`<GallerySidebar filters={{}} onToggleArray={noop} onToggleBool={noop} onClear={noop} isSignedIn={false} />,`<br>`const panel = container.querySelector('.gallery-sidebar-panel');`<br>`expect(panel.style.border).toContain('1px solid');   // the bordered aside`<br>`expect(screen.getByRole('heading', { name: 'Filters' })).toBeTruthy();` | `// RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the owner accepted the Gallery's list in the site grammar (sample`<br>`// 5), so the Settlements filters leave the shared bordered shell for the grammar's folded filters: a column named`<br>`// "Filters", each group a fold, no border or fill of its own, still no glyph. The Maps and Campaigns panels (behind`<br>`// their doors) keep the shell below.`<br>`test('the Settlements panel renders the grammar\'s folded filters in a column named Filters', () => {`<br>`<GallerySidebar filters={{}} onToggleArray={noop} onToggleBool={noop} isSignedIn={false} />,`<br>`const panel = container.querySelector('aside.gx-side');`<br>`expect(panel.getAttribute('style')).toBeNull();      // no border, fill or corner of its own`<br>`expect(panel.querySelector('.sg-filters details summary')).toBeTruthy();`<br>`expect(screen.getByRole('complementary', { name: 'Filters' })).toBeTruthy();` |
| `tests/components/galleryListErrorSurface.test.jsx` | d5346c462 | `fireEvent.click(screen.getByRole('button', { name: 'Town' }));` | `// RE-KEYED (SITE-PAGE GALLERY 2): the Size value is a tick box in a fold, where it was a chip.`<br>`fireEvent.click(screen.getByRole('checkbox', { name: 'Town', hidden: true }));` |
| `tests/components/galleryPage.test.jsx` | d5346c462 | `expect(screen.getByText('Filters')).toBeTruthy();` | `// RE-KEYED (SITE-PAGE GALLERY 2): the desk's filters are a column named "Filters" (the sample's), where a`<br>`// bordered box printed the heading "Filters".`<br>`expect(screen.getByRole('complementary', { name: 'Filters' })).toBeTruthy();` |
| `tests/design/galleryFilterNames.census.test.jsx` | d5346c462 | `const h = [...container.querySelectorAll('h3')].find((el) => el.textContent.startsWith(heading));`<br>`return within(h.closest('section')).getAllByRole('button').map((b) => b.textContent);` | `// RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the accepted composition draws each group as a fold ('details')`<br>`// under its head ('summary') with its values as tick boxes, where it drew chips (buttons) under an h3 in a section.`<br>`// The census reads the same thing, the printed name of every value of the group, from the new form.`<br>`const s = [...container.querySelectorAll('summary')].find((el) => el.textContent.startsWith(heading));`<br>`return within(s.closest('details')).getAllByRole('checkbox', { hidden: true }).map((b) => b.closest('label').textContent.trim());` |
| `tests/design/galleryFocusOrder.test.jsx` | d5346c462 | `for (const file of ['GalleryList.jsx', 'GalleryMaps.jsx', 'GalleryCampaigns.jsx']) {`<br>`const layout = src.indexOf('className="gallery-main-layout"');`<br>`const topbar = src.indexOf('<GalleryTopbar', layout);` | `// RE-KEYED for GalleryList.jsx (SITE-PAGE GALLERY 2, 2026-12-08): the list stands in the site grammar, its search`<br>`// and sort in the find row ('gx-find', '<GalleryFindFields') written before either form of the filters`<br>`// ('<GallerySidebar'); it was the shared layout grid ('gallery-main-layout', '<GalleryTopbar'). The two tabs behind`<br>`// their doors keep the old form.`<br>`const FORMS = {`<br>`'GalleryList.jsx': ['className="gx-find"', '<GalleryFindFields'],`<br>`'GalleryMaps.jsx': ['className="gallery-main-layout"', '<GalleryTopbar'],`<br>`'GalleryCampaigns.jsx': ['className="gallery-main-layout"', '<GalleryTopbar'],`<br>`};`<br>`for (const file of Object.keys(FORMS)) {`<br>`const layout = src.indexOf(FORMS[file][0]);`<br>`const topbar = src.indexOf(FORMS[file][1], layout);` |
| `tests/design/galleryListGuards.base.json` | 2cba2da58 | `(no file)` | `(the behaviour record of the six choices, written by execution at the base 2cba2da58; 187 lines)` |
| `tests/design/galleryListGuards.test.jsx` | 2cba2da58, d5346c462, 8399afb3e, 6c32f2578 | `const CEILING = { desk: 40, phone: 0 };`<br>`const offenders = [...root.querySelectorAll('[style]')].filter((el) => {` | `/** @vitest-environment jsdom */`<br>`/**`<br>`* tests/design/galleryListGuards.test.jsx: the Gallery's list ('/gallery'), the guards its recomposition in the`<br>`* site grammar stands behind (SITE-PAGE GALLERY, seventeenth chair; lane STATE`<br>`* 'docs/chair/2026-12-08/seventeenth/site-pages/gallery/STATE.md').`<br>`*`<br>`* THREE ARMS, each driven through the real GalleryPage, the real useGalleryPageState and the real`<br>`* src/lib/gallery.js against a mocked Supabase client (the seam galleryListErrorSurface.test.jsx uses):`<br>`*`<br>`* 1. THE CEILING: the filter values a visitor sees at once on opening the page, with nothing applied, at a desk`<br>`*    and on a phone (a tick box or a pressed-state chip not inside a closed fold). A ceiling that may ONLY FALL:`<br>`*    the figure must equal the ceiling, so a fall is recorded by lowering the ceiling in the same change.`<br>`*    Base (the join ea155aa2ad, measured in part 0): 40 at a desk (34 chips, 6 tick boxes), 0 on a phone.`<br>`* 2. THE COMPOSITION: the list's root is the grammar's ('.sg' holding one '.sg-sheet'); no element of its body`<br>`*    carries an inline font size, a left stripe, a rounded corner, a shadow or a fill of its own; the page's`<br>`*    anchors resolve ('#gallery-search', the polite count line, the tabs' group "Gallery view"). RED at the base.`<br>`* 3. THE BEHAVIOUR: for a fixed set of choices the page asks the server the same question (every RPC name and its`<br>`*    arguments, in order) and leaves the address as it was, equal to the record made at the base by execution`<br>`*    ('galleryListGuards.base.json'; 'GALLERY_GUARD_RECORD=1' rewrites it, at the base only).`<br>`*/`<br>`import fs from 'node:fs';`<br>`import path from 'node:path';`<br>`import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';`<br>`import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';`<br>`const mocks = vi.hoisted(() => ({`<br>`supa: { rpc: null },`<br>`nav: { navigate: null },`<br>`mobile: false,`<br>`storeState: {`<br>`auth: { user: null },`<br>`savedSettlementsLoaded: true,`<br>`savedSettlementsOwnerId: null,`<br>`savedSettlementsHydrationGeneration: 0,`<br>`setSavedSettlements: () => {},`<br>`},`<br>`}));`<br>`vi.mock('../../src/lib/supabase.js', () => ({`<br>`isConfigured: true,`<br>`supabase: { rpc: (...args) => mocks.supa.rpc(...args), from: () => ({}) },`<br>`setSessionPersistence: () => {},`<br>`hasActiveRecoveryFlow: () => false,`<br>`consumeRecoveryFlow: () => null,`<br>`}));`<br>`vi.mock('../../src/lib/saves.js', () => ({ saves: { list: () => Promise.resolve([]) } }));`<br>`vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: (...a) => mocks.nav.navigate(...a) }));`<br>`vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => mocks.mobile, isMobileNow: () => mocks.mobile }));`<br>`vi.mock('../../src/store/index.js', () => ({`<br>`useStore: Object.assign(selector => selector(mocks.storeState), { getState: () => mocks.storeState }),`<br>`}));`<br>`vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: () => <div data-testid="public-dossier" /> }));`<br>`import GalleryPage from '../../src/components/GalleryPage.jsx';`<br>`// The ceiling (arm 1). Lowered, never raised: equal to the figure the page shows.`<br>`const CEILING = { desk: 40, phone: 0 };`<br>`const ROWS = [`<br>`{ id: 'd1', public_slug: 'dunham', name: 'Dunham', tier: 'town', terrain: 'riverside', population: 141, total_count: 2 },`<br>`{ id: 'm1', public_slug: 'mossgate', name: 'Mossgate', tier: 'town', terrain: 'coastal', population: 2392, total_count: 2 },`<br>`];`<br>`let calls;`<br>`beforeEach(() => {`<br>`calls = [];`<br>`mocks.mobile = false;`<br>`mocks.nav.navigate = vi.fn();`<br>`mocks.supa.rpc = vi.fn(async (name, args) => {`<br>`calls.push([name, args ?? null]);`<br>`return { data: name === 'list_gallery_dossiers' ? ROWS : [], error: null };`<br>`});`<br>`window.localStorage.clear();`<br>`window.history.replaceState(null, '', '/gallery');`<br>`});`<br>`afterEach(() => { cleanup(); });`<br>`/** The filter values shown at once: a tick box or a pressed-state chip, not a tab, not inside a closed fold. */`<br>`function shownFilterValues() {`<br>`const all = [...document.querySelectorAll('input[type="checkbox"], button[aria-pressed]')];`<br>`return all.filter(el => !el.closest('[aria-label="Gallery view"]')`<br>`&& !el.closest('details:not([open])')`<br>`&& !/^(Upvote\|Remove upvote\|Sign in to vote)/.test(el.getAttribute('aria-label') \|\| ''));`<br>`}`<br>`async function settle() {`<br>`await waitFor(() => expect(screen.getByText(/2 public settlements/)).toBeTruthy());`<br>`}`<br>`/** A filter value by its printed name, whichever control draws it (a chip at the base, a tick box at the tip). */`<br>`function filterControl(name) {`<br>`const box = screen.queryAllByRole('checkbox', { name, hidden: true });`<br>`if (box.length) return box[0];`<br>`return screen.getAllByRole('button', { name, hidden: true }).find(b => b.hasAttribute('aria-pressed'));`<br>`}`<br>`describe('THE CEILING: filter values shown at once on opening, nothing applied (may only fall)', () => {`<br>`for (const width of ['desk', 'phone']) {`<br>`test('${width}: the figure equals the ceiling ${CEILING[width]}', async () => {`<br>`mocks.mobile = width === 'phone';`<br>`render(<GalleryPage onNavigate={() => {}} />);`<br>`await settle();`<br>`expect(shownFilterValues().length).toBe(CEILING[width]);`<br>`});`<br>`}`<br>`});`<br>`describe('THE COMPOSITION: the list stands in the grammar', () => {`<br>`for (const width of ['desk', 'phone']) {`<br>`test('${width}: root .sg with one .sg-sheet; no inline size, stripe, corner, shadow or fill; anchors present', async () => {`<br>`mocks.mobile = width === 'phone';`<br>`const { container } = render(<GalleryPage onNavigate={() => {}} />);`<br>`await settle();`<br>`const root = container.firstElementChild;`<br>`expect(root?.classList.contains('sg')).toBe(true);`<br>`expect(root.querySelectorAll(':scope > .sg-sheet').length).toBe(1);`<br>`const offenders = [...root.querySelectorAll('[style]')].filter((el) => {`<br>`const s = el.style;`<br>`return s.fontSize \|\| s.borderLeft \|\| s.borderLeftWidth \|\| s.borderRadius \|\| s.boxShadow`<br>`\|\| s.background \|\| s.backgroundColor \|\| s.backgroundImage;`<br>`}).map(el => '${el.tagName.toLowerCase()}.${el.className}: ${el.getAttribute('style')}');`<br>`expect(offenders).toEqual([]);`<br>`expect(root.querySelector('#gallery-search')).not.toBeNull();`<br>`expect(within(root).getByRole('group', { name: 'Gallery view' })).toBeTruthy();`<br>`const status = root.querySelector('[role="status"][aria-live="polite"]');`<br>`expect(status?.textContent).toBe('2 public settlements');`<br>`});`<br>`}`<br>`});`<br>`const RECORD = path.join(path.dirname(new URL(import.meta.url).pathname), 'galleryListGuards.base.json');`<br>`const CHOICES = {`<br>`none: [],`<br>`sizeTown: [['filter', 'Town']],`<br>`sizeTownRiverValley: [['filter', 'Town'], ['filter', 'River Valley']],`<br>`hasImage: [['filter', 'Has image']],`<br>`searchMoss: [['search', 'moss']],`<br>`sortNewest: [['sort', 'newest']],`<br>`};`<br>`describe('THE BEHAVIOUR: the same choices ask the server the same question and leave the address as it was', () => {`<br>`const record = {};`<br>`for (const [key, steps] of Object.entries(CHOICES)) {`<br>`test(key, async () => {`<br>`render(<GalleryPage onNavigate={() => {}} />);`<br>`await settle();`<br>`for (const [kind, value] of steps) {`<br>`const before = calls.length;`<br>`if (kind === 'filter') fireEvent.click(filterControl(value));`<br>`if (kind === 'search') fireEvent.change(document.querySelector('#gallery-search'), { target: { value } });`<br>`if (kind === 'sort') fireEvent.change(screen.getByRole('combobox', { name: 'Sort settlements' }), { target: { value } });`<br>`await waitFor(() => expect(calls.length).toBeGreaterThan(before), { timeout: 2000 });`<br>`await settle();`<br>`}`<br>`const got = {`<br>`calls,`<br>`address: '${window.location.pathname}${window.location.search}',`<br>`navigated: mocks.nav.navigate.mock.calls,`<br>`};`<br>`record[key] = got;`<br>`if (process.env.GALLERY_GUARD_RECORD === '1') {`<br>`const prior = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')) : {};`<br>`fs.writeFileSync(RECORD, '${JSON.stringify({ ...prior, [key]: got }, null, 2)}\n');`<br>`return;`<br>`}`<br>`const base = JSON.parse(fs.readFileSync(RECORD, 'utf8'));`<br>`expect(got).toEqual(base[key]);`<br>`});`<br>`}`<br>`});`<br>`const CEILING = { desk: 0, phone: 0 };`<br>`// A shared primitive (Button, IconButton: '.sf-btn') is used as drawn, and the picture ('.gx-pic') is the`<br>`// subject's own material: neither is the page's own body text.`<br>`const offenders = [...root.querySelectorAll('[style]')].filter(el => !el.closest('.sf-btn, .gx-pic')).filter((el) => {`<br>`* 4. THE GROUND: in the real VIEW_GROUNDS (no seam), the list alone stands on the wash; every other page of the`<br>`*    view (a hub, a frame, the players' link) resolves field for field as on the base ('viewPages.today.json').`<br>`*    RED while the view was listed whole (the TEMPORARY entry of f80dcc145).`<br>`import { resolveLocation } from '../../src/lib/routes.js';`<br>`import { resolveViewBackground, viewPage } from '../../src/config/pageBackgrounds.js';`<br>`describe("THE GROUND: only the list stands on the wash; every other page of the view keeps today's ground", () => {`<br>`const FIELDS = ['url', 'href', 'type', 'isFlow', 'clean', 'paintedBelowHeader', 'scrimProfile', 'ground', 'washName', 'width'];`<br>`const TODAY = JSON.parse(fs.readFileSync(path.join(path.dirname(RECORD), '../config/viewPages.today.json'), 'utf8'));`<br>`const argsOf = (key) => {`<br>`const address = key.slice(0, key.lastIndexOf(' '));`<br>`const [mode, settled] = key.slice(key.lastIndexOf(' ') + 1).split('/');`<br>`const { view, params } = resolveLocation(address);`<br>`const search = address.includes('?') ? address.slice(address.indexOf('?')) : '';`<br>`return { view, params, search, wizardMode: mode === 'null' ? null : mode, settlement: settled === 'true' };`<br>`};`<br>`const keys = Object.keys(TODAY).filter((k) => argsOf(k).view === 'gallery');`<br>`const others = keys.filter((k) => viewPage(argsOf(k)) !== 'list');`<br>`test('the table holds the list, a hub and a frame of the view', () => {`<br>`const pages = new Set(keys.map((k) => viewPage(argsOf(k))));`<br>`expect([...pages].sort()).toEqual(['frame', 'hub', 'list']);`<br>`});`<br>`test('the list: the wash named gallery on the working sheet, over the base painting', () => {`<br>`const r = resolveViewBackground(argsOf('/gallery null/false'));`<br>`expect([r.ground, r.washName, r.width]).toEqual(['wash', 'gallery', 'working']);`<br>`expect(FIELDS.slice(0, 7).map((f) => r[f])).toEqual(TODAY['/gallery null/false'].slice(0, 7));`<br>`});`<br>`for (const key of others) {`<br>`test('${viewPage(argsOf(key))} ${key}: today's ground, field for field', () => {`<br>`const r = resolveViewBackground(argsOf(key));`<br>`expect(FIELDS.map((f) => r[f])).toEqual(TODAY[key]);`<br>`});`<br>`}`<br>`});`<br>`* 5. THE CASE OF A VALUE OUTSIDE THE VOCABULARY (the chair's CHOICE (1), SITE-PAGE GALLERY 4), on the real`<br>`*    GalleryListCard: in the facts line a tier or a terrain with no label prints inside the capitalising class`<br>`*    ('.gx-cap'), as the base cased it; a value with a label prints its label to the character, with no wrapper.`<br>`*    RED before the span; its plant (the wrapper removed) reds it.`<br>`import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';`<br>`describe('THE CASE: a value outside the vocabulary is cased on the card as the base cased it', () => {`<br>`const facts = (item) => {`<br>`const { container } = render(`<br>`<ul><GalleryListCard item={{ slug: 's', name: 'S', ...item }} onOpen={() => {}} onVote={() => {}} voting={false} /></ul>,`<br>`);`<br>`return container.querySelector('.sg-card-meta');`<br>`};`<br>`test('an unlabelled tier and an unlabelled terrain each print inside .gx-cap', () => {`<br>`const line = facts({ tier: 'outpost', terrain: 'river', population: 141 });`<br>`expect(line.textContent).toBe('outpost, river, 141 pop.');`<br>`expect([...line.querySelectorAll('.gx-cap')].map((el) => el.textContent)).toEqual(['outpost', 'river']);`<br>`});`<br>`test('a labelled tier and a labelled terrain print their labels to the character, unwrapped', () => {`<br>`const line = facts({ tier: 'town', terrain: 'riverside', population: 141 });`<br>`expect(line.textContent).toBe('Town, River Valley, 141 pop.');`<br>`expect(line.children.length).toBe(0);`<br>`});`<br>`});` |
| `tests/design/siteGrammarSheet.test.js` | d5346c462 | (none) | `// gallery`<br>`// The Gallery list's own stylesheet (SITE-PAGE GALLERY 2; the recipe's step 6): every selector under '.sg', under`<br>`// the grammar's law (no corner, no shadow, no colour literal, no !important, type 14 px and over at a desk, 12 on a`<br>`// phone). Plant: a 'border-radius: 4px' added to one of its rules reds this arm.`<br>`describe('the Gallery list\'s own sheet (src/styles/galleryPage.css) keeps the grammar\'s law', () => {`<br>`const GALLERY = join(ROOT, 'src/styles/galleryPage.css');`<br>`it('every rule is under .sg and breaks nothing', () => {`<br>`const css = readFileSync(GALLERY, 'utf8');`<br>`expect(readRules(css).length).toBeGreaterThan(20);`<br>`expect(breaches(css, '.sg')).toEqual([]);`<br>`});`<br>`});` |
| `tests/lint/economyReadModelCoverage.walker.test.js` | d5346c462 | `'src/components/gallery/GallerySidebar.jsx':`<br>`'Gallery filter chips over published rows (filters.prosperity), not a live settlement read-model.',` | (none) |
| `tests/lint/lucideTotality.test.js` | d5346c462 | `'src/components/GalleryPage.jsx',` | (none) |
| `tests/ui/gallerySidebarRestore.test.jsx` | d5346c462 | `test('desktop FilterChips mark the selected facet with aria-pressed', async () => {`<br>`render(<GallerySidebar filters={{ tier: [TIER_OPTIONS[0]] }} onToggleArray={noop} onToggleBool={noop} onClear={noop} isSignedIn={false} />);`<br>`// The selected tier chip announces its on-state (was a silent gold fill only).`<br>`expect(screen.getAllByRole('button', { pressed: true }).length).toBeGreaterThanOrEqual(1);`<br>`test('mobile moves the facet wall into a BottomSheet behind a Filters trigger', async () => {`<br>`render(<GallerySidebar filters={{}} onToggleArray={noop} onToggleBool={noop} onClear={noop} isSignedIn={false} />);`<br>`// The facet sections are NOT inline [long dash] they live behind the sheet trigger.`<br>`expect(screen.queryByText('Size')).toBeNull();`<br>`const trigger = screen.getByRole('button', { name: /Filters/i });`<br>`fireEvent.click(trigger);`<br>`// Opening the sheet reveals the shared facet body.` | `// RE-KEYED (SITE-PAGE GALLERY 2, 2026-12-08): the accepted composition (sample 5) draws the values as tick boxes`<br>`// in folds, where they were chips in a bordered box; the phone keeps the facets behind ONE "Filters" control, now a`<br>`// fold ('details') where it was a bottom sheet. The same two promises, read from the new form: a selected value`<br>`// says it is on (a checked tick box, its fold open on load), and the phone shows no facet until "Filters" opens.`<br>`test('desktop: the selected facet is a checked tick box, its fold open on load', async () => {`<br>`render(<GallerySidebar filters={{ tier: [TIER_OPTIONS[0]] }} onToggleArray={noop} onToggleBool={noop} isSignedIn={false} />);`<br>`const checked = screen.getAllByRole('checkbox', { checked: true, hidden: true });`<br>`expect(checked.length).toBeGreaterThanOrEqual(1);`<br>`expect(checked[0].closest('details').open).toBe(true);`<br>`test('mobile keeps the facet wall behind one Filters fold, closed on opening', async () => {`<br>`const { container } = render(<GallerySidebar form="phone" filters={{}} onToggleArray={noop} onToggleBool={noop} isSignedIn={false} />);`<br>`const fold = container.querySelector('details.gx-phonefilters');`<br>`expect(fold.querySelector(':scope > summary').textContent).toBe('Filters');`<br>`expect(fold.open).toBe(false);`<br>`fireEvent.click(fold.querySelector(':scope > summary'));` |
| `tests/components/aboutSplit.test.jsx` (SITE-PAGE GALLERY 5) | b8533c7de | THE GUARANTEE BEFORE (word for word, the arm's title): "the Gallery writes ONE head, the site grammar's (the owner accepted sample 5)" (a source count; a second rendered h1 stayed green)<br>`it('the Gallery writes ONE head, the site grammar\'s (the owner accepted sample 5)', () => {`<br>`expect(src.match(/className="sg-head"/g)?.length).toBe(1);`<br>`expect(src).not.toMatch(/<PageHeader\b/);` | THE GUARANTEE AFTER: "the Gallery: its head is the grammar's (one h1, in .sg-head, no other) and it renders no shared page header" (by render; the negative anchored)<br>`// RE-CAST BY RENDER (SITE-PAGE GALLERY 5, 2026-12-09, the chair's ruling on the reader's finding 2.2): the Gallery's`<br>`// list is composed in the grammar, so it is held to the chair's head ruling as What this Is is (below): the list`<br>`// renders one h1, inside the page's head, and no other; and it renders no shared page header.`<br>`it('the Gallery: its head is the grammar\'s (one h1, in .sg-head, no other) and it renders no shared page header', async () => {`<br>`const Page = (await import('../../src/components/GalleryPage.jsx')).default;`<br>`const { container } = render(<Page onNavigate={() => {}} />);`<br>`const head = container.querySelector('.sg-head');`<br>`expect(head, 'the grammar\'s head').toBeTruthy();`<br>`expect(head.querySelectorAll('h1'), '.sg-head holds exactly one h1').toHaveLength(1);`<br>`expect(container.querySelector('.gx-results'), 'the list itself is rendered').toBeTruthy();`<br>`expect(container.querySelectorAll('h1'), 'the page renders no other h1').toHaveLength(1);`<br>`expect(src, 'GalleryPage renders the grammar\'s head').toMatch(/className="sg-head"/);`<br>`expect(src, 'GalleryPage does not render the shared page header').not.toMatch(/primitives\/PageHeader\.jsx\|<PageHeader\b/); // anchored: the head is asserted present just above` |
| `tests/design/galleryListGuards.test.jsx` (SITE-PAGE GALLERY 5) | 89156debb | THE GUARANTEE BEFORE: (none; no arm read the clear control's spoken name)<br>(none) | THE GUARANTEE AFTER: "THE CLEAR CONTROL'S SPOKEN NAME, a filter applied: at a desk the words it shows, on a phone the base's"<br>`* 6. THE CLEAR CONTROL'S SPOKEN NAME (the chair's ruling on the reader's finding 1.1, SITE-PAGE GALLERY 5), with a`<br>`*    filter applied, through the real page: at a desk the control speaks the words it shows, "Clear all", and nothing`<br>`*    more; on a phone it speaks what the base's phone sheet spoke, "Clear all 1 active filters". RED at cec81e11fd`<br>`*    (the desk spoke the phone's label).`<br>`describe("THE CLEAR CONTROL'S SPOKEN NAME, a filter applied: at a desk the words it shows, on a phone the base's", () => {`<br>`const SPOKEN = { desk: 'Clear all', phone: 'Clear all 1 active filters' };`<br>`for (const width of ['desk', 'phone']) {`<br>`test('${width}: the control that shows "Clear all" speaks "${SPOKEN[width]}"', async () => {`<br>`mocks.mobile = width === 'phone';`<br>`render(<GalleryPage onNavigate={() => {}} />);`<br>`await settle();`<br>`const before = calls.length;`<br>`fireEvent.click(filterControl('Town'));`<br>`await waitFor(() => expect(calls.length).toBeGreaterThan(before), { timeout: 2000 });`<br>`await settle();`<br>`const shown = screen.getAllByRole('button', { hidden: true }).filter((b) => b.textContent.trim() === 'Clear all');`<br>`expect(shown).toHaveLength(1);`<br>`expect(screen.getByRole('button', { name: SPOKEN[width], hidden: true })).toBe(shown[0]);`<br>`});`<br>`}`<br>`});` |
| `tests/ui/gallerySidebarRestore.test.jsx` (SITE-PAGE GALLERY 5) | de2a08bfd | THE GUARANTEE BEFORE: "mobile keeps the facet wall behind one Filters fold, closed on opening" (presence in the page; a fold that cannot open stayed green)<br>`test('mobile keeps the facet wall behind one Filters fold, closed on opening', async () => {`<br>`expect(fold.querySelector(':scope > summary').textContent).toBe('Filters');`<br>`fireEvent.click(fold.querySelector(':scope > summary'));`<br>`expect(screen.getByText('Size')).toBeTruthy();` | THE GUARANTEE AFTER: "mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets" (what a person sees; a fold that cannot open is red)<br>`// WHAT A PERSON SEES (SITE-PAGE GALLERY 5, 2026-12-09, the chair's ruling on the reader's finding 2.1). jsdom lays`<br>`// nothing out and keeps a closed fold's contents in the page as if it were open, so presence in the page says nothing`<br>`// of what a visitor sees. This reads the HTML rendering rule itself: a closed 'details' shows its own summary and`<br>`// nothing else, and a hidden element shows nothing.`<br>`function seen(el) {`<br>`for (let n = el; n && n !== document.body; n = n.parentElement) {`<br>`if (n.hidden \|\| n.getAttribute('aria-hidden') === 'true') return false;`<br>`const fold = n.parentElement;`<br>`if (fold?.tagName === 'DETAILS' && !fold.open && n !== fold.querySelector(':scope > summary')) return false;`<br>`}`<br>`return true;`<br>`}`<br>`// RE-CAST (SITE-PAGE GALLERY 5, 2026-12-09, the chair's ruling on the reader's finding 2.1): the guarantee is that ON`<br>`// A PHONE, PRESSING "Filters" SHOWS THE FACETS TO A PERSON. The facets are in the page inside the closed fold from`<br>`// the start, so the arm reads what a person sees ('seen', above), not presence: a fold that cannot open is red.`<br>`test('mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets', async () => {`<br>`const trigger = fold.querySelector(':scope > summary');`<br>`expect(trigger.textContent).toBe('Filters');`<br>`expect(seen(trigger)).toBe(true);`<br>`const heads = [...fold.querySelectorAll('details details > summary')];`<br>`expect(heads.map((h) => h.textContent)).toContain('Size');`<br>`expect(heads.filter(seen)).toEqual([]);`<br>`fireEvent.click(trigger);`<br>`expect(fold.open).toBe(true);`<br>`expect(heads.filter(seen)).toEqual(heads);`<br>`expect(seen(screen.getByText('Size'))).toBe(true);` |

## SITE-PAGE GALLERY 5

`git rev-parse HEAD` at the seat's start: cec81e11fd6c26c841f2c6caf32707e3d0901832 (2026-12-09). The lane closed BUILT;
the reader (`lane/page-check-gallery-2026-12-08`) gave PC AMEND on readings 1 and 2. This seat cures its three findings
(1.1, 2.1, 2.2) as the chair ruled them, and nothing else: one commit each, then the proofs.

### (1.1) THE CLEAR CONTROL'S SPOKEN NAME AT A DESK: CURED

- RULED: at a desk the control speaks the words it shows, "Clear all", and nothing more; on a phone it speaks what it
  spoke at the base ("Clear all N active filters", the base's phone sheet's label).
- RED FIRST: arm 6 of `tests/design/galleryListGuards.test.jsx` ("THE CLEAR CONTROL'S SPOKEN NAME"), through the real
  page with Town applied, finds the one button that shows "Clear all" and asks that it is the button whose accessible
  name is the ruled one. At cec81e11fd: desk RED ("Unable to find an element with the role "button" and name "Clear
  all""), phone green; 1 failed, 40 passed. After: 41 passed.
- THE CURE: `GalleryList.jsx`, the applied line's button carries its `aria-label` on a phone only (`folded`); at a
  desk it has none, so its name is its text. The veto row for G6 (FOR THE OWNER: EVERY VETO ROW) gains the spoken
  name, old beside new.


### (2.1) `gallerySidebarRestore`, THE PHONE ARM, NOW GOES RED: CURED

- THE GUARANTEE IT HOLDS: ON A PHONE, PRESSING "Filters" SHOWS THE FACETS TO A PERSON.
- WHY IT COULD NOT GO RED: jsdom lays nothing out and keeps a closed fold's contents in the page, so its last line,
  `getByText('Size')`, passed whether the fold opened or not.
- THE RE-CAST: a helper `seen` reads the HTML rendering rule (a closed `details` shows its own summary and nothing
  else; a hidden element shows nothing). The arm asks: "Filters" is seen; every group head inside the fold ("Size"
  among them) is unseen on opening and the fold is closed; after the press the fold is open and every group head is
  seen.
- THE READER'S PLANT, repeated (an `onClick` that prevents the default on the summary of `details.gx-phonefilters` in
  `GallerySidebar.jsx`): the arm as it stood, GREEN (2 passed); the re-cast arm, RED ("expected false to be true",
  the fold's `open` after the press); restored, sha256 a884e10e891acdbdeeebc1abbc3970aca93cd481e4260a03138c7ec1f4cb6ac1
  equal. Clean: 2 passed.

### (2.2) `aboutSplit`'s ARM FOR THE GALLERY'S HEAD, BY RENDER, ITS NEGATIVE ANCHORED: CURED

- THE GUARANTEE IT HOLDS, as the same file holds it for What this Is: THE LIST RENDERS ONE h1, INSIDE THE PAGE'S
  HEAD, AND NO OTHER (and renders no shared page header).
- THE RE-CAST: the arm renders the real `GalleryPage` (the list, the Settlements tab), asks that `.sg-head` holds
  exactly one h1, that the list (`.gx-results`) is rendered, and that the page renders exactly one h1; its source
  scan asks the head present (`className="sg-head"`), then the shared page header absent, the negative marked
  `// anchored:` on its own line as the walker requires (the What this Is arm's form).
- THE READER'S PLANT, repeated (a second `<h1>` as the first child of `div.gx-results` in `GalleryList.jsx`): the arm
  as it stood, GREEN (38 passed); the re-cast arm, RED ("the page renders no other h1: ... to have a length of 1 but
  got 2"); restored, sha256 of `GalleryList.jsx` equal (the 1.1 tree). Clean: `aboutSplit` and
  `negativeAssertionAnchor.walker` 47 passed, exit 0.
- THE WALKER: green on the base c9d474ebd5 (as the reader found), RED at cec81e11fd (1 failed: `aboutSplit` line 317,
  frozen ceiling 0), GREEN on this tree. THE LIST OF REDS CORRECTED in SITE-PAGE GALLERY 4 (d'), above: the walker's
  red was this lane's own; the reds not the lane's are four, `phoneChromeFloor.census` (1),
  `observedShapeReaders.walker` (2), `safetyReaderBytes` (1).

### THE PROOFS (2026-12-09, 01:00 to 01:20 UTC)

- THE LANE'S ARMS AND THE TWO WALKERS, BY NAME, cec81e11fd (its own checkout) beside the tip b8533c7de, 29 files (the
  readers of `GalleryList.jsx` and `GalleryPage.jsx` by name, the lane's arms `galleryListGuards`, `siteGrammarSheet`,
  `gallerySidebarRestore`, `aboutSplit`, `galleryFilterParity`, `galleryFilterNames.census`, `galleryFocusOrder`,
  `galleryListErrorSurface`, `galleryPage`, `uiA11yContract.walker`, and the two walkers): BEFORE 6 failed, 407
  passed; AFTER 5 failed, 408 passed, 2 skipped (`siteGrammarSheet`'s two build arms: no `dist` in the tree), the two
  new arms of 1.1 among the passed. THE ONE RED GONE: `negativeAssertionAnchor.walker` (red at cec81e11fd on
  `aboutSplit` line 317; green at the tip, as on the base). `sovereigntyLightingContract.walker` RED ON BOTH, the
  same line ("the estate's file count moved": 4183 against 3996; 4182 on the base; the owner's signing; this seat adds
  no test file, so its figure did not move). THE FOUR REDS NOT THE LANE'S, their failure text equal line for line
  (diffed, paths normalised): `phoneChromeFloor.census` (1), `observedShapeReaders.walker` (2), `safetyReaderBytes`
  (1).
- THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs` build, take, compare; report
  `proofs/proof-cec81e11fd-b8533c7de.md`): 150 page-widths, 149 equal to the pixel and the character; ONE flagged,
  `gallery@1440`, 4 pixels (a 3 by 2 box at x 1078, y 219), text equal, words 134 and 134. NOT A DIFFERENCE OF THE
  TREES, by execution: the gallery retaken alone twice on each build, base 1 beside base 2, tip 1 beside tip 2, base
  1 beside tip 1, base 2 beside tip 2: 0 pixels and equal text at both widths, all four; the full tip run's picture is
  4 pixels off a retake of THE SAME BUILD at the same box, and the full base run's equals the retakes. A take's own
  noise in one picture of the full tip run, said here so the chair can rule otherwise; every page equal to the pixel
  between the trees.
- THE JOIN: not re-merged. The lane's join stays c9d474ebd5 (merged by SITE-PAGE GALLERY 4); this seat's prompt
  bound it to the three cures, and the pixel proof is cec81e11fd beside the tip.
- THE READER'S TABLE (FOR A READER SEAT, above) gains three rows, each with its guarantee before and after word for
  word, then the lines removed and added.

### RESUME (SITE-PAGE GALLERY 5)

Nothing is left of the three. A short reader re-reads 89156debb (1.1), de2a08bfd (2.1), b8533c7de (2.2). The plants:
2.1 `onClick={(e) => e.preventDefault()}` on the summary of `details.gx-phonefilters` in `GallerySidebar.jsx`, 2.2 a
second `<h1>` as the first child of `div.gx-results` in `GalleryList.jsx`; each restored byte for byte.

## SITE-PAGE GALLERY 6

`git rev-parse HEAD` at the seat's start: 7e20b85e5d29a1a58d15459d81c309360fab28b2 (2026-12-09 02:17 UTC). The reader
AMENDS CHECK 1 (`lane/amends-check-2026-12-09`, its section A2) read SITE-PAGE GALLERY 5's three cures: 1.1 STANDS;
2.1 and 2.2 AMEND, each an arm that stays green when the thing it guards is taken away. This seat cures the two arms
and nothing else: one commit an arm, no product file changed. The head arm lives in `tests/components/aboutSplit.test.jsx`
(the reader's own row names it there), the phone arm in `tests/ui/gallerySidebarRestore.test.jsx`.

THE PLANTS, laid by a tool of this seat's (`tools/plant.py` in the seat's scratch, not pushed: it writes the plant into
the product file, runs the arm's file by name through `scripts/gate-tail.sh`, writes the file's saved bytes back, and
prints its sha256 before and after). Every plant restored; every sha256 equal: `GallerySidebar.jsx`
a884e10e891acdbdeeebc1abbc3970aca93cd481e4260a03138c7ec1f4cb6ac1, `GalleryPage.jsx`
9f2c9a1bacd8158e9896eaae270c87e912a6ca85ca12f16a77b6d036561a3bd0, `GalleryList.jsx`
f8e69c71209a8c9e09449de8a8c63ff4cfe5f5a0d88a6f14c1dc14bad5623220 (the reader's figures).
- P1 (`GallerySidebar.jsx`, on `details.gx-phonefilters`): `onToggle={(e) => { if (e.currentTarget.open) e.currentTarget.open = false; }}`.
- P2 (`GallerySidebar.jsx`, inside the fold): `<div hidden>{groups}</div>` in place of `{groups}`.
- P3 (`GallerySidebar.jsx`): `<h1>Filters</h1>` first in `aside.gx-side`.
- P4 (`GalleryPage.jsx`): `<header className="sg-head"><p className="sg-deck">{tr('gallery.pageSubtitle')}</p></header>` after the first.
- P5 (`GalleryList.jsx`): `import PageHeader from '../primitives/PageHeader.jsx'` and `<PageHeader as="h2" title="Settlements" />` first in `div.gx-results`.

AT THE SEAT'S START (7e20b85e5), each arm's file by name: P1 GREEN (2 passed); P2 RED (1 failed, 1 passed); P3 RED
(1 failed, 37 passed); P4 GREEN (38 passed); P4 against the OLD arm (`aboutSplit.test.jsx` as at cec81e11fd, put in
place for the run and written back, sha256 1a7534df4121a949326d5a4f640a2aacd6599daf65d0c9215f768fde68344fbb equal)
RED (1 failed, 37 passed); P5 GREEN (38 passed). The reader's colours, every one.

### (2.1) THE PHONE ARM READS ONCE THE PRESS HAS SETTLED: CURED

- THE GUARANTEE BEFORE (de2a08bfd), its title: "mobile keeps the facet wall behind one Filters fold: closed on
  opening, and pressing "Filters" shows the facets". What it read: the fold at the instant of the press.
- THE GUARANTEE AFTER, its title: "mobile keeps the facet wall behind one Filters fold: closed on opening, and
  pressing "Filters" shows the facets, read once the press has settled".
- WHY IT STAYED GREEN: a fold's `toggle` is queued and delivered after the press returns; the arm's reads ran before
  it, so a page that shuts the fold in answer to its toggle (P1) was read open.
- THE CURE: a helper `press` clicks the summary, then lets the queue run until a turn of it passes with no further
  toggle (two quiet turns, at most fifty), and returns how many toggles the press set off. Every check the arm had is
  kept and is read after `press`; one is added: the press delivered at least one toggle, so the settling is never
  read on a fold whose toggle never came.
- AFTER: clean 2 passed (three runs, each exit 0); P1 RED ("expected false to be true", the fold's `open` after the
  press, line 86); P2 RED (1 failed, 1 passed); sha256 equal.

### (2.2) THE HEAD ARM: ONE GRAMMAR HEAD AGAIN, AND NO SHARED PAGE HEADER IMPORTED OR RENDERED ANYWHERE IN THE LIST: CURED

- THE GUARANTEE BEFORE (b8533c7de), its title: "the Gallery: its head is the grammar's (one h1, in .sg-head, no
  other) and it renders no shared page header". Held by render: a `.sg-head`; one h1 in the first; `.gx-results`
  rendered; one h1 in the page. By source, `GalleryPage.jsx` ALONE: `className="sg-head"` present, no
  `primitives/PageHeader.jsx` and no `<PageHeader`.
- THE GUARANTEE AFTER, its title: "the Gallery: ONE grammar head, one h1 in it and no other h1, and no shared page
  header imported or rendered anywhere in the list".
- (i) THE COUNT COMES BACK, by render: the page renders exactly one `.sg-head` ("the page writes ONE grammar head").
- (ii) THE NEGATIVE, BY THE RENDERED TREE WHERE IT CAN BE: `primitives/PageHeader` writes no class or attribute of its
  own, so the tree cannot name it; the file mocks the module with a wrapper that renders the real header unchanged
  and counts each render (`probe`). The arm first renders the header through that module and asks the count is 1
  (the probe is live), then renders the real `GalleryPage` and asks the count is 0: a header rendered from ANY file
  of the page is red. BY SOURCE WHERE IT MUST BE: one render is one state (the desk, the Settlements tab, no
  results); a header imported for a state not reached (the phone, an empty or failed list) is not in that tree. So
  the source of every file of the list's own is read: `GalleryPage.jsx`, then every file of `src/components/gallery/`
  reached by relative imports walked from `GalleryList.jsx` (today GalleryList, galleryUtils, GalleryListCard,
  GalleryImage, GallerySidebar, GalleryTopbar and what they import there), each asked to hold neither an import of
  `primitives/PageHeader` (with or without `.jsx`) nor `<PageHeader`. The negative is anchored on its own line (the
  walk asserted to reach the page, the list and the filters, each file read non-empty); the walker stays green.
- The probe is file-wide in `aboutSplit.test.jsx` (a hoisted mock) and changes nothing a render shows: every arm of
  the file green.
- AFTER: clean 38 passed, exit 0; P3 RED (1 failed, 37 passed; the h1 count, line 366); P4 RED ("the page writes ONE
  grammar head: expected (2) to have a length of 1 but got 2", line 363); P5 RED ("the list renders no shared page
  header, from any file: expected 1 to be +0", line 367); a plant of this seat's own, P5i (P5's import alone, nothing
  rendered), RED at the source negative (line 377); every sha256 equal. `negativeAssertionAnchor.walker` 9 passed,
  exit 0.
- THE PROMPT named `galleryListGuards` for this arm; the head arm lives in `aboutSplit.test.jsx`, as the reader's row
  says, and the old arm at cec81e11fd is that file's. `galleryListGuards` is not touched.

### THE GATES (2026-12-09, 02:30 to 02:35 UTC)

28 files by name through `scripts/gate-tail.sh`, one run each at the seat's start 7e20b85e5 (a detached scratch
worktree, no commit made there, removed after) and at the tip 503bec78d: the Gallery's test files and the guards that
read its files (the readers of `GalleryPage.jsx`, `GalleryList.jsx` and `GallerySidebar.jsx` by name), the lane's arms
(`galleryListGuards`, `siteGrammarSheet`, `gallerySidebarRestore`, `aboutSplit`, `galleryFilterParity`,
`galleryFilterNames.census`, `galleryFocusOrder`, `galleryListErrorSurface`, `galleryPage`, `uiA11yContract.walker`),
the files that name the two changed test files (`aboutCurrent`, `aboutGrammar`, `aboutManifesto`,
`howToUseLivingWorld`), the walkers that read the test tree (`negativeAssertionAnchor.walker`,
`sovereigntyLightingContract.walker`, `observedShapeReaders.walker`), and the standing reds.

- BEFORE (7e20b85e5): 4 files failed, 24 passed; 5 tests failed, 360 passed, 2 skipped (367). AFTER (503bec78d): the
  same figures. The failure text equal line for line (3392 lines each, diffed, paths and times normalised).
- THE STANDING REDS READ AS SITE-PAGE GALLERY 5 SAYS, no more and no fewer: `phoneChromeFloor.census` (1),
  `observedShapeReaders.walker` (2), `safetyReaderBytes` (1), and `sovereigntyLightingContract.walker` (1, "the
  estate's file count moved": 4183 against 3996, the owner's signing; this seat adds no test file, so its figure
  does not move). `negativeAssertionAnchor.walker` green at both.
- The two skipped are `siteGrammarSheet`'s build arms (no `dist` in the tree), as before.
- No ceiling moved; nothing for the owner's signing; nothing re-recorded.

### THE READER'S TABLE (SITE-PAGE GALLERY 6)

| row | arm | guarantee before, word for word | guarantee after, word for word |
|---|---|---|---|
| 2.1 | `tests/ui/gallerySidebarRestore.test.jsx` | "mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets" | "mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets, read once the press has settled" |
| 2.2 | `tests/components/aboutSplit.test.jsx` | "the Gallery: its head is the grammar's (one h1, in .sg-head, no other) and it renders no shared page header" | "the Gallery: ONE grammar head, one h1 in it and no other h1, and no shared page header imported or rendered anywhere in the list" |

| plant | arm | colour at 7e20b85e5 | colour at 503bec78d | sha256 restored |
|---|---|---|---|---|
| P1 `onToggle` shuts the phone fold | 2.1 | GREEN (2 passed) | RED (1 failed, 1 passed) | equal |
| P2 `<div hidden>{groups}</div>` in the fold | 2.1 | RED (1 failed, 1 passed) | RED (1 failed, 1 passed) | equal |
| P3 an h1 in `aside.gx-side` | 2.2 | RED (1 failed, 37 passed) | RED (1 failed, 37 passed) | equal |
| P4 a second `sg-head` | 2.2 | GREEN (38 passed); the old arm at cec81e11fd RED (1 failed, 37 passed) | RED (1 failed, 37 passed) | equal |
| P5 `PageHeader` imported and rendered in `div.gx-results` | 2.2 | GREEN (38 passed) | RED (1 failed, 37 passed) | equal |
| P5i (this seat's own) P5's import alone | 2.2 | not run at the start | RED (1 failed, 37 passed), the source negative | equal |

### RESUME (SITE-PAGE GALLERY 6)

Nothing is left of the two rows. A short reader re-reads 9bf5d960e (2.1) and 503bec78d (2.2) and lays P1 to P5 from
the texts above. No product file changed in this seat: `git diff --stat 7e20b85e5 503bec78d` names the two test files
and this STATE alone.

SITE-PAGE GALLERY 6 BUILT 503bec78d

## SITE-PAGE GALLERY 7

`git rev-parse HEAD` at the seat's start: 0bc277e03dc322d4a3adecdff061688fec636ae2 (2026-12-09 04:41 UTC; the checkout
stood at 53a5dca54, an ancestor, and was fast-forwarded to the lane's tip). The second reader AMENDS CHECK 2
(`lane/amends-check-2-2026-12-09` at 35b2b3259, its part A) read SITE-PAGE GALLERY 6's two arms by four plants of its
own, each green: AMEND, BOTH ARMS. This seat changes the two test files and this STATE, nothing else: no product file.

THE PLANTS, each laid alone by a tool of this seat's (`tools/plant.py` in the seat's scratch, not pushed: it writes the
plant into the product file, runs the arm's file by name through `scripts/gate-tail.sh`, writes the saved bytes back
and prints the sha256 of the three product files; with `base` it also puts the arm's test file as at 0bc277e03 in place
for the run and writes it back). The forms stay in the chair's prompt; here each is named by what it breaks for a person.
- P1 (the first reader's): the phone's Filters fold shuts itself the moment it opens.
- P4 (the first reader's): the page writes a second grammar head under the first.
- P5 (the first reader's): the list imports the shared page header and draws it over the results.
- N1 (the second reader's): the phone's Filters fold opens, then a timer shuts it a moment later (50 ms).
- N2 (the second reader's): the facets inside the opened fold are hidden by a style (`display: none`), not an attribute.
- N3 (the second reader's): on a phone only, the list writes a second grammar head over the filters and results.
- N4 (the second reader's): the page imports the shared page header in double quotes under another local name and
  draws it on the facet hub, a branch the arm does not render.

The three product files' sha256, at the start and after every plant (the reader's figures): `GallerySidebar.jsx`
a884e10e891acdbdeeebc1abbc3970aca93cd481e4260a03138c7ec1f4cb6ac1, `GalleryList.jsx`
f8e69c71209a8c9e09449de8a8c63ff4cfe5f5a0d88a6f14c1dc14bad5623220, `GalleryPage.jsx`
9f2c9a1bacd8158e9896eaae270c87e912a6ca85ca12f16a77b6d036561a3bd0.

### (2.1) THE PHONE ARM: SHOWN TO A PERSON, AND STAYS SHOWN, READ AT EVERY TURN TO A STATED BOUND: CURED

- WHY IT STAYED GREEN: (a) the settling ended after two quiet turns of the queue, a few milliseconds, so a timer the
  page set in answer to the press (N1, 50 ms) came due after the last read; (b) `seen` read the hidden attribute,
  `aria-hidden` and a shut fold only, so facets hidden by a style (N2) read as seen.
- THE CURE, (a): `press` now reads the fold at EVERY turn of the queue from the press until SETTLE_MS of real time
  have passed, and returns the first read at which the facets were not shown. THE BOUND: 800 ms, four times the
  reader's latest probe (205 ms); a timer the press sets to fire later than 800 ms is outside the arm, and the file
  says so. At every read the fold must be open and every facet heading, and "Size", seen. The arm also asks the press
  delivered the fold's toggle and that more than one read was made.
- THE CURE, (b): `seen` reads the computed style as well (jsdom cascades inline and sheet styles and inherits
  `visibility`, measured in this seat by a probe test, removed): the element's own `visibility` hidden or collapse; on
  the element or any ancestor `display: none`, `opacity: 0`, a zero box (width, height, max-width or max-height 0px)
  with overflow not visible, a `transform` scaling to nothing; on any ancestor `content-visibility: hidden`. jsdom lays
  nothing out, so a box is read from its declared size, not a measured one: a box made zero by layout alone (say, a
  grid track of 0) is not read here, and is said so.
- Every check the arm had is kept.
- AFTER, the arm's file by name (`tests/ui/gallerySidebarRestore.test.jsx`): unplanted, three runs, each 2 passed,
  exit 0. N1 at the base GREEN (2 passed), after RED ("the facets stay shown at every read to 800 ms after the press":
  not shown at 53 ms). N2 at the base GREEN (2 passed), after RED (not shown at 1 ms). P1 at the base RED (1 failed),
  after RED (not shown at 1 ms). Every product file's sha256 equal after each plant.
- `negativeAssertionAnchor.walker` 9 passed, exit 0. `sovereigntyLightingContract.walker` 1 failed (the estate's file
  count, 4183 against 3996, the standing red named in GALLERY 6's close; no test file added) and
  `observedShapeReaders.walker` 2 failed (standing), as at the base.
- PUSHED ab28546bf (2026-12-09 04:52 UTC, the hook's gates passed).

### (2.2) THE HEAD ARM: ONE GRAMMAR HEAD IN THE DESK STATE AND THE PHONE STATE, AND NO SHARED PAGE HEADER IN ANY WRITING: CURED

- WHY IT STAYED GREEN: (a) the count was read in the one state jsdom renders, the desk (`useIsMobile(901)` reads false
  with no media query), so a second head written on a phone alone (N3) was never in the tree; (b) the source negative
  read the header's module path followed by a single quote only, so an import in double quotes under another local
  name, on a branch the arm does not render (N4), passed. The old arm (cec81e11fd) read
  `/primitives\/PageHeader\.jsx|<PageHeader\b/` with any quote: one hold was lost in GALLERY 6.
- THE CURE, (a), BY RENDER, NO BROWSER NEEDED: the file mocks `useIsMobile` with a switch: the real hook, unchanged,
  while the switch is off (every other arm of the file), true while the head arm renders the phone state. The arm
  renders the real `GalleryPage` in each state, the desk and the phone, each anchored on its own mark (the desk's
  filter column, the phone's Filters fold), and asks in each: one `.sg-head`, one h1 in it, the list rendered, no other
  h1, no render of the shared page header. The e2e road was not needed.
- THE CURE, (b), BY SOURCE: the negative is `/primitives\/PageHeader\b|<PageHeader\b/`: the module path in any writing
  (either quote, a backtick, a dynamic import, a comment, with or without the extension; the import is what is
  forbidden, so the local name does not matter) and `<PageHeader`. It reads every text the old arm's pattern read. The
  arm proves the pattern on seven forms (the old arm's, both quotes, the lost one, a backtick, a lazy import, a comment,
  the tag) before it reads the files. The walk of the list's own files now follows an import in either quote, with or
  without its extension (it read single-quoted imports with the extension only).
- AFTER, the arm's file by name (`tests/components/aboutSplit.test.jsx`): unplanted, three runs, each 38 passed, exit 0.

### THE PLANTS' TABLE (SITE-PAGE GALLERY 7)

Base: each arm's test file as at 0bc277e03 put in place for the run and written back. After: the tip. Each plant laid
alone, the arm's file run by name, the product file written back, its sha256 read equal to the figure above.

| plant | what it breaks for a person | arm | at the base 0bc277e03 | after (this seat) | sha256 restored |
|---|---|---|---|---|---|
| P1 | the phone's Filters fold shuts itself as it opens | 2.1 | RED (1 failed, 1 passed) | RED (1 failed, 1 passed): not shown at 1 ms | equal |
| N1 | the phone's Filters fold opens, then shuts 50 ms later | 2.1 | GREEN (2 passed) | RED (1 failed, 1 passed): not shown at 53 ms | equal |
| N2 | the opened fold's facets hidden by a style | 2.1 | GREEN (2 passed) | RED (1 failed, 1 passed): not shown at 1 ms | equal |
| P4 | a second grammar head under the first | 2.2 | RED (1 failed, 37 passed) | RED (1 failed, 37 passed): ONE grammar head (desk) | equal |
| P5 | the shared page header drawn over the results | 2.2 | RED (1 failed, 37 passed) | RED (1 failed, 37 passed): no shared page header (desk) | equal |
| N3 | a second grammar head on a phone only | 2.2 | GREEN (38 passed) | RED (1 failed, 37 passed): ONE grammar head (phone) | equal |
| N4 | the shared page header imported in double quotes under another name, drawn on the facet hub | 2.2 | GREEN (38 passed) | RED (1 failed, 37 passed): the source negative, `GalleryPage.jsx` | equal |

Unplanted at the tip, each arm by name, three runs: 2.1 2 passed (x3), 2.2 38 passed (x3), every exit 0.

### THE READER'S TABLE (SITE-PAGE GALLERY 7)

| row | arm | guarantee before (GALLERY 6), its title | guarantee after, its title |
|---|---|---|---|
| 2.1 | `tests/ui/gallerySidebarRestore.test.jsx` | "mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets, read once the press has settled" (read after two quiet turns of the queue, a few ms; seen = no hidden attribute, no aria-hidden, no shut fold) | "mobile keeps the facet wall behind one Filters fold: closed on opening, and pressing "Filters" shows the facets to a person and they stay shown, read at every turn to the stated bound" (read at every turn from the press to 800 ms, timers included; seen also by the computed style: display, visibility, opacity, a declared zero box, a scale to nothing, content-visibility) |
| 2.2 | `tests/components/aboutSplit.test.jsx` | "the Gallery: ONE grammar head, one h1 in it and no other h1, and no shared page header imported or rendered anywhere in the list" (the desk state only; the source negative single-quoted only) | "the Gallery: ONE grammar head, one h1 in it and no other h1, in the desk state and the phone state, and no shared page header imported or rendered anywhere in the list, in any writing" (both states rendered; the negative in any writing, a superset of the old arm's) |

### THE GATES (2026-12-09, 04:50 to 04:55 UTC), each by name through `scripts/gate-tail.sh`

The two arms (above); `negativeAssertionAnchor.walker` 9 passed, exit 0; the files that name the two changed test
files, `aboutCurrent` 8 passed, `aboutManifesto` 6 passed, `howToUseLivingWorld` 7 passed, `aboutGrammar` 5 passed,
each exit 0; the standing reds as GALLERY 6's close names them, no more: `sovereigntyLightingContract.walker` 1
failed (the estate's file count, 4183 against 3996; no test file added, the figure does not move),
`observedShapeReaders.walker` 2 failed ("SHRINK-ONLY" and "A1/A7"). No ceiling moved; nothing for the owner's
signing; nothing re-recorded; no product file changed (`git diff --stat 0bc277e03` names the two test files and
this STATE alone).

### RESUME (SITE-PAGE GALLERY 7)

Nothing is left of the two rows. A reader re-reads the 2.1 commit (ab28546bf) and the 2.2 commit (the next on the
lane) and lays the seven plants from the chair's prompt. Limits said, not hidden: 2.1 reads to 800 ms of real time,
and a box made zero by layout alone is not read (jsdom lays nothing out); 2.2 renders two states, the desk and the
phone, with no results; an empty or failed list is held by the source negative, not by a render.
