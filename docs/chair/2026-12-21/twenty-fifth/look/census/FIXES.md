# THE TABLE OF FIXES (CENSUS 2, the take of the later merge)

From the census of the built tip `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (a tip of `lane/fifth-join-2026-12-13`), taken and read by `census.mjs`, `report.mjs` and written here by `fixes.mjs` from `data/`. It PROPOSES by each class's own rule; nothing of the product changes; the chair rules each row. THE OLD TABLE is the merge 21 table at `9dfdb81e` on this lane, read by identity: a row is the same row when its class and its "old" cell (component, look, line) are the same.

EVERY ROW HAS ONE STATE. CURED: a row of the old table that the take no longer measures (listed in its own section, counted by class and by who took it). STILL THERE: a row the old table marks TAKEN that the take still measures (listed first in its class). PROPOSED: a new row, or an old NOT NOW row, with its fix by its class's rule. HELD: a row in a file that an open lane has changed (`git diff --name-only 9dfdb81e...origin/<lane>` after a fetch by name; the lane named). NOT A FIX and NO FIX PROPOSED: each with its reason. OUT (counted, never rows): the legal pages, the money pages, the sign-in, account and purchase messages and the consent line for their WORDS (their look is measured as any page's); the Account AI lines; the town's own words and the catalogue's entries.

THE RULES SINCE CENSUS 1, as `rules.mjs` and this script hold them: (N1) the British spelling for every printed word, a stored word never a row; (N2) the curly form of the marks of writing; (N3) a settlement's page is in for the app's own words, the town's prose out and counted; (N4) a row at 390 alone is marked PHONE'S ALONE and its fix touches the phone's width alone; (N5) every ink blot its own outline, no blot in the bookmark, no straight paper edge, the sign-in pop-up the one geometric place (its boxes NOT A FIX), the dark bar, the chosen tab; (N6) one search field in the dossier (a second one is HELD for SEARCH 2).

THE OPEN LANES, each with the tip read and the count of files it changed against its merge base with the take (three dots; a lane already inside the take gives none; a lane that does not exist yet is not listed):

| lane | branch | tip | files changed (all, under src) |
|---|---|---|---|
| CRIME | `lane/crime-2026-12-21` | `b7d46edc228b` | 12, 4 under src |
| POP-UPS | `lane/pop-ups-2026-12-20` | `6c7bfd457539` | 52, 22 under src |
| RENAME | `lane/rename-cure-2026-12-21` | `2f867e8cdcae` | 32, 11 under src |
| TIES | `lane/ties-2026-12-21` | `db2cd52983fc` | 26, 10 under src |
| HOOKS | `lane/hooks-2026-12-21` | `ffd57d8e1261` | 27, 11 under src |
| NAMES | `lane/names-1-2026-12-20` | `bbaaaf69fbd9` | 107, 30 under src |

The three town lanes have not joined merge 21: their changed files are read against their own merge base with it (three dots), so that a file the lane has not changed is not held by it.

## (i) THE FLOORS (R3): ink or size only, to the floor

### The site's own pages: 7 rows

The rule: the strict pass, F 14, and T-49 point 3 (a): a sentence at 14 px or larger, on a page that is read at 16; a small capitals label at 12 or larger; nothing under 12; the quiet ink at 4.5 to 1 or better on its ground. NEW names the size at the floor, and the lightest of the house's inks (#6B5340, #4A3B22, #2C2210, #1B1408) that reaches 4.5 to 1 on the ground measured. The money pages and the legal pages are measured as any page is: their look is in, their words are out.

| row | answers (R3, where) | breaks | old (kind, component, size, ink on ground; example) | new | files | state |
|---|---|---|---|---|---|---|
| i-1 | 6 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p`, 14 px, #4a3b22 on #fbf5e6; (words not written) | 16 px | `src/App.jsx` `src/components/home/LandingBelowFold.jsx` | STILL THERE (taken by FIXES 1; the file is also changed on POP-UPS) |
| i-2 | 2 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p`, 14 px, #2c2210 on #fbf5e6; "Save a settlement you forge, or forge your own fro" | 16 px | `src/App.jsx` `src/components/home/LandingBelowFold.jsx` | STILL THERE (taken by FIXES 1; the file is also changed on POP-UPS) |
| i-3 | 6 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `p[data-testid=sample-tags]`, 14 px, #2c2210 on #fbf5e6; "Mountain road · Exhausted timber · Farms and grazi" | 16 px | `src/components/settlements/SampleCard.jsx` | PROPOSED |
| i-4 | 4 el.: library-chrome@1440, library-chrome@390, library@1440, library@390 | a sentence under 14 | prose, `span[data-testid=health-pip]`, 12 px, #9a4a16 on #fbf5e6; "Vulnerable" | 14 px | `src/components/settlements/HealthPip.jsx` | PROPOSED |
| i-5 | 2 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `span[data-testid=quota-label]`, 14 px, #1b1408 on #fbf5e6; "Room for 3 more saved settlements on Wanderer." | 16 px | `src/components/settlements/SaveQuotaMeter.jsx` | PROPOSED |
| i-6 | 6 el.: screen@1440, screen@390 | a read page's prose under 16 | prose, `span`, 14 px, #6b5340 on #fbf5e6; "village , mountain" | 16 px | `src/App.jsx` `src/components/home/LandingBelowFold.jsx` | HELD (POP-UPS) |
| i-7 | 2 el.: account-data@1440, account-data@390 | contrast 1.94 | action, `button`, 13.3 px, #101010 on #e8dcc8; "(no printed words)" | ink #6b5340 (5.28 to 1) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | HELD (POP-UPS) |

### A settlement's page (N3: in, for the app's own words; the rule above applied; the page keeps its own rows' scale where the chair rules it so): 1 rows

| row | answers (R3, where) | breaks | old (kind, component, size, ink on ground; example) | new | files | state |
|---|---|---|---|---|---|---|
| i-8 | 16 el.: edit-town@1440, edit-town@390, edit@1440, edit@390 +12 | contrast 2.44 | prose, `span`, 14 px, #6a511f on #1b1408; "Saved" | ink FOR STRIKING: no house ink reaches 4.5 on this ground | `src/components/organic/DossierBar.jsx` `src/components/organic/dossierBar.css` | PROPOSED |

### CURED in class (i): 10 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 4; marked otherwise (HELD, NO FIX) and gone: 6. Proved by reading the page's own element: 1; by the row's absence alone: 9. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): i-7 (other), i-8 (other), i-9 (other), i-10 (other), i-11 (other), i-12 (other), i-14 (other), i-15 (other), i-17 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): i-16.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| i-16 | PROPOSED | reader-party@1440, `button.oc-m-press.sf-btn`: was 14 px #9c8068 on #faf8f4; the element now reads 14 px #2c2210 on #f7f0e4 (13.8:1) |

## (ii) ONE WORD FOR ONE THING (R1 a and b)

### One word for one thing (R1 a and b), by the one list (T-49 point 4): 9 rows

Each hit of a word T-49 point 4 puts out, read in its place. Where the word names another thing than the one the list rules (the seat of power is not a Founder's chair; the campaign's world is not the settlement), the row says NOT THE LIST'S THING and proposes nothing.

| row | answers (R1, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| ii-1 | guide@1440 and @390 (the Guide, a step naming a control) | T-49 point 4 (e): "Canonize" (out: "Mark Canon"); T-49 point 3 (j) | "Mark Canon" (in the Guide, and on Edit mode's control of the bookmark) | "Canonize", on the control and in the Guide, moved together | `src/copy/en.js` | NO FIX PROPOSED (as ruled on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20: the control is hidden, its Guide step waits) |
| ii-2 | draft, edit, reader-party, reader-public (Systems, Power: "The seat", "Could contest the seat") (NOT FOUND in this take) | T-49 point 4 (c) | The seat: / The seat and its contenders / Could contest the seat | NOT THE LIST'S THING: the seat of power of a town, not a Founder's chair. No fix. | (the component's own inline style: its file is found by the component named, before the build) | NOT A FIX |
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

### Title Case in a kind that is sentence case: 10 rows

The rule: T-48 point 2 (a) and T-49 point 3 (c): sentence case on every heading and control; a small capitals label stays a label. NEW is the line in sentence case, the site's own names kept in capitals (Forge, Library, Gallery, Realm, Compendium, Chronicle, Surveyor, Wanderer, Cartographer, Founder, the DM, NPC, AI, SettlementForge, Pantheon, Pulse) and a name of the catalogue kept as the catalogue writes it.

| row | answers (R4 a, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| iii-1 | action: draft-member@1440, draft-member@390 | T-48 2 (a) | Go to Crisis | Go to crisis | `src/components/edit/CardEditorDialog.jsx` `src/components/edit/DecreeRegistryPage.jsx` `src/components/organic/dossierBar.css` | PROPOSED |
| iii-2 | action: draft@1440, draft@390 | T-48 2 (a) | Town Council | Town council | `src/components/new/tabs/InstitutionsTab.jsx` `src/styles/organicInstitutionsRoll.css` | PROPOSED |
| iii-3 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | About Page | About page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-4 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | Compendium Page | Compendium page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-5 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | Forge Page | Forge page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-6 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | Gallery Page | Gallery page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-7 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | Library Page | Library page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-8 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | Pricing Page | Pricing page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-9 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | Realm Page | Realm page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-10 | action: palette#popup@1440, palette#popup@390 | T-48 2 (a) | The Founders’ Hall Page | The founders’ hall page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |

### About's machinery words (the chair, 12:59 UTC on 2026-12-19: they join (iii)): 1 rows

| row | answers (point 4, where) | breaks | old | new | files | state |
|---|---|---|---|---|---|---|
| iii-11 | about@1440 and @390 | the strict pass C 8 | State, never fate | no new words are the census's | `src/components/organic/HouseColophon.jsx` `src/styles/aboutPage.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a motto is not a label of the pass) |

