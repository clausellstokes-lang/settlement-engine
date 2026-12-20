# THE TABLE OF FIXES (CENSUS 2, the take of the later merge)

From the census of the built tip `2f669b080f5314cfabc5b0c053f389409bec07a0` (a tip of `lane/fifth-join-2026-12-13`), taken and read by `census.mjs`, `report.mjs` and written here by `fixes.mjs` from `data/`. It PROPOSES by each class's own rule; nothing of the product changes; the chair rules each row. THE OLD TABLE is the merge 21 table at `2d319fe797b4` on this lane, read by identity: a row is the same row when its class and its "old" cell (component, look, line) are the same.

EVERY ROW HAS ONE STATE. CURED: a row of the old table that the take no longer measures (listed in its own section, counted by class and by who took it). STILL THERE: a row the old table marks TAKEN that the take still measures (listed first in its class). PROPOSED: a new row, or an old NOT NOW row, with its fix by its class's rule. HELD: a row in a file that an open lane has changed (`git diff --name-only 2f669b080f53...origin/<lane>` after a fetch by name; the lane named). NOT A FIX and NO FIX PROPOSED: each with its reason. OUT (counted, never rows): the legal pages, the money pages, the sign-in, account and purchase messages and the consent line for their WORDS (their look is measured as any page's); the Account AI lines; the town's own words and the catalogue's entries.

THE RULES SINCE CENSUS 1, as `rules.mjs` and this script hold them: (N1) the British spelling for every printed word, a stored word never a row; (N2) the curly form of the marks of writing; (N3) a settlement's page is in for the app's own words, the town's prose out and counted; (N4) a row at 390 alone is marked PHONE'S ALONE and its fix touches the phone's width alone; (N5) every ink blot its own outline, no blot in the bookmark, no straight paper edge, the sign-in pop-up the one geometric place (its boxes NOT A FIX), the dark bar, the chosen tab; (N6) one search field in the dossier (a second one is HELD for SEARCH 2).

THE OPEN LANES, each with the tip read and the count of files it changed against its merge base with the take (three dots; a lane already inside the take gives none; a lane that does not exist yet is not listed):

| lane | branch | tip | files changed (all, under src) |
|---|---|---|---|
| FIFTH JOIN (beyond the take) | `lane/fifth-join-2026-12-13` | `2f669b080f53` | 0, 0 under src |
| EDITOR OUT | `lane/editor-out-2026-12-20` | `db33419bb6e8` | 1, 0 under src |
| SPELLING | `lane/fixes-2-2026-12-19` | `9c717e3230e5` | 0, 0 under src |
| TOWN SECOND | `lane/town-second-2026-12-20` | `c3c01c0fe07a` | 46, 20 under src |
| POP-UPS | `lane/pop-ups-2026-12-20` | `62b846923952` | 14, 5 under src |
| POWER LAW | `lane/power-law-2026-12-20` | `b30142d49112` | 43, 14 under src |
| INCOME SHARES | `lane/income-shares-2026-12-20` | `be2f686dade8` | 20, 4 under src |
| CURES AFTER | `lane/cures-after-2026-12-17` | `2055506c7b3c` | 0, 0 under src |
| NAME FORMS | `lane/name-forms-build-2026-12-13` | `744cf00b38d0` | 90, 27 under src |

The three town lanes have not joined merge 21: their changed files are read against their own merge base with it (three dots), so that a file the lane has not changed is not held by it.

## (i) THE FLOORS (R3): ink or size only, to the floor

### The site's own pages: 12 rows

The rule: the strict pass, F 14, and T-49 point 3 (a): a sentence at 14 px or larger, on a page that is read at 16; a small capitals label at 12 or larger; nothing under 12; the quiet ink at 4.5 to 1 or better on its ground. NEW names the size at the floor, and the lightest of the house's inks (#6B5340, #4A3B22, #2C2210, #1B1408) that reaches 4.5 to 1 on the ground measured. The money pages and the legal pages are measured as any page is: their look is in, their words are out.

| row | answers (R3, where) | breaks | old (kind, component, size, ink on ground; example) | new | files | state |
|---|---|---|---|---|---|---|
| i-1 | 6 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p`, 14 px, #4a3b22 on #fbf5e6; (words not written) | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| i-2 | 2 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p`, 14 px, #2c2210 on #fbf5e6; "Save a settlement you forge, or forge your own fro" | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| i-3 | 6 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `span`, 14 px, #6b5340 on #fbf5e6; "village · mountain" | 16 px | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | PROPOSED |
| i-4 | 6 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p[data-testid=sample-tags]`, 14 px, #2c2210 on #fbf5e6; "Mountain road · Exhausted timber · Farms and grazi" | 16 px | `src/components/settlements/SampleCard.jsx` | PROPOSED |
| i-5 | 2 el.: account-data@1440, account-data@390 | contrast 1.94 | action, `button`, 13.3 px, #101010 on #e8dcc8; "(no printed words)" | ink #6b5340 (5.28 to 1) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | PROPOSED |
| i-6 | 2 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `span[data-testid=quota-label]`, 14 px, #1b1408 on #fbf5e6; "Room for 3 more saved settlements on Wanderer." | 16 px | `src/components/settlements/SaveQuotaMeter.jsx` | PROPOSED |
| i-7 | 1 el.: map@1440 | contrast 2.42 | prose, `div`, 33 px, #c8a23a on #ffffff; "SettlementForge" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | HELD (the chair's mark: the map's loading screen; measure the true ground first) |
| i-8 | 1 el.: map@1440 | contrast 2.42 | prose, `div`, 77 px, #c8a23a on #ffffff; "Map" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | HELD (the chair's mark: the map's loading screen; measure the true ground first) |
| i-9 | 1 el.: map@1440 | contrast 2.42 | prose, `p`, 22 px, #c8a23a on #ffffff; "LOADING ." | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | HELD (the chair's mark: the map's loading screen; measure the true ground first) |
| i-10 | 1 el.: map@390 | contrast 2.42 | prose, `div`, 24 px, #c8a23a on #ffffff; "SettlementForge" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | HELD (the chair's mark: the map's loading screen; measure the true ground first) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-11 | 1 el.: map@390 | contrast 2.42 | prose, `div`, 56 px, #c8a23a on #ffffff; "Map" | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | HELD (the chair's mark: the map's loading screen; measure the true ground first) [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-12 | 1 el.: map@390 | contrast 2.42 | prose, `p`, 16 px, #c8a23a on #ffffff; "LOADING ." | ink #6b5340 (7.15 to 1) | (the component's own inline style: its file is found by the component named, before the build) | HELD (the chair's mark: the map's loading screen; measure the true ground first) [PHONE'S ALONE: the fix touches the phone's width alone] |

### A settlement's page (N3: in, for the app's own words; the rule above applied; the page keeps its own rows' scale where the chair rules it so): 19 rows

| row | answers (R3, where) | breaks | old (kind, component, size, ink on ground; example) | new | files | state |
|---|---|---|---|---|---|---|
| i-13 | 18 el.: draft@390, reader-party@390, reader-public@390, saved@390 | a sentence under 14 | prose, `span.lk-word`, 12 px, #8b2e2e on #f7f0e4; "Running" | 14 px | `src/components/edit/DecreeRegistryPage.jsx` `src/components/organic/Devices.jsx` `src/components/organic/dossierBar.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-14 | 16 el.: draft@390, reader-party@390, reader-public@390, saved@390 | a sentence under 14 | prose, `p.lk-entry__line`, 12 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/CrisisTab.jsx` `src/components/new/tabs/HistoryTab.jsx` `src/components/organic/samples/look/look-people.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-15 | 9 el.: edit-town@390, edit@390, saved-docked@390, saved-menu@390 +5 | a sentence under 14; contrast 2.44 | prose, `span`, 12 px, #6a511f on #1b1408; "Saved" | 14 px; ink FOR STRIKING: no house ink reaches 4.5 on this ground | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-16 | 9 el.: edit-town@390, edit@390, saved-docked@390, saved-menu@390 +5 | a sentence under 14 | prose, `span.lk-db__end.lk-db__updated`, 12 px, #c0ae8a on #1b1408; (words not written) | 14 px | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-17 | 7 el.: edit-town@1440, edit@1440, saved-openers@1440, saved-search-none@1440 +3 | contrast 2.44 | prose, `span`, 14 px, #6a511f on #1b1408; "Saved" | ink FOR STRIKING: no house ink reaches 4.5 on this ground | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | PROPOSED |
| i-18 | 6 el.: draft@390, reader-party@390, reader-public@390, saved@390 | a sentence under 14 | prose, `span.lk-history-era`, 12 px, #6b5340 on #f7f0e4; "Recent" | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/components/organic/samples/look/LookHistory.jsx` `src/components/organic/samples/look/look-history.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-19 | 4 el.: draft@390, reader-party@390, reader-public@390, saved@390 | a sentence under 14 | prose, `div.lk-entry__key`, 12 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/look-history.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-20 | 3 el.: draft-member@390, draft-search@390, draft@390 | a sentence under 14 | prose, `div`, 12 px, #c0ae8a on #1b1408; (words not written) | 14 px | `src/components/OutputContainer.jsx` `src/components/generate/WizardOutputToolbar.jsx` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-21 | 3 el.: draft@390, reader-party@390, reader-public@390 | a sentence under 14 | prose, `span`, 12 px, #2c2210 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/styles/organicHistory.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-22 | 3 el.: draft@1440 | contrast 3.62 | action, `button[data-entity-type=faction]`, 18 px, #a0762a on #f7f0e4; "Military/Guard" | ink #6b5340 (6.31 to 1) | `src/components/dossier/NameOnlyCard.jsx` `src/components/new/tabs/DefenseTab.jsx` `src/styles/organicDevices.css` | PROPOSED |
| i-23 | 3 el.: draft@390 | contrast 3.62 | action, `button[data-entity-type=faction]`, 16.1 px, #a0762a on #f7f0e4; "Military/Guard" | ink #6b5340 (6.31 to 1) | `src/components/dossier/NameOnlyCard.jsx` `src/components/new/tabs/DefenseTab.jsx` `src/styles/organicDevices.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-24 | 3 el.: reader-public@390 | a sentence under 14 | prose, `span`, 12 px, #c0ae8a on #1b1408; "Road" | 14 px | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-25 | 2 el.: draft@390, saved@390 | a sentence under 14 | prose, `span.lk-history-open`, 12 px, #1b1408 on #f7f0e4; (words not written) | 14 px | `src/components/new/tabs/HistoryTab.jsx` `src/styles/organicHistory.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-26 | 2 el.: reader-party@1440, reader-party@390 | contrast 3.47 | action, `button.oc-m-press.sf-btn`, 14 px, #9c8068 on #faf8f4; (words not written) | ink #6b5340 (6.74 to 1) | `src/components/PartyLinkView.jsx` | PROPOSED |
| i-27 | 2 el.: saved-openers@1440, saved-openers@390 | contrast 3.25 | prose, `div`, 16 px, #9c8068 on #f7f0e4; "Loading..." | ink #6b5340 (6.31 to 1) | `src/components/SettlementDetail.jsx` | PROPOSED |
| i-28 | 1 el.: draft@390 | a sentence under 14 | prose, `span.lk-account__name`, 12 px, #8b2e2e on #f7f0e4; (words not written) | 14 px | `src/components/organic/Devices.jsx` `src/styles/organicDevices.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-29 | 1 el.: reader-public@390 | a sentence under 14 | prose, `span.lk-db__tier`, 12 px, #c0ae8a on #1b1408; (words not written) | 14 px | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-30 | 1 el.: reader-public@390 | a sentence under 14 | prose, `span.lk-db__dot`, 12 px, #c0ae8a on #1b1408; (words not written) | 14 px | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| i-31 | 1 el.: saved-openers@390 | a sentence under 14 | hint, `span.lk-pill.lk-pill--running.lk-pill--open`, 12 px, #6b5340 on #f7f0e4; (words not written) | 14 px | `src/components/organic/ActionLine.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/look-institutions.css` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |

