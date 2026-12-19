# CENSUS 1: STATE

The census of the site's look and words that the consistency pass of Z-11 point 4 starts from (the twenty-third
chair; start file `docs/chair/2026-12-18/twenty-third/prompts/START-CENSUS-1.txt` on `lane/chair-2026-11-08` at
`754500859e6c13be42d1603cc10113b6de5ee6f8`, sha256 `6fa9684a...8332`, matched at seating). Lane
`lane/census-2026-12-19`, made at the sixteenth merge `f3ae7b029160aeb61be317c4ff56032ce4948952`. A MEASURE: no file of
the product changes on this lane (nothing under `src/`, `supabase/`, `tests/`, `e2e/`, `public/`; no gate, config,
stored copy, golden, picture or ceiling).

## WHAT STANDS

- `census.mjs`: the script. `build` (two production builds of a tree in mode e2e, into a work folder outside the
  tree), `take` (the states of `pages.mjs` at 1440 and 390, read by `collect.js` in the container's browser),
  `--part P1|P2|P3`, `--only id,id`, `--widths`.
- `collect.js`: the read of one page (every kind the start file names, with its look and its ground).
- `pages.mjs`: the states, their parts, their kind by the rule of narrow and wide, and the builders whose orders move
  them after the sixteenth merge.
- `fixes.mjs`: writes `FIXES.md`, the table of fixes, from `data/`.
- `report.mjs`: writes `CENSUS.md` (R1 to R6) and `data/<page>.json` (the whole output, one file a page).
- `CENSUS.md` and `data/`: see the push log below for which parts they hold.

## PUSH LOG

(each push's full sha is sent to the chair the moment it is pushed)

- P1 `5b1247959bc037ab6b3e337e72e24fdff11fc9fb` (the script and the census of the site's own pages): 65 pages, 152
  states at 1440 and 390, every state reached. Its data still wrote the sample settlements' names that the site's own
  pages print (the landing's and Forge's sample, the Gallery's answered listings) and one such name inside a
  component's data attribute: the source rules were tightened in P2 and P1 was taken again; nothing of a reader's
  page or of a secret was in it.
- P2 (a settlement's page as its maker and as a reader, the app's words): with P1 taken again, 72 pages, 316 states;
  the reader's report dialog at 390 not reached (R6). Pushed at `52d1f4ad6d1e2cfcca6104559c95df726b76838e`.
- P3 (Edit mode, its marks on every tab, the editing page; the Community tab's Sharing form; the preview): R1 to R6
  stand whole for P1 to P3: 74 pages, 370 states, 49,024 elements over all states (17,024 once each). THE PREVIEW AS A
  READER IS NOT REACHED in the local build: it asks the server for the reader's copy and the form shows its error line
  (taken as the state `sharing~preview-pressed`); "Exit preview" with it. Pushed at
  `ee75b5d4a021e4d4b2a8e12d3f289823100ec8cb`; the chair took it whole at 12:45 UTC.
- THE TABLE OF FIXES (the chair's word of 12:45 UTC): `FIXES.md`, written by `fixes.mjs` from `data/`. It proposes;
  nothing of the product changes; the chair rules it. Classes (i) floors 91 rows, (ii) one word 10 (2 proposed, 8 NOT
  THE LIST'S THING), (iii) case and spoken names 64, (iv) marks 48, (v) boxes and words on two kinds of control 31,
  (vi) paper 45 (all HELD); 289 rows, 114 HELD. Point 4 (the operation manifest on the Compendium) named, not fixed.
  Pushed at `158831121d1eccce6558249ed23fb9137f8300e8`.
- MERGE 17 TAKEN AND THE TABLE REWRITTEN BY THE RULING: the census run again on `e194d5ee4a664675130be0dfd1dfc492131a8cfe`
  (74 pages, 370 states; Edit mode now always on for the maker on the own saved page, the Sharing form's presses in
  the bookmark: the walk taught both); `CENSUS.md` and `data/` now hold merge 17; `FIXES.md` rewritten with each row's
  state: 286 rows; TAKEN by FIXES 1 64, by FIXES 2 47 (2 of them lines shared with (i) or (v)); HELD 62; NOT NOW 88;
  NOT A FIX 11; NO FIX PROPOSED 14. Two leaks found and closed before this push: the sign-in pages draw the landing's
  sample behind them (its rows now take the landing's rule), and a sample person's name with accented letters passed
  the word check (words are now read as any letters). The earlier pushes' data held that sample name on the sign-in
  pages; the files now pushed do not. The sha is the commit that adds this line.

## THE CHAIR'S RULING OF THE TABLE OF FIXES (12:59 UTC on 2026-12-19, by message; 158831121d1e received)

- (i) floors: the site's own pages, every row not HELD TAKEN as proposed; the sign-in dialog's two tabs stay WORDS NEW
  2's; a settlement's page (its rows): NOT NOW, kept listed for the owner's later word.
- (ii) ii-1 (a settlement's page): NOT NOW, listed; ii-2 HELD (the control is hidden; its Guide step waits with it);
  ii-3 to ii-10: NOT THE LIST'S THING, no fix.
- (iii) case and spoken names: every row not HELD on the site's own pages TAKEN; no line the owner ruled moves;
  About's machinery words join (iii).
- (iv) marks: every row not HELD TAKEN; quotes follow the form that wins (straight), FOR STRIKING; American spelling
  TAKEN.
- (v) boxes and words on two kinds of control: every row not HELD TAKEN; the two NOT A FIX rows stand.
- (vi) paper with no mask: HELD for PAPER 5's contact sheet.
- OUT stays out, by count. account-subscription and checkout-success are money pages: OUT. account-ai: its lines
  named to the chair by message first, read by the chair before any build.
- account-ai (the chair, 13:12 UTC): its three lines named and read; nothing changes; in the rebuilt FIXES.md they are
  marked OUT, with the note that line 1 states what is protected and stays as it stands.
- Point 4: the Compendium's Operations section and its A to Z entries HIDDEN by one switch, drawn only (FOR STRIKING;
  the fix list's next builder builds it); the manifest, its generator and the store's test unchanged.
- NEXT, MINE: when the chair sends merge 17's sha, run the census again on that tip (build, take P1 to P3, report) and
  rebuild FIXES.md with these rulings written into its rows, each row's state TAKEN, NOT NOW, HELD or OUT; push; send
  the counts per class; close at the line with a RESUME PLAN. A new builder builds the TAKEN rows from that table.

## FINDINGS SENT BY MESSAGE

None. The maker's page and the readers' pages the local build serves were compared at P2 (off the record): no
finding to send.

## CHOICES MADE, FOR STRIKING

- The script reads the PRODUCTION build in mode e2e (as the rebuild guard's proof tool does), not the dev server: the
  closed doors stay closed, as a visitor meets them; `window.__store` is not there, so Edit mode is entered by its own
  control (the bookmark's "Edit").
- The project pins a Playwright whose browser is not installed; the script launches the container's
  `/opt/pw-browsers/chromium` when it stands there (set `CENSUS_PINNED_BROWSER=1` to use the pinned one).
- A row that repeats on several states of one page at one width counts once in R1 to R5 (the header on every tab);
  R6 counts every state whole.
- On a settlement's page and the landing, a line that is not an app literal word for word is written only when it is
  not prose and every word of it is a word the app's own source writes; any line holding a name of a settlement's
  record (the saved one, the landing's sample, the Gallery's answered listings) is held on every page, even inside the
  app's own frame; a data attribute's value that may carry a name is not written. `census.mjs refinish --run <dir>`
  applies the rules again to a run without retaking it (it can only hold more).

## FOR THE OWNER'S SIGNING

Nothing: the census signs nothing and moves nothing.

## RESUME PLAN

For a successor on another account, holding none of this account's messages.

1. Read COMMON (`docs/chair/2026-12-14/twentieth/COMMON-TWENTIETH.md` with the twenty-first, twenty-second and
   twenty-third changes beside it) and the start file on the chair's record, then the twenty-third chair's file
   (`CHAIR-HANDOFF-TWENTY-THIRD.md`) from Z-21 on, for entries that name CENSUS.
2. `git fetch origin lane/census-2026-12-19` and stand at its tip; `npm ci`.
3. Build: `node docs/chair/2026-12-18/twenty-third/census/census.mjs build --tree . --work <scratch>/work` (about 4
   minutes; writes only the tree's own gitignored `dist/` and the work folder).
4. Take each part not yet pushed (see the push log), one heavy run at a time, in the background with its log:
   `node docs/chair/2026-12-18/twenty-third/census/census.mjs take --tree . --work <scratch>/work --out <scratch>/run --part P2`
   (a part's run merges into an earlier run's `index.json` in the same `--out`).
5. Report: `node docs/chair/2026-12-18/twenty-third/census/report.mjs --run <scratch>/run --out docs/chair/2026-12-18/twenty-third/census`
   (all parts the run holds). Read `CENSUS.md` whole for any word of a town or of a secret before committing: none may
   stand there (the start file); a finding about what a reader's page could give away goes to the chair by message
   alone.
6. Commit by explicit paths under `docs/chair/2026-12-18/twenty-third/census/`; push by
   `git push origin HEAD:refs/heads/lane/census-2026-12-19` (never forced, never --no-verify); send the chair the
   full sha with the counts.
6b. AFTER THE RULING (see THE CHAIR'S RULING above). MERGE 17 CAME at 13:46 UTC: `e194d5ee4a664675130be0dfd1dfc492131a8cfe`
   on `lane/fifth-join-2026-12-13` (its package files equal the sixteenth merge's). Build it in a worktree OUTSIDE the
   tree (`git worktree add --detach <scratch>/m17 e194d5ee4a66`, `ln -s <checkout>/node_modules <scratch>/m17/node_modules`),
   `census.mjs build --tree <scratch>/m17 --work <scratch>/work17`, take P1, P2, P3 with `--tree <scratch>/m17`, then
   `report.mjs --run <scratch>/work17/run --out docs/chair/2026-12-18/twenty-third/census` and
   `node docs/chair/2026-12-18/twenty-third/census/fixes.mjs --tree <scratch>/m17` (it now writes each row's state by
   the ruling: TAKEN by FIXES 1 for (i) and (v), by FIXES 2 for (iii) and (iv), a shared line to FIXES 2; NOT NOW for
   a settlement's page; HELD with EDIT TABS 7, CURES AFTER 16, PAPER 5, the town editor's lanes, or the words lane
   WORDS NEW 2 closed at `151d80378df4` with the line's new words; OUT). Check no town's name stands in the output,
   push, send the chair the full sha with the counts per class and per state, close.
7. When R1 to R6 stand whole for P1 to P3: one message with the path and the counts; that message ends the turn.
   DONE at P3. FIXES.md pushed after it (rebuild it from a later census by `node docs/chair/2026-12-18/twenty-third/census/fixes.mjs`). What is left is the chair's ruling of the fixes, and a run again on a later tip (the same commands;
   TOWN PAGES 4's pages join the Edit mode walk when a tip holds them; the preview needs a build with a server, or an
   answered route for the reader's copy, to be taken).