### Spoken names that do not begin with their printed words: 23 rows

NEW begins the spoken name with the printed words, as printed, and keeps what the old name added. Where the old spoken name holds the printed words in another case, the case is the printed one.

| row | answers (R1 c, where) | breaks | old (printed / spoken) | new spoken name | files | state |
|---|---|---|---|---|---|---|
| iii-12 | edit@1440, saved-search@1440, saved-search@390, saved@1440 +1 | T-48 2 (a) (the twenty-fourth chair's ruling of 2026-12-20: A FIX) | Temple / Go to Temple | Go to Temple (the spoken name is built from the printed name: "Go to" and then the words the link prints) | `src/components/new/tabs/NPCsTab.jsx` `src/components/organic/samples/look/LookPeople.jsx` `src/components/organic/samples/look/look-people.css` | PROPOSED |
| iii-13 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | About Page / Go to About | Go to About Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-14 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Compendium Page / Go to Compendium | Go to Compendium Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-15 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Forge Page / Go to Forge | Go to Forge Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-16 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Gallery Page / Go to Gallery | Go to Gallery Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-17 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Library Page / Go to Library | Go to Library Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-18 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Pricing Page / Go to Pricing | Go to Pricing Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-19 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Realm Page / Go to Realm | Go to Realm Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-20 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | Search this site: Gallery / Go to a page, a settlement or an NPC | Go to Search this site: Gallery | `src/components/CommandPalette.jsx` `src/components/EntityPicker.jsx` `src/styles/searchTempText.css` | HELD (POP-UPS) |
| iii-21 | palette#popup@1440, palette#popup@390 | T-48 2 (a) | The Founders’ Hall Page / Go to The Founders’ Hall | Go to The Founders’ Hall Page | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/paperPop.css` | HELD (POP-UPS) |
| iii-22 | edit@1440 | T-48 2 (a) | Aa / Lora | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-23 | edit@1440 | T-48 2 (a) | Aa / Nunito | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-24 | edit@1440 | T-48 2 (a) | A / Body | (none by the rule) | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-25 | edit@1440 | T-48 2 (a) | A / Large | A, Lrge | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-26 | edit@1440 | T-48 2 (a) | A / Small | A, Smll | `src/components/organic/Manuscript.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/styles/organic.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a specimen is drawn, not said) |
| iii-27 | edit-town@1440, edit@1440, saved@1440, sharing@1440 | T-48 2 (a) | Gallery title Left blank, it takes the settlement’s name. / Gallery title | (none by the rule) | `src/components/gallery/MakerSharing.jsx` `src/components/gallery/makerSharing.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a hint, a placeholder or a question mark beside a spoken name that begins with the label's own words) |
| iii-28 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Daily cost estimate ($) | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-29 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Daily tokens | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-30 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Weekly cost estimate ($) | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-31 | account-ai@1440, account-ai@390 | T-48 2 (a) | No cap / Weekly tokens | (none by the rule) | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by the twenty-fourth chair's ruling of 2026-12-20) |
| iii-32 | account-menu#popup@1440, account-menu#popup@390, library-chrome@1440, library-chrome@390 +2 | T-48 2 (a) | Plan & credits 0 credits / Plan & credits, 0 credits left | (none by the rule) | `src/components/AccountMenu.jsx` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: and a held word: untouched) |
| iii-33 | forge-basic@1440 | T-48 2 (a) | Random name / Name | (none by the rule) | `src/components/generate/CharacterPresetCard.jsx` `src/components/generate/LayeredConfigurationPanel.jsx` `src/styles/createForms.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: a hint, a placeholder or a question mark beside a spoken name that begins with the label's own words) |
| iii-34 | draft@1440, draft@390 | T-48 2 (a) | Town Council / Go to Town Council | Town Council, Go to | `src/components/new/tabs/InstitutionsTab.jsx` `src/styles/organicInstitutionsRoll.css` | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: the spoken name is "Go to" and then the words the link prints) |

### CURED in class (iii): 17 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 17; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 17. NOT COUNTED AS CURED: 2 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): iii-1 (other), iii-2 (other), iii-3 (other), iii-4 (other), iii-5 (other), iii-6 (other), iii-7 (other), iii-8 (other), iii-9 (other), iii-10 (other), iii-11 (other), iii-12 (other), iii-13 (other), iii-14 (other), iii-15 (other), iii-16 (other), iii-19 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (iv) THE MARKS (R4): the stops, the ellipsis, THE CURLY FORM (N2), THE BRITISH SPELLING (N1)

### A full stop on a label or an action: 0 rows

The rule: T-48 point 3 (a) and T-49 point 3: a control names its act; a label is the name of a thing; neither ends in a stop.

(none in this take)

### A colon after a label: 5 rows

The rule: a label is the name of a thing (T-49 point 3, the strict pass C 8); the colon is the mark that says a label again. FOR STRIKING: where a label stands in a table row beside its value, the colon may be the chair's to keep; every such row is listed.

| row | answers (R4, where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-1 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Defence: | Defence | `src/domain/crisis/crisisCast.js` | PROPOSED |
| iv-2 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Economic resilience: | Economic resilience | `src/components/new/tabs/OverviewTab.jsx` | PROPOSED |
| iv-3 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Magical capability: | Magical capability | `src/components/new/tabs/OverviewTab.jsx` | PROPOSED |
| iv-4 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Monster defence: | Monster defence | `src/components/new/tabs/OverviewTab.jsx` | PROPOSED |
| iv-5 | label: draft-member@1440, draft-member@390, draft@1440, draft@390 +13 | Prosperity: | Prosperity | `src/components/admin/AdminTrendsPanel.jsx` `src/components/gallery/GallerySidebar.jsx` `src/components/map/HeraldGazetteer.jsx` | PROPOSED |

### The ellipsis in its other form: 0 rows

The ellipsis: three dots in 0 rows, the mark in 11 rows. ONE FORM, the more common (the mark), FOR STRIKING.

(none in this take)

### A straight quote or apostrophe in a line a person reads (N2): 0 rows

THE RULE (N2, the twenty-third chair's Z-28 point 2): the marks of writing take the curly form, and a straight quote or apostrophe in a line a person reads is a row. In the take: straight in 0 rows, curly in 112 rows (the form that stands). A spoken name and a hover note are lines a person hears or reads: they are in. A key, a selector or a value the code compares is not a printed line and is not here.

(none in this take)

### An American spelling printed (N1): 0 rows

THE RULE (N1, the owner's word of 2026-12-19, turning over R4's spelling rule): one spelling, the British one, for every word a person reads, the -ize forms kept. A STORED word (a key, a saved town's own word, a string compared or matched) is never a row: only its print is, and the fix is at the PRINT STEP (a map from the stored word to the printed one, as SPELLING 2 built `printedGroupingOf` for "Defense"), never in the stored word. SPELLING 3 is seated on this class at `lane/fixes-2-2026-12-19`: a row whose file that lane has changed is HELD.

(none in this take)

### Lines read from the copy's source (what a container cannot render), by the rules of this class: 1 rows

READ FROM SOURCE, NOT FROM A PAGE: the string literals that a file prints (text between tags, and aria-label, title, placeholder and alt attributes) are read; a line kept in the copy file and called by key is counted and not read. A purchase file's words are OUT (money): counted. A held word is left out as it stands.

Counted: The report dialog on a reader's page, at a phone's width: 1 file(s), 5 literal line(s) read, 2 line(s) kept by key in the copy file and not read; The session-evicted banner: 1 file(s), 0 literal line(s) read, 0 line(s) kept by key in the copy file and not read; The campaign-sync banner: 1 file(s), 1 literal line(s) read, 0 line(s) kept by key in the copy file and not read; The purchase dialog (money: its words are OUT, counted only): 3 file(s), 6 literal line(s) read, 17 line(s) kept by key in the copy file and not read; its words are OUT.

| row | answers (where) | old | new | files | state |
|---|---|---|---|---|---|
| iv-6 | The report dialog on a reader's page, at a phone's width (quote) | Reports go to the site's team. | Reports go to the site’s team. | `src/components/gallery/GalleryReportDialog.jsx` | HELD (POP-UPS) [PHONE'S ALONE: the fix touches the phone's width alone] |

### CURED in class (iv): 45 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 45; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 2; by the row's absence alone: 43. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): iv-1 (other), iv-2 (other), iv-3 (other), iv-4 (other), iv-5 (other), iv-7 (other), iv-8 (other), iv-9 (other), iv-10 (other), iv-11 (other), iv-12 (other), iv-13 (other), iv-14 (other), iv-15 (other), iv-17 (other), iv-18 (other), iv-20 (other), iv-21 (other), iv-22 (other), iv-23 (other), iv-24 (other), iv-25 (other), iv-26 (other), iv-27 (other), iv-28 (other), iv-29 (other), iv-30 (other), iv-31 (other), iv-32 (other), iv-33 (other), iv-34 (other), iv-35 (other), iv-36 (other), iv-37 (other), iv-38 (other), iv-39 (other), iv-40 (other), iv-41 (other), iv-42 (other), iv-43 (other), iv-44 (other), iv-45 (other), iv-47 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): iv-16, iv-46.

| old row | taken by | proof: the page's own element, read now |
|---|---|---|
| iv-16 | PROPOSED | draft-member@1440: was "Monster Defence:", now reads "Monster defence:" |
| iv-46 | PROPOSED | draft@1440: was "Defense", now reads "Defence" |

## (v) CONTROLS DRAWN AS BOXES (R5 a and b), and words on controls of more than one kind (R1 d)

### Controls drawn as boxes (R5 a and b): 17 rows

The owner's rule (Z-14 point 1 and point 3 (f)): no button shows its box; the area that turns black is the area that reacts. NEW: the control drawn by the site's own blot (`sf-blot` on the shared Button), its line and its fill taken off; nothing moves. A tab of a settlement's page keeps its three-sided box of lines (the style guide, TABS) and is listed NOT A FIX; so is a field (an underline is the field's own rule). THE SIGN-IN POP-UP IS THE ONE PLACE ALLOWED TO BE GEOMETRIC, with boxes and regular buttons by the owner's word (N5, Z-34): its boxes are NOT A FIX.

| row | answers (R5, where) | old (component, what it shows; example) | new | files | state |
|---|---|---|---|---|---|
| v-1 | 4 el.: account-data@1440, account-data@390 | `button`, line TRBL, fill #e8dcc8; "(words not written)" | drawn as a blot; line and fill off | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1; the file is also changed on POP-UPS) |
| v-2 | 2 el.: account-data@1440, account-data@390 | `button`, line TRBL, fill #c9a24c; "(words not written)" | drawn as a blot; line and fill off | `src/App.jsx` `src/components/gallery/GalleryDetail.jsx` | STILL THERE (taken by FIXES 1; the file is also changed on POP-UPS) |
| v-3 | 156 el.: about@1440, about@390, account-ai@1440, account-ai@390 +152 | `button.oc-m-press.sf-btn`, line TRBL, shadow, fill #1c1409; "flags" | drawn as a blot; line and fill off | `src/components/dev/DevFlagPanel.jsx` | PROPOSED |
| v-4 | 78 el.: about@390, account-ai@390, account-data@390, account-menu#popup@390 +74 | `button`, line L; "Compendium" | drawn as a blot; line and fill off | `src/components/settlements/SettlementCard.jsx` `src/lib/chromeInsets.js` | PROPOSED [PHONE'S ALONE: the fix touches the phone's width alone] |
| v-5 | 13 el.: draft-member@1440, draft-search@1440, draft@1440, edit-town@1440 +9 | `summary.lk-secfold__summary`, line B; "(words not written)" | drawn as a blot; line and fill off | `src/components/organic/Devices.jsx` `src/components/organic/DossierRail.jsx` `src/components/organic/dossierRail.css` | PROPOSED |
| v-6 | 4 el.: edit-town@1440, edit@1440, saved@1440, sharing@1440 | `div`, line TRBL, fill #fffbf5; "(words not written)" | drawn as a blot; line and fill off | `src/components/gallery/MakerSharing.jsx` `src/components/gallery/makerSharing.css` | PROPOSED |
| v-7 | 49 el.: draft-member@1440, draft-member@390, draft@1440, draft@390 +17 | `button.oc-m-press.sf-btn.lk-tabs__group`, line TRL, shadow, fill #fbf5e6; "Summary" | NOT A FIX: a tab's three-sided box of lines (the style guide, TABS) | `src/components/organic/Devices.jsx` `src/styles/blot.css` | NOT A FIX |
| v-8 | 22 el.: reader-report#popup@1440, reset-password@1440, reset-password@390, signin-next@1440 +3 | `button.oc-m-press.sf-btn`, line TRBL, fill #f4ead0; "Reset password" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling) |
| v-9 | 10 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL, fill #f4ead0; "Sign in" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-10 | 9 el.: reader-report#popup@1440, register@1440, register@390, reset-password@1440 +5 | `button.oc-m-press.sf-btn`, line TRBL; "Close" | drawn as a blot; line and fill off | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/organic.css` | NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling) |
| v-11 | 9 el.: reader-report#popup@1440, register@1440, register@390, reset-password@1440 +5 | `button.oc-m-press.sf-btn`, line TRBL, fill #c9a24c; "Sign in" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling) |
| v-12 | 7 el.: reader-report#popup@1440, register@1440, register@390, signin-next@1440 +3 | `button`, line B; "Sign in" | drawn as a blot; line and fill off | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling) |
| v-13 | 6 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL, fill #c9a24c; "Create account" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-14 | 4 el.: auth-modal@1440, auth-modal@390 | `button`, line B; "Create account" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/auth/AuthPanel.jsx` `src/components/auth/ConfirmEmailPage.jsx` `src/styles/signinSheet.css` | NOT A FIX |
| v-15 | 2 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL; "Close" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/AuthModal.jsx` `src/components/CommandPalette.jsx` `src/styles/organic.css` | NOT A FIX |
| v-16 | 2 el.: auth-modal@1440, auth-modal@390 | `button.oc-m-press.sf-btn`, line TRBL, shadow, fill #1c1409; "flags" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/dev/DevFlagPanel.jsx` | NOT A FIX |
| v-17 | 1 el.: auth-modal@390 | `button`, line L; "Compendium" | NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34) | `src/components/settlements/SettlementCard.jsx` `src/lib/chromeInsets.js` | NOT A FIX |