### CURED in class (i): 19 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 16; marked otherwise (HELD, NO FIX) and gone: 3. Proved by reading the page's own element: 11; by the row's absence alone: 8. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): i-13 (other), i-14 (other), i-15 (other), i-21 (other), i-25 (other), i-26 (other), i-27 (other), i-28 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): i-18, i-19, i-20.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| i-18 | PROPOSED [PHONE'S ALONE: the fix touches | edit-town@390, `div.lk-db__name`: was 16.1 px #d9b566 on #f7f0e4; the element now reads 16.1 px #d9b566 on #1b1408 (9.35:1) |
| i-19 | PROPOSED [PHONE'S ALONE: the fix touches | edit-town@1440, `span` "Saved": was 12 px #6a511f on #f7f0e4; the element now reads 14 px #6a511f on #1b1408 (2.44:1) |
| i-20 | PROPOSED [PHONE'S ALONE: the fix touches | edit-town@1440, `span.lk-db__end.lk-db__updated`: was 12 px #c0ae8a on #f7f0e4; the element now reads 14 px #c0ae8a on #1b1408 (8.4:1) |

## (ii) ONE WORD FOR ONE THING (R1 a and b)

### One word for one thing (R1 a and b), by the one list (T-49 point 4): 9 rows

Each hit of a word T-49 point 4 puts out, read in its place. Where the word names another thing than the one the list rules (the seat of power is not a Founder's chair; the campaign's world is not the settlement), the row says NOT THE LIST'S THING and proposes nothing.

| row | answers (R1, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| ii-1 | guide@1440 and @390 (the Guide, a step naming a control) | T-49 point 4 (e): "Canonize" (out: "Mark Canon"); T-49 point 3 (j) | "Mark Canon" (in the Guide, and on Edit mode's control of the bookmark) | "Canonize", on the control and in the Guide, moved together | `src/copy/en.js` | NO FIX PROPOSED (as ruled on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20: the control is hidden, its Guide step waits) |
| ii-2 | draft, edit, reader-party, reader-public (Systems, Power: "The seat", "Could contest the seat") | T-49 point 4 (c) | The seat: / The seat and its contenders / Could contest the seat | NOT THE LIST'S THING: the seat of power of a town, not a Founder's chair. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-3 | compendium-institutions, compendium-magic-and-religion ("seat of government", "settlement seats") | T-49 point 4 (c) | seat of government / settlement seats | NOT THE LIST'S THING: a seat of government and a god's seats. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-4 | every settlement's page (the group of tabs "World") | T-49 point 4 (b) | World (a group of tabs) | NOT THE LIST'S THING: names a group of tabs, not the settlement. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-5 | forge-basic (the field "Magic in the world?") | T-49 point 4 (b) | Magic in the world? | NOT THE LIST'S THING: the campaign's world. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-6 | compendium, compendium-living-world, guide ("The world", "Living world") | T-49 point 4 (b) | The world / Living world | NOT THE LIST'S THING: the region the settlement lives in, and a Compendium section's name. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-7 | about@1440 and @390 ("A canvas to build on and a world to explore") | T-49 point 4 (b) | A canvas to build on and a world to explore | NOT THE LIST'S THING: the campaign's world. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-8 | about@1440 and @390 ("they guarantee none") | T-49 point 4 (f) | The five priorities make an institution more or less likely; they guarantee none. | NOT THE LIST'S THING: a plain verb. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
| ii-9 | edit, saved, sharing (the editing page's tool "Clear formatting") | T-49 point 4 (b) | Clear formatting | NOT THE LIST'S THING: a tool of the text, not a draft. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |

### CURED in class (ii): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (iii) ONE CASE PER KIND (R1 c, R4 a), and every spoken name that does not begin with its printed words

### Title Case in a kind that is sentence case: 16 rows

The rule: T-48 point 2 (a) and T-49 point 3 (c): sentence case on every heading and control; a small capitals label stays a label. NEW is the line in sentence case, the site's own names kept in capitals (Forge, Library, Gallery, Realm, Compendium, Chronicle, Surveyor, Wanderer, Cartographer, Founder, the DM, NPC, AI, SettlementForge, Pantheon, Pulse) and a name of the catalogue kept as the catalogue writes it.

| row | answers (R4 a, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| iii-1 | action: edit-town@1440 | T-48 2 (a) | Apothecary · Size Village | Apothecary · size village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iii-2 | action: draft@1440, draft@390 | T-48 2 (a) | Beasts & Monsters · Adequate | Beasts & monsters · adequate | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-3 | action: edit@1440, reader-party@1440, reader-party@390, reader-public@1440 +3 | T-48 2 (a) | Beasts & Monsters · Critical | Beasts & monsters · critical | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-4 | action: edit-town@1440 | T-48 2 (a) | Blacksmith · Size Village | Blacksmith · size village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iii-5 | action: edit-town@1440 | T-48 2 (a) | Carpenter · Size Village | Carpenter · size village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iii-6 | action: draft@1440, draft@390 | T-48 2 (a) | Disasters & Famine · Adequate | Disasters & famine · adequate | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-7 | action: edit@1440, reader-party@1440, reader-party@390, reader-public@1440 +3 | T-48 2 (a) | Disasters & Famine · Weak | Disasters & famine · weak | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-8 | action: reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) | Economic Survival · Weak | Economic survival · weak | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-9 | action: edit-town@1440 | T-48 2 (a) | Edit Constraint | Edit constraint | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iii-10 | action: edit-town@1440 | T-48 2 (a) | Grove Circle · Size Village | Grove circle · size village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iii-11 | action: reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) | Internal Security · Critical | Internal security · critical | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-12 | action: draft@1440, draft@390 | T-48 2 (a) | Invasion & War · Adequate | Invasion & war · adequate | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-13 | action: reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) | Invasion & War · Weak | Invasion & war · weak | `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/PowerTab.jsx` `src/components/organic/samples/look/look-people.css` | HELD (TOWN SECOND) |
| iii-14 | action: edit-town@1440 | T-48 2 (a) | Mill · Core · Size Village | Mill · core · size village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iii-15 | action: edit-town@1440 | T-48 2 (a) | Tailor · Size Village | Tailor · size village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iii-16 | action: edit-town@1440 | T-48 2 (a) | Tannery · Size Village | Tannery · size village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |

### About's machinery words (the chair, 12:59 UTC on 2026-12-19: they join (iii)): 1 rows

| row | answers (point 4, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| iii-17 | about@1440 and @390 | the strict pass C 8 | State, never fate | no new words are the census's | `src/components/organic/HouseColophon.jsx` `src/styles/aboutPage.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a motto is not a label of the pass) |

### Spoken names that do not begin with their printed words: 21 rows

NEW begins the spoken name with the printed words, as printed, and keeps what the old name added. Where the old spoken name holds the printed words in another case, the case is the printed one.

| row | answers (R1 c, where) | breaks | old (printed / spoken) | new spoken name | files | state |
|---|---|---|---|---|---|---|
| iii-18 | forge-basic@1440 | T-48 2 (a) (the chair's mark of 21:39 UTC: REWRITTEN as one whole label) | Forge / Back to Forge | Forge, back to Forge | `src/components/AccountPage.jsx` `src/components/AuthModal.jsx` `src/components/gallery/galleryVisit.css` | STILL THERE (taken by FIXES 2) |
| iii-19 | reader-public@1440, reader-report#popup@1440 | T-48 2 (a) (the chair's mark of 21:39 UTC: REWRITTEN as one whole label) | Like / Sign in to like (0 likes) | Like, sign in to like (0 likes) | `src/components/organic/ActionLine.jsx` `src/components/gallery/galleryVisit.css` | PROPOSED |
| iii-20 | edit-town@390, edit@1440, saved-search@1440, saved-search@390 +2 | T-48 2 (a) (the twenty-fourth chair's ruling of 2026-12-20: A FIX) | Temple / Go to Temple | Go to Temple (the spoken name is built from the printed name: "Go to" and then the words the link prints) | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | PROPOSED |
| iii-21 | reader-party@1440, reader-party@390, reader-public@1440, reader-public@390 | T-48 2 (a) (the chair's mark of 21:39 UTC: REWRITTEN as one whole label) | Contested / Coup risk: Contested | Contested, coup risk | `src/components/new/tabs/PowerTab.jsx` `src/styles/organicPowerRegister.css` | HELD (TOWN SECOND) |
| iii-22 | edit@1440 | T-48 2 (a) | Aa / Lora | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-23 | edit@1440 | T-48 2 (a) | Aa / Nunito | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-24 | edit@1440 | T-48 2 (a) | A / Body | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-25 | edit@1440 | T-48 2 (a) | A / Large | A, Lrge | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-26 | edit@1440 | T-48 2 (a) | A / Small | A, Smll | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-27 | edit@1440, saved@1440, sharing@1440 | T-48 2 (a) | Gallery title Left blank, it takes the settlement’s name. / Gallery title | (none by the rule) | `src/components/gallery/MakerSharing.jsx` `src/components/gallery/makerSharing.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a hint, a placeholder or a question mark beside a spoken name that begins with the label's own words) |
| iii-28 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Go to a page, a settlement or an NPC, e.g. Gallery / Go to a page, a settlement or an NPC | Go to Go to a page, a settlement or an NPC, e.g. Gallery | `src/components/CommandPalette.jsx` `src/components/EntityPicker.jsx` `src/styles/searchTempText.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a hint, a placeholder or a question mark beside a spoken name that begins with the label's own words) |
| iii-29 | draft@1440, draft@390 | T-48 2 (a) | Inns / Go to Inns | Inns, Go to | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: the spoken name is "Go to" and then the words the link prints) |
| iii-30 | draft@1440, draft@390 | T-48 2 (a) | Military/Guard / Go to Military/Guard | Military/Guard, Go to | `src/components/new/tabs/PlotHooksTab.jsx` `src/styles/organicPlotHooks.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: the spoken name is "Go to" and then the words the link prints) |
| iii-31 | draft@1440, draft@390 | T-48 2 (a) | Mine / Go to Mine | Mine, Go to | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: the spoken name is "Go to" and then the words the link prints) |
| iii-32 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Daily cost estimate ($) | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-33 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Daily tokens | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-34 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Weekly cost estimate ($) | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-35 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Weekly tokens | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-36 | account-menu#popup@1440, account-menu#popup@390, library-chrome@1440, library-chrome@390 +2 | T-48 2 (a) | Plan & credits 0 credits / Plan & credits, 0 credits left | (none by the rule) | `src/components/AccountMenu.jsx` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: and a held word: untouched) |
| iii-37 | forge-basic@1440 | T-48 2 (a) | Random name / Name | (none by the rule) | `src/components/generate/CharacterPresetCard.jsx` `src/components/generate/LayeredConfigurationPanel.jsx` `src/styles/createForms.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a hint, a placeholder or a question mark beside a spoken name that begins with the label's own words) |
| iii-38 | library-chrome@1440, library-chrome@390, library@1440, library@390 | T-48 2 (a) | Vulnerable ? / Vulnerable, what is “Vulnerable”? | (none by the rule) | `src/components/settlements/HealthPip.jsx` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a hint, a placeholder or a question mark beside a spoken name that begins with the label's own words) |

### CURED in class (iii): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 3 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (iv) THE MARKS (R4): the stops, the ellipsis, THE CURLY FORM (N2), THE BRITISH SPELLING (N1)

### A full stop on a label or an action: 0 rows

The rule: T-48 point 3 (a) and T-49 point 3: a control names its act; a label is the name of a thing; neither ends in a stop.

(none in this take)

### A colon after a label: 30 rows

The rule: a label is the name of a thing (T-49 point 3, the strict pass C 8); the colon is the mark that says a label again. FOR STRIKING: where a label stands in a table row beside its value, the colon may be the chair's to keep; every such row is listed.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-1 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Access: | Access | `src/components/new/tabs/dailyLifeView.js` | PROPOSED |
| iv-2 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Availability: | Availability | `src/components/new/NpcLifecycleControls.jsx` `src/components/new/tabs/magicView.js` | PROPOSED |
| iv-3 | label: draft@1440, draft@390, edit@1440, saved@1440 +1 | Criminal opportunity: | Criminal opportunity | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED |
| iv-4 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Culture: | Culture | `src/components/map/PlacementDetailCard.jsx` | PROPOSED |
| iv-5 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Defence readiness: | Defence readiness | `src/components/dossier/EngineSections.jsx` `src/components/new/tabs/SubstrateTab.jsx` | PROPOSED |
| iv-6 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Defence: | Defence | `src/domain/crisis/crisisCast.js` | PROPOSED |
| iv-7 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Economic capacity: | Economic capacity | `src/components/dossier/EngineSections.jsx` `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` | PROPOSED |
| iv-8 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Food: | Food | `src/components/new/tabs/SubstrateTab.jsx` `src/components/new/tabs/dailyLifeView.js` `src/data/supplyGoods.js` | PROPOSED |
| iv-9 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Healing capacity: | Healing capacity | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED |
| iv-10 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Infrastructure condition: | Infrastructure condition | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED |
| iv-11 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Institutional control: | Institutional control | `src/components/new/tabs/magicView.js` | PROPOSED |
| iv-12 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Labour capacity: | Labour capacity | `src/components/new/tabs/SubstrateTab.jsx` | PROPOSED |
| iv-13 | label: draft@1440, draft@390, edit@1440, saved@1440 +1 | Law & order: | Law & order | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED |
| iv-14 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Legality: | Legality | `src/components/new/tabs/magicView.js` | PROPOSED |
| iv-15 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Magical stability: | Magical stability | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/coherence/magicWordsFindings.js` | PROPOSED |
| iv-16 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Monster Defence: | Monster Defence | `src/components/new/tabs/OverviewTab.jsx` | PROPOSED |
| iv-17 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Origin: | Origin | `src/domain/coherence/pageCensusFindings.js` `src/domain/worldPulse/eventProse.js` `src/generators/narrative/foundingRowAdmits.js` | PROPOSED |
| iv-18 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Outputs: | Outputs | `src/components/new/tabs/EconomicsTab.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/LookEconomics.jsx` | PROPOSED |
| iv-19 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Prosperity: | Prosperity | `src/components/admin/AdminTrendsPanel.jsx` `src/components/gallery/GallerySidebar.jsx` `src/components/map/HeraldGazetteer.jsx` | PROPOSED |
| iv-20 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Religious acceptance: | Religious acceptance | `src/components/new/tabs/magicView.js` `src/domain/facts/heresyStance.js` | PROPOSED |
| iv-21 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Risk: | Risk | `src/components/new/tabs/magicView.js` | PROPOSED |
| iv-22 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Ruling authority: | Ruling authority | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED |
| iv-23 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Service cost: | Service cost | `src/components/new/tabs/magicView.js` | PROPOSED |
| iv-24 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Strength of the powers: | Strength of the powers | `src/components/new/tabs/SubstrateTab.jsx` `src/domain/causalState.js` `src/domain/compendium/generated/compendiumData.generated.js` | PROPOSED |
| iv-25 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Terrain: | Terrain | `src/components/map/PlacementDetailCard.jsx` | PROPOSED |
| iv-26 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Trade: | Trade | `src/components/map/HeraldCommandBody.jsx` `src/components/map/RealmInspector.jsx` `src/components/map/SimulationRulesAxes.jsx` | PROPOSED |
| iv-27 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Public legitimacy: | Public legitimacy | `src/components/new/tabs/PowerTab.jsx` `src/components/new/tabs/SubstrateTab.jsx` `src/components/new/labelLadder.js` | HELD (TOWN SECOND) |
| iv-28 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | Stability: | Stability | `src/components/new/tabs/PowerTab.jsx` `src/foundry/journalPages.js` `src/lib/shareImage.js` | HELD (TOWN SECOND) |
| iv-29 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | The power: | The power | `src/components/new/tabs/PowerTab.jsx` | HELD (TOWN SECOND) |
| iv-30 | label: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | The seat: | The seat | `src/components/new/tabs/PowerTab.jsx` `src/domain/dossier/powerStrata.js` `src/domain/worldPulse/informationReceiptPools.js` | HELD (TOWN SECOND) |

### The ellipsis in its other form: 1 rows

The ellipsis: three dots in 2 rows, the mark in 7 rows. ONE FORM, the more common (the mark), FOR STRIKING.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-31 | prose: saved-openers@1440, saved-openers@390 | Loading... | Loading… | `src/components/settlementDetail/SettlementDossierHero.jsx` | PROPOSED |

### A straight quote or apostrophe in a line a person reads (N2): 14 rows

THE RULE (N2, the twenty-third chair's Z-28 point 2): the marks of writing take the curly form, and a straight quote or apostrophe in a line a person reads is a row. In the take: straight in 15 rows, curly in 120 rows (the form that stands). A spoken name and a hover note are lines a person hears or reads: they are in. A key, a selector or a value the code compares is not a printed line and is not here.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-32 | spoken name: draft@1440, draft@390 | Go to Harbour master's office | Go to Harbour master’s office | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | PROPOSED |
| iv-33 | action: edit-town@1440 | Caravan masters' exchangeLarger than a village. Size City and larger | Caravan masters’ exchangeLarger than a village. Size City and larger | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-34 | action: edit-town@1440 | Carriers' master | Carriers’ master | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-35 | action: edit-town@1440 | Cartographer's guildLarger than a village. Size City and larger | Cartographer’s guildLarger than a village. Size City and larger | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-36 | action: edit-town@1440 | Cartographer's workshopSize Village to town | Cartographer’s workshopSize Village to town | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-37 | action: edit-town@1440 | Chroniclers' exchangeLarger than a village. Size City and larger | Chroniclers’ exchangeLarger than a village. Size City and larger | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-38 | action: edit-town@1440 | Exchange's steward | Exchange’s steward | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-39 | action: edit-town@1440 | Guild's master | Guild’s master | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-40 | action: edit-town@1440 | Harbour master's officeLarger than a village. Size Town and larger | Harbour master’s officeLarger than a village. Size Town and larger | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-41 | action: edit-town@1440 | Network's head | Network’s head | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-42 | action: edit-town@1440 | Post's master | Post’s master | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-43 | action: edit-town@1440 | Tailor's guildLarger than a village. Size Town and larger | Tailor’s guildLarger than a village. Size Town and larger | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-44 | action: edit-town@1440 | Travellers' innSize Village | Travellers’ innSize Village | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| iv-45 | action: edit-town@1440 | Wizard's towerLarger than a village. Size Town and larger | Wizard’s towerLarger than a village. Size Town and larger | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownBacksPage.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |

### An American spelling printed (N1): 2 rows

THE RULE (N1, the owner's word of 2026-12-19, turning over R4's spelling rule): one spelling, the British one, for every word a person reads, the -ize forms kept. A STORED word (a key, a saved town's own word, a string compared or matched) is never a row: only its print is, and the fix is at the PRINT STEP (a map from the stored word to the printed one, as SPELLING 2 built `printedGroupingOf` for "Defense"), never in the stored word. SPELLING 3 is seated on this class at `lane/fixes-2-2026-12-19`: a row whose file that lane has changed is HELD.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-46 | section link: draft@1440, draft@390, edit-town@1440 | Defense | Defence (at the print step; the stored word stays letter for letter) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/new/SummaryTab.jsx` | PROPOSED |
| iv-47 | action: map@1440 | Exit customization | Exit customisation (the chair's mark of 21:39 UTC: ADDED, British spelling) | (the component's own inline style: its file is found by the component named, before the build) | PROPOSED |

### Lines read from the copy's source (what a container cannot render), by the rules of this class: 0 rows

READ FROM SOURCE, NOT FROM A PAGE: the string literals that a file prints (text between tags, and aria-label, title, placeholder and alt attributes) are read; a line kept in the copy file and called by key is counted and not read. A purchase file's words are OUT (money): counted. A held word is left out as it stands.

Counted: The report dialog on a reader's page, at a phone's width: 1 file(s), 5 literal line(s) read, 2 line(s) kept by key in the copy file and not read; The session-evicted banner: 1 file(s), 0 literal line(s) read, 0 line(s) kept by key in the copy file and not read; The campaign-sync banner: 1 file(s), 1 literal line(s) read, 0 line(s) kept by key in the copy file and not read; The purchase dialog (money: its words are OUT, counted only): 3 file(s), 5 literal line(s) read, 17 line(s) kept by key in the copy file and not read; its words are OUT.

(none in this take)

### CURED in class (iv): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (v) CONTROLS DRAWN AS BOXES (R5 a and b), and words on controls of more than one kind (R1 d)

### Controls drawn as boxes (R5 a and b): 17 rows

The owner's rule (Z-14 point 1 and point 3 (f)): no button shows its box; the area that turns black is the area that reacts. NEW: the control drawn by the site's own blot (`sf-blot` on the shared Button), its line and its fill taken off; nothing moves. A tab of a settlement's page keeps its three-sided box of lines (the style guide, TABS) and is listed NOT A FIX; so is a field (an underline is the field's own rule). THE SIGN-IN POP-UP IS THE ONE PLACE ALLOWED TO BE GEOMETRIC, with boxes and regular buttons by the owner's word (N5, Z-34): its boxes are NOT A FIX.

| row | answers (R5, where) | old (component, what it shows; example) | new | files | state |
|---|---|---|---|---|---|
| v-1 | 9 el.: draft@1440, draft@390, edit@1440, reader-party@1440 +5 | `button.oc-m-press.sf-btn.lk-ledger-filter`, line B; "All (22)" | drawn as a blot; line and fill off | `src/components/new/tabs/EconomicsTab.jsx` `src/styles/a11y.css` | STILL THERE (taken by FIXES 1) |
| v-2 | 4 el.: account-data@1440, account-data@390 | `button`, line TRBL, fill #e8dcc8; "(words not written)" | drawn as a blot; line and fill off | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| v-3 | 2 el.: account-data@1440, account-data@390 | `button`, line TRBL, fill #c9a24c; "(words not written)" | drawn as a blot; line and fill off | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1) |
| v-4 | 2 el.: map@1440, map@390 | `button`, line TRBL, fill #efefef; "Exit customization" | drawn as a blot; line and fill off | (the component's own inline style: its file is found by the component named, before the build) | STILL THERE (taken by FIXES 2) |
| v-5 | 78 el.: about@390, account-ai@390, account-data@390, account-menu#popup@390 +74 | `button`, line L; "Compendium" | drawn as a blot; line and fill off | `src/components/settlements/SettlementCard.jsx` `src/lib/chromeInsets.js` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| v-6 | 11 el.: reader-party@1440, reader-party@390, reader-report#popup@1440, register@1440 +7 | `button.oc-m-press.sf-btn`, line TRBL; "Close" | drawn as a blot; line and fill off | `src/components/PartyLinkView.jsx` | PROPOSED |
| v-7 | 3 el.: edit@1440, saved@1440, sharing@1440 | `div`, line TRBL, fill #fffbf5; "(words not written)" | drawn as a blot; line and fill off | `src/components/gallery/MakerSharing.jsx` `src/components/gallery/makerSharing.css` | PROPOSED |
| v-8 | 13 el.: draft-member@1440, draft-search@1440, draft@1440, edit-town@1440 +9 | `summary.lk-secfold__summary`, line B; "(words not written)" | drawn as a blot; line and fill off | `src/components/organic/Devices.jsx` `src/components/organic/DossierRail.jsx` `src/components/organic/dossierRail.css` | HELD (POP-UPS) |
| v-9 | 48 el.: draft-member@1440, draft-member@390, draft@1440, draft@390 +16 | `button.oc-m-press.sf-btn.lk-tabs__group`, line TRL, shadow, fill #fbf5e6; "Summary" | NOT A FIX: a tab's three-sided box of lines (the style guide, TABS) | `src/components/organic/Devices.jsx` `src/styles/blot.css` | NOT A FIX |
| v-10 | 22 el.: reader-report#popup@1440, reset-password@1440, reset-password@390, signin-next@1440 +3 | `button.oc-m-press.sf-btn`, line TRBL, fill #f4ead0; "Reset password" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling) |
| v-11 | 10 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL, fill #f4ead0; "Sign in" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-12 | 9 el.: reader-report#popup@1440, register@1440, register@390, reset-password@1440 +5 | `button.oc-m-press.sf-btn`, line TRBL, fill #c9a24c; "Sign in" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling) |
| v-13 | 7 el.: reader-report#popup@1440, register@1440, register@390, signin-next@1440 +3 | `button`, line B; "Sign in" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling) |
| v-14 | 6 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL, fill #c9a24c; "Create account" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-15 | 4 el.: auth-modal@1440, auth-modal@390 | `button`, line B; "Create account" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-16 | 2 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL; "Close" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/organic.css` | NOT A FIX |
| v-17 | 1 el.: auth-modal@390 | `button`, line L; "Compendium" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/settlements/SettlementCard.jsx` `src/lib/chromeInsets.js` | NOT A FIX |

### Words on controls of more than one kind (R1 d): 22 rows

The rule: T-48 point 3 (a): one word for one thing; a mark with two meanings is never (the style guide, section 10). Each set of words that stands on two kinds of control (an action and a link, an action and a tab) is listed; where both name the same act or place it is NOT A FIX; where they name two things, NO FIX PROPOSED: the chair names which keeps the word.

| row | words | the controls (kind, component, where) | reading | state |
|---|---|---|---|---|
| v-18 | City | action button.oc-m-press.sf-btn: edit-town / link a: gallery-hub-terrain, gallery-hub-tier | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-19 | Comments | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: edit, reader-public / section link a: edit, reader-p | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-20 | Compendium | action button.oc-m-press.sf-btn: about, account-ai / link a: about, compendium-a-z / action button: about, acc | NOT A FIX: one place, reached by a link and by the phone's bar | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-21 | Defence | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit / section link a: draft | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-22 | Economy | link a: compendium, guide / section link a: draft, edit-town | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-23 | Forge your first settlement | action button.oc-m-press.sf-btn.sf-blot: first-hundred / section link a: guide | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-24 | Foundations | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft-member, draft / section link a: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-25 | Hamlet | action button.oc-m-press.sf-btn: edit-town / link a: gallery-hub-terrain, gallery-hub-tier | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-26 | History | section link a: draft, edit / section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit-town | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-27 | Institutions | section link a: draft-search, saved-search / action button.oc-m-press.sf-btn.lk-verb: draft-search, saved-sear | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-28 | Magic | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit / section link a: edit-town / action sum | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-29 | Messages | link a: account-ai, account-messages / action button.oc-m-press.sf-btn: account-menu#popup, library-chrome | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-30 | Metropolis | action button.oc-m-press.sf-btn: edit-town / link a: gallery-hub-terrain, gallery-hub-tier | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-31 | Military/Guard | action button: draft / section link a: draft | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-32 | NPCs | section link a: draft-search, draft / action button.oc-m-press.sf-btn.lk-verb: draft-search, saved-search / se | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-33 | Outlook | section link a: draft, edit / section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-34 | Relationships | section link a: draft / section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit-town | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-35 | Sign in | action button.oc-m-press.sf-btn: about, auth-modal / link a: auth-modal, feedback#popup / action button: auth- | NOT A FIX: one place, reached by a link and by the phone's bar | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-36 | Summary | section link (tab) button.oc-m-press.sf-btn.lk-tabs__group: draft-member, draft / section link a: edit, saved | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-37 | Thorpe | action button.oc-m-press.sf-btn: edit-town / link a: gallery-hub-terrain, gallery-hub-tier | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-38 | Town | action button.oc-m-press.sf-btn: edit-town / link a: gallery-hub-terrain, gallery-hub-war | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-39 | Village | action button.oc-m-press.sf-btn: edit-town / link a: gallery-hub-terrain, gallery-hub-tier | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |

### CURED in class (v): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (vi) PAPER (R5 c): no paper has a straight edge

### Paper layers with no mask at the edge (R5 c): no paper has a straight edge (N5, Z-14): 22 rows

A layer whose edge wears no mask. PAPER 8 is seated on the edges (`lane/paper-2026-12-19`): a layer whose file it has changed is HELD. The fix by the class's rule: the layer takes the paper's own edge.

| row | paper layer (component) | times | where (first five) | files | state |
|---|---|---|---|---|---|
| vi-1 | `div.parchment-bg.page-painted.scrim-busy[data-wash=dossier]` | 174 | edit-town@1440, edit-town@390, edit@1440, edit@390, reader-party@1440 +16 | `src/styles/wash/wash-dossier.css` | PROPOSED |
| vi-2 | `div.sg-plate-ring` | 152 | about@1440, about@390, account-menu@1440, account-menu@390, auth-modal@1440 +29 | `src/styles/aboutPage.css` `src/styles/siteGrammar.css` | PROPOSED |
| vi-3 | `div.parchment-bg.page-bg.is-flow[data-wash=dossier]` | 48 | draft-member@1440, draft-member@390, draft-search@1440, draft-search@390, draft@1440 +3 | `src/styles/wash/wash-dossier.css` | PROPOSED |
| vi-4 | `div.parchment-bg.page-painted.scrim-dark[data-wash=compendium]` | 44 | compendium-a-z@1440, compendium-a-z@390, compendium-calamity@1440, compendium-calamity@390, compendium-custom@ +23 | `src/styles/wash/wash-compendium.css` | PROPOSED |
| vi-5 | `div.gv-ground` | 37 | reader-public@1440, reader-public@390, reader-report@1440 | `src/components/gallery/galleryVisit.css` | PROPOSED |
| vi-6 | `div.parchment-bg.page-bg.page-wash[data-wash=create]` | 32 | account-menu@1440, account-menu@390, auth-modal@1440, auth-modal@390, checkout-success@1440 +21 | `src/styles/siteWash.css` `src/styles/wash/wash-create.css` | PROPOSED |
| vi-7 | `div.parchment-bg.page-painted.scrim-busy[data-wash=library]` | 18 | library-anon@1440, library-anon@390, library-chrome@1440, library-chrome@390, library-empty@1440 +5 | `src/styles/wash/wash-library.css` | PROPOSED |
| vi-8 | `div.parchment-bg.page-painted.scrim-calm[data-wash=account]` | 16 | account-ai@1440, account-ai@390, account-data@1440, account-data@390, account-messages@1440 +11 | `src/styles/wash/wash-account.css` | PROPOSED |
| vi-9 | `div.parchment-bg.page-painted.scrim-busy[data-wash=gallery]` | 12 | gallery-empty@1440, gallery-empty@390, gallery-hub-terrain@1440, gallery-hub-terrain@390, gallery-hub-tier@144 +5 | `src/styles/wash/wash-gallery.css` | PROPOSED |
| vi-10 | `div.parchment-bg.page-bg.page-wash[data-wash=signin]` | 6 | confirm-email@1440, confirm-email@390, set-new-password@1440, set-new-password@390, verify-email@1440 +1 | `src/styles/wash/wash-signin.css` | PROPOSED |
| vi-11 | `div.parchment-bg.page-painted.scrim-calm[data-wash=about]` | 4 | about@1440, about@390, not-found@1440, not-found@390 | `src/styles/wash/wash-about.css` | PROPOSED |
| vi-12 | `div.parchment-bg.page-bg.page-wash[data-wash=first-hundred]` | 4 | first-hundred@1440, first-hundred@390, founders@1440, founders@390 | `src/styles/wash/wash-first-hundred.css` | PROPOSED |
| vi-13 | `div.parchment-bg.page-painted.scrim-calm[data-wash=terms]` | 4 | refunds@1440, refunds@390, terms@1440, terms@390 | `src/styles/wash/wash-terms.css` | PROPOSED |
| vi-14 | `div.parchment-bg.page-painted.scrim-calm` | 2 | admin-refusal@1440, admin-refusal@390 | (the component's own inline style: its file is found by the component named, before the build) | PROPOSED |
| vi-15 | `div.pr-forge` | 2 | forge-forging@1440, forge-forging@390 | `src/components/generate/pipelineReveal.css` | PROPOSED |
| vi-16 | `div.parchment-bg.page-painted.scrim-calm[data-wash=guide]` | 2 | guide@1440, guide@390 | `src/styles/wash/wash-guide.css` | PROPOSED |
| vi-17 | `div.parchment-bg.page-painted.scrim-calm[data-wash=pricing]` | 2 | pricing@1440, pricing@390 | `src/styles/wash/wash-pricing.css` | PROPOSED |
| vi-18 | `div.parchment-bg.page-painted.scrim-calm[data-wash=privacy]` | 2 | privacy@1440, privacy@390 | `src/styles/wash/wash-privacy.css` | PROPOSED |
| vi-19 | `div.parchment-bg.page-bg` | 2 | realm@1440, realm@390 | (the component's own inline style: its file is found by the component named, before the build) | PROPOSED |
| vi-20 | `div.parchment-bg.page-bg.page-wash[data-wash=roadmap]` | 2 | roadmap@1440, roadmap@390 | `src/styles/wash/wash-roadmap.css` | PROPOSED |
| vi-21 | `div.parchment-bg.page-bg.is-flow[data-wash=create]` | 1 | forge-basic@1440 | `src/styles/siteWash.css` `src/styles/wash/wash-create.css` | PROPOSED |
| vi-22 | `div.ek-page__top` | 1 | edit@1440 | `src/components/townPages/townPages.css` `src/styles/editKitPage.css` | HELD (TOWN SECOND) |

### CURED in class (vi): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (vii) THE LOOK SINCE (N5, N6)

### The look since (N5, N6), measured on merge 21: 1 rows

Each is a thing the owner ruled after the old table; each is measured in the take and none is invented. A thing built on another lane and not on merge 21 is HELD for that lane by name.

Ink blots read in the take: 1014; by outline: own 1014.

The bookmark (`.lk-dr`): 46 controls read, 0 of them ink blots.

The dark bar at 1440: text rows span 22 to 49 px, smallest type 14 px, "Raw" not printed: as the owner ruled (AA-2 point 8 (c)); no row.

The dark bar at 390: text rows span 19 to 79 px, smallest type 12 px, "Raw" not printed: as the owner ruled (AA-2 point 8 (c)); no row.

| row | answers (where) | what the take measures | new (the owner's rule) | files | state |
|---|---|---|---|---|---|
| vii-1 | 47 el.: draft-member@1440, draft-member@390, draft@1440, draft@390 +15 | the chosen main tab (`lk-tabs__group`) draws its own box with sides "TRL" (L left, T top, R right, B bottom). THE ROW'S RULE under the tab is not an element the census reads; the lane's case `e2e/chosen-tab-no-rule.spec.js` holds it | the chosen main tab carries no line under it (AA-2 point 8 (h): the row's rule does not run between the chosen tab's two side lines): built on the FIXES 6 lane, so HELD | `src/components/organic/Devices.jsx` `src/styles/blot.css` | HELD (FIXES 6) |

### CURED in class (vii): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (viii) NO HAND-HOLDING (N8)

### No hand-holding (N8, the owner's word of 05:19 on 2026-12-20): 11 rows

THE RULE: "many websites simply leave it to the users to explore and find their own way. Too much handholding is typically frowned upon." A hint, instruction or explaining line that says what a control's own label or the page's layout already shows is a row, and its fix is to CUT it (N11: a fix never adds a line). A line that states what the user cannot see (what a choice changes, what is lost) is not hand-holding. THE CENSUS reads no layout: a hint that names a control, a place on the page or an act of the hand (click, tap, press, above, below, here, button, tab) is PROPOSED to be cut; every other hint is NO FIX PROPOSED with the question whether it states what the user cannot see.

| row | answers (where) | the line now | new | files | state |
|---|---|---|---|---|---|
| viii-1 | hint: edit@1440, saved@1440, sharing@1440 | "Shown in its Community tab." | cut | `src/copy/shareSettings.js` | PROPOSED |
| viii-2 | hint: draft-member@1440, draft-member@390, draft-search@1440, draft@1440 +15 | "?" | (none by the rule) | `src/components/organic/ActionLine.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/look-institutions.css` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-3 | hint: edit-town@1440 | "Disposition: cautious" | (none by the rule) | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownPersonPage.jsx` `src/components/townPages/townPages.css` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-4 | hint: edit-town@1440 | "Disposition: transactional" | (none by the rule) | `src/components/townPages/TownAddingPage.jsx` `src/components/townPages/TownPersonPage.jsx` `src/components/townPages/townPages.css` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-5 | hint: forge-basic@1440 | "Grim allows themes of slavery, trafficking and torture." | (none by the rule) | `src/components/ConfigurationPanel.jsx` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-6 | hint: edit@1440, saved@1440, saved@390, sharing@1440 +1 | "Hiding keeps a thing off the page your players read. It does not protect it from someone who inspects the data" | (none by the rule) | `src/copy/en.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-7 | hint: edit@1440, saved@1440, saved@390, sharing@1440 +1 | "Keeps every secret off the shared page. To show one, open its eye." | (none by the rule) | `src/copy/sharing.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-8 | hint: edit@1440, saved@1440, saved@390, sharing@1440 +1 | "Listed in the Gallery, where anyone can find it." | (none by the rule) | `src/copy/shareSettings.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-9 | hint: draft@1440, draft@390 | "Notes are kept when the settlement is saved." | (none by the rule) | `src/components/new/tabs/NotesTab.jsx` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-10 | hint: draft@1440, draft@390 | "Surplus from local harvest sold to nearby settlements and passing merchants: steady income tied to the growing" | (none by the rule) | `src/generators/economy/incomeLineSiblings.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-11 | hint: edit@1440, saved@1440, saved@390, sharing@1440 +1 | "Your email stays private. The Gallery page shows your settlement’s chronicle: each event’s title and summary." | (none by the rule) | `src/copy/sharing.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |

### CURED in class (viii): 2 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 2; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 2. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): viii-1 (other), viii-3 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (ix) SEARCH FIELDS (N9)

### A search field shows example text in a lighter ink (N9, the owner at 05:29 and 05:38): 7 rows

THE RULE: every search field shows example text in a lighter ink, in the form "Search this <thing>, e.g. <example>". A field without it is a row; the fix is the form (the example is the owner's or the chair's to name, the census names none). On a settlement's page a field's own words are held as unsure: the field is named by its component and its literal is read from the source.

| row | answers (where) | the placeholder now | new | files | state |
|---|---|---|---|---|---|
| ix-1 | compendium-custom@1440, compendium-custom@390, compendium-operations@1440, compendium-operations@390 +2 | `input.cx-search` | "Search the Compendium, e.g. blacksmith" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-2 | compendium-tiers@1440, compendium-tiers@390 | `input.cx-search` | "Search this section" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-3 | gallery-empty@1440, gallery-empty@390, gallery@1440, gallery@390 | `input.gx-input` | "Search the Gallery, e.g. village" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/gallery/GalleryTopbar.jsx` `src/styles/galleryPage.css` | PROPOSED |
| ix-4 | library-chrome@1440, library-chrome@390, library@1440, library@390 | `input.sf-library-search` | (its words are held; the component names it) | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/library/LibraryToolbar.jsx` `src/styles/libraryToolbar.css` | PROPOSED |
| ix-5 | edit-town@1440 | `input.lk-search.tp-find__input` | "Search institutions, e.g. blacksmith" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/dossier/DossierSearchBar.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| ix-6 | edit-town@1440 | `input.lk-search.tp-find__input` | "Search trade goods, e.g. salt" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/dossier/DossierSearchBar.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |
| ix-7 | edit@1440, saved@1440 | `input.lk-search.lk-versions-field` | "Manual snapshot" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/dossier/DossierSearchBar.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/components/townPages/townPages.css` | HELD (TOWN SECOND) |

### CURED in class (ix): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (x) THE PHONE IS FOR READING (N10)

### The phone is for reading (N10, the owner at 05:19): an editing control or edit instruction at a phone's width: 19 rows

THE RULE: an editing control or an edit instruction at a phone's width is a row, and it is the phone's alone: its fix cuts it at 390 and touches no other width. The census reads every control and line of Edit mode's pages, the adding pages, a person's page and the bookmark's Edit at 390.

HOW THE WALK REACHED THE EDITOR AT 390 BY 844 (a finding about reach, not words): it did NOT reach Edit mode or the editor. It opens the maker's saved page by its route (`/settlements/proof-save-1`, signed in by the mock as a Wanderer) and looks for the bookmark's "Edit" (in the bookmark's menu at a phone); none stands there, so the state `edit@390` reads the saved page with Edit mode NOT entered, and `edit-town@390` finds no adding action. The [x] rows are therefore the saved page's own controls and lines at 390, not an editing page: every one is HELD by the chair's mark.

| row | answers (where) | the control or line now | new | files | state |
|---|---|---|---|---|---|
| x-1 | section link: edit-town@390, edit@390 | "Summary" | cut at the phone's width (390 alone) | `src/components/ChroniclePanel.jsx` `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-2 | section link: edit-town@390, edit@390 | "Systems" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/copy/en.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-3 | section link: edit-town@390, edit@390 | "World" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/gallery/CampaignWorldView.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-4 | section link: edit-town@390, edit@390 | "Notes" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/gallery/GalleryComments.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-5 | section link: edit-town@390, edit@390 | "Community" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/gallery/MakerCommunity.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-6 | section link: edit-town@390 | "NPCs" | cut at the phone's width (390 alone) | `src/components/ChroniclePanel.jsx` `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-7 | section link: edit-town@390 | "Relationships" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/map/LayersPanel.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-8 | section link: edit-town@390 | "Traditions" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/new/tabs/TraditionsTab.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-9 | section link: edit-town@390 | "History" | cut at the phone's width (390 alone) | `src/components/ChroniclePanel.jsx` `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-10 | section link: edit-town@390 | "Rumours & news" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-11 | hint: edit-town@390, edit@390 | "?" | cut at the phone's width (390 alone) | `src/components/organic/ActionLine.jsx` `src/components/organic/Devices.jsx` `src/components/organic/samples/look/look-institutions.css` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-12 | action: edit-town@390, edit@390 | "?" | cut at the phone's width (390 alone) | `src/components/organic/ActionLine.jsx` `src/components/organic/Devices.jsx` `src/styles/organicDevices.css` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-13 | action: edit-town@390 | "Temple" | cut at the phone's width (390 alone) | `src/components/interior/InteriorView.jsx` `src/data/houseNamesByCulture.js` `src/domain/dossier/dossierSearchWords.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-14 | section link: edit@390 | "Overview" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/organic/samples/look/LookOverview.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-15 | section link: edit@390 | "Crisis" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/organic/samples/look/LookOverview.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-16 | section link: edit@390 | "Foundations" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/generate/LayeredConfigurationPanel.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-17 | label: edit@390 | "Prosperity:" | cut at the phone's width (390 alone) | `src/components/admin/AdminTrendsPanel.jsx` `src/components/gallery/GallerySidebar.jsx` `src/components/map/HeraldGazetteer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-18 | label: edit@390 | "Defence:" | cut at the phone's width (390 alone) | `src/domain/crisis/crisisCast.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-19 | label: edit@390 | "Monster Defence:" | cut at the phone's width (390 alone) | `src/components/new/tabs/OverviewTab.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |

### CURED in class (x): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## NAMED TO THE CHAIR, NOT FIXED: the machinery's own names printed to a reader (the chair's point 4, unchanged)

Pages that print a word of the machinery, by word and page, NOT FIXED (point 4); the Compendium's Operations section and its A to Z entries are hidden by one switch, FOR STRIKING, the fix list's next builder builds it:

| word | pages (lines) |
|---|---|
| id | library-chrome#popup (2) |
| state | about (2), edit-town (1) |

## OUT, counted, never proposed

| what stands out | rows of the census (once each) |
|---|---|
| the Account AI lines (the chair, 13:12 UTC on 2026-12-19: nothing changes) | 8 |
| the catalogue's own entries (the rows that list them on the Compendium's section and entry pages) | 1956 |
| the catalogue's own entries | 1314 |
| the consent line | 147 |
| the landing's lines (the owner ruled the landing's strict form, T-49 point 6: NOT NAMED in the 02:42 UTC list, a question to the chair) | 98 |
| the landing's sample drawn behind the sign-in pages (the landing's lines, counted with the landing) | 356 |
| the legal pages (their words) | 407 |
| the money pages: the subscription page, the checkout's page, the pricing page (their words) | 419 |
| the operation manifest's lines (hidden by one switch, the chair's point 4) | 112 |
| the town's own words (and lines held as unsure) | 3539 |
| the words of account messages | 4 |
| the words of sign-in messages | 14 |
| old rows now OUT by this take's rules (the element still stands as the old row described it): (i) 0, (ii) 0, (iii) 3, (iv) 0, (v) 0, (vi) 0, (vii) 0, (viii) 0, (ix) 0, (x) 0 | 3 |

## COUNTS PER CLASS AND STATE

| class | rows now | STILL THERE | PROPOSED | HELD | NOT A FIX | NO FIX PROPOSED | OUT | CURED (taken by FIXES 1) | CURED (taken by FIXES 2) | CURED (was PROPOSED) | CURED (other) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| (i) | 31 | 2 | 23 | 6 | 0 | 0 | 0 | 0 | 0 | 16 | 3 |
| (ii) | 9 | 0 | 0 | 0 | 8 | 1 | 0 | 0 | 0 | 0 | 0 |
| (iii) | 38 | 1 | 2 | 17 | 14 | 0 | 4 | 0 | 0 | 0 | 0 |
| (iv) | 47 | 0 | 30 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| (v) | 39 | 4 | 3 | 1 | 31 | 0 | 0 | 0 | 0 | 0 | 0 |
| (vi) | 22 | 0 | 21 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| (vii) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| (viii) | 11 | 0 | 1 | 0 | 0 | 10 | 0 | 0 | 0 | 2 | 0 |
| (ix) | 7 | 0 | 4 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| (x) | 19 | 0 | 0 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| all | 224 | 7 | 84 | 65 | 53 | 11 | 4 | 0 | 0 | 18 | 3 |

A row marked STILL THERE whose file an open lane has also changed says so in its state; it counts as STILL THERE. HELD rows are those the lanes may cure; the lanes' own cases decide.

## THE SECOND TABLE: SURFACE BY SURFACE (for the chair to cut the pass into seats whose files do not meet)

For each page or family of pages: the PROPOSED rows and the STILL THERE rows per class (`P/S`: proposed / still there), by the page the row stands on (a row that stands on pages of two families counts in both; the last row says how many rows count once), and the files those rows touch. HELD, NOT A FIX and NO FIX PROPOSED rows are not in it.

| surface | PROPOSED | STILL THERE | (i) P/S | (ii) P/S | (iii) P/S | (iv) P/S | (v) P/S | (vi) P/S | (vii) P/S | (viii) P/S | (ix) P/S | (x) P/S | of them the phone's alone | files touched |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A settlement's page: its maker (draft, saved, search, dock) | 50 | 1 | 15/0 | 0/0 | 1/0 | 29/0 | 2/1 | 2/0 | 0/0 | 1/0 | 0/0 | 0/0 | 13 | 54 |
| A settlement's page: a reader | 38 | 1 | 9/0 | 0/0 | 1/0 | 24/0 | 2/1 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 9 | 41 |
| A settlement's page: Edit mode and Sharing (maker) | 34 | 1 | 3/0 | 0/0 | 1/0 | 26/0 | 2/1 | 1/0 | 0/0 | 1/0 | 0/0 | 0/0 | 3 | 37 |
| Account | 5 | 2 | 1/0 | 0/0 | 0/0 | 0/0 | 1/2 | 3/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 9 |
| A settlement's page: the town editor's adding pages and a person's page | 7 | 0 | 3/0 | 0/0 | 1/0 | 1/0 | 1/0 | 1/0 | 0/0 | 0/0 | 0/0 | 0/0 | 3 | 11 |
| The DM Screen | 5 | 2 | 3/2 | 0/0 | 0/0 | 0/0 | 1/0 | 1/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 7 |
| Forge | 6 | 1 | 0/0 | 0/0 | 0/1 | 0/0 | 1/0 | 5/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 11 |
| Pop-ups, sheets and menus (leaving: lane POP-UPS) | 6 | 0 | 0/0 | 0/0 | 1/0 | 3/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 10 |
| The closed doors (Realm, map, Workshop) | 5 | 1 | 0/0 | 0/0 | 0/0 | 1/0 | 1/1 | 3/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 6 |
| About, Guide, Founders' Hall, Roadmap | 6 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 1/0 | 5/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 8 |
| Sign-in (pages and pop-up) | 5 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 3/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 8 |
| The Compendium | 4 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 1/0 | 1/0 | 0/0 | 0/0 | 2/0 | 0/0 | 1 | 6 |
| The Gallery | 4 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 1/0 | 2/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 7 |
| Dialogs (palette, feedback, report) | 4 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 4/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 6 |
| The refusal and the dead address | 3 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 1/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 3 |
| Pricing and checkout | 3 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 1/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 5 |
| The Library | 3 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 1/0 | 1/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 5 |
| The legal pages | 3 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 1/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 4 |
| ALL (each row once) | 84 | 7 | 23/2 | 0/0 | 2/1 | 30/0 | 3/4 | 21/0 | 0/0 | 1/0 | 4/0 | 0/0 | 16 | 86 |

### The files each surface's rows touch (the rows PROPOSED or STILL THERE)

| surface | files (a file marked * is touched by another surface too: those surfaces cannot be seated side by side) |
|---|---|
| A settlement's page: its maker (draft, saved, search, dock) | `src/components/HowToUse.jsx`* `src/components/OutputContainer.jsx`* `src/components/SettlementDetail.jsx` `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dossier/EngineSections.jsx`* `src/components/dossier/NameOnlyCard.jsx` `src/components/edit/DecreeRegistryPage.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/MakerSharing.jsx`* `src/components/gallery/makerSharing.css`* `src/components/generate/WizardOutputToolbar.jsx` `src/components/map/HeraldCommandBody.jsx`* `src/components/map/HeraldGazetteer.jsx`* `src/components/map/PlacementDetailCard.jsx`* `src/components/map/RealmInspector.jsx`* `src/components/map/SimulationRulesAxes.jsx`* `src/components/new/NpcLifecycleControls.jsx`* `src/components/new/SummaryTab.jsx`* `src/components/new/tabs/CrisisTab.jsx`* `src/components/new/tabs/DefenseTab.jsx` `src/components/new/tabs/EconomicsTab.jsx`* `src/components/new/tabs/HistoryTab.jsx`* `src/components/new/tabs/NPCsTab.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/new/tabs/SubstrateTab.jsx`* `src/components/new/tabs/dailyLifeView.js`* `src/components/new/tabs/magicView.js`* `src/components/organic/ActionLine.jsx`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierBar.jsx`* `src/components/organic/dossierBar.css`* `src/components/organic/samples/look/LookEconomics.jsx`* `src/components/organic/samples/look/LookHistory.jsx`* `src/components/organic/samples/look/LookPeople.jsx`* `src/components/organic/samples/look/look-history.css`* `src/components/organic/samples/look/look-institutions.css` `src/components/organic/samples/look/look-people.css`* `src/components/settlementDetail/SettlementDossierHero.jsx` `src/components/settlements/SettlementCard.jsx`* `src/copy/shareSettings.js`* `src/data/supplyGoods.js`* `src/domain/causalState.js`* `src/domain/coherence/magicWordsFindings.js`* `src/domain/coherence/pageCensusFindings.js`* `src/domain/compendium/generated/compendiumData.generated.js`* `src/domain/crisis/crisisCast.js`* `src/domain/facts/heresyStance.js`* `src/domain/worldPulse/eventProse.js`* `src/generators/narrative/foundingRowAdmits.js`* `src/lib/chromeInsets.js`* `src/styles/a11y.css`* `src/styles/organicDevices.css` `src/styles/organicHistory.css`* `src/styles/wash/wash-dossier.css`* |
| A settlement's page: a reader | `src/components/PartyLinkView.jsx`* `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dossier/EngineSections.jsx`* `src/components/edit/DecreeRegistryPage.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/map/HeraldCommandBody.jsx`* `src/components/map/HeraldGazetteer.jsx`* `src/components/map/PlacementDetailCard.jsx`* `src/components/map/RealmInspector.jsx`* `src/components/map/SimulationRulesAxes.jsx`* `src/components/new/NpcLifecycleControls.jsx`* `src/components/new/tabs/CrisisTab.jsx`* `src/components/new/tabs/EconomicsTab.jsx`* `src/components/new/tabs/HistoryTab.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/new/tabs/SubstrateTab.jsx`* `src/components/new/tabs/dailyLifeView.js`* `src/components/new/tabs/magicView.js`* `src/components/organic/ActionLine.jsx`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierBar.jsx`* `src/components/organic/dossierBar.css`* `src/components/organic/samples/look/LookEconomics.jsx`* `src/components/organic/samples/look/LookHistory.jsx`* `src/components/organic/samples/look/look-history.css`* `src/components/organic/samples/look/look-people.css`* `src/components/settlements/SettlementCard.jsx`* `src/data/supplyGoods.js`* `src/domain/causalState.js`* `src/domain/coherence/magicWordsFindings.js`* `src/domain/coherence/pageCensusFindings.js`* `src/domain/compendium/generated/compendiumData.generated.js`* `src/domain/crisis/crisisCast.js`* `src/domain/facts/heresyStance.js`* `src/domain/worldPulse/eventProse.js`* `src/generators/narrative/foundingRowAdmits.js`* `src/lib/chromeInsets.js`* `src/styles/a11y.css`* `src/styles/organicHistory.css`* `src/styles/wash/wash-dossier.css`* |
| A settlement's page: Edit mode and Sharing (maker) | `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dossier/EngineSections.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/MakerSharing.jsx`* `src/components/gallery/makerSharing.css`* `src/components/map/HeraldCommandBody.jsx`* `src/components/map/HeraldGazetteer.jsx`* `src/components/map/PlacementDetailCard.jsx`* `src/components/map/RealmInspector.jsx`* `src/components/map/SimulationRulesAxes.jsx`* `src/components/new/NpcLifecycleControls.jsx`* `src/components/new/tabs/EconomicsTab.jsx`* `src/components/new/tabs/NPCsTab.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/new/tabs/SubstrateTab.jsx`* `src/components/new/tabs/dailyLifeView.js`* `src/components/new/tabs/magicView.js`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierBar.jsx`* `src/components/organic/dossierBar.css`* `src/components/organic/samples/look/LookEconomics.jsx`* `src/components/organic/samples/look/LookPeople.jsx`* `src/components/organic/samples/look/look-people.css`* `src/components/settlements/SettlementCard.jsx`* `src/copy/shareSettings.js`* `src/data/supplyGoods.js`* `src/domain/causalState.js`* `src/domain/coherence/magicWordsFindings.js`* `src/domain/coherence/pageCensusFindings.js`* `src/domain/compendium/generated/compendiumData.generated.js`* `src/domain/crisis/crisisCast.js`* `src/domain/facts/heresyStance.js`* `src/domain/worldPulse/eventProse.js`* `src/generators/narrative/foundingRowAdmits.js`* `src/lib/chromeInsets.js`* `src/styles/a11y.css`* `src/styles/wash/wash-dossier.css`* |
| A settlement's page: the town editor's adding pages and a person's page | `src/components/HowToUse.jsx`* `src/components/OutputContainer.jsx`* `src/components/new/SummaryTab.jsx`* `src/components/new/tabs/NPCsTab.jsx`* `src/components/organic/DossierBar.jsx`* `src/components/organic/dossierBar.css`* `src/components/organic/samples/look/LookPeople.jsx`* `src/components/organic/samples/look/look-people.css`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-dossier.css`* |
| Forge | `src/components/AccountPage.jsx` `src/components/AuthModal.jsx` `src/components/gallery/galleryVisit.css`* `src/components/generate/pipelineReveal.css` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/siteWash.css`* `src/styles/wash/wash-create.css`* `src/styles/wash/wash-dossier.css`* |
| Pop-ups, sheets and menus (leaving: lane POP-UPS) | `src/components/PartyLinkView.jsx`* `src/components/admin/AdminTrendsPanel.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/map/HeraldGazetteer.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/organic/ActionLine.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/domain/crisis/crisisCast.js`* `src/lib/chromeInsets.js`* |
| Account | `src/App.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/siteWash.css`* `src/styles/wash/wash-account.css` `src/styles/wash/wash-create.css`* |
| About, Guide, Founders' Hall, Roadmap | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-about.css`* `src/styles/wash/wash-first-hundred.css` `src/styles/wash/wash-guide.css` `src/styles/wash/wash-roadmap.css` |
| Sign-in (pages and pop-up) | `src/components/PartyLinkView.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/siteWash.css`* `src/styles/wash/wash-create.css`* `src/styles/wash/wash-signin.css` |
| The DM Screen | `src/App.jsx`* `src/components/gallery/GalleryDetail.jsx`* `src/components/settlements/SampleCard.jsx` `src/components/settlements/SaveQuotaMeter.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-library.css`* |
| The Gallery | `src/components/gallery/GalleryTopbar.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/galleryPage.css` `src/styles/siteGrammar.css`* `src/styles/wash/wash-gallery.css` |
| The closed doors (Realm, map, Workshop) | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/siteWash.css`* `src/styles/wash/wash-create.css`* |
| The Compendium | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/compendiumPage.css` `src/styles/wash/wash-compendium.css` |
| Dialogs (palette, feedback, report) | `src/components/gallery/galleryVisit.css`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/siteWash.css`* `src/styles/wash/wash-create.css`* `src/styles/wash/wash-dossier.css`* |
| Pricing and checkout | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/siteWash.css`* `src/styles/wash/wash-create.css`* `src/styles/wash/wash-pricing.css` |
| The Library | `src/components/library/LibraryToolbar.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/libraryToolbar.css` `src/styles/wash/wash-library.css`* |
| The legal pages | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-privacy.css` `src/styles/wash/wash-terms.css` |
| The refusal and the dead address | `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-about.css`* |

### The files that two or more surfaces touch

| file | surfaces | rows |
|---|---|---|
| `src/components/settlements/SettlementCard.jsx` | Account; A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlem | 1 |
| `src/lib/chromeInsets.js` | Account; A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlem | 1 |
| `src/styles/aboutPage.css` | Account; Forge; The closed doors (Realm, map, Workshop); About, Guide, Founders' Hall, Roadmap; Sign-in (pages | 1 |
| `src/styles/siteGrammar.css` | Account; Forge; The closed doors (Realm, map, Workshop); About, Guide, Founders' Hall, Roadmap; Sign-in (pages | 1 |
| `src/styles/siteWash.css` | Account; Forge; The closed doors (Realm, map, Workshop); Pricing and checkout; Sign-in (pages and pop-up); Dia | 2 |
| `src/styles/wash/wash-create.css` | Account; Forge; The closed doors (Realm, map, Workshop); Pricing and checkout; Sign-in (pages and pop-up); Dia | 2 |
| `src/styles/wash/wash-dossier.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 2 |
| `src/components/organic/dossierBar.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 7 |
| `src/components/organic/samples/look/look-people.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 3 |
| `src/components/organic/DossierBar.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 6 |
| `src/domain/crisis/crisisCast.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/new/tabs/OverviewTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/admin/AdminTrendsPanel.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/gallery/GallerySidebar.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/map/HeraldGazetteer.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/gallery/galleryVisit.css` | A settlement's page: a reader; Forge; Pop-ups, sheets and menus (leaving: lane POP-UPS); Dialogs (palette, fee | 3 |
| `src/components/organic/Devices.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 5 |
| `src/components/organic/ActionLine.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; Pop-ups, sheets an | 2 |
| `src/components/new/tabs/NPCsTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: the town editor's adding pag | 2 |
| `src/components/organic/samples/look/LookPeople.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: the town editor's adding pag | 2 |
| `src/components/new/tabs/dailyLifeView.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 2 |
| `src/components/new/NpcLifecycleControls.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/new/tabs/magicView.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 6 |
| `src/components/new/tabs/SubstrateTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 11 |
| `src/domain/causalState.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 8 |
| `src/domain/compendium/generated/compendiumData.generated.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 6 |
| `src/components/map/PlacementDetailCard.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 2 |
| `src/components/dossier/EngineSections.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 2 |
| `src/data/supplyGoods.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/domain/coherence/magicWordsFindings.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/domain/coherence/pageCensusFindings.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/domain/worldPulse/eventProse.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/generators/narrative/foundingRowAdmits.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/new/tabs/EconomicsTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 2 |
| `src/components/organic/samples/look/LookEconomics.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/domain/facts/heresyStance.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/map/HeraldCommandBody.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/map/RealmInspector.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/map/SimulationRulesAxes.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/styles/a11y.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader; A settlement's pag | 1 |
| `src/components/PartyLinkView.jsx` | A settlement's page: a reader; Pop-ups, sheets and menus (leaving: lane POP-UPS); Sign-in (pages and pop-up) | 2 |
| `src/App.jsx` | Account; The DM Screen | 6 |
| `src/components/gallery/GalleryDetail.jsx` | Account; The DM Screen | 6 |
| `src/components/OutputContainer.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: the town editor's adding pag | 2 |
| `src/components/edit/DecreeRegistryPage.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader | 1 |
| `src/components/new/tabs/CrisisTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader | 1 |
| `src/components/new/tabs/HistoryTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader | 5 |
| `src/components/organic/samples/look/look-history.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader | 2 |
| `src/components/organic/samples/look/LookHistory.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader | 1 |
| `src/styles/organicHistory.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: a reader | 2 |
| `src/components/HowToUse.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: the town editor's adding pag | 1 |
| `src/components/new/SummaryTab.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: the town editor's adding pag | 1 |
| `src/components/gallery/MakerSharing.jsx` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/components/gallery/makerSharing.css` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/copy/shareSettings.js` | A settlement's page: its maker (draft, saved, search, dock); A settlement's page: Edit mode and Sharing (maker | 1 |
| `src/styles/wash/wash-library.css` | The DM Screen; The Library | 1 |
| `src/styles/wash/wash-about.css` | About, Guide, Founders' Hall, Roadmap; The refusal and the dead address | 1 |

Rows whose file the census could not name (an inline style, its file found by the component named): 4.

