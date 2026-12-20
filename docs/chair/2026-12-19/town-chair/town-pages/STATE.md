# TOWN PAGES 1: STATE

Seat: TOWN PAGES 1, a builder seat of the town chair (seated 2026-12-19). Branch `lane/town-pages-2026-12-19`, made on
`lane/edit-page-2026-12-18` at `c6a8740e11d9785b6a7c6420edf44c1d017ccd12`, with two plain merges and nothing else:
`lane/edit-tabs-2026-12-18` at `a9a4f6122ce785799b422a603648f48abad3c688` (merge `f35304662`), then
`lane/town-house-2026-12-18` at `950a5bc9645261598af9f1ac0fe26d67107ec23a` (merge `8e0948a6b30bdf9918337e3a2fcbf7e857450edd`,
pushed). No file met. THE ONE COPY FILE OF THE PAGES: `src/copy/townPages.js`.

## Pushes

1. `8e0948a6b30bdf9918337e3a2fcbf7e857450edd` the two merges (this checkout had no hooks path then; that push ran no hook,
   said to the town chair). THE HOOKS SET by `npm ci` (the repository's own install: its `prepare` runs `husky`, which sets
   `core.hooksPath` to `.husky/_`); every later push runs the hook. WHAT THE HOOK WOULD HAVE RUN on `8e0948a6`, run after by
   name through `sh scripts/gate-tail.sh` in a worktree of that tip: typecheck:ratchet exit 0 (167, ceiling 167),
   typecheck:domain:strict exit 0 (1113, ceiling 1113), lint exit 0 (0 errors, 45 warnings): GREEN.
2. `80752bf431b898fdbae4419862b2354ea79001b2` the institutions' adding page (hook green); pictures then staged.
3. A plain merge of `lane/town-house-2026-12-18` at `54f21f6507e54813b80ba4a7cc84d38789536885` (the cure of FINDS 1, the
   town chair's word of 06:20 UTC): merge `b2e39b258273b293249fef77d0bdbeb8f08ae0f5`, no file met; then the pictures
   retaken UNSTAGED and the staged ones taken out (`b475ef98c6ff52da61e4072930dcccc2c886629a`).
4. The twenty-third chair's word of 07:03 UTC (through the town chair): one word changed ("house" to "institution"), the
   wording lessons' pass run over the page's lines, STATE and the RESUME PLAN current (`2a4aa07d664f21b89402b66ec9bab987f57b15fb`).
5. The twenty-third chair's word of 07:13 UTC (through the town chair): a plain merge of `lane/town-house-2026-12-18` at
   `627ea8a07a6067ba35361caa186b4ce2ca1d5cd8` (the working copy awaits the payloads itself), merge
   `a77e43bc86abedd407a894ac7625ee08afe46214`, no file met; the page's own await taken out; "Left as it was" holds only what
   still stands; "Changed" names only pages a maker can open by their bookmark names; the pictures retaken (no criminal
   rows framed, the dev control hidden, after Save framed on the new institution) (this push).

## BUILT: THE INSTITUTIONS' ADDING PAGE (unit 1)

FROM THE PLUS TO SAVE, on the maker's own saved page in Edit mode:
- THE PLUS: `src/components/townPages/AddMark.jsx`, at the head of the Institutions page beside its help mark (one line in
  `InstitutionsTab.jsx`). Drawn only where the edit kit says owner and Edit mode on, the dossier provides the adding pages'
  door (`townPages/townPagesOpen.js`), and the saved row is held and not canon. The kit's own mark form (an outline plus on
  the kit's 24 grid), named "Add an institution".
- THE PAGE: `src/components/townPages/TownAddingPage.jsx` (lazy chunk; with it `store/townEditSession.js`), drawn by
  `OutputContainer.jsx` in the tab's place INSIDE THE DOSSIER'S BOOKMARK; the dossier's dark bar stays; the search row and
  the row of pages are not drawn while it stands. The editing page's frame (`ek-page`, its top row "Adding", Cancel, Save,
  its heading). Wide: the list takes the column, what a pick changes stands beside it (on a phone, above the list).
- THE BOOKMARK: each class of the list is a part with its address and its mark, so the bookmark's list reads "Pages" first
  and then the classes (the list reads what the page prints). No row of classes on the page.