### Words on controls of more than one kind (R1 d): 13 rows

The rule: T-48 point 3 (a): one word for one thing; a mark with two meanings is never (the style guide, section 10). Each set of words that stands on two kinds of control (an action and a link, an action and a tab) is listed; where both name the same act or place it is NOT A FIX; where they name two things, NO FIX PROPOSED: the chair names which keeps the word.

| row | words | the controls (kind, component, where) | reading | state |
|---|---|---|---|---|
| v-18 | Comments | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: edit-town, edit / section link a: reader-public | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-19 | Compendium | action button.oc-m-press.sf-btn: about, account-ai / link a: about, compendium-a-z / action button: about, acc | NOT A FIX: one place, reached by a link and by the phone's bar | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-20 | DM notes | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit / section link a: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-21 | Defence | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit / section link a: draft | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-22 | Economy | link a: compendium, guide / section link a: draft, edit | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-23 | Forge your first settlement | action button.oc-m-press.sf-btn.sf-blot: first-hundred / section link a: guide | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-24 | Institutions | section link a: draft-search, saved-search / action button.oc-m-press.sf-btn.lk-verb: draft-search, saved-sear | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-25 | Magic | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit / action summary: gallery-empty, gallery | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-26 | Messages | link a: account-ai, account-messages / action button.oc-m-press.sf-btn: account-menu#popup, library-chrome | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-27 | NPCs | section link (tab) button.oc-m-press.sf-btn.lk-tabs__sub: draft, edit / section link a: saved-search / action  | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-28 | Sign in | action button.oc-m-press.sf-btn: about, auth-modal / action button: auth-modal, reader-report#popup / action b | NOT A FIX: one place, reached by a link and by the phone's bar | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-29 | Summary | section link (tab) button.oc-m-press.sf-btn.lk-tabs__group: draft-member, draft / section link a: edit-town, e | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |
| v-30 | Support | action button.oc-m-press.sf-btn: about, account-ai / link a: account-ai, account-messages | FOR STRIKING: the chair reads whether the two name one thing | NOT A FIX (the twenty-fourth chair's ruling of 2026-12-20: one thing reached by two roads, or a filter named after what it filters) |

### CURED in class (v): 2 rows of the old table that the take no longer measures

Taken by FIXES 1: 1; by FIXES 2: 1; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 2. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): v-1 (FIXES 1), v-4 (FIXES 2).

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (vi) PAPER (R5 c): no paper has a straight edge

