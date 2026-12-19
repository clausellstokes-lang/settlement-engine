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
   retaken UNSTAGED and the staged ones taken out (this push).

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
  (`applyTownEditChange`, the door). Before the first change the page awaits `loadGenerationLawPayloads()` (see FINDS).
- BEFORE SAVE: the pick's name, then "What changes": Added, Changed, Removed (by the names the dossier prints; a part of
  the record by the dossier page that shows it; ties as one line) and "Left as it was" (the door's `left`, each code a line).
- SAVE: the working copy's Save (the library's writer for a saved row, then the durable write); the page closes and the
  dossier shows the saved town. CANCEL: thrown away; with a change taken it asks once (the kit's words). The site's own
  navigation asks once while a change is taken. Closing the page any other way throws the working copy away.
- REFUSALS: each code a line (`refusalLine`); a town that holds custom content shows the drafted line in place of the list.

CASES (run by name, green, again after push 3's merge): `tests/security/townPagesOneDoor.test.jsx` (1; THE GUARANTEE'S FIRST CLAUSE; red with a plant:
a direct write of the saved row in the page's Save, red "expected length 1 but got 2", taken out, sha256 of
`TownAddingPage.jsx` equal before and after, f9ee16cd...ac6), `tests/ui/townPagesAddMark.test.jsx` (6).

## FINDS (sent to the town chair)

1. THE APP'S TOWNS ARE REFUSED `custom_content_held`: the app's forge writes `customContentProvenance` on a vanilla town and
   `houseWorking.js :: holdsCustomContent` answered true for any provenance object. Sent 06:10 UTC. CURED by TOWN HOUSE 5 at
   `54f21f65` and merged here (push 3); nothing of the domain changed by me.
2. THE WORKING COPY DOES NOT ARM THE SIMULATOR'S LAZY PAYLOADS: on a saved town opened by its address, every kind threw
   `kind_failed` ("roster payload not loaded") until the page awaited `loadGenerationLawPayloads()`, as every module that
   can reach the simulator does. Cured in the page (one await); named for the domain's owner.

## CHOICES MADE, FOR STRIKING

1. The plus stands at the head of the Institutions page, beside its help mark (the owner: "somewhere appropriate").
2. No search field on the adding page (not asked); the bookmark and the filter do the finding.
3. The two `left` lines about a Regenerate (`forge_face_at_regenerate`, `larger_form_lost_at_regenerate`) print nothing: the
   control is gone (TC-9).
4. A `left` code with no drafted line prints "One more thing is left as it was." rather than nothing.
5. "Changed" names dossier pages for parts of the record (Economics, Power, Services, Defense, Viability, Settings...);
   the town editor's own counter prints nothing; ties print one line "Ties between people".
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
| {power} has no members. | - |
| {person} is still listed in a power that no longer stands. | - |
| {institution} stays and is not taken in. | "Takes in {x}." |
| The seat of government passes to a new holder in {power}. | - |
| The seat of government in {town} stands empty. | - |
| Some services are no longer offered. | - |
| Some words still name what was taken in. | - |
| {person} worked for a house that is gone. | - |
| No person was made for {institution}. | - |
| One more thing is left as it was. | - |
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

## FOR THE MERGER

- `src/components/OutputContainer.jsx`: line 66 (one lazy import added inside the line, before its comment), line 75 (one
  import added inside the line), line 245 (the page's state, the door's value and the open kind, inside the line), lines
  940 and 941 to 942 (the search row and the row of pages wrapped in `!addingKind &&`), line 1038 (the tab's place: the
  adding page, else the tab inside the door's provider).
- `src/components/new/tabs/InstitutionsTab.jsx`: the head line (`lk-houses-head`, the plus after the help mark) and one
  import line at the end of the file.
- Every other file is new and mine: `src/copy/townPages.js`, `src/components/townPages/` (AddMark.jsx, townPagesOpen.js,
  TownAddingPage.jsx, townPages.css), the two case files, this STATE.

## PICTURES (from my own dev copy, a free mock maker; NOT STAGED, taken after the merge of push 3)

`docs/chair/2026-12-19/town-chair/town-pages/pictures/`, at 1440 by 900 and 390 by 844, twice the pixels, the dev server
(`--mode e2e`), a town forged and saved in the browser as the app does it: `1-plus` (the plus at the Institutions page's
head), `2-at-rest`, `3-pick-fits` (a row opened, its "Add"), `4-before-save-fit`, `5-forced-warning` (Gambling halls in a
town: its reason, the warning, "Add anyway"), `6-before-save-forced`, `7-after-save` (the Institutions page holding the
forced house). The "flags" chip is the dev server's own.

## RESUME PLAN

1. Read the seating message (the town chair's), COMMON (four files), this STATE. Fetch the branch; `npm ci`; check
   `git config core.hooksPath` reads `.husky/_` (else `npx husky`).
2. NEXT UNITS, in order, each pushed alone with STATE, each push ending the turn: (2) CRISES: a plus on the Crisis page,
   the same page with `kind="crisis"`: `crisisChoices`, `crisisFit` (`crisisReasonSentence`, `crisisForceWarning`), the
   change `{ kind: 'add-crisis', type }`; (3) TRADE GOODS: a plus on the Economics page's exports and imports: `goodChoices`
   (goodFit.js), `importChoices`/`importFit` (houseGoods.js), `goodReasonSentence`, `goodFactSentence`, `goodForceWarning`,
   `importReasonSentence`, `importFactSentence`, `importForceWarning`, the changes `add-export` / `add-import` `{ label }`;
   (4) A NEW PERSON: the person's one page with its bookmark (`add-person`, then `set-person-attribute` per attribute with
   `personAttributeOptions`, `PERSON_ATTRIBUTES`; `ENGINE_WORKED` read-only; `NEVER_OFFERED` never offered).
   `TownAddingPage.jsx` holds the institution kind; a new kind adds its list and its change beside it (or a file of its own
   beside it, lazy).
3. Pictures: `scripts` were scratch (`shots.cjs`, Playwright on the dev server `npm run dev -- --mode e2e`): forge on
   /create with `settlement_mock_auth` tier free, Save to Library, open `/settlements/<id>`, the bookmark's "Edit", the
   Institutions page, the plus. Nothing staged.
