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
| {person} still works for an institution that is gone. (was "worked for a house", then "worked for an institution") | - |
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

## THE CRISES' PAGE: NOT BEGUN (TOWN PAGES 1 closed at its line before starting it; the town chair's word of 07:13 UTC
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

## RESUME PLAN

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