- THE LIST: `institutionChoices` (every catalogue institution the town does not hold, by class in the Compendium's order),
  each row the Compendium's: the name, "Core" with its title, the size span under the head "Size" (the row of sizes), the
  short note under the name where it is out of the town's size; the row opens to the description, the facts as the
  Compendium's fold prints them (People, Priority slider, Backing, Services, Flows into), "Takes in ..." where it would take
  one in, and the press.
- THE FILTER BY SIZE: "All sizes" and the six sizes, as the Compendium's.
- A PICK THAT FITS: "Add". A PICK THAT DOES NOT: every reason's sentence (`copy/townFit.js :: reasonSentence`), the warning
  (`forceWarning`, its hard form where the forge itself refuses), and "Add anyway". A forced smaller form beside its larger
  is sent with `keepApart: true` (the subsumption: otherwise the door refuses `larger_form_held`).
- ONE CHANGE: a pick steps the earlier pick back first, so one change stands; the change goes through the working copy
  (`applyTownEditChange`, the door; it arms the simulator's lazy payloads itself since `627ea8a0`).
- BEFORE SAVE: the pick's name, then "What changes": Added, Removed (by the names the dossier prints), Changed (people by
  name; a part of the record by the name of the page that shows it on the bookmark, and nothing for a part no maker can
  open: the settings, the map, the editor's counter; ties as "NPCs") and "Left as it was" (only a thing that STILL STANDS
  and now looks odd, said with "still" or "stays"; a `left` code that reports a change names its page under Changed:
  `service_gone` (the domain's STATE: "a list of services left empty") as Services, `seat_passed` as Power).
- SAVE: the working copy's Save (the library's writer for a saved row, then the durable write); the page closes and the
  dossier shows the saved town. CANCEL: thrown away; with a change taken it asks once (the kit's words). The site's own
  navigation asks once while a change is taken. Closing the page any other way throws the working copy away.
- REFUSALS: each code a line (`refusalLine`); a town that holds custom content shows the drafted line in place of the list.

CASES (run by name, green after push 5's merge): `tests/security/townPagesOneDoor.test.jsx` (2: the second, run first in
its file, is a town under the living-content law opened by its address with the simulator's payload unloaded: the change
stands and is saved through the door, the page arming nothing; the first case's plant below was run on the one case; THE GUARANTEE'S FIRST CLAUSE; red with a plant:
a direct write of the saved row in the page's Save, red "expected length 1 but got 2", taken out, sha256 of
`TownAddingPage.jsx` equal before and after, f9ee16cd...ac6), `tests/ui/townPagesAddMark.test.jsx` (6).

## THE REDS MET IN A WIDE RUN (139 files touching my two changed files and the walkers; 23 red, each red alike on the merged tip `8e0948a6` without my change)

Three by name and parent, run on each parent's own tree: `tests/docs/docCounts.test.js` (red on `c6a8740e`, the edit page's
lane, and on `950a5bc9`, the town house's), `tests/lint/oneList.walker.test.js` (red on both parents; Z-13 item 26),
`tests/lint/densityCreateBoundary.walker.test.js` (red on `950a5bc9` alone: `houseWorking.js` reaches the pipeline
unclassed; green on `c6a8740e`). One red was mine and is cured: `tests/lint/houseDescReader.walker.test.js` (the page now
reads a description through `institutionDescShown`).

## FINDS (sent to the town chair)

1. THE APP'S TOWNS ARE REFUSED `custom_content_held`: the app's forge writes `customContentProvenance` on a vanilla town and
   `houseWorking.js :: holdsCustomContent` answered true for any provenance object. Sent 06:10 UTC. CURED by TOWN HOUSE 5 at
   `54f21f65` and merged here (push 3); nothing of the domain changed by me.
2. THE WORKING COPY DID NOT ARM THE SIMULATOR'S LAZY PAYLOADS: on a saved town opened by its address, every kind threw
   `kind_failed` ("roster payload not loaded"). CURED in the working copy by TOWN HOUSE 5 at `627ea8a0`, merged (push 5);
   the page's own await taken out.

## CHOICES MADE, FOR STRIKING

1. The plus stands at the head of the Institutions page, beside its help mark (the owner: "somewhere appropriate").
2. No search field on the adding page (not asked); the bookmark and the filter do the finding.
3. The two `left` lines about a Regenerate (`forge_face_at_regenerate`, `larger_form_lost_at_regenerate`) print nothing: the
   control is gone (TC-9).
4. A `left` code with no drafted line prints "One more thing is left as it was." rather than nothing.
5. (Ruled at 07:13 UTC: "Changed" names only pages a maker can open, by their bookmark names; settings print nothing;
   Outlook, not Viability; ties as "NPCs", the page that shows a person's ties.)
6. Turning Edit mode off, or leaving by a way the leave guard does not hold, throws the working copy away unasked.
7. The page's mark of the pick in the list: its name underlined in the rubric.

## WORDS (drafts; `src/copy/townPages.js`; the fit's own lines are `copy/townFit.js`, unchanged)

| line | modelled on |
|---|---|
| Add an institution (the plus's name; the heading) | "Edit {part}" (the quill's name) |
| Adding | "Editing" (the editing page's state) |
| Save / Saving... / Cancel | the editing page's own |
| Add | "Add anyway" (townFit) |
| Size / Core / Always appears at this size. | the Compendium's |
| Sizes (the filter's group name) | "Font", "Size" (the editing page's groups) |
| What changes / Added / Changed / Removed / Left as it was | the delta's three ops and LEFT |
| Export: {label} / Import: {label} | the Economics page's "Exports", "Imports" |
| {power} still stands, with no members. (was "{power} has no members.") | - |
| {person} is still listed in a power that no longer stands. | - |
| {institution} stays and is not taken in. | "Takes in {x}." |
| The seat of government passes ... (was a LEFT line; now the seat's change names Power under Changed) | - |
| The seat of government in {town} stays empty. (was "stands empty") | - |
| Some services are no longer offered. (was a LEFT line; now names Services under Changed) | - |
| Some words still name what was taken in. | - |
| {person} is still listed with an institution that is gone. (the twenty-third chair's word of 07:38; was "still works for an institution that is gone") | - |
| {institution} still has no person of its own. (was "No person was made for {institution}.") | - |
| One more thing stays as it was. (was "One more thing is left as it was.") | - |
| {town} already has this institution. | "{town} already exports it." (townFit) |
| This institution is not in the Compendium. | "{name} is not in the Compendium." (townFit) |
| This settlement holds custom content, so nothing can be added to it here. | - |
| {town} is canon and cannot be changed here. | - |
| {town} was changed somewhere else. Cancel and open it again. | - |
| Another edit is open. Save or cancel it first. | - |
| Save this settlement to the Library first. | - |
| Could not save this. Try again. | the editing page's "Could not save this. Try again." |
| Could not add this. Try again. | the same |
| Leave this edit? / This edit is not saved and will be lost. / Keep editing / Discard and go back | the editing page's own |

## THE WORDING LESSONS' PASS ("the apple pass", Z-11 point 7: the pass of the wording lessons over the new pages)

Run by me at 07:15 UTC over every line of `src/copy/townPages.js` and every fit line the page prints, against
`WORDS-RULES.md` on the record (rule 3's table W1 to W13 and A8 to A13; rule 4's word standard) and COMMON 15 (no line
about the screen, no machinery's name in the app's own words). One line changed: "a house" to "an institution" (the
twenty-third chair's word). Kept, each named: the fit's own warning names "The simulator" (townFit.js, ruled by the chair
before this seat; not mine to change); "One more thing is left as it was." (a fog count by W7, kept as the fallback of
a code with no line, choice 4, FOR STRIKING). NO PHONE'S BROWSER ENGINE WAS RUN in my container (it holds the desk
engine alone); the phone pictures are the desk engine at 390.

## NOTE FOR THE TWENTY-THIRD CHAIR'S READ

`InstitutionsTab.jsx` is a page readers also see (the Gallery's page, the private link's page, "Preview as reader"). My one
line there draws the plus through `AddMark.jsx`, which draws NOTHING (no mark, no name) unless the edit kit says the maker
owns the page and Edit mode is on AND the dossier provides the adding pages' door (`OutputContainer.jsx` provides it only
with a save id, not on the players' view, and only for the kit's owner) AND the saved row is held and not canon. Held by
`tests/ui/townPagesAddMark.test.jsx`, "draws nothing on a reader's page (the inert kit)", with the four other arms (out of
Edit mode, no door, canon, no row).

## FOR THE MERGER

- `src/components/OutputContainer.jsx`: line 66 (one lazy import added inside the line, before its comment), line 75 (one
  import added inside the line), line 245 (the page's state, the door's value and the open kind, inside the line), lines
  940 and 941 to 942 (the search row and the row of pages wrapped in `!addingKind &&`), line 1038 (the tab's place: the
  adding page, else the tab inside the door's provider).
- `src/components/new/tabs/InstitutionsTab.jsx`: the head line (`lk-houses-head`, the plus after the help mark) and one
  import line at the end of the file.
- THE AWAIT (find 2): now in the working copy (`src/store/townEditSession.js :: loadDoor`, the domain's lane, `627ea8a0`);
  the page's own await is taken out.
- Every other file is new and mine: `src/copy/townPages.js`, `src/components/townPages/` (AddMark.jsx, townPagesOpen.js,
  TownAddingPage.jsx, townPages.css), the two case files, this STATE.

## PICTURES (from my own dev copy, a free mock maker; NOT STAGED; retaken after push 5)

`docs/chair/2026-12-19/town-chair/town-pages/pictures/`, at 1440 by 900 and 390 by 844, twice the pixels, the dev server
(`--mode e2e`) with its "flags" control hidden before every shot, a town forged and saved in the browser as the app does
it. No picture is framed on the criminal class's rows (the class's name in the bookmark stands): `1-plus` (the plus at
the Institutions page's head), `2-at-rest`, `3-pick-fits` (a Crafts row opened, its "Add"), `4-before-save-fit`,
`5-forced-warning` (Great temple in a town: its reasons, the warning, "Add anyway"), `6-before-save-forced`,
`7-after-save` (the Institutions page framed on the new institution's entry).


## TOWN PAGES 2 (seated 2026-12-19 at about 07:35 UTC; succeeds TOWN PAGES 1 at `bf02adacafcf731b4cfd30998274e10927804077`, read by name, equal)

### THE ORDERS SINCE THE SEATING (the town chair's messages; THE SEATING MESSAGE IS NO LONGER THE WHOLE OF THE ORDERS)

- THE TWENTY-THIRD CHAIR, 07:38 UTC: one LEFT line changes: "{person} still works for an institution that is gone." becomes
  "{person} is still listed with an institution that is gone." (DONE). The other LEFT lines pass as drafts. "Changed" names a
  page by the label its page carries, read from the dossier's own list of pages (OutputContainer.jsx), never typed by hand,
  where one small change does it; else the typed names are named FOR THE MERGER (DONE: named, below).
- THE OWNER, 07:39 and 07:41 UTC: "No, everything is consistent": (B3) AS CHANGED: in the bookmark every action is drawn
  alike: "Save" a line in the same form as every other, NO GOLD BLOT, no mark or form of its own; "Cancel" the same; Save
  first, Cancel last; at rest Save drawn as the bookmark draws any action that cannot be pressed (DONE). "Don't worry about
  this, this is why we made the bookmark sections collapsible": (B5) IS STRUCK WHOLE: nothing for the phone's row, nothing for a
  short window (begun, thrown away, nothing of it pushed).
- THE OWNER, about 08:00 UTC: "Simply actions in the bookmark have to match the page they are on": THE RULE OF (B2): a page
  hands the bookmark its own actions; nothing built for a line that stands across pages; the `commit` field TAKEN OUT (nothing
  else needed it). No new case pins the "Edit" line or the mode beyond what stands (the owner ordered "Edit" out of the bookmark
  everywhere, to be built later on Edit mode's branch).
- THE STOP COMES AT ABOUT 08:35 UTC; by 08:30 push only what stands whole and green; a unit half done is pushed as nothing and
  written into the RESUME PLAN.

### UNIT B: THE PAGE'S ACTIONS IN THE BOOKMARK (the owner's order of about 07:30 UTC; (B1) to (B4), (B6), (B7), the one-fact line)

- (B1) On an adding page the bookmark's "Actions" lists exactly "Save", then "Cancel"; no "Edit", nothing else. The page's own
  top row (the state word "Adding", Cancel, Save) is removed; nothing takes its place at the head (the heading stands first). The
  word `adding` stays in `townPages.js`, read by nothing now (FOR STRIKING: take it out with the row).
- (B2) THE GENERAL WAY, in `src/components/organic/DossierRail.jsx`: a context the rail provides round its page and a hook
  `useHandRailActions(acts)`; a page drawn inside the rail hands its actions, and while it stands the rail's actions are EXACTLY
  those, in the order handed (they replace every other line: the rungs, "Edit", edit mode's verbs); when the page closes the
  rail's own lines return. One act `{ id, words, onAction, disabled?, busy? }`. The quill's editing page and the
  Sharing form can hand theirs the same way. SectionList.jsx is NOT changed.
- (B3) AS CHANGED: every handed act is drawn by the bookmark's own line (`ActionLine`), as every other action; no blot, no
  form of its own (the first push `b132df7a` drew Save in a gold blot; taken out at the next push). Words, states and handlers to the letter: Save rests until a pick stands, "Saving..." while it runs;
  Cancel asks once with a change taken (the leave guard as before).
- (B4) A failure of Save is drawn on the page, at its head under the heading (`data-town-save-fault`, `role="alert"`, the
  drafted `refusalLine`), never in the bookmark; before, it stood in the pick's panel. Save asks no question; Cancel's question
  is the page's own dialog.
- THE ONE-FACT LINE (A DRAFT): `TownAddingPage.jsx :: oneLinePerFact`: where the size's line already names the people needed,
  the population's line of the same number is not drawn (the first line stands). No word of `townFit.js` changed.

CASES (run by name, green): `tests/ui/townPagesRailActions.test.jsx` (3, NEW; RED FIRST on `bf02adac`: 3 failed, then green:
the general way, each handed act a line like every other with no blot, the adding page's Save then Cancel in the bookmark
alone with Save's rest, one line a fact);
`tests/security/townPagesOneDoor.test.jsx` (2) RE-AIMED BY PLACE ONLY: the page now stands inside the rail, and Save is found in
the bookmark's actions; every assertion as before (one press, one write through the one door); `tests/ui/townPagesAddMark.test.jsx` (6).

PICTURES (from my own dev copy, the dev control hidden before each shot, a town forged and saved in the browser, no picture framed
on the criminal class's rows), `pictures/`: NEW `1440-` and `390-` `2-at-rest`, `3-pick-fits`, `4-before-save-fit`,
`5-forced-warning`; THE OLD THREE kept as `old-1440-` and `old-390-` `2-at-rest`, `3-pick-fits`, `5-forced-warning`. On the
phone pictures the docked row's "Actions" stands open (Save, Cancel inside it), the menu covering the list's head.

### POINT 2'S TABLE: every file under tests/lint and tests/security naming a town page's file or a file this lane changed (71 files, 722 cases, 38 red, in 13 files), each red file run also on the lane's prior tip `bf02adac` and on the two parents (`c6a8740e` the edit page's lane, `627ea8a0` the town house's)

| file | cases | red now | prior tip | edit page | town house | whose |
|---|---|---|---|---|---|---|
| lint/boundCardLinesReaders.walker | 4 | 1 | 1 | 0 | 1 | the town house's (red on its tip) |
| lint/finalLinesPrintGate.walker | 8 | 1 | 1 | 1 | 1 | both parents |
| lint/guideControls.guard | 9 | 1 | 1 | 1 | 1 | both parents |
| lint/institutionLabelSeam.census | 30 | 1 | 1 | 1 | 1 | both parents |
| lint/loadingNarrationRatchet | 6 | 1 | 1 | 1 | 1 | both parents |
| lint/observedShapeReaders.walker | 47 | 6 | 6 | 6 | 6 | both parents |
| lint/oneList.walker | 5 | 1 | 1 | 1 | 1 | both parents (Z-13 item 26) |
| lint/presumptionClasses.walker | 18 | 2 | 2 | 2 | 2 | both parents |
| lint/proseNumerics | 30 | 3 | 3 | 3 | 2 | the edit page's lane |
| lint/proseWiringCensus.walker | 79 | 9 | 9 | 9 | 9 | both parents |
| lint/writerReach.walker | 52 | 9 | 9 | 9 | 9 | both parents |
| security/houseDescReadCensus (THE PIN STAYS RED BY NAME FOR THE OWNER'S SIGNING, with the lane's own row counted: 21) | 2 | 1 (was 2) | 2 | 1 | 1 | ROW: THIS LANE'S, CURED by the register's own row (`TownAddingPage.jsx institutionDescShown`, 1, its reason). TOTAL: red on both parents (their merged rows sum 20 against the owner's pinned 19); with the row it reads 21. The owner's figure is not mine to move: named to the town chair |
| security/playerFilesAtRest | 9 | 1 | 1 | 1 | 1 | both parents |

No red is this unit's: each stands alike on the prior tip.

### FOR THE MERGER (TOWN PAGES 2)

- `src/components/organic/DossierRail.jsx`: line 1 (`createContext`, `useContext` added to the react import); lines 68 to 84 (the context `HandRailActs` and `useHandRailActions`, with their comment, before
  `const ACTIONS`); lines 397 to 399 (the `handed` state: handed acts replace the actions); line 402 (`drafted`
  is false while a page has handed); lines 494 and 496 (`HandRailActs.Provider` round `SectionList`).
- `src/components/townPages/TownAddingPage.jsx` (mine): the top row gone, the acts handed, `saveFault` at the head,
  `oneLinePerFact`.
- `tests/security/houseDescReadCensus.test.js`: one row added (the page's read).
- (B2) AND A SECOND SOURCE (the twenty-third chair, 07:52 UTC; NOTHING BUILT FOR IT): today a page's handed acts REPLACE the
  bookmark's list (`if (handed) acts = handed;`). A line that stands ACROSS pages (the owner's order for later: "Update shared
  page" in the bookmark on every page of a shared settlement while changes wait) would join as a second list computed in
  DossierRail itself beside `handed`, and the one list drawn would be `[...handed, ...across]` (the page's own first, the
  across-pages line after), each act in the same shape and drawn by the same `Verbs`; the page's hook does not change.
- A LINE TO KEEP IN STEP: the pages' names under "Changed" are TYPED in `src/copy/townPages.js :: PART_PAGE` (Economics,
  Outlook, Resources, Power, Defense, Services, Overview, Relationships, Crisis, History, Institutions) and "NPCs" in
  `TownAddingPage.jsx :: summary`. The dossier's list (`OutputContainer.jsx :: TABS`, not exported; Crisis and Relationships
  are not in it, drawn by their own pages) cannot be read from the copy file by one small change (importing the dossier into a
  copy file would pull the whole dossier in), so each typed name must match its page's label there.

## THE CRISES' PAGE: MEASURED, NOT BUILT; STOPPED ON ITS RULE (TOWN PAGES 2, about 08:10 UTC)

THE MEASURE (the ruled choice: on the maker's own page with Edit mode on, the Crisis page listed also where the town holds no
crisis, showing its head with the plus and nothing else new; if that cannot be drawn without a new line of words or a change in
a file of the readers' pages, STOP and send the facts):
1. The page is listed only where a crisis stands: `OutputContainer.jsx` line 568, `hasCrisisTab` (not on the players' view,
   not on a public dossier, and some `stress` entry with a type or a label); line 570 adds `{ id: 'crisis', label: 'Crisis' }`.
   Listing it for the maker in Edit mode is one condition there (a file of the dossier, already touched by this lane).
2. THE PAGE HAS NO HEAD. `src/components/new/tabs/CrisisTab.jsx` (a page readers also see) draws one section per crisis, each
   headed by its event line; there is no page heading above them, and with no crisis it returns null
   (`if (!sections.length) return null;`, line 194). So with no crisis there is nothing to hold the plus; and even with crises
   the plus has no page head to stand beside (the Institutions page has `lk-houses-head`).
3. So "its head with the plus" cannot be drawn without a change to CrisisTab.jsx beyond the one plus line (a head element, and
   the page drawn instead of null for the maker), and a head would need words of its own (the page's name, "Crisis", typed
   again as a heading, or a new line). BY THE RULE: STOPPED; the facts sent to the town chair. Nothing of the crises' page is
   built or pushed.
The design for its build stands below once the town chair rules where the plus stands.

## THE CRISES' PAGE: THE DESIGN (by TOWN PAGES 1) (TOWN PAGES 1 closed at its line before starting it; the town chair's word of 07:13 UTC
let it start)

THE DESIGN FOR THE SUCCESSOR, the smallest thing on the same frame: in `TownAddingPage.jsx`, a `kind === 'crisis'` branch:
the heading "Add a crisis" (new line in townPages.js, beside "Add an institution"); the list `crisisChoices(base).rows`
(one flat list in the Compendium's order; each row `{ type, label, note, hook, fit }`): one section with its address and
mark (so the bookmark reads "Pages" and the list), rows as the institutions' rows (name `label`; the fold prints `note` and
`hook`), no size filter (the owner asked one for institutions alone); a pick that fits "Add", else every reason by
`crisisReasonSentence(reason, { townName, townSize, population, crisis: type })`, the warning `crisisForceWarning(town)` and
"Add anyway"; the change `{ kind: 'add-crisis', type }` through `take` (generalise `take` to build the change by kind);
"What changes" as it stands (a crisis line is `thing.kind === 'crisis'`, named by `label` from `STRESS_TYPE_MAP`; add a
`case 'crisis'` to `summary`'s `named`). THE PLUS: on the Crisis page's head (`src/components/new/tabs/CrisisTab.jsx`, one
`<AddMark kind="crisis" label={TOWN_PAGE_WORDS.addCrisis} />` line beside its head, the import at the end of the file;
name both lines FOR THE MERGER). NOTE: the Crisis page is drawn only where the town has a crisis (`hasCrisisTab` in
OutputContainer.jsx line 570): a town with none has no Crisis page to hold the plus; bring that to the town chair before
building anything for it. CASES: the security file takes a crisis arm (the change through the door, one write); the plus
file a crisis arm. PICTURES as for the institutions. Every refusal code of houseCrisis.js needs a line in `refusalLine`
(read its head comment for the codes).

## TOWN PAGES 3 (seated 2026-12-19 at about 08:50 UTC by the second town chair; succeeds TOWN PAGES 2 at `dc4f592dc2b009d0fe33b4ffd9257558dae17df5`, read by name, equal)

Its seating message is filed by the town chair (seats/SEAT-TOWN-PAGES-3.txt on `lane/town-chair-2026-12-19`). ORDERS SINCE:
the town chair, 08:56 UTC: measure what variant 'primary' paints on the chosen size beside the Compendium's chosen size
filter. MEASURED (dev copy, 1440, computed): both paint the same BLACK blot (`--blot-ink` #1B1408, words rgb(251, 245, 230)),
not gold; nothing changed. THE TWENTY-THIRD CHAIR (through the town chair) has read whole and passes as standing the door,
the delta, the kinds' table, the working copy, AddMark.jsx, townPagesOpen.js, TownAddingPage.jsx, the copy file and the B1
diffs; the words stay drafts; AddMark's reading (`kit.editing`) stays the one reading.

### THE PERSON'S PAGE: ORDERED (the twenty-third chair's word of 10:56 UTC), STOPPED AT ITS FIRST CONDITION

THE ORDER (A) to (D), as the town chair gave it: (A) no new kind of mark: the quill on a person's card is the one way in and opens
the person's one page (the maker alone, the one reading); the constraint the quill opens today becomes one section, a link to the
kit's editing page for that field as today, drawn only while no step waits; the plus in the NPCs page's head and in its early
return, one import; the quill's target on a person's card moved by ONE LINE IN ONE PLACE (a kit line, security class), else STOP;
readers and the preview as today, held by a case red first. (B) one page, several steps, one Save: each pick or ask its own step
through the door; "What changes" shows the whole; the bookmark Save then Cancel and the sections Name, Temperament, Goal, Secret,
Presentation, Hook, Tie, Standing, Title (the last two read-only); ENGINE_WORKED read-only, NEVER_OFFERED never; the name by
set-person-attribute (the site's own rename). (C) a new person is the same page: the plus opens it with Role and Institution (and
the name) first; the add the first step. (D) NpcLifecycleControls not drawn on the maker's saved page where the person's page
stands, one line in its own file, a case red first. Words: "Add a person", the section names, every refusal line of add-person and
set-person-attribute. Pictures as for the other pages, no secret written in a picture.

THE MEASURE THAT STOPS IT (nothing built): the quill's target is `src/components/editKit/PartMarks.jsx` line 65,
`kit.openPart(address)`, shared by every part of every page; PartMarks takes no target of its own, and the adding pages' door
(`townPages/townPagesOpen.js`) is not read there. Moving the target for a person alone needs, in PartMarks, the door's hook and its
import beside the changed line (three lines), or a new member of the kit's value (`EditKitContext.jsx` and its provider in
`SettlementDetail.jsx`). ALSO: the quill stands on a person's card only where the person has a constraint
(`NPCsTab.jsx` line 137, `editable`) and the record holds the part (`kit.hasPart`), so most cards carry no quill to open the page
by. Sent to the town chair, FOR THE TWENTY-THIRD CHAIR.

### BUILT: THE SEAM'S FOUR THINGS (unit 8; the twenty-third chair's order of 10:33 UTC, before the doubled link)

1. ONE SEAM A CHANGE: `houseRemove.js` exports its own apply unweighed at its end (`removeUnweighed`); the absorbing step in
   `houseAdd.js` (line 293) calls it (the import at line 59, in place of the default's), so the seam runs once, on the town the whole
   change leaves. The seam also lists once a line the change lists twice word for word (the absorbed removal and the add both write
   the toggles' line), adds no line the change already lists for the same thing, op and field, and lists a power the rule laid
   before against what the record held (the kinds' wrapper hands it the powers before the change; a kind's removal of a power the
   seam lays again is dropped). CASE (weightSeam.test.js, new): two too-big institutions, then an absorbing add: one `not_fit` line
   with the final count, no line twice, every difference listed.
2. WARNINGS: `leftPlace` returns `{ warn }` for `not_fit` and `larger_hold_most`; `summary` gathers them; the page prints them
   first in what a pick changes, above its heading, no heading of their own, in the fit warning's form (`.tp-warn`, `.tp-warning`,
   `data-town-warn`). Render case: `tests/ui/townPagesWeightWarn.test.jsx`.
3. WORDS (drafts): "{Count} institutions are too big for {town}." (`countWords`: Two to Nine, "Ten or more" from ten); "Institutions
   too big for {town} hold most of its power." Cases on both (the same file).
4. weightSeam.test.js case 3 also holds `economicState.incomeSources` equal to the forged town's after the add and the removal:
   GREEN.
RED FIRST (the five source files as at `8c3b48a3`): 3 of 9 red (the words, the render, one seam). PLANTS, each taken out, sha256 of the
five files equal after: P1 the absorbing step through the seamed removal (1 red); P2 the warning a left line again (2 red); P3 the
count in figures (2 red).
FOR THE MERGER: `houseAdd.js` lines 59, 293 and 346; `houseRemove.js` line 387 and its last two lines; `weightSeam.js`.

### THE DOUBLED "Infrastructure" LINK: MEASURED, NOT CURED; STOPPED (unit 7; the twenty-third chair's order of 09:30 UTC)

THE MEASURE (my own dev copy of `de0e90ee`, 1440, Tulumtepec, the maker in Edit mode; the bookmark's section links read from the
page): ON THE INSTITUTIONS' ADDING PAGE "Infrastructure" stands ONCE (one section `tp-class-infrastructure`, one link; the
choices' groups hold each class once). THE DOUBLE IS ON THE DOSSIER'S OWN INSTITUTIONS PAGE (Edit mode): its links read Adventuring,
Crafts, Defense, Economy, Government, Infrastructure (to the Town hall's entry), Religious, Infrastructure (to the first entry of
"The fabric of the settlement", Housing). The section list takes each house card's margin word (`.lk-entry__key`), and the fabric
group's roll prints its first card's class word again. Both places are files no town lane may change
(`src/components/new/tabs/InstitutionsTab.jsx`, a readers' file opened to me for the plus's one line alone; and
`src/components/organic/SectionList.jsx`, Edit mode's builder's). Nothing changed; the finding sent to the town chair, marked for
the twenty-third chair.

### BUILT: THE REMOVAL'S HELD LINES: THE CURE, THE TOWN EDITOR'S SIDE (unit 6; the twenty-third chair's word of 10:17 UTC)

- `src/domain/townEdit/houseRemove.js :: apply`: line 213 (the institution's record copied as it stood), line 226 (appended to the
  record's top-level list `goneInstitutions`), line 233 (one delta line: change, part `goneInstitutions`, cause
  `institution_removed`); `namesLeft` (line 122) walks past that list, so no LEFT line names it. Nothing else writes or draws it.
  In an absorbing add the smaller form's removal appends the same way.
- CASE `tests/domain/townEdit/removalHeldLines.test.js` (NEW, 2): RED FIRST on `c932bc06` (2 of 2); PLANT (the append taken out): 2
  red, sha256 equal after. Green after, by name: houseAdd, houseRemove, houseAbsorb, weightSeam, proof, door, houseAppTown,
  townPagesOneDoor, townEditSessionLazy, entropyRootCensus. `writerReach.walker`: its 9 reds the same figures as on `c932bc06` (a
  worktree of the base; 1758, 1446 and the digests unchanged): THE CENSUS DOES NOT MOVE. `houseDescReadCensus`: the owner's pin, as
  before.
- FOR THE MERGER: `houseRemove.js` lines 122, 213, 226, 233.

### BUILT: THE SEAM OF WEIGHT (unit 5; the twenty-third chair's order of 09:52 UTC, through the town chair)

- TAKEN IN: one plain merge of `lane/town-weight-2026-12-18` at `5781ffbb15d43b607d96ebc112ddd633a7c4f822` exactly (merge base
  `6a69553748aa`), no file met: `townWeight.js`, `weightIncomeLines.js`, `weightSizes.js`, `weightWorking.js`, its case file and its
  STATE and tables under `docs/chair/2026-12-18/twenty-third/town-weight/`. The rule stands as built, defaults as ruled.
- MEASURED FIRST: the institution change runs in the door's two kinds (`houseAdd.js`, `houseRemove.js`), each `apply(settlement,
  change)` returning `{ ok, settlement, delta, left }` to the door, which the working copy calls; `weighTown(town, settings?,
  { prosperityWithout })` reads `tier`, `institutions`, `powerStructure.factions`, `economicState.incomeSources` and `.prosperity`,
  `config`, `npcs`, and returns `{ institutions (rows), powers, incomes, prosperity { before, after }, settings }`, changing nothing.
- THE SEAM: `src/domain/townEdit/weightSeam.js` (NEW) `weightSeam(result)`: the rule asked of the town the change leaves with its
  powers' shares, income lines and prosperity as the simulator's working gives them for that roster (`houseWorking.js :: workTown`)
  and no power the rule laid before (`simulatorsFigures`); the one prosperity step from the town worked without its too-big
  institutions. Lays each power's `power`, a power of an institution's own (`own: true`, `institution`, `person`, as the rule
  returns it), `economicState.incomeSources` (a simulator's line keeps its other fields) and `.prosperity`; lists each power by
  field, add or removal, the order, and `economicState` by field (cause `weighed`); LEFT `not_fit` (where: the count, two or more
  too big) and `larger_hold_most` (own powers over half). THE NATURAL PLACE IS A DOMAIN FILE OF THE DOOR: the two kinds' default
  exports wrap their `apply` in the seam (one line each) and import it at the end of the file. Only the working copy: no forge,
  writer, table or draw of the simulator changes.
- WORDS (the twenty-third chair's two drafts of TOWN WEIGHT 1, printed under "Left as it was" by `leftPlace`, which now takes the
  line's `where`): "{n} institutions do not fit {town}'s size."; "Institutions larger than {town} hold most of its power."

CASES: `tests/domain/townEdit/weightSeam.test.js` (NEW, 6): one size too big (the rule's powers to 100, no power of its own, every
part listed); two sizes too big (a power of its own added and listed; prosperity one step from the town without it); taken out
again (every figure back); a second add (no weight counted twice); a closed road (a house the road leaves half working weighs less;
its own power the rule's); the warning lines. RED FIRST (the kinds' wrapper taken out): 5 of 6 red. PLANTS, each taken out, sha256 of
the three files equal after: P1 the rule asked of the stored figures (1 red, taken out again); P2 no power of its own laid (3 red);
P3 the warning lines not written (1 red). GREEN AFTER, by name: the kinds' own files (houseAdd 20, houseRemove 15, houseAbsorb 6,
their R1 proofs re-met by the seam's lines), townWeight 44, door, proof, the six page files, townEditSessionLazy, entropyRootCensus.
RED, NOT THIS UNIT'S: `densityCreateBoundary.walker` (1: `houseWorking.js` unclassified; the domain's row came after the tip merged
here); `houseDescReadCensus` (the owner's pin, 21 against 19).

CHOICES, FOR STRIKING: (1) "several" in the chair's draft read as two or more; (2) "most of its power" read as the institutions' own
powers holding more than half; (3) the two lines stand under "Left as it was"; (4) in an absorbing add the seam also runs inside the
removal of the smaller form, then again on the whole (its figures the same; the inner lines stay in the delta).

FOR THE MERGER: `src/domain/townEdit/houseAdd.js` line 346 and `houseRemove.js` line 384 (the default export's `apply` wrapped) and
the last line of each (one import); `weightSeam.js` and its case file are new. `src/copy/townPages.js :: leftPlace` and
`TownAddingPage.jsx :: summary` (mine) take `where`.

### BUILT: THE TRADE GOODS' PAGE (unit 4; the twenty-third chair's word of 09:27 UTC, through the town chair)

THE MEASURE (sent first, the town chair's word before building): the goods stand in `EconomicsTab.jsx :: LedgerTrade`, two
rolls, Exports and Imports, inside the fold "Trade Profile" (`economics-trade`), drawn only where a town has an export, an
import, an unmet need or local production; the Economics page is always listed.
- THE PLUS: `EconomicsTab.jsx` (A READERS' FILE, opened for exactly three lines): line 149, one `<AddMark kind="trade">` first in
  LedgerTrade's body, above the two rolls (never in the fold's head); line 329, the Trade Profile's condition: where it is not
  drawn today, `TradeMarkFold` draws (the maker's alone, by `useAddMarkShown`), then the old fold exactly as it was; line 434,
  the one import line at the end of the file.
- `src/components/townPages/TradeMarkFold.jsx` (NEW, mine): the Trade Profile's own head and address holding the plus alone,
  for the maker; null for every other viewer.
- THE PAGE: `TownAddingPage.jsx` with `kind === 'trade'`: the heading "Add a trade good"; two sections, each with an address and
  a mark so the bookmark lists "Exports" and "Imports" (names only): Exports, `goodChoices(base).groups`, each need's label over
  its rows; Imports, `importChoices()` each with `importFit`, an import the town already has left out (as a held export is).
  A row: its name; opened, the fit's facts (`goodFactSentence` / `importFactSentence`), then "Add", or every reason, the warning
  (`goodForceWarning` / `importForceWarning`) and "Add anyway". The change `{ kind: 'add-export' | 'add-import', label }` through
  the working copy, one change. Save then Cancel in the bookmark, as before.
- REFUSALS: `bad_good`, `good_held`, `good_not_held` drafted; `custom_content_held` as before.

CASES: `tests/ui/townPagesTradeMark.test.jsx` (NEW, 12; the whole dossier drawn): the maker with goods (one plus, "Add a trade
good", inside the Trade Profile, not in its head, before the rolls) and with no trade (the Trade Profile drawn holding the mark
alone, no words); the five viewers of the crises' case, each with goods (the Trade Profile drawn, no plus in the document) and
with no trade (no Trade Profile, no plus). RED FIRST on `2b165fe6` (EconomicsTab.jsx as it stood): the 2 maker cases failed, the
10 reader cases passed. PLANTS, each taken out, sha256 equal after: (1) the plus drawn raw in LedgerTrade: 6 red; (2) the
maker's fold drawn for every viewer: 5 red. Green after, with the other five page files. THE ECONOMICS PAGE'S OTHER CASES (20
files under tests/ui and tests/components naming EconomicsTab): 2 red, `dossierWordsHold` (1) and `sectionListLive` (1), each
red alike on `2b165fe6` (a worktree of the base).

CHOICES, FOR STRIKING: (1) an import the town already has is not listed; (2) a good's row prints the fit's facts and no list of
chains or houses (the Compendium has no goods page to model); (3) each export need's label stands over its rows as a small
label, not a section of the bookmark; (4) THE "WITHOUT GOODS" PICTURE IS NOT TAKEN: no town forged in my copy lacked a Trade
Profile (five thorps tried; each had trade), so it cannot be shown unstaged; the case holds it.

WORDS (drafts): "Add a trade good" (modelled on "Add a crisis"); "Exports", "Imports" (the Economics page's own rolls); "{town}
already has this trade good." ("{town} already has this institution."); "{town} does not have this trade good." (the same);
"This trade good is not in the Compendium." ("This institution is not in the Compendium.").

PICTURES (my own dev copy, a free mock maker, Tulumtepec forged and saved in the browser, nothing staged, the dev control
hidden, no criminal class's rows and no rows about slavery): `pictures/trade-1440-*`, `pictures/trade-390-*`:
`1-plus-with-goods`, `2-at-rest`, `3-pick-fits` (import "Grain surplus"), `4-forced-warning` (export "Baked goods": its trade
is not at work in the town), `5-before-save`, `6-after-save` (the Trade Profile with the new import), `7-no-plus-out-of-edit-mode`.

FOR THE MERGER: `EconomicsTab.jsx` lines 149, 329, 434 as above. ON THE COMBINED COPY dossier sections do not fold: there the plus
stands first in the Trade Profile's body, under its heading (the line moves with LedgerTrade's body; TradeMarkFold draws a
SectionFold, which there draws as the combined copy draws every section).

### THE TWENTY-THIRD CHAIR'S WORD OF 09:22 UTC (through the town chair): THE CRISES' PAGE STANDS; ITS WORDS PASSED; THE THREE CHOICES STAND

- "CHANGED" NAMES PAGES: `TownAddingPage.jsx :: summary` (now exported for its case): a line with op `change` (or a part) is
  named by the label of the page that shows it: a person "NPCs", an institution "Institutions", a power "Power", an export or
  an import "Economics", a crisis "Crisis" (each label read from `PART_PAGE` but "NPCs", as before); an added or removed thing
  keeps its own name. Both adding pages take it. CHOICE FOR STRIKING: powers, goods and crises fold too (the chair named people
  and institutions; TC-15's rule "Changed names only what a maker can open, by the label its page carries" covers them).
  CASE `tests/ui/townPagesChanged.test.jsx` (1, NEW): RED FIRST on the crises' tip (the summary exported alone: received the
  people's and the institution's own names); PLANT (a person named again): red, taken out, sha256 equal.
- PICTURES RETAKEN, same names, both widths: `5-before-save` (Changed now names pages alone); `4-forced-warning` NOW ON
  "Politically Fractured" in a town whose crises were chosen in its settings (Hakonberg, Famine chosen): only Slave Revolt is
  ever outside a town's themes (the content profile's one crisis topic), so the forced pick is shown by the other reason;
  `2-at-rest` and `3-pick-fits` retaken too, framed so that no row about slavery stands in any crisis picture (checked by the
  row's place in the window at each shot; at 390 at rest it lies under the docked bar).

### THE MEASURE BEFORE THE CRISES' PAGE (taken on `dc4f592d` before any change)

1. LISTED: `OutputContainer.jsx` line 568, `hasCrisisTab = !playerView && !publicDossier && some stress entry with a type or a
   label`; line 570 lists `{ id: 'crisis', label: 'Crisis' }` only then. So a reader's page (the players' page, a shared page
   with no save id, and both kinds of "Preview as reader", which draw `PublicDossierView` or `PartyLinkView`, readOnly with no
   save id) never lists the Crisis page, crisis or not.
2. DRAWN: `CrisisTab.jsx` line 194, `if (!sections.length) return null;`: no page head; with no crisis it draws nothing.
3. THE PLUS'S GATE (`AddMark.jsx`): the kit's owner and Edit mode on, the dossier's door (only with a save id, not the
   players' view, only for the kit's owner), the saved row held and not canon.

### BUILT: THE CRISES' PAGE (unit 3), AS THE TWENTY-THIRD CHAIR RULED IT AT 08:15 UTC

- THE ONE READING: `AddMark.jsx :: useAddMarkShown(door)`, the plus mark's gate lifted out whole (the same four conditions, no
  second reading); `AddMark` itself now reads it. The dossier reads the same hook with the door it provides.
- LISTED FOR THE MAKER: `OutputContainer.jsx` line 568: `hasCrisisTab` is the old condition with `crisisMarkShown ||` before the
  stress test, inside the reader guards (`!playerView && !publicDossier` stand first, unchanged).
- THE PLUS: `CrisisTab.jsx`: one `<AddMark kind="crisis" label="Add a crisis" />` first inside the page's Surface, no heading,
  no new line a reader sees; the early return reads `if (!sections.length && !markShown) return null;` so with no crisis the
  maker's page draws the mark alone and every other viewer gets null as before.
- THE PAGE: `TownAddingPage.jsx` with `kind === 'crisis'`: the heading "Add a crisis"; `crisisChoices(base).rows` as one flat
  roll in the Compendium's order, each row the Compendium's (the name; opened: its note, then "At the table: {hook}"); a pick
  that fits "Add"; else every reason (`crisisReasonSentence`), the warning (`crisisForceWarning`) and "Add anyway"; the change
  `{ kind: 'add-crisis', type }` through the working copy (one change, stepped back before another pick); "What changes" as
  for an institution (a crisis named by its Compendium label); Save then Cancel handed to the bookmark (`useHandRailActions`,
  unchanged). No size filter (asked for institutions alone).
- REFUSALS: every code `houseCrisis.js` returns has a drafted line: `unknown_crisis`, `crisis_held`, `crisis_not_held`,
  `no_seed`, `custom_content_held` (already drafted); the door's own codes as before.

CASES: `tests/ui/townPagesCrisisMark.test.jsx` (NEW, 12; the whole dossier drawn): the maker's page with crises (one plus,
"Add a crisis", before the first crisis, no heading of its own) and with none (the page listed, the mark alone); FIVE VIEWERS
(the players' page; a shared page; the preview inside the maker's page, gallery way and players' way; the maker out of Edit
mode), each with crises (no plus mark in the document) and with none (no Crisis page listed, no plus mark). RED FIRST on
`dc4f592d`: the two maker cases failed (no mark; no page listed), the ten reader cases green. PLANTS, each taken out, sha256
equal after: (1) the mark drawn raw in CrisisTab.jsx regardless of the gate: 2 red; (2) the listing's reader guard taken out
in OutputContainer.jsx: 5 red (every reader's calm town). Run by name and green after: that file, `townPagesAddMark` (6),
`townPagesRailActions` (3), `townPagesOneDoor` (2), `tests/components/crisisTab.test.jsx` (8).

### THE LINT AND SECURITY TABLE (TOWN PAGES 3): every file under tests/lint and tests/security naming CrisisTab, the town pages, AddMark, TownAddingPage, OutputContainer or the readers' tabs folder (87 files, 821 cases, 27 red in 11 files), run by name on this unit's tree

| file | red now | on TOWN PAGES 2's table (prior tip) |
|---|---|---|
| lint/chainPrintSites.walker | 1 of 6 | not in that table; RUN ON `dc4f592d` (a worktree of the base): 1 red alike |
| lint/finalLinesPrintGate.walker | 1 | 1 |
| lint/institutionLabelSeam.census | 1 | 1 |
| lint/loadingNarrationRatchet | 1 | 1 |
| lint/observedShapeReaders.walker | 6 | 6 |
| lint/oneList.walker | 1 | 1 |
| lint/presumptionClasses.walker | 2 | 2 |
| lint/proseNumerics | 3 | 3 |
| lint/writerReach.walker | 9 | 9 |
| security/houseDescReadCensus (the owner's pin, red by name for the owner's signing; this unit adds no reader of a description) | 1 | 1 |
| security/playerFilesAtRest | 1 | 1 |

No red is this unit's.

### CHOICES MADE, FOR STRIKING (TOWN PAGES 3)

1. The crises' adding page has NO section link in the bookmark: a flat list has no sections; the bookmark reads "Pages" alone.
2. A crisis row's fold prints the Compendium's two lines and no facts table (the Compendium's crisis page has none).
3. The `left` codes of a crisis (`history_held`, `not_redealt`, `role_empty`, `stand_in_left`, `words_name_removed`,
   `power_faces_not_made`) have no drafted line: each falls to the drafted fallback "One more thing stays as it was." (once).
4. THE READER'S PICTURE: no reader's page and no preview can be reached in my copy (they need the server); the picture is the
   maker's own page OUT OF EDIT MODE with crises (no plus); the readers and the preview are held by the case.

### WORDS (TOWN PAGES 3; drafts in `src/copy/townPages.js`)

| line | modelled on |
|---|---|
| Add a crisis | "Add an institution" (this page's own) |
| At the table: {hook} | the Compendium's crisis page, "At the table: {crisisHook}" |
| {town} already faces this crisis. | the fit's "{town} already faces this crisis." (townFit) |
| {town} does not face this crisis. | the same |
| This crisis is not in the Compendium. | the fit's "This crisis is not in the Compendium." (townFit) |
| {town} cannot be changed here. | "{town} is canon and cannot be changed here." (this file) |

### FOR THE MERGER AND THE TWENTY-THIRD CHAIR'S READ (TOWN PAGES 3)

- `src/components/new/tabs/CrisisTab.jsx` (A READERS' FILE, opened by the twenty-third chair's ruling of 08:15 UTC): line 195
  (`markShown` by `useAddMarkShown(useTownPagesOpen())`), line 196 (the early return also asks `!markShown`), line 199 (the
  `<AddMark>` line first in the Surface); lines 206 and 207 at the end of the file (the comment and the one import line).
- `src/components/OutputContainer.jsx`: line 75 (one import added inside the line, `useAddMarkShown`, and its comment); line
  568 (`crisisMarkShown` and `hasCrisisTab` with `crisisMarkShown ||` inside the reader guards).
- Mine: `AddMark.jsx` (the gate lifted into `useAddMarkShown`), `TownAddingPage.jsx` (the crisis kind), `copy/townPages.js`,
  the new case file, the pictures.

### PICTURES (TOWN PAGES 3; my own dev copy of this lane, `--mode e2e`, a free mock maker, two towns forged and saved in the
browser, nothing staged, the dev control hidden; no criminal class's rows)

`pictures/crisis-1440-*` and `pictures/crisis-390-*`: `1a-plus-with-crisis`, `1b-plus-no-crisis`, `2-at-rest`,
`3-pick-fits` (Under Siege opened, "Add"), `4-forced-warning` (Slave Revolt: outside the town's themes, the warning, "Add
anyway"), `5-before-save` (the pick standing, What changes), `6-after-save` (the Crisis page framed on the new crisis),
`7-no-plus-out-of-edit-mode`.

## TOWN PAGES 4 (seated 2026-12-19 at 11:08 UTC by the second town chair; succeeds TOWN PAGES 3 at `1398195effaad49c65dda61dc039f565ea206551`, read by name, equal; start file sha256 equal)

### BUILT: A NEW PERSON AND A PERSON'S ONE PAGE WITH ITS BOOKMARK (the twenty-third chair's rulings of 10:56 and 11:03 UTC, (A) to (D))

- THE WAY IN (A): no new kind of mark. Where the adding pages' door stands, every person's card asks the quill; its press opens
  `person:<key>` (the card's own address key) through the door's `open`; everywhere else the quill's condition and press are as
  before. The plus in the NPCs page's head and in its early return (no people) opens `person` (a new person), through AddMark's
  one reading.
- THE PAGE (B): `src/components/townPages/TownPersonPage.jsx`, drawn by TownAddingPage.jsx for the kinds `person` and
  `person:<key>` (TownAddingPage's default export now hands those to it; the adding page itself is unchanged, renamed inside the
  file). Each pick or Reroll is its own step through the working copy (nothing stepped back); "What changes" folds every step;
  Save writes all, Cancel throws all. Bookmark: Save then Cancel; sections by name: Name, Temperament, Goal, Secret, Presentation,
  Hook, Tie, Standing, Title, and Constraint where the person's card has its one field (a link to the kit's editing page,
  `kit.openPart(address)`, drawn only while no step waits and only where the kit holds the part, as the quill was). Standing and
  Title read-only. The looks are never offered (the lister). The name: typed ("Rename") or asked ("Reroll") through
  set-person-attribute. The listers load with the page, after the simulator's lazy payloads (as the working copy arms them).
- A NEW PERSON (C): Role (addablePersonRoles) and Institution (the town's, or None) and a typed name or none, then "Add":
  `{ kind: 'add-person', role, institution, name? }` the first step; then the same sections; Role and Institution stay, read-only.
- THE OLD OVERLAY EDITOR (D): NpcLifecycleControls returns nothing where the door stands; its code stays.

CASES: `tests/ui/townPagesPersonQuill.test.jsx` (14): RED FIRST on the base: the five maker cases ((ii), (iii), the plus, the
switch, (D)); green on the base and after: the eight reader and preview cases (with and without people) and (iv). Plants: the head's
plus drawn raw (7 red), the quill's press opening the door with no door (iv red); sha256 equal after.
`tests/security/townPagesPersonOneDoor.test.jsx` (3): all three red on the base (a worktree at `1398195e`); plants: a pick steps
back the step before it (2 red), the constraint link drawn while a step waits (1 red); sha256 equal after. Both files green,
17 of 17. The named cases of point 6 below: 66, one red (houseDescReadCensus's pin, 21 against 19, the same on the base). Types:
the ratchet holds (167, ceiling 167). Lint: clean on every changed file.

THE LINT AND SECURITY TABLE (TOWN PAGES 4): every file under tests/lint and tests/security naming NPCsTab, PartMarks,
NpcLifecycleControls, the town pages, editKit/ or the readers' tabs folder (74 files, 844 cases), run by name here and on the base:
red alike, none mine: chainPrintSites 1, economyReadModelCoverage 1, finalLinesPrintGate 1, institutionLabelSeam.census 1,
presumptionClasses 2, writerReach 9, houseDescReadCensus 1 (the owner's pin), playerFilesAtRest 1. Three censuses of other lanes
(goalPrintSites, editTabsNpcsSecretEye, editTabsNpcsWordsOneWay) went red on a first draft of the page and are green now: the page
prints no constraint's words (a link only, its section named by the kit's own field lead) and no present goal or secret. A finding
was sent to the town chair.

### CHOICES MADE, FOR STRIKING (TOWN PAGES 4)

1. A person's present goal and present secret are not printed on the page (their options are); every other part shows what
   stands now over its options.
2. The quill opens the person's page on a canon town too (the kit line reads the door alone); the page then says the town is canon.
3. NpcLifecycleControls is hidden wherever the door stands, also out of Edit mode on the maker's saved page.
4. Options are rows pressed whole; each part has one Reroll; the name has a field and "Rename" (no list of the name pool).
5. The goal's two parts are sub-headed "This season" and "In life"; the temperament's two "Temperament" (none) and "Flaw".
6. A new person's Role and Institution are fixed once added (changing them is Cancel and again).
7. A role reads without its article ("the innkeeper" as "Innkeeper"); the role list is the simulator's order.
8. A read-only section with nothing to show stands with its heading alone.

### WORDS (TOWN PAGES 4; drafts in `src/copy/townPages.js`)

| line | modelled on |
|---|---|
| Add a person | "Add an institution" (this file) |
| Name, Temperament, Flaw, Goal, Secret, Presentation, Hook, Tie, Standing, Title, Role, Institution | the person's card's own labels and the order's section names |
| This season / In life | the domain's "the season's and the life's" (goal parts) |
| Disposition: / How they deal: | the person's card's own labels |
| Rename | the Edit page's names list, "Rename" |
| Reroll | the NPCs page's own "Reroll" |
| None | (new) |
| Edit the constraint | the quill's name, "Edit {label}" |
| This role is not in the Compendium. | "This institution is not in the Compendium." |
| This name cannot be used. Try another. | the refusal lines' form "... Try again." |
| Someone in {town} already has this name. | "{town} already has this institution." |
| A name can be at most {n} characters. | (new) |
| This name holds a character that cannot be used. | (new) |
| This person is no longer in {town}. | (new) |
| This no longer fits. Pick another. | (new) |
| Nothing else fits here. | (new) |
| This cannot be changed here. | "{town} cannot be changed here." |

### FOR THE MERGER AND THE TWENTY-THIRD CHAIR'S READ (TOWN PAGES 4)

- `src/components/editKit/PartMarks.jsx` (THE KIT, SECURITY CLASS), FOUR LINES: the import of `useTownPagesOpen` (after the
  Button import); `const door = useTownPagesOpen();` after `const kit = useEditKit();`; the quill's condition
  `asksQuill && kit.owner && ((!!door && address.startsWith('card:npc:')) || kit.hasPart(address))`; the quill's onClick
  (`door.open('person:<key>')` where the door stands and the address is a person's card, else `kit.openPart(address)`).
- `src/components/new/tabs/NPCsTab.jsx` (A READERS' FILE), FOUR LINES: `editable` (the door, else the constraint as before); the
  plus line in the early return; the plus at the end of the head's SectionHead line; the import line at the end.
- `src/components/new/NpcLifecycleControls.jsx`: the fail-closed line asks the door first; one import line at the end.
- Mine: TownPersonPage.jsx (new), TownAddingPage.jsx (the hand-off), AddMark.jsx (re-exports the door's hook), copy, css, the two
  case files, the pictures.

### PICTURES (TOWN PAGES 4; my own dev copy of this lane, `--mode e2e`, a free mock maker, a town forged and saved in the browser,
nothing staged, the dev control hidden; no criminal class's rows, no slavery's, no secret's text)

`pictures/person-1440-*` and `pictures/person-390-*`: `1-plus-and-quill`, `2-at-rest`, `3-picks-what-changes` (a hook and a flaw
picked), `4-after-save`, `5-new-person` (Role Innkeeper, Institution None), `6-out-of-edit-mode` (no plus, no quill).

### THE TWENTY-THIRD CHAIR'S READ OF `bc755f85563c` (12:11 UTC, through the town chair) AND ITS THREE THINGS, BUILT

The kit's four lines, NPCsTab.jsx's four, AddMark.jsx's re-export and NpcLifecycleControls.jsx's two lines STAND; the page and the
dispatch stand but for (3) and (4). Accepted for striking: no present goal or secret; the overlay editor hidden wherever the door
stands; choices 1 and 3 to 8 (choice 2 answered by (3)).
- (3) A TOWN THE DOOR REFUSES (canon, or custom content held): the page draws, under the refusal line, the constraint's section and
  its link to the kit's editing page on the conditions it has when the page is open; no part is offered. TownPersonPage.jsx alone.
  CASE: `townPagesPersonQuill` "(3) ... a canon town", red first; plant (the refused branch drops the section) reds it.
- (4) "WHAT CHANGES" on a person's page: each step as "{name}: {part}" ("Goal, this season", "Goal, in life"), a new person under
  Added as "{name}, {role}"; "NPCs" and a bare person's name are not printed; no part's words. The institutions' fold untouched.
  CASES: `townPagesPersonOneDoor` (a third pick, the long goal; the new person's lines), red first; plant (the page's "Changed"
  keeps the fold's "NPCs") reds 2.
- (5) Each section of both person pages stands 28 px apart (measured in the browser; before: 0 to 8 px): one css rule.
Cases now 18 of 18 green. New words (drafts, for THE CHAIR's table WORDS NEW 1): "{name}: {part}" (modelled on the card's
"Label: value" lines), "{name}, {role}" (modelled on the card's lead "Name, role"), "Goal, this season", "Goal, in life".
Pictures retaken: `person-{1440,390}-3-picks-what-changes`, `-5-new-person`, and new `-7-canon-constraint` (a canon town, a
constrained person's page: the refusal and the link; the town marked canon in my copy's own browser storage).

### THE TWENTY-THIRD CHAIR'S ORDERS OF 12:19 TO 12:31 UTC (through the town chair): SIX COMMITS, PUSHED ON THE WORD

`1434a10a5a78` read whole by the twenty-third chair: it stands.
- (A)+(C): the six force warnings of `src/copy/townFit.js` replaced whole as ruled ("You can add it anyway." and "the simulator"
  gone; the goodCapFull comment too), the three copy cases that pin them moved; the person page's words: "Choose a role",
  "Edit {heading}" (the constraint's link), "This name cannot be used. Pick another.", "This name has a character that cannot be
  used.".
- THE STYLE LAW (the chair's word of 12:41 UTC), FOR THE MERGER, both files the style law's: the townFit.js allow row deleted from
  `scripts/lib/style-law-scan.mjs`; the walker's self-test re-aimed to prove no row stands (seven keys counted, none allowed);
  `tests/lint/styleLaw.walker.test.js` 21 of 21 green.
- (B): `tests/ui/dossierRailLive.test.jsx` re-aimed by copying EDIT TABS 6's change (`a75f2ade`) letter for letter: green by name.
- (F): a person's page the door refuses lists "Cancel" alone in the bookmark's actions; an open page keeps Save as built. Case red
  first, a plant reds it. The other adding pages (TownAddingPage.jsx's own acts list) have the same blocked state in a separate
  list; by the chair's word of 12:41 UTC the same cure there (institutions, crises, goods), in its own commit after (D): a canon
  town's adding page lists Cancel alone; `tests/ui/townPagesRailActions.test.jsx` 3 cases red first, a plant reds them.
PUSHED in order at `ffc284e1`: (A)+(C) `b0beb8d0`, the style law `4c17f4d7`, (B) `3b97291b`, (F) person `c704745e`, (D) `b7541666`,
(F) adding pages `ffc284e1`. Pictures retaken after the push: `person-{1440,390}-3-picks-what-changes`, `-5-new-person`,
`-7-canon-constraint` (Cancel alone in the bookmark; "Edit Constraint").
- (D): both name fields take `maxLength` from `addPerson.js :: TYPED_NAME_MAX` (the constant of the refusal's {n}), loaded with the
  page's listers; was 80. Case red first (2), a plant reds it.
Cases: the two person files 18 of 18; the moved copy cases green; files equal after each plant.

## TOWN PAGES 5 (seated 2026-12-19 at 16:00 UTC by the second town chair; succeeds TOWN PAGES 4 at `a590b400c2299a4d539424e08bdd1a23613cb679`, read by name, equal; start file sha256 equal)

ITS ONE UNIT, on the twenty-third chair's word of 16:00 UTC (the town chair's notes TC-55 and TC-56), built in one push:
(a) `src/components/townPages/TownAddingPage.jsx`: the institution fold's label "Priority slider" is now "Priority", one word, as the
Compendium's fold (rows 90 and 104 of the twenty-third chair's words table). NO CASE ON THIS LANE PINS THE ADDING PAGE'S WORD
(searched: every case naming the town pages or the adding page; none reads the fold's labels), so none was re-aimed and none could
be made red first. The Compendium's own files and cases (CatalogTabs.jsx, compendiumGrammar, compendiumInstitutionsPage) still say
"Priority slider" on this lane and are left as they stand: not this seat's.
(b) `src/copy/townFit.js`: the comment above FORCE_WARNING now reads "one sentence each" for "two sentences"; no string moved.
CHOICE FOR STRIKING: no new case was written to pin "Priority" (the order re-aims cases; it orders none new).
CASES RUN BY NAME (through `scripts/gate-tail.sh`, exit 0): every file of `tests/ui/townPages*`, `tests/security/townPages*`,
`tests/domain/townEdit/*`, 45 files, 674 cases, all green.

## TOWN PAGES 6 (seated 2026-12-19 at 17:09 UTC by the second town chair; succeeds TOWN PAGES 5 at `dcc4ea25d0fabcee735d1e6aeace12e176272400`, read by name, equal; start file sha256 equal)

THE OWNER'S WORD (about 16:58 and 17:00 UTC, by the twenty-third chair) and THE CHAIR'S RULINGS OF 17:05 UTC: (PB) a hand-added
person starts blank but for a name; (PN) no institution, as built; (PT) a typed line under each trait and the role; (PC) the
Institutions page's connection row names every person the maker gives an institution; British spelling for the town lanes'
own printed words. (M) measured first and sent to the town chair by message (a finding was sent, for the twenty-third chair).
THE CHAIR'S WORD OF 17:25 UTC passed the measure: (PB), (PT) with bounds and words, (PC) with its two readers' files opened,
"Defense" to "Defence"; each its own push.

### BUILT: (PB) THE DOOR'S ADD IS BLANK (push 1)

- `src/domain/townEdit/addPerson.js`: `apply` (the door's `add-person`) writes only the id, the name (typed, else one of the
  town's names no person carries, drawn on the newcomer's own stream from both lists of given names: the person has no
  gender), the role and the title (the role), the role's category, the institution (its veil bit as before), and the
  memberships and rank with the rank's importance band (A3's rule, free of draws). No looks, gender, temperament, flaw, goal,
  secret, presentation, hook, tie, allegiance or standing line. The whole birth is now `addDrawnPerson`, unchanged; the one
  root of the person's streams is shared (`personStream`), so the entropy census does not move.
- `src/domain/townEdit/houseAdd.js`: an institution's own face is drawn whole by `addDrawnPerson`, as before.
- `src/domain/townEdit/personAttribute.js :: namePoolOf`: a card with no gender reads both lists of given names (a card
  with a gender reads as before).
- CASES MOVED, none deleted, skipped or weakened, each with a note naming THE CHAIR's ruling of 17:05 UTC: they run on the
  same towns and changes through the door's own run over the drawn birth (`tests/domain/townEdit/drawnAdd.js`):
  addPerson T1/T8 (not on the chair's list of five: it pins the drawn goal, hook and tie, so it moved too) and T7,
  addPersonAllegiance 1, addPersonOverlay 1 (its second case passes on the blank add and stays), addPersonPasses 1,
  addPersonRebirth 2 (its third stays). addPersonReader stays on the door (green).
- NEW CASES (addPerson.test.js): "(PB) blank: ... only what the maker gave and what the institution gives" RED on the base
  (the drawn add), green after; plant (the blank add writes a goal) reds it; sha256 equal after. "(PB) blank: a name not
  typed is one of the town's names" green on the base too (the base also draws a name): a guard, not a red-first case.
- RUN BY NAME: every `tests/ui/townPages*`, `tests/security/townPages*`, `tests/domain/townEdit/*`,
  `personNamingRefusal`, `entropyRootCensus.walker`: 46 files, 686 of 687 green. THE ONE RED, NOT MINE:
  `townPagesTradeMark` "a town with goods: one plus mark first in the Trade Profile", red alike on the base `dcc4ea25`
  (a worktree, run by name). Lint clean on the changed files.

### BUILT: (PT) ONE LINE PER PART, THE MAKER'S OWN WORDS (push 2; THE CHAIR's re-ruling on the owner's word of about 17:39 UTC)

- THE DOMAIN. `personAttribute.js`: `{ kind: 'set-person-attribute', id, attribute, part?, typed }` for the temperament, the
  flaw, each goal part, the secret, the presentation and the hook. Words equal to an option offered on the line are that
  option (the engine's own, through the option's path, with all that follows); other words are written at the option's place
  (the personality's word; the goal's part with that part's intent taken away; the secret's words with nothing beside them;
  the presentation's first line; the one hook), printed as written, read by nothing downstream (delta cause
  `attribute_typed`); empty words empty the line. The tie has no line (`not_an_option`). `addPerson.js`: `typedWords` (the guard
  a typed name passes: `bad_words`, `words_too_long` with the bound, `words_refused`), `TYPED_BOUNDS` (role 40, temperament
  30, flaw 30, each goal part 160, secret 200, presentation 160, hook 180) and `typedBound` (the larger of the bound and the
  longest option offered on the line: A BOUND NEVER CUTS A POOL OPTION). MEASURED: the longest static pool lines (temperament
  13, flaw 12, hook 123, presentation 125, secret 128, role 29) are all inside the bounds, so no bound rose; a composed line
  (a goal or hook naming people) longer than its bound raises that line's bound when offered. `add-person` takes
  `roleTyped: true`: a role the simulator does not know is the maker's own words (guarded, bound 40), draws nothing, and the
  card has no category, so the hook, presentation and secret offer no options under it (their pools are keyed by the role).
- THE PAGE (`TownPersonPage.jsx`, both pages): every part but the tie is ONE LINE on paper with no box (a hairline under it,
  `townPages.css :: .tp-line-edit`), named by its section's or sub-head's own heading; Enter or leaving the line writes its
  words as one step. A pool option pressed is written into the same line and wears the house's chosen blot (the shared
  Button's own, `data-blot-set` for the grey under the pointer); once the line's words change, no option is marked. The
  role on the add page is the same line with the simulator's roles as its options (filtered by the line's words); a role
  matching an option's words goes as that role, other words as `roleTyped`. "Rename" is gone (the name is its line).
  Refusals in the passed words.
- CASES: `tests/domain/townEdit/personTyped.test.js` (9): red on the (PB) tip (all 9), green after; plant (a typed secret also
  written into the public personality) reds it and the reader case; sha256 equal after. `addPersonReader.test.js` KEEPS ITS
  READERS' GUARD with typed values: each newcomer takes a typed secret, goal (both parts) and hook, each held to be absent
  from the reader's projection exactly as a drawn one (it reds on that plant). `tests/security/townPagesPersonOneDoor.test.jsx`:
  two new cases (a person's line: the option written into it with the blot, words changed, Enter writes them as the maker's,
  the refusal's words, the bound; a new person with a typed role: blank lines, no options for hook, presentation, secret),
  red on the (PB) tip; plant (the page sends the maker's words as an option) reds the first; sha256 equal after; its old two
  cases RE-AIMED (each with a note): the options are the house's picks, the role and the name are lines.
- RUN BY NAME: the 46 files of push 1 with personTyped, goalPrintSites, editTabsNpcsSecretEye, editTabsNpcsWordsOneWay and
  styleLaw: 52 files, 763 of 763 green (townPagesTradeMark green this time: its red of push 1 is not steady).
- ANSWERED BY THE CHAIR at 17:47 UTC: the goal's lines through npcGoalShownOf (push 5); the secret line: drawn on the maker's own editing page alone; no reader's page and no preview draws a word of it; read by the chair by message (push 6, passed at 19:09 UTC).

FOR STRIKING (PT): the blot marks an option chosen in this sitting (a lister leaves the option a person holds out of its list,
so a forged person's present option is on the line but no row of it wears the blot); a typed presentation writes the first
line only, its other two lines stay; the roles' list is filtered by the role line's words.

### BUILT: (PC) THE CONNECTION ROW NAMES EVERY PERSON THE MAKER GIVES AN INSTITUTION (push 3; THE CHAIR's word of 17:25 UTC)

- `src/components/new/tabs/institutionsHelpers.js` (A READERS' FILE, opened for (PC) alone): each house's entry gains
  `connections`, every other card of the record the page is handed whose house is the row's, in the record's order (the
  order added), the face not listed again.
- `src/components/new/tabs/InstitutionsTab.jsx` (A READERS' FILE, opened for (PC) alone), BOTH ROWS (the roll's `House` and
  the old `InstitutionCard` the dossier search mounts): after the face, each such person as a link, named as the face is
  (`connectionOf`: the title's honorific, the name), comma-separated; the label "Connections:" from two, else "Connection:"
  as before; one small helper `connectionsOf` in the file.
- MEASURED (by message at (M)): a forged town holds one person a house (14 towns), so every forged row reads as today.
- CASES: `tests/ui/townPagesConnections.test.jsx` (2): the maker's side (an added person after the face, in the order added,
  "Connections:", the old card the same) RED on push 2's tip; plant (the order reversed) reds it; sha256 equal after. Forged
  rows exactly as today (one person a row on the drawn page; no second person on any of the fourteen towns) green before and
  after (a guard). `tests/security/townPagesConnectionsReaders.pglite.test.jsx` (3): THE READERS' SIDE FROM THE REAL ANSWER (the
  migration chain through 225 under PGlite; the Gallery page, the players' page and both previews, each read by the page's own
  function; people added through the door to a forged city, the maker's hides laid, the page pressed): a hidden person on no
  row, with no count and no plural; a veiled house's newcomer on no row; the house's people eye drops them all; the shown
  person after the face. Red on push 2's tip; PLANT (the rows read from the maker's record instead of the answer) reds both;
  sha256 equal after.
- `tests/lint/nameListColumns.walker.test.js`: one verdict row, `InstitutionsTab.jsx :: others` (inline-run), SIGNED BY THE
  TWENTY-THIRD CHAIR at 18:45 UTC on 2026-12-19 under TC-17 (not the seat's: N-96 (a) gives a seat no signing power); its
  comment says so (push 4); the walker GREEN by name. FOR THE MERGER. THE CHAIR's whole read of (PC)'s readers' side at
  `0da47579`: IT STANDS.
- RUN BY NAME: every file naming InstitutionsTab, institutionsHelpers, institutionsWithServices, the face row or
  facesByHouse (63 files, the pglite one apart): reds, each red alike on push 2's tip `d19a5c95` (a worktree, by name):
  bar2ServicesRows 1, crisisStoppedRows 2, forcedHouseNotes 1, institutionsFabricGroup 1, phoneChromeFloor.census 2,
  silentFamilyRenders 1, organicHousesTowns 2, routeSheetFloors 1, dossierWordsHold 1, supplyStoryLaw BR8 1; and the
  lane's known reds (writerReach 9, economyReadModelCoverage 1, institutionLabelSeam.census 1, houseDescReadCensus 1,
  houseNameCallers 1). None mine.
- A FINDING WAS SENT (at (M), by message, for the twenty-third chair).

FOR THE MERGER AND THE TWENTY-THIRD CHAIR'S READ (TOWN PAGES 6): institutionsHelpers.js (the import of `cardHouseOf`, the
people-of-house map, the `connections` key); InstitutionsTab.jsx (the `connectionsOf` helper above `runAddressOf`, the
`House` row's `connections` read and its row, `InstitutionCard`'s `connections` prop and its row); the walker's one row.

### BUILT: THE CYCLE BROKEN (push 4; the town chair's order of 18:13 UTC)

- `src/domain/townEdit/typedWords.js` (new): TYPED_NAME_MAX, FORMAT_CLASS, TYPED_BOUNDS, typedBound, typedWords and namePoolOf
  (with its surname shares), moved byte for byte from addPerson.js and personAttribute.js; both now import it and neither the
  other; each re-exports the names it exported before, so no importer moves. No behaviour moved.
- `tests/architecture/layerBoundaries.test.js`: the pair `addPerson.js | personAttribute.js` (added by push 1) is gone from its
  received cycles; its other reds (`houseAdd.js | houseRemove.js` and four of other lanes) are red alike on `d19a5c95`.
  `powerKindNameReads` red alike there (addPerson.js 4 reads, as before).
- RUN BY NAME: the lane's 74 files (the town pages, the door, personNamingRefusal, entropyRootCensus, tests/architecture):
  1087 of 1090 green; the 3 reds red alike on `d19a5c95` (layerBoundaries' baseline, powerKindNameReads, townPagesTradeMark,
  the last not steady).

### BUILT: THE GOAL'S LINES THROUGH THE DOOR, THE HOOK'S FIRST ONLY, THE COMMENT (push 5; THE CHAIR's yes of 17:47 and word of 18:13 UTC)

- `TownPersonPage.jsx`: both goal lines show the person's present goal, read through `npcInteriorityRead.js :: npcGoalShownOf`
  (the one door every goal print site reads); a half the crossed pair's rule withholds starts empty and a choice replaces it.
  `tests/lint/goalPrintSites.walker.test.js`: ONE THROUGH row (`src/components/townPages/TownPersonPage.jsx`) and its pinned
  count with it, 16 to 17 (the count moves by exactly that row), FOR THE MERGER, on THE CHAIR's yes of 17:47 UTC; walker green.
- `personAttribute.js`: a hook typed or picked replaces only the hook the line shows (the first); the others stay; empty words
  take the first away. The misplaced doc comment moved: TYPED_ATTRIBUTES' block now stands above NEVER_OFFERED's own comment.
- CASES: `tests/ui/townPagesPersonGoalLine.test.jsx` (1; the door's withholding stood in for by a wrap of the real reader that
  withholds one half while it holds its line): red on push 4's tip; plant (the line reads the raw goal) reds it.
  `personTyped.test.js` "the hook ... only the first": red on push 4's tip; plant (the pick writes one hook) reds it; sha256
  equal after each.
- RUN BY NAME: the town pages, the door, personNamingRefusal, goalPrintSites, editTabsNpcsSecretEye, editTabsNpcsWordsOneWay:
  714 of 715 green; the one red townPagesTradeMark (not steady; red alike on the base before).

### BUILT: THE SECRET LINE (push 6; THE CHAIR's word of 19:09 UTC)

- the secret line: drawn on the maker's own editing page alone; no reader's page and no preview draws a word of it; read by the chair by message.
  Cases: `tests/security/townPagesPersonOneDoor.test.jsx` (the secret line's case), `tests/security/townPagesSecretLineReaders.pglite.test.jsx`;
  one class row in `tests/security/editTabsNpcsSecretEye.test.jsx`, FOR THE MERGER.

### BUILT: BRITISH SPELLING OF THE TOWN LANES' OWN PRINTED WORDS, AND THE PICTURES (push 7, the last; THE CHAIR's word of 17:25 UTC)

- `src/copy/townPages.js` PART_PAGE: the Defence page's name as "Changed" prints it, "Defense" / "Defence" (old / new). The
  only American spelling among the town lanes' own printed words (measured at (M)); the catalogue keys "Defense" and
  "Traveling performers" in weightWorking.js stay as keys. THE CHAIR's spelling builder changes the dossier's own page name the
  same way. No case pins the word (searched).
- PICTURES (my own dev copy, `--mode e2e`, a free mock maker, a town forged and saved in the browser, the dev control hidden,
  the pointer off the page; no secret's text, no criminal class's rows, no slavery's rows), at 1440 and 390:
  `newperson-{1440,390}-1-role-and-name` (the role's line with its options, the institution, the name's line),
  `-2-blank` (a person added blank: every line empty), `-3-typed-lines` (the temperament typed, a flaw picked into its line),
  `-4-typed-hook` (a hook typed), `connections-{1440,390}-1-two-connections` (an institution's row with its face and two people
  given it, "Connections:").

### CHOICES MADE, FOR STRIKING (TOWN PAGES 6)

1. The blank person keeps the rank's importance band (part of A3's rank) and takes no standing line (the standing pass
   writes a constraint and a goal row).
2. A drawn name for a person with no gender comes from both lists of given names.
3. (From the measure, standing for the owner) a typed role becomes the connection row's honorific; a typed presentation
   fills its first line; under a typed role the hook, presentation and secret are not offered; no new name press (Add draws a
   name when none is typed; Reroll after).

## RESUME PLAN

TOWN PAGES 6: EVERY UNIT ORDERED IS BUILT AND PUSHED: (PB) push 1; (PT) as re-ruled push 2; (PC) push 3 (its readers' side
stands on THE CHAIR's whole read); the cycle broken push 4; the goal lines, the hook's first only, the comment push 5; the
secret line push 6; "Defence" and the pictures push 7. NOTHING OF THE ORDER IS LEFT UNBUILT. A successor: read the four
COMMON files, the town chair's file TC-61 to the newest, this STATE whole; stand at the tip, `npm ci`; build only what a chair's
word names. FOR THE MERGER (TOWN PAGES 6): institutionsHelpers.js and InstitutionsTab.jsx (named under (PC));
tests/lint/nameListColumns.walker.test.js (one row), tests/lint/goalPrintSites.walker.test.js (one THROUGH row and its count),
tests/security/editTabsNpcsSecretEye.test.jsx (one class row). Cases to run by name now include personTyped, townPagesConnections,
townPagesPersonGoalLine, and the two pglite files townPagesConnectionsReaders and townPagesSecretLineReaders. The picture
script is not kept in the tree: the recipe of TOWN PAGES 1 and 4, the plus `[data-town-add="person"]`, the role's options
`[data-town-choice="the innkeeper"] button`, the lines `[data-town-part] textarea`; on the phone the bookmark's verbs are
attached but hidden, so press by script; move the pointer off the page before each shot.

TOWN PAGES 5 IS CLOSED (on its one unit, above). NOTHING OF THIS LANE'S ORDER IS LEFT UNBUILT. A successor: read as point 1
below, stand at the tip, `npm ci`; build only what a chair's word names. FOR THE MERGER: the Compendium's "Priority" comes by its
own lane; this lane's Compendium files do not win over it.

TOWN PAGES 4 IS CLOSED (about 13:10 UTC on 2026-12-19, on the chair's word of 12:59 UTC). Everything ordered of this seat is
built, pushed and read by the twenty-third chair: the person's page and a new person ((A) to (D)), the three things of 12:11 UTC,
the force warnings and the style law's row, the dossierRailLive re-aim, a refused page's Cancel alone (person and adding pages),
the name field's limit, the comment nits of 12:56 UTC, and the refused page's gap (style, after the comments), with the canon
picture retaken (`person-{1440,390}-7-canon-constraint`). The kit lines, NPCsTab.jsx's lines, NpcLifecycleControls.jsx's lines and
the style law's two files are FOR THE MERGER (named above). NOTHING OF THIS LANE'S ORDER IS LEFT UNBUILT. A successor: read as point 1 below, stand at the tip, `npm ci`; nothing of this lane's
order is left unbuilt; build only what a chair's word names. Cases to run by name now include
`tests/ui/townPagesPersonQuill.test.jsx` and `tests/security/townPagesPersonOneDoor.test.jsx`. The picture script is not kept in
the tree: the recipe below, then the NPCs page under "World" (`#sf-group-world`, `#sf-tab-npcs`), the quill `.ek-mark--quill`,
the parts `[data-town-part] .tp-option`; on the phone press every control by script.


TOWN PAGES 3 (current at about 11:05 UTC on 2026-12-19; ITS CONTEXT NEARS ITS LINE): DONE, each pushed and read by the town chair:
the crises' page, "Changed" naming pages, the trade goods' page, the seam of weight and its four things, the removal's held lines:
the cure, the town editor's side; a measure of the removal's held lines (by message only); the doubled "Infrastructure" link
measured (off this lane: Edit mode's builder's). STOPPED: THE PERSON'S PAGE (above): its order and the measure that stops it; the
town chair rules. A SUCCESSOR starts there:
1. Read the four COMMON files, SEAT-TOWN-PAGES-1.txt (binds whole), the town chair's file TC-11 to the newest, this STATE whole.
2. `git fetch origin lane/town-pages-2026-12-19`, stand at its tip, `npm ci` (the hook: `git config core.hooksPath` reads
   `.husky/_`); push only `git push origin HEAD:refs/heads/lane/town-pages-2026-12-19`; never force, never `--no-verify`, never a
   pull request.
3. THE TWENTY-THIRD CHAIR RULED THE QUILL AT 11:03 UTC: its ruling stands in the successor's seating message and governs this
   point. TOWN PAGES 3 CLOSED before building it. On that ruling: build (A) to (D) of the person's page on the frame of the other adding pages:
   `TownAddingPage.jsx` gains `kind === 'person'` (with the person's id) and `'new-person'`; the working copy keeps every step
   (do not step back before a pick on this page: each pick or ask is a step; `stepBackTownEdit` stays for Cancel); the lists from
   `personAttributeOptions(base, id, attribute, { part })`, an ask `{ kind: 'set-person-attribute', id, attribute, part, ask: n }`
   with n counted per attribute; the add `{ kind: 'add-person', role, institution, name? }` with `addablePersonRoles()`.
4. PICTURES: the recipe below (`npm run dev -- --mode e2e --port 5199`; a free mock maker in `settlement_mock_auth`; forge in
   fresh browser contexts, "Save to Library", `/settlements/<id>`, the bookmark's "Edit" pressed by script; the NPCs page under
   "World", `#sf-tab-npcs`).
THE RESUME PLAN OF TOWN PAGES 2, kept:
FOR A BUILDER ON ANOTHER ACCOUNT, starting alone. TOWN PAGES 2 IS CLOSED at this push (about 08:15 UTC on 2026-12-19).
1. Read TOWN PAGES 2's seating message (the town chair's; filed on `lane/town-chair-2026-12-19` beside SEAT-TOWN-PAGES-1.txt
   if the chair files it), SEAT-TOWN-PAGES-1.txt (it binds whole), the town chair's file (TC entries, newest last) and this STATE.
2. `git fetch origin lane/town-pages-2026-12-19`, stand at its tip, `npm ci` FIRST (sets the hook: `git config core.hooksPath`
   reads `.husky/_`). Push only by `git push origin HEAD:refs/heads/lane/town-pages-2026-12-19`; never force, never
   `--no-verify`, never a pull request.
3. DONE: unit 1 (the institutions' adding page) and UNIT B (its actions in the bookmark, above).
4. OPEN, IN ORDER:
   (B5) IS STRUCK WHOLE BY THE OWNER: build nothing of it.
   (0) THE CHECK ON SAVE'S INK (the twenty-third chair, 08:13 UTC): DONE AND MEASURED, nothing to change. In the browser at
   1440: at rest Save is disabled and wears the bookmark's rest ink, rgb(107, 83, 64); when a pick stands Save is enabled and
   wears rgb(74, 59, 34), the same as Cancel. The earlier picture 4 was taken before Save's state had turned; picture 4 RETAKEN
   at 1440 and 390 (`1440-4-before-save-fit`, `390-4-before-save-fit`) after the pick stood. No code changed.
   (4) THE CRISES' PAGE: RULED BY THE TWENTY-THIRD CHAIR AT 08:15 UTC, NOT BUILT ON THIS ACCOUNT.
   THE RULING: YES, AS THE TOWN CHAIR WROTE IT. For the maker alone, on the maker's own saved page, CrisisTab.jsx draws ONE plus
   mark at the top of the page, with no heading and no new line a reader sees; where the town holds no crisis the page is listed
   for the maker and draws that mark alone. CONDITIONS: "the maker's own saved page" is read by the kit's one reading and by no
   second reading; a reader's page and the preview draw exactly as today, held by a case red first (no plus mark in a reader's
   or the preview's document, with crises and without); the twenty-third chair reads the change before it merges, because it
   changes a readers' file. THE SAME RULE MEETS THE TRADE GOODS' PAGE: measured first by whoever builds it, the plus where the
   goods are listed, the same conditions.
   THE ORDER OF THE NEXT PAGES: crises; trade goods; a new person and a person's one page.
   What follows is the record of the question before the ruling.
   THE TWO FACTS: (a) the page is listed only where a crisis stands: `OutputContainer.jsx` line 568, `hasCrisisTab`; (b)
   `CrisisTab.jsx` has no page head and returns null with no crisis (line 194).
   THE TOWN CHAIR'S PROPOSAL, NOT RULED (the cure changes a file a reader's page draws, which the twenty-third chair reads
   first): for the maker alone (the kit's owner, on the maker's own saved page), CrisisTab.jsx draws ONE plus mark at the top
   of the page, with no heading and no new line a reader sees (its name read by a screen reader from the adding page's own
   heading words), and where the town holds no crisis the page is listed for the maker and draws that mark alone; a reader's
   page draws the page exactly as today, held by a case; the page's design otherwise as TOWN PAGES 1 left it (below).
   ("With Edit mode on" will read "on the maker's own saved page" when the owner's order taking "Edit" out of the bookmark
   lands on Edit mode's branch: the twenty-third chair, 07:52 UTC.), on the same frame (it hands Save and Cancel by `useHandRailActions` as the
   institutions' page does). THE OPEN QUESTION IS RULED (for striking): on the maker's own page with Edit mode on (nowhere
   else), the Crisis page is listed also where the town holds no crisis, showing its head with the plus and nothing else new;
   measure first how the page draws with no crisis (`hasCrisisTab` in OutputContainer.jsx); if it cannot be drawn without a new
   line of words or a change in a file of the readers' pages, STOP and send the facts. Its push ends the turn, with its words'
   table and its pictures' paths.
   Then trade goods, a new person, a person's one page, on the town chair's word.
5. PICTURES: the picture script is not kept in the tree; the recipe of TOWN PAGES 1 (point 5 below in its first form) holds, with: the
   Institutions page is under the "Systems" group of the row of pages; on the phone press the plus by script (`el.click()`),
   the docked row covers it for a pointer; a forced pick: any row whose `.tp-warn` says "people or more".
6. CASES to run by name after any change: `tests/ui/townPagesCrisisMark.test.jsx`, `tests/ui/townPagesChanged.test.jsx`, `tests/ui/townPagesTradeMark.test.jsx`, `tests/domain/townEdit/weightSeam.test.js`, `tests/domain/townEdit/removalHeldLines.test.js`, `tests/ui/townPagesWeightWarn.test.jsx` (TOWN PAGES 3), `tests/ui/townPagesRailActions.test.jsx`, `tests/security/townPagesOneDoor.test.jsx`,
   `tests/ui/townPagesAddMark.test.jsx`, `tests/security/houseDescReadCensus.test.js` (its total red is the parents').

THE RESUME PLAN OF TOWN PAGES 1, kept for its recipes:


FOR A BUILDER ON ANOTHER ACCOUNT, starting alone (TOWN PAGES 1 IS CLOSED at its line, at this push):
1. Read the seating message of TOWN PAGES 1 (the town chair's, session in the record; it governs), then COMMON (the four
   files on `lane/chair-2026-11-08`: twentieth, twenty-first, twenty-second, twenty-third), the town chair's file on
   `lane/town-chair-2026-12-19` (TC entries, newest last), and this STATE whole.
2. `git fetch origin lane/town-pages-2026-12-19` and stand at its tip; `npm ci` (this also sets the hooks: check `git config
   core.hooksPath` reads `.husky/_`). Push only by `git push origin HEAD:refs/heads/lane/town-pages-2026-12-19`; never
   force, never `--no-verify`, never a pull request.
3. WHERE IT STANDS: unit 1 (the institutions' adding page) is built, pushed and read by the town chair; it waits on the
   twenty-third chair's read; the owner has seen it ("The page reads true to the owner's words", 07:13 UTC). THE CRISES'
   PAGE MAY START (the same word): see its state below.
   The payload await is in the working copy (merged, push 5); the page arms nothing.
4. NEXT UNITS on the town chair's word, in order, each pushed alone with STATE and pictures, each push ending the turn:
   (2) CRISES: a plus on the Crisis page (`CrisisTab.jsx`, one line, as on the Institutions page), the same page with
   `kind="crisis"`: `crisisChoices.js`, `crisisFit.js` (`crisisReasonSentence`, `crisisForceWarning` in townFit.js), the
   change `{ kind: 'add-crisis', type }`; (3) TRADE GOODS: a plus by the Economics page's exports and imports:
   `goodFit.js :: goodChoices`, `houseGoods.js :: importChoices`, `importFit.js`, `goodReasonSentence`,
   `goodFactSentence`, `goodForceWarning`, `importReasonSentence`, `importFactSentence`, `importForceWarning`, the changes
   `add-export` / `add-import` `{ label }`; (4) A NEW PERSON: the person's one page with its bookmark (`add-person`, then
   `set-person-attribute` per attribute with `personAttributeOptions` and `PERSON_ATTRIBUTES`; `ENGINE_WORKED` shown read
   only; `NEVER_OFFERED` never offered). `TownAddingPage.jsx` holds the institution kind in `institutionChoices` and
   `take`; a new kind adds its list and its change beside it. Every new sentence goes in `src/copy/townPages.js`; never call
   an institution a house.
5. PICTURES: Playwright from the dev server (`npm run dev -- --mode e2e --port 5199`), a scratch script outside the tree:
   localStorage `settlement_mock_auth` a free maker (tier `free`), /create, "Forge a town", the bookmark's "Save to
   Library", `/settlements/<id>` (the id from `dnd_settlement_saves`), the bookmark's "Edit", the Institutions page, the plus
   (`[data-town-add="institution"]`), rows `[data-town-choice]`, the press in `.tp-act`, the panel `.tp-changes`, then
   Save. 1440 by 900 and 390 by 844, device scale 2. Nothing staged. Hide the dev "flags" control before each shot; frame
   no picture on the criminal class's rows; after Save, frame the new institution's entry.
6. CASES to run by name after any change: `tests/security/townPagesOneDoor.test.jsx`, `tests/ui/townPagesAddMark.test.jsx`,
   `tests/lint/houseDescReader.walker.test.js`, `tests/domain/display/houseNameCallers.scan.test.js` (red on the base for
   two domain files only), `tests/lint/loadingNarrationRatchet.test.js` (37 on the base; the page adds no boundary).