### Paper layers with no mask at the edge (R5 c): no paper has a straight edge (N5, Z-14): 22 rows

A layer whose edge wears no mask. PAPER 8 is seated on the edges (`lane/paper-2026-12-19`): a layer whose file it has changed is HELD. The fix by the class's rule: the layer takes the paper's own edge.

| row | paper layer (component) | times | where (first five) | files | state |
|---|---|---|---|---|---|
| vi-1 | `div.sg-plate-ring` | 146 | about@1440, about@390, account-menu@1440, account-menu@390, auth-modal@1440 +27 | `src/styles/aboutPage.css` `src/styles/siteGrammar.css` | PROPOSED |
| vi-2 | `div.parchment-bg.page-painted.scrim-busy[data-wash=dossier]` | 57 | edit-town@1440, edit-town@390, edit@1440, edit@390, reader-party@1440 +16 | `src/styles/wash/wash-dossier.css` | PROPOSED |
| vi-3 | `div.parchment-bg.page-painted.scrim-dark[data-wash=compendium]` | 44 | compendium-a-z@1440, compendium-a-z@390, compendium-calamity@1440, compendium-calamity@390, compendium-custom@ +23 | `src/styles/wash/wash-compendium.css` | PROPOSED |
| vi-4 | `div.parchment-bg.page-painted.scrim-calm[data-wash=account]` | 16 | account-ai@1440, account-ai@390, account-data@1440, account-data@390, account-messages@1440 +11 | `src/styles/wash/wash-account.css` | PROPOSED |
| vi-5 | `div.parchment-bg.page-bg.is-flow[data-wash=dossier]` | 16 | draft-member@1440, draft-member@390, draft-search@1440, draft-search@390, draft@1440 +3 | `src/styles/wash/wash-dossier.css` | PROPOSED |
| vi-6 | `div.parchment-bg.page-painted.scrim-busy[data-wash=library]` | 14 | library-anon@1440, library-anon@390, library-chrome@1440, library-chrome@390, library-empty@1440 +5 | `src/styles/wash/wash-library.css` | PROPOSED |
| vi-7 | `div.parchment-bg.page-painted.scrim-busy[data-wash=gallery]` | 12 | gallery-empty@1440, gallery-empty@390, gallery-hub-terrain@1440, gallery-hub-terrain@390, gallery-hub-tier@144 +5 | `src/styles/wash/wash-gallery.css` | PROPOSED |
| vi-8 | `div.gv-ground` | 11 | reader-public@1440, reader-public@390, reader-report@1440 | `src/components/gallery/galleryVisit.css` | PROPOSED |
| vi-9 | `div.parchment-bg.page-bg.page-wash[data-wash=signin]` | 6 | confirm-email@1440, confirm-email@390, set-new-password@1440, set-new-password@390, verify-email@1440 +1 | `src/styles/wash/wash-signin.css` | PROPOSED |
| vi-10 | `div.parchment-bg.page-painted.scrim-calm[data-wash=about]` | 4 | about@1440, about@390, not-found@1440, not-found@390 | `src/styles/wash/wash-about.css` | PROPOSED |
| vi-11 | `div.parchment-bg.page-bg.page-wash[data-wash=first-hundred]` | 4 | first-hundred@1440, first-hundred@390, founders@1440, founders@390 | `src/styles/wash/wash-first-hundred.css` | PROPOSED |
| vi-12 | `div.parchment-bg.page-bg` | 4 | map@1440, map@390, realm@1440, realm@390 | (the component's own inline style: its file is found by the component named, before the build) | PROPOSED |
| vi-13 | `div.parchment-bg.page-painted.scrim-calm[data-wash=terms]` | 4 | refunds@1440, refunds@390, terms@1440, terms@390 | `src/styles/wash/wash-terms.css` | PROPOSED |
| vi-14 | `div.parchment-bg.page-painted.scrim-calm` | 2 | admin-refusal@1440, admin-refusal@390 | (the component's own inline style: its file is found by the component named, before the build) | PROPOSED |
| vi-15 | `div.pr-forge` | 2 | forge-forging@1440, forge-forging@390 | `src/components/generate/pipelineReveal.css` | PROPOSED |
| vi-16 | `div.parchment-bg.page-painted.scrim-calm[data-wash=guide]` | 2 | guide@1440, guide@390 | `src/styles/wash/wash-guide.css` | PROPOSED |
| vi-17 | `div.parchment-bg.page-painted.scrim-calm[data-wash=pricing]` | 2 | pricing@1440, pricing@390 | `src/styles/wash/wash-pricing.css` | PROPOSED |
| vi-18 | `div.parchment-bg.page-painted.scrim-calm[data-wash=privacy]` | 2 | privacy@1440, privacy@390 | `src/styles/wash/wash-privacy.css` | PROPOSED |
| vi-19 | `div.parchment-bg.page-bg.page-wash[data-wash=roadmap]` | 2 | roadmap@1440, roadmap@390 | `src/styles/wash/wash-roadmap.css` | PROPOSED |
| vi-20 | `div.ek-page__top` | 1 | edit@1440 | `src/components/townPages/townPages.css` `src/styles/editKitPage.css` | PROPOSED |
| vi-21 | `div.parchment-bg.page-bg.page-wash[data-wash=create]` | 30 | account-menu@1440, account-menu@390, auth-modal@1440, auth-modal@390, checkout-success@1440 +19 | `src/styles/siteWash.css` `src/styles/wash/wash-create.css` | HELD (POP-UPS) |
| vi-22 | `div.parchment-bg.page-bg.is-flow[data-wash=create]` | 1 | forge-basic@1440 | `src/styles/siteWash.css` `src/styles/wash/wash-create.css` | HELD (POP-UPS) |

### CURED in class (vi): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (vii) THE LOOK SINCE (N5, N6)

### The look since (N5, N6), measured on merge 21: 1 rows

Each is a thing the owner ruled after the old table; each is measured in the take and none is invented. A thing built on another lane and not on merge 21 is HELD for that lane by name.

Ink blots read in the take: 550; by outline: own 550.

The bookmark (`.lk-dr`): 32 controls read, 0 of them ink blots.

The dark bar at 1440: text rows span 22 to 49 px, smallest type 14 px, "Raw" not printed: as the owner ruled (AA-2 point 8 (c)); no row.

The dark bar at 390: text rows span 19 to 103 px, smallest type 14 px, "Raw" not printed: as the owner ruled (AA-2 point 8 (c)); no row.

| row | answers (where) | what the take measures | new (the owner's rule) | files | state |
|---|---|---|---|---|---|
| vii-1 | 48 el.: draft-member@1440, draft-member@390, draft@1440, draft@390 +16 | the chosen main tab (`lk-tabs__group`) draws its own box with sides "TRL" (L left, T top, R right, B bottom). THE ROW'S RULE under the tab is not an element the census reads; the lane's case `e2e/chosen-tab-no-rule.spec.js` holds it | the chosen main tab carries no line under it (AA-2 point 8 (h): the row's rule does not run between the chosen tab's two side lines): built on the FIXES 6 lane, so HELD | `src/components/organic/Devices.jsx` `src/styles/blot.css` | HELD (FIXES 6) |

### CURED in class (vii): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (viii) NO HAND-HOLDING (N8)

### No hand-holding (N8, the owner's word of 05:19 on 2026-12-20): 6 rows

THE RULE: "many websites simply leave it to the users to explore and find their own way. Too much handholding is typically frowned upon." A hint, instruction or explaining line that says what a control's own label or the page's layout already shows is a row, and its fix is to CUT it (N11: a fix never adds a line). A line that states what the user cannot see (what a choice changes, what is lost) is not hand-holding. THE CENSUS reads no layout: a hint that names a control, a place on the page or an act of the hand (click, tap, press, above, below, here, button, tab) is PROPOSED to be cut; every other hint is NO FIX PROPOSED with the question whether it states what the user cannot see.

| row | answers (where) | the line now | new | files | state |
|---|---|---|---|---|---|
| viii-1 | hint: forge-basic@1440 | "Grim allows themes of slavery, trafficking and torture." | (none by the rule) | `src/components/ConfigurationPanel.jsx` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-2 | hint: edit-town@1440, edit-town@390, edit@1440, saved@1440 +3 | "Hiding keeps a thing off the page your players read. It does not protect it from someone who inspects the data" | (none by the rule) | `src/copy/en.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-3 | hint: edit-town@1440, edit-town@390, edit@1440, saved@1440 +3 | "Keeps every secret off the shared page. To show one, open its eye." | (none by the rule) | `src/copy/sharing.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-4 | hint: edit-town@1440, edit-town@390, edit@1440, saved@1440 +3 | "Listed in the Gallery, where anyone can find it." | (none by the rule) | `src/copy/shareSettings.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-5 | hint: draft@1440, draft@390 | "Notes are kept when the settlement is saved." | (none by the rule) | `src/components/new/tabs/NotesTab.jsx` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |
| viii-6 | hint: edit-town@1440, edit-town@390, edit@1440, saved@1440 +3 | "Your email stays private. The Gallery page shows your settlement’s chronicle: each event’s title and summary." | (none by the rule) | `src/copy/sharing.js` | NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules) |

### CURED in class (viii): 1 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 1; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 1. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): viii-1 (other).

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (ix) SEARCH FIELDS (N9)

### A search field shows example text in a lighter ink (N9, the owner at 05:29 and 05:38): 12 rows

THE RULE: every search field shows example text in a lighter ink, in the form "Search this <thing>, e.g. <example>". A field without it is a row; the fix is the form (the example is the owner's or the chair's to name, the census names none). On a settlement's page a field's own words are held as unsure: the field is named by its component and its literal is read from the source.

| row | answers (where) | the placeholder now | new | files | state |
|---|---|---|---|---|---|
| ix-1 | compendium-a-z@1440, compendium-a-z@390 | `input.cx-search` | "Search this section: Allied" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-2 | compendium-calamity@1440, compendium-calamity@390 | `input.cx-search` | "Search this section: Great Flood" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-3 | compendium-custom@1440, compendium-custom@390, compendium-operations@1440, compendium-operations@390 +2 | `input.cx-search` | "Search the Compendium, e.g. blacksmith" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-4 | compendium-economy@1440, compendium-economy@390 | `input.cx-search` | "Search this section: Subsistence" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-5 | compendium-entry@1440, compendium-entry@390, compendium-powers@1440, compendium-powers@390 | `input.cx-search` | "Search this section: Merchant Republic" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-6 | compendium-magic-and-religion@1440, compendium-magic-and-religion@390 | `input.cx-search` | "Search this section: Alignment" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-7 | compendium-neighbours@1440, compendium-neighbours@390 | `input.cx-search` | "Search this section: Trade Partner" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-8 | compendium-stress@1440, compendium-stress@390 | `input.cx-search` | "Search this section: Under Siege" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-9 | compendium-tiers@1440, compendium-tiers@390 | `input.cx-search` | "Search this section: Thorpe" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/styles/compendiumPage.css` | PROPOSED |
| ix-10 | draft-member@1440, draft-member@390, draft-search@1440, draft-search@390 +23 | `input.lk-search` | "Search this dossier" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/dossier/DossierSearchBar.jsx` `src/components/organic/samples/look/LookOverview.jsx` `src/components/townPages/townPages.css` | PROPOSED |
| ix-11 | gallery-empty@1440, gallery-empty@390, gallery@1440, gallery@390 | `input.gx-input` | "Search this Gallery: village" | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/gallery/GalleryTopbar.jsx` `src/styles/galleryPage.css` | PROPOSED |
| ix-12 | library-chrome@1440, library-chrome@390, library@1440, library@390 | `input.sf-library-search` | (its words are held; the component names it) | the form "Search this <thing>, e.g. <example>", the example in a lighter ink | `src/components/library/LibraryToolbar.jsx` `src/styles/libraryToolbar.css` | HELD (POP-UPS) |

### CURED in class (ix): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## (x) THE PHONE IS FOR READING (N10)

### The phone is for reading (N10, the owner at 05:19): an editing control or edit instruction at a phone's width: 25 rows

THE RULE: an editing control or an edit instruction at a phone's width is a row, and it is the phone's alone: its fix cuts it at 390 and touches no other width. The census reads every control and line of Edit mode's pages, the adding pages, a person's page and the bookmark's Edit at 390.

HOW THE WALK REACHED THE EDITOR AT 390 BY 844 (a finding about reach, not words): it did NOT reach Edit mode or the editor. It opens the maker's saved page by its route (`/settlements/proof-save-1`, signed in by the mock as a Wanderer) and looks for the bookmark's "Edit" (in the bookmark's menu at a phone); none stands there, so the state `edit@390` reads the saved page with Edit mode NOT entered, and `edit-town@390` finds no adding action. The [x] rows are therefore the saved page's own controls and lines at 390, not an editing page: every one is HELD by the chair's mark.

| row | answers (where) | the control or line now | new | files | state |
|---|---|---|---|---|---|
| x-1 | section link: edit-town@390, edit@390 | "Summary" | cut at the phone's width (390 alone) | `src/components/ChroniclePanel.jsx` `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-2 | section link: edit-town@390, edit@390 | "Systems" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/copy/en.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-3 | section link: edit-town@390, edit@390 | "World" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/gallery/CampaignWorldView.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-4 | section link: edit-town@390, edit@390 | "Notes" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/gallery/GalleryComments.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-5 | section link: edit-town@390, edit@390 | "Community" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/gallery/MakerCommunity.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-6 | section link: edit-town@390 | "Sharing" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/gallery/MakerCommunity.jsx` `src/components/gallery/MakerSharing.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-7 | section link: edit-town@390 | "Comments" | cut at the phone's width (390 alone) | `src/components/gallery/GalleryComments.jsx` `src/components/gallery/GalleryDetail.jsx` `src/components/gallery/MakerCommunity.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-8 | action: edit-town@390 | "Actions" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/dossier/SettlementWorkbench.jsx` `src/components/editKit/EditingPage.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-9 | label: edit-town@390 | "Who can see this" | cut at the phone's width (390 alone) | `src/components/gallery/MakerSharing.jsx` `src/copy/sharing.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-10 | hint: edit-town@390 | "Listed in the Gallery, where anyone can find it." | cut at the phone's width (390 alone) | `src/copy/shareSettings.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-11 | hint: edit-town@390 | "Your email stays private. The Gallery page shows your settlement’s chronicle: each event’s title and summary." | cut at the phone's width (390 alone) | `src/copy/sharing.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-12 | label: edit-town@390 | "Hide all secrets" | cut at the phone's width (390 alone) | `src/components/gallery/MakerSharing.jsx` `src/components/editKit/editKitState.js` `src/copy/sharing.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-13 | hint: edit-town@390 | "Keeps every secret off the shared page. To show one, open its eye." | cut at the phone's width (390 alone) | `src/copy/sharing.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-14 | hint: edit-town@390 | "Hiding keeps a thing off the page your players read. It does not protect it from someone who inspects the data" | cut at the phone's width (390 alone) | `src/copy/en.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-15 | label: edit-town@390 | "Gallery title" | cut at the phone's width (390 alone) | `src/components/gallery/MakerSharing.jsx` `src/copy/shareSettings.js` `src/copy/sharing.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-16 | label: edit-town@390 | "Summary" | cut at the phone's width (390 alone) | `src/components/ChroniclePanel.jsx` `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-17 | label: edit-town@390 | "Description" | cut at the phone's width (390 alone) | `src/components/editKit/EditingPage.jsx` `src/components/gallery/DescriptionOnPaper.jsx` `src/components/gallery/GalleryDetail.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-18 | section link: edit@390 | "Overview" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/organic/samples/look/LookOverview.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-19 | section link: edit@390 | "Crisis" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/organic/samples/look/LookOverview.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-20 | section link: edit@390 | "Foundations" | cut at the phone's width (390 alone) | `src/components/HowToUse.jsx` `src/components/OutputContainer.jsx` `src/components/generate/LayeredConfigurationPanel.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-21 | label: edit@390 | "Prosperity:" | cut at the phone's width (390 alone) | `src/components/admin/AdminTrendsPanel.jsx` `src/components/gallery/GallerySidebar.jsx` `src/components/map/HeraldGazetteer.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-22 | label: edit@390 | "Defence:" | cut at the phone's width (390 alone) | `src/domain/crisis/crisisCast.js` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-23 | label: edit@390 | "Monster defence:" | cut at the phone's width (390 alone) | `src/components/new/tabs/OverviewTab.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-24 | label: edit@390 | "Economic resilience:" | cut at the phone's width (390 alone) | `src/components/new/tabs/OverviewTab.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |
| x-25 | label: edit@390 | "Magical capability:" | cut at the phone's width (390 alone) | `src/components/new/tabs/OverviewTab.jsx` | HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE) [PHONE'S ALONE: the fix touches the phone's width alone] |

### CURED in class (x): 0 rows of the old table that the take no longer measures

Taken by FIXES 1: 0; by FIXES 2: 0; PROPOSED in the old table and gone since (cured by a builder or a merge): 0; marked otherwise (HELD, NO FIX) and gone: 0. Proved by reading the page's own element: 0; by the row's absence alone: 0. NOT COUNTED AS CURED: 0 old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.

Cured rows without a proof by an element (by absence alone): none.

THREE PROVED (the page's own element read in this take, not the row's absence): none could be proved by an element.

## NAMED TO THE CHAIR, NOT FIXED: the machinery's own names printed to a reader (the chair's point 4, unchanged)

Pages that print a word of the machinery, by word and page, NOT FIXED (point 4); the Compendium's Operations section and its A to Z entries are hidden by one switch, FOR STRIKING, the fix list's next builder builds it:

| word | pages (lines) |
|---|---|
| id | library-chrome#popup (2), saved-openers#popup (2) |
| state | about (2) |

## OUT, counted, never proposed

| what stands out | rows of the census (once each) |
|---|---|
| the Account AI lines (the chair, 13:12 UTC on 2026-12-19: nothing changes) | 8 |
| the catalogue's own entries (the rows that list them on the Compendium's section and entry pages) | 1968 |
| the catalogue's own entries | 614 |
| the consent line | 151 |
| the landing's lines (the owner ruled the landing's strict form, T-49 point 6: NOT NAMED in the 02:42 UTC list, a question to the chair) | 60 |
| the landing's sample drawn behind the sign-in pages (the landing's lines, counted with the landing) | 32 |
| the legal pages (their words) | 417 |
| the money pages: the subscription page, the checkout's page, the pricing page (their words) | 431 |
| the operation manifest's lines (hidden by one switch, the chair's point 4) | 112 |
| the town's own words (and lines held as unsure) | 1494 |
| the words of account messages | 4 |
| the words of sign-in messages | 14 |
| old rows now OUT by this take's rules (the element still stands as the old row described it): (i) 0, (ii) 0, (iii) 2, (iv) 0, (v) 0, (vi) 0, (vii) 0, (viii) 0, (ix) 0, (x) 0 | 2 |

## COUNTS PER CLASS AND STATE

| class | rows now | STILL THERE | PROPOSED | HELD | NOT A FIX | NO FIX PROPOSED | OUT | CURED (taken by FIXES 1) | CURED (taken by FIXES 2) | CURED (was PROPOSED) | CURED (other) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| (i) | 8 | 2 | 4 | 2 | 0 | 0 | 0 | 0 | 0 | 4 | 6 |
| (ii) | 9 | 0 | 0 | 0 | 8 | 1 | 0 | 0 | 0 | 0 | 0 |
| (iii) | 34 | 0 | 3 | 17 | 10 | 0 | 4 | 0 | 0 | 17 | 0 |
| (iv) | 6 | 0 | 5 | 1 | 0 | 0 | 0 | 0 | 0 | 45 | 0 |
| (v) | 30 | 2 | 4 | 0 | 24 | 0 | 0 | 1 | 1 | 0 | 0 |
| (vi) | 22 | 0 | 20 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| (vii) | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| (viii) | 6 | 0 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | 1 | 0 |
| (ix) | 12 | 0 | 11 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| (x) | 25 | 0 | 0 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| all | 153 | 4 | 47 | 49 | 42 | 7 | 4 | 1 | 1 | 67 | 6 |

A row marked STILL THERE whose file an open lane has also changed says so in its state; it counts as STILL THERE. HELD rows are those the lanes may cure; the lanes' own cases decide.

## THE SECOND TABLE: SURFACE BY SURFACE (for the chair to cut the pass into seats whose files do not meet)

For each page or family of pages: the PROPOSED rows and the STILL THERE rows per class (`P/S`: proposed / still there), by the page the row stands on (a row that stands on pages of two families counts in both; the last row says how many rows count once), and the files those rows touch. HELD, NOT A FIX and NO FIX PROPOSED rows are not in it.

| surface | PROPOSED | STILL THERE | (i) P/S | (ii) P/S | (iii) P/S | (iv) P/S | (v) P/S | (vi) P/S | (vii) P/S | (viii) P/S | (ix) P/S | (x) P/S | of them the phone's alone | files touched |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A settlement's page: its maker (draft, saved, search, dock) | 16 | 0 | 1/0 | 0/0 | 3/0 | 5/0 | 4/0 | 2/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 26 |
| A settlement's page: Edit mode and Sharing (maker) | 14 | 0 | 1/0 | 0/0 | 1/0 | 5/0 | 4/0 | 2/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 23 |
| The Compendium | 12 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 1/0 | 0/0 | 0/0 | 9/0 | 0/0 | 1 | 7 |
| A settlement's page: a reader | 11 | 0 | 0/0 | 0/0 | 0/0 | 5/0 | 3/0 | 2/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 16 |
| Pop-ups, sheets and menus (leaving: lane POP-UPS) | 9 | 0 | 0/0 | 0/0 | 0/0 | 5/0 | 3/0 | 0/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 14 |
| A settlement's page: the town editor's adding pages and a person's page | 7 | 0 | 1/0 | 0/0 | 0/0 | 0/0 | 4/0 | 1/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 14 |
| The DM Screen | 5 | 2 | 2/2 | 0/0 | 0/0 | 0/0 | 2/0 | 1/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 8 |
| About, Guide, Founders' Hall, Roadmap | 7 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 5/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 9 |
| Account | 4 | 2 | 0/0 | 0/0 | 0/0 | 0/0 | 2/2 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 8 |
| Forge | 5 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 3/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 7 |
| The Gallery | 5 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 2/0 | 0/0 | 0/0 | 1/0 | 0/0 | 1 | 8 |
| The Library | 4 | 0 | 1/0 | 0/0 | 0/0 | 0/0 | 2/0 | 1/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 5 |
| The refusal and the dead address | 4 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 4 |
| Sign-in (pages and pop-up) | 4 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 6 |
| The closed doors (Realm, map, Workshop) | 4 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 5 |
| The legal pages | 4 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 2/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 5 |
| Pricing and checkout | 3 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 2/0 | 1/0 | 0/0 | 0/0 | 0/0 | 0/0 | 1 | 4 |
| Dialogs (palette, feedback, report) | 3 | 0 | 0/0 | 0/0 | 0/0 | 0/0 | 0/0 | 3/0 | 0/0 | 0/0 | 0/0 | 0/0 | 0 | 4 |
| ALL (each row once) | 47 | 4 | 4/2 | 0/0 | 3/0 | 5/0 | 4/2 | 20/0 | 0/0 | 0/0 | 11/0 | 0/0 | 1 | 54 |

### The files each surface's rows touch (the rows PROPOSED or STILL THERE)

| surface | files (a file marked * is touched by another surface too: those surfaces cannot be seated side by side) |
|---|---|
| A settlement's page: its maker (draft, saved, search, dock) | `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dev/DevFlagPanel.jsx`* `src/components/dossier/DossierSearchBar.jsx`* `src/components/edit/CardEditorDialog.jsx` `src/components/edit/DecreeRegistryPage.jsx` `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/MakerSharing.jsx`* `src/components/gallery/makerSharing.css`* `src/components/map/HeraldGazetteer.jsx`* `src/components/new/tabs/InstitutionsTab.jsx` `src/components/new/tabs/NPCsTab.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierBar.jsx`* `src/components/organic/DossierRail.jsx`* `src/components/organic/dossierBar.css`* `src/components/organic/dossierRail.css`* `src/components/organic/samples/look/LookOverview.jsx`* `src/components/organic/samples/look/LookPeople.jsx`* `src/components/organic/samples/look/look-people.css`* `src/components/settlements/SettlementCard.jsx`* `src/components/townPages/townPages.css`* `src/domain/crisis/crisisCast.js`* `src/lib/chromeInsets.js`* `src/styles/organicInstitutionsRoll.css` `src/styles/wash/wash-dossier.css`* |
| A settlement's page: Edit mode and Sharing (maker) | `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dev/DevFlagPanel.jsx`* `src/components/dossier/DossierSearchBar.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/MakerSharing.jsx`* `src/components/gallery/makerSharing.css`* `src/components/map/HeraldGazetteer.jsx`* `src/components/new/tabs/NPCsTab.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierBar.jsx`* `src/components/organic/DossierRail.jsx`* `src/components/organic/dossierBar.css`* `src/components/organic/dossierRail.css`* `src/components/organic/samples/look/LookOverview.jsx`* `src/components/organic/samples/look/LookPeople.jsx`* `src/components/organic/samples/look/look-people.css`* `src/components/settlements/SettlementCard.jsx`* `src/components/townPages/townPages.css`* `src/domain/crisis/crisisCast.js`* `src/lib/chromeInsets.js`* `src/styles/editKitPage.css` `src/styles/wash/wash-dossier.css`* |
| A settlement's page: a reader | `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dev/DevFlagPanel.jsx`* `src/components/dossier/DossierSearchBar.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/gallery/galleryVisit.css`* `src/components/map/HeraldGazetteer.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierRail.jsx`* `src/components/organic/dossierRail.css`* `src/components/organic/samples/look/LookOverview.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/components/townPages/townPages.css`* `src/domain/crisis/crisisCast.js`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-dossier.css`* |
| A settlement's page: the town editor's adding pages and a person's page | `src/components/dev/DevFlagPanel.jsx`* `src/components/dossier/DossierSearchBar.jsx`* `src/components/gallery/MakerSharing.jsx`* `src/components/gallery/makerSharing.css`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierBar.jsx`* `src/components/organic/DossierRail.jsx`* `src/components/organic/dossierBar.css`* `src/components/organic/dossierRail.css`* `src/components/organic/samples/look/LookOverview.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/components/townPages/townPages.css`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-dossier.css`* |
| Pop-ups, sheets and menus (leaving: lane POP-UPS) | `src/components/admin/AdminTrendsPanel.jsx`* `src/components/dev/DevFlagPanel.jsx`* `src/components/dossier/DossierSearchBar.jsx`* `src/components/gallery/GallerySidebar.jsx`* `src/components/map/HeraldGazetteer.jsx`* `src/components/new/tabs/OverviewTab.jsx`* `src/components/organic/Devices.jsx`* `src/components/organic/DossierRail.jsx`* `src/components/organic/dossierRail.css`* `src/components/organic/samples/look/LookOverview.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/components/townPages/townPages.css`* `src/domain/crisis/crisisCast.js`* `src/lib/chromeInsets.js`* |
| About, Guide, Founders' Hall, Roadmap | `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-about.css`* `src/styles/wash/wash-first-hundred.css` `src/styles/wash/wash-guide.css` `src/styles/wash/wash-roadmap.css` |
| The DM Screen | `src/App.jsx`* `src/components/dev/DevFlagPanel.jsx`* `src/components/home/LandingBelowFold.jsx` `src/components/settlements/SampleCard.jsx` `src/components/settlements/SaveQuotaMeter.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-library.css`* |
| Account | `src/App.jsx`* `src/components/dev/DevFlagPanel.jsx`* `src/components/gallery/GalleryDetail.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-account.css` |
| The Gallery | `src/components/dev/DevFlagPanel.jsx`* `src/components/gallery/GalleryTopbar.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/galleryPage.css` `src/styles/siteGrammar.css`* `src/styles/wash/wash-gallery.css` |
| The Compendium | `src/components/CompendiumPanel.jsx` `src/components/compendium/CompendiumGlobalSearch.jsx` `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/compendiumPage.css` `src/styles/wash/wash-compendium.css` |
| Forge | `src/components/dev/DevFlagPanel.jsx`* `src/components/generate/pipelineReveal.css` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-dossier.css`* |
| Sign-in (pages and pop-up) | `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-signin.css` |
| The Library | `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/HealthPip.jsx` `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-library.css`* |
| The closed doors (Realm, map, Workshop) | `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* |
| The legal pages | `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-privacy.css` `src/styles/wash/wash-terms.css` |
| The refusal and the dead address | `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-about.css`* |
| Pricing and checkout | `src/components/dev/DevFlagPanel.jsx`* `src/components/settlements/SettlementCard.jsx`* `src/lib/chromeInsets.js`* `src/styles/wash/wash-pricing.css` |
| Dialogs (palette, feedback, report) | `src/components/gallery/galleryVisit.css`* `src/styles/aboutPage.css`* `src/styles/siteGrammar.css`* `src/styles/wash/wash-dossier.css`* |

### The files that two or more surfaces touch

| file | surfaces | rows |
|---|---|---|
| `src/components/dev/DevFlagPanel.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/settlements/SettlementCard.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/lib/chromeInsets.js` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/styles/aboutPage.css` | About, Guide, Founders' Hall, Roadmap; Account; Sign-in (pages and pop-up); Forge; The Gallery; The closed doo | 1 |
| `src/styles/siteGrammar.css` | About, Guide, Founders' Hall, Roadmap; Account; Sign-in (pages and pop-up); Forge; The Gallery; The closed doo | 1 |
| `src/styles/wash/wash-dossier.css` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 2 |
| `src/components/organic/Devices.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/organic/DossierRail.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/organic/dossierRail.css` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/dossier/DossierSearchBar.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/organic/samples/look/LookOverview.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/townPages/townPages.css` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 2 |
| `src/domain/crisis/crisisCast.js` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 1 |
| `src/components/new/tabs/OverviewTab.jsx` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 3 |
| `src/components/admin/AdminTrendsPanel.jsx` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 1 |
| `src/components/gallery/GallerySidebar.jsx` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 1 |
| `src/components/map/HeraldGazetteer.jsx` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 1 |
| `src/components/organic/DossierBar.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/organic/dossierBar.css` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 2 |
| `src/components/gallery/MakerSharing.jsx` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/gallery/makerSharing.css` | A settlement's page: the town editor's adding pages and a person's page; A settlement's page: Edit mode and Sh | 1 |
| `src/components/new/tabs/NPCsTab.jsx` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 1 |
| `src/components/organic/samples/look/LookPeople.jsx` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 1 |
| `src/components/organic/samples/look/look-people.css` | A settlement's page: Edit mode and Sharing (maker); A settlement's page: its maker (draft, saved, search, dock | 1 |
| `src/styles/wash/wash-library.css` | The Library; The DM Screen | 1 |
| `src/App.jsx` | The DM Screen; Account | 4 |
| `src/components/gallery/galleryVisit.css` | A settlement's page: a reader; Dialogs (palette, feedback, report) | 1 |
| `src/styles/wash/wash-about.css` | About, Guide, Founders' Hall, Roadmap; The refusal and the dead address | 1 |

Rows whose file the census could not name (an inline style, its file found by the component named): 2.

