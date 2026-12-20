# CENSUS 2: STATE (merge 21 taken; the table rebuilt)

The census of the site's look and words, taken again by the same commands (the twenty-fourth chair's seating of
2026-12-20, 02:42 UTC; start file `START-SUCCESSOR.txt` sha256 `53f5e946...47f2` matched; the lane stood at
`46e94ce556223b12da93b9c1a4da7dac0877f952` at seating, equal to the expected tip). It succeeds CENSUS 1, which closed
owing nothing. A MEASURE: no file of the product changes on this lane (nothing under `src/`, `supabase/`, `tests/`,
`e2e/`, `public/`; no gate, config, stored copy, golden, picture or ceiling). No merge is made on this lane; a tip is
built in a worktree outside the tree.

## WHAT STANDS

- `census.mjs` (build, take, refinish), `collect.js`, `pages.mjs` (the states), `report.mjs` (CENSUS.md R1 to R6 and
  `data/`), `fixes.mjs` (FIXES.md), and NEW `rules.mjs` (the owner's rules since CENSUS 1, shared by the report and the
  table so that the two cannot differ).
- `CENSUS.md` and `data/` hold MERGE 21: `c8a56b8eba371f1ec128360069815f864297a644` on `lane/fifth-join-2026-12-13`,
  built in a worktree outside the tree (two production builds in mode e2e), taken in parts P1, P2, P3: 82 page files, 401
  states, 50,884 elements over all states, at 1440 and 390. `FIXES.md` is the table rebuilt, every row with one state.

## STEP 1: THE WALK'S NEW STATES (taught before the take)

The router (`src/lib/routes.js`, 35 paths) was compared with `pages.mjs`: every path is in the walk but eight, each a
REDIRECT with no frame of its own (`/about`, `/how-to`, `/covenant`, `/bounty`, `/compare`, `/compare/chatgpt`,
`/compare/worldographer`, `/compare/kanka`; with the alias `/create`): named unreached in `pages.mjs`. ADDED, each a state
at 1440 and 390 unless said:
- (a) the dossier's search: `saved-search` (a query that finds, the results' region showing with results listed: the
  walk tries common words until a result stands), `saved-search-none` (a query that finds nothing), `draft-search` (the
  same on a new town, not saved).
- (b) the dark bar on the maker's own saved page and on a new town not yet saved: states `saved` and `draft` /
  `draft-member` already read the bar on every tab (its rows stand in `.lk-db`); R6 and class (vii) read it.
- (c) a phone's docked "Jump to" row with the page scrolled: `saved-docked` (390 alone, the wheel moved 1400 px).
- (d) the sign-in pop-up, each of its tabs: `auth-modal` (as it opens), `auth-modal~create-account`,
  `auth-modal~forgot` (the forgotten-password step); the tabs are buttons, not ARIA tabs.
- (e) the forging screen: `forge-forging` (the screen `[data-wash="forging"]` read while a town is forged).
- (f) every dialog, sheet and menu that a page's own control opens: `forge-chrome`, `library-chrome` and `saved-openers`
  (the opener walk now reads the whole page and the bar, not `#main-content` alone: `openersRoot`, `openersMax`).
STAYS UNREACHED, each with its reason in `index.json` and R6: the report dialog on a reader's page at 390 (the control is
not pressable there); the preview as a reader and its "Exit preview" (the preview asks the server for a reader's copy:
the local build has none; taken as the state `sharing~preview-pressed`); the purchase dialog (every purchase control is
closed); the Admin panel (staff only); the session-evicted and campaign-sync banners (a server's word); the closed doors'
pages behind their doors; the town editor's adding pages (on the town lanes, not in merge 21); every Compendium entry but
one (counted); the eight redirects above.

## THE RULES, AND WHERE EACH STANDS IN THE SCRIPTS

- (N1) British spelling for every printed word: `rules.mjs` `americanIn` / `toBritish` (the -ize forms kept); `report.mjs`
  R4 (e) lists American forms as rows; `fixes.mjs` class (iv) "An American spelling printed". A stored word is never a
  row; the fix names the print step.
- (N2) The curly form: `rules.mjs` `hasStraight` / `toCurly`; R4 (d); class (iv) "A straight quote or apostrophe".
- (N3) A settlement's page is in for the app's own words (class (i) to (v) rows on it are PROPOSED, not NOT NOW); the
  town's own prose is counted and never listed (the source rules of `census.mjs`). The old NOT NOW rows are PROPOSED
  again.
- (N4) A row whose places are all at 390 says "PHONE'S ALONE: the fix touches the phone's width alone".
- (N5) New class (vii) and class (v)/(vi): every ink blot's outline (all 774 blots read wear their own), no blot in the
  bookmark (0 of the bookmark's controls), no straight paper edge (class vi), the sign-in pop-up's boxes NOT A FIX, the
  dark bar (the take reads its text rows, not its padding), the chosen main tab's own box (the row's rule under it is not
  an element the census reads: the lane's case holds it).
- (N6) A second search field in the dossier: found by component (`lk-services-search`, `lk-people-search`), HELD for
  SEARCH 2.

## THE TABLE (FIXES.md)

225 rows now. By state: STILL THERE 30, PROPOSED 76, HELD 70, NOT A FIX 16, NO FIX PROPOSED 33. CURED (old rows the take no
longer measures): 100, of which taken by FIXES 1 31, by FIXES 2 24, marked otherwise in the old table 45; 30 more old
rows are not counted as cured because their element still stands and this take's OUT rules no longer list it (the
landing drawn behind the sign-in pages; the legal, money, sign-in and account WORDS; the Compendium's listing rows).
THREE PROVED per class by reading the page's own element (named in each CURED section): (i) i-3, i-16, i-17; (ii) none
cured; (iii) iii-1, iii-4, iii-10; (iv) iv-35, iv-40, iv-41; (v) v-3, v-5, v-15; (vi) vi-3, vi-11, vi-16; (vii) new, none
cured. The second table (surface by surface) and the files that two surfaces touch stand at the foot.
HELD reads each open lane's changed files by `git diff --name-only c8a56b8eba37...origin/<lane>` (three dots: a lane
that has not joined merge 21 is read against its own merge base, so a file it has not changed is not held by it).

## CHOICES MADE, FOR STRIKING

- The landing: the 02:42 UTC list of OUT does not name it, but the owner ruled its strict form (T-49 point 6). Kept OUT
  (words and look), counted; a question to the chair.
- The sign-in pages draw the landing's sample behind them: those rows are the landing's and stand OUT.
- A STILL THERE row whose file an open lane has also changed counts as STILL THERE (the earlier take's miss is the
  fact), the lane named in its state.
- Spoken names whose printed and spoken words say different things are NO FIX PROPOSED with the question (the rule
  cannot settle them). A spoken name and a hover note are lines a person hears or reads: they take the curly form (N2).
- The files a row names are found by its nearest class or data attribute (or, for the marks, the literal that prints
  the line): read them as a map for cutting seats, not as a diff.
- The dark bar is measured by its text rows (48 to 53 px at 1440, 44 to 79 at 390); the bar's own box stands taller
  (the chair measured 86). "Raw" is still printed in it on merge 21.
- Page titles of the tab are lines a person reads and are in the marks.

## CENSUS 2, THE SECOND TAKE (the chair's word of 21:07 UTC on 2026-12-20, after the owner's "get started on the wording pass")

- THE TIP TAKEN: `1658498e0d2da085bc1149a57f785071ed2b4f67` on `lane/fifth-join-2026-12-13` (it holds today's last merge `423a5ad8`, which holds the town merge `9ba59548` and merge 21): the tip the chair named, read by name at the start; no newer one had been pushed. Built in a worktree outside the tree. 389 states, 83 page files, 52,267 elements. `CENSUS.md` and `data/` now hold this take. FIXES.md compares with the table of `965b3c18c5` (the old table, `--old`).
- THE WALK GAINED: `edit-town` (a saved town of the maker's in Edit mode: the four adding pages `institution`, `person`, `crisis`, `trade` reached by the bookmark's `[data-town-add]` action, each read again with a choice picked, and a person's page by the quill of the People page). At 390 the adding actions are not drawn (a phone draws none) and Edit mode is not entered (no "Edit" in the bookmark): both named unreached. The dossier's search with results (`saved-search`, `draft-search`) stands from the first take. WHAT A CONTAINER CANNOT RENDER IS READ FROM THE COPY'S SOURCE (the report dialog at 390, the session-evicted and campaign-sync banners, the purchase dialog whose words are OUT): `fixes.mjs` reads their string literals and counts them (section "Lines read from the copy's source"). Not reached and not read: the preview as a reader; Forge Basic at 390 (its control did not answer: the script failed); the closed doors' pages; the redirects; Admin (OUT, counted).
- THE RULES TAUGHT BEFORE THE TABLE: (N7) rows of every pop-up, sheet, drawer or menu but the sign-in's, and the made town's bookmark Actions (Edit, Start over, Forge again, How it was made), carry `#popup` in their places and are HELD for POP-UPS (`isPopup`, `fixes.mjs`); (N8) class (viii), a hint or an instruction that names a control or an act of the hand is PROPOSED to be cut, any other hint is NO FIX PROPOSED with the question; (N9) class (ix), a search field without the form "Search this <thing>, e.g. <example>" (a field whose words are held is read by its component and the literal in the source); (N10) class (x), every control and line of the editing pages and the bookmark's Edit at 390, the phone's alone; (N11) no fix adds a line (the fixes cut, shorten or reword; the one addition is N9's example text, which the owner ordered); (N12) held for POWER LAW through its files. The chair's rulings of 03:37 UTC on the rows with no fix proposed are in `ruling()` of `fixes.mjs`, each marked "the twenty-fourth chair's ruling of 2026-12-20".
- OPEN LANES READ BY NAME (three dots against the take): editor-out, fixes-2 (spelling), town-second, pop-ups, power-law, income-shares, cures-after, name-forms-build; `names-1-2026-12-20` did not exist; the fifth-join lane is equal to the take.
- A LEAK FOUND AND CLOSED BEFORE THE COMMIT: the Library's search field prints the first saved settlement's name in its placeholder ("e.g. <the name>"); the script held a placeholder or a spoken name only on a settlement's page. It now holds any such property that carries a name of a record, on every page (`census.mjs` `finish`). No file pushed holds the name. (Nothing a reader's page withholds was involved.)
- NEW FILE: `OWNER-SHEET.md`, the PROPOSED and STILL THERE rows that are neither HELD nor OUT, grouped by page, one short line each.
- RESUME PLAN (replaces the earlier one's steps 3 to 6 where they differ): worktree of the new tip, `npm ci` inside it, the `node_modules` link from the checkout; `census.mjs build`, `take` for P1, P2, P3 (about 9 minutes in all), `refinish`, `report.mjs`, `fixes.mjs --tree <worktree> --base <the tip's first 12 characters> --old <the sha of the last pushed table>`; check no word of a town or a secret stands in `data/`, CENSUS.md, FIXES.md or OWNER-SHEET.md (the sample record's names, the Gallery stub's names, and every property a name could ride in: placeholder, label, hint, alt); commit by explicit paths; push; send the chair the full sha.

## CENSUS 2, THE THIRD TAKE (the chair's word of 21:39 UTC on 2026-12-20)

- TIP TAKEN: `2f669b080f5314cfabc5b0c053f389409bec07a0` on `lane/fifth-join-2026-12-13` (merge 21 of the day, FIFTH JOIN 20's), named by the chair. 387 states, 83 page files. FIXES.md compares with the table of `2d319fe797`; `OWNER-SHEET.md` is v2 (marks applied, what changed since take 2 at its top).
- THE TOOL FIXED: (1) a text of the dark bar is read on its true ground `#1B1408` (`.lk-db`, `--dark-bar-paint`, `--lk-db-ground`), not on the paper (`DARK_BAR` in `fixes.mjs`: a general fix of the ground for other painted grounds is still to build: `collect.js` reads the nearest opaque background by computed style and cannot see a gradient or a variable-painted layer); (2) the example text of N9 applies to search inputs only (a select or a textarea is none); (3) every read-aloud proposal is one whole label.
- THE CHAIR'S MARKS (each in the table's state with its reason): the black band's brown rows dropped; the map loading screen HELD (true ground to measure first); the phone's [x] rows HELD; the sign-in buttons' boxes NOT A FIX; three read-aloud rows rewritten; the Guide's two lines and the three names kept, no row; two non-search fields dropped; "Exit customisation" added.
- A FINDING ABOUT REACH: the walk does not reach the editor or Edit mode at 390 by 844. It opens the maker's saved page by its route (`/settlements/proof-save-1`, signed in by the mock) and looks for the bookmark's "Edit" (in its menu at a phone); none stands there, so `edit@390` is the saved page with Edit mode NOT entered and `edit-town@390` finds no adding action. The [x] rows are the saved page's own controls and lines at 390.

## FINDINGS SENT BY MESSAGE

None. (The forging screen prints the new town's name; it is held as a town's word, not written.)

## FOR THE OWNER'S SIGNING

Nothing: the census signs nothing and moves nothing.

## PUSH LOG

- This push: the script taught (rules, the walk's new states), merge 21 taken (`CENSUS.md`, `data/`), `FIXES.md`
  rebuilt, this STATE. The sha is the commit that adds this file.

## RESUME PLAN

For a successor on another account, holding none of this account's messages. NEXT, EACH ON THE CHAIR'S WORD: the take on
the town merge's tip (the town editor's pages, its adding pages and a person's page join the Edit mode walk), then the
take on the later merge's tip; after each, the table rebuilt, the counts sent, the turn ended.
1. Read COMMON (`docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md` with the twenty-first, -second, -third and
   -fourth files beside it), the start file, this STATE, and the chair's file
   (`docs/chair/2026-12-19/twenty-fourth/CHAIR-HANDOFF-TWENTY-FOURTH.md`, AA-1 and after).
2. `git fetch --unshallow origin` if the clone is shallow (a merge base is read by three dots). Fetch the nine open lanes
   by name (`git fetch origin +refs/heads/lane/<x>:refs/remotes/origin/lane/<x>`): town-house-2026-12-18,
   town-pages-2026-12-19, town-weight-2026-12-18, edit-tabs-2026-12-18, cures-after-2026-12-17, search-words-2026-12-19,
   fixes-2-2026-12-19, fixes-2026-12-19, paper-2026-12-19 (the list changes: take it from the chair's word).
3. A worktree OUTSIDE the tree: `git worktree add --detach <scratch>/mNN <sha>`; `npm ci` INSIDE it; `ln -s
   <scratch>/mNN/node_modules <checkout>/node_modules` (the scripts import the browser driver from their own place;
   `echo node_modules >> .git/info/exclude`).
4. `node docs/chair/2026-12-18/twenty-third/census/census.mjs build --tree <scratch>/mNN --work <scratch>/workNN`; then
   for P in P1 P2 P3: `... take --tree <scratch>/mNN --work <scratch>/workNN --out <scratch>/runNN --part $P` (one heavy
   run at a time, in the background, with a log; about three minutes each).
5. `node .../census.mjs refinish --tree <scratch>/mNN --run <scratch>/runNN` (applies the source rules again),
   `node .../report.mjs --run <scratch>/runNN --out docs/chair/2026-12-18/twenty-third/census`, then
   `node .../fixes.mjs --tree <scratch>/mNN --base <the merge sha> --old <this lane's sha that holds the table to compare
   with>` (default `--old` is the merge 17 table; class (vii) rows carry no stable key and are not compared).
6. BEFORE THE COMMIT: read `CENSUS.md` and search `data/` and `FIXES.md` for any word of a town or of a secret (the
   sample record's names, the Gallery stub's names, the name a new forge prints): none may stand there. A finding about
   what a reader's page could give away goes to the chair by message alone.
7. Commit by explicit paths under `docs/chair/2026-12-18/twenty-third/census/`; `git push origin
   HEAD:refs/heads/lane/census-2026-12-19` from the repository's own checkout (no pull request, never forced, never
   `--no-verify`); never write a file in the tree while the hook runs; send the chair the full sha.
