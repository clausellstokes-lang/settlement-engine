# DOORS CHECK 3: STATE

`git rev-parse HEAD` at seating: 753e6cd6d88605b41055368cfd0058d15215d662 (the tip of `lane/doors-cures-2026-12-08`). Branch
`lane/doors-check-3-2026-12-08`. The lane's base: `git merge-base HEAD origin/lane/fourth-join-2026-12-06` =
42626583b7535db1098c9b16f2c7da27aa54f4ef. The sixth guarantee is read on the join at abf124ea21 (detached worktree outside
the checkout). No pull request. This file says what is guaranteed and whether it stands; the particulars go to the chair
by message.

| guarantee | word |
|---|---|
| 1. both share doors closed: a link's page asks for nothing of a shared map or campaign | DC3 STANDS |
| 6. on the join, custom content closed: a town shows only what its own record holds | DC3 STANDS (part read by execution, part in code; below) |
| 2. custom content closed: no workshop stage starts or prices the compile | NOT READ (by execution; below) |
| 3. custom content closed: an account import makes no custom content and says so | NOT READ |
| 4. a closed door's page asks for nothing behind it; the custom content tile prints no count | NOT READ |
| 5. nothing else moved | NOT READ |

The order of reading was 1, 6, 2; this seat stopped at its token line before 3, 4 and 5.

## METHOD

A stub-configured build of the tip (`VITE_SUPABASE_URL=https://mock.supabase.co`, exit 0, 313 documents) served by
`vite preview`; dev servers of the tip and the base (`--mode e2e`, the same stub configuration); a recording double of
every backend request (`tools/lib.cjs`, the first doors reader's, copied whole); identities visitor, free, Cartographer
and admin; widths 1440 and 390. Doors opened only by the tests' own opener (`e2e/support/openDoors.js`) on a dev server,
never in a build. Own fixtures; nothing written to any product data.

## 1. THE SHARE LINK: DC3 STANDS

Five kinds of link (a settlement's public link, a settlement's party link, a dead link, a map's party link, a campaign's
party link), four identities, two widths: 40 cells a run. Runs: the tip's build with both doors closed, in the path form
(40) and the query form (40); the tip's and the base's dev servers in each of four door states (8 runs, 320 cells).
- Both closed, the build: in all 80 cells no request for the share; a map's and a campaign's link and a dead link print the
  ruled sentence and draw no door's panel; the two settlement links open their dossiers. The tip's dev server equals the
  build cell for cell (40 of 40).
- Base, both closed: the find reproduced (the share asked for on the three kinds that miss).
- Share maps open, share campaign open, both open: the tip equals the base cell for cell, 40 of 40 in each (120 of 120),
  requests and what shows.
- The ruling's choice for a dead link: judged sound. The ruled sentence is true of every link that reaches it; the base's
  line would be false of a map's or a campaign's link, and a door's panel would be false of a dead one.

## 6. THE JOIN: DC3 STANDS (PART READ)

By execution through the real store and the real readers (`tools/g6.dc3.harness.jsx`, jsdom, copied into a tree for
one run and removed): towns made by the store's own generation at three seeds and tiers, with no library and with a
library holding one custom tradition, and a town whose own record holds that tradition (its lit mirror set from the
shown set while the tradition was in the library); on the join closed and opened, and on the base closed and opened.
- Read by execution on the Traditions tab, the session mode and the dossier's search bar: with the door closed on the
  join the library's tradition shows on none of them; the base closed shows it (the find reproduced). Opened, the join
  equals the base, 45 of 45 reads. The town whose record holds the tradition shows the same with the door closed as
  opened and as on the base, 15 of 15.
- NOT READ by execution: a draft's PDF export (the harness's export arm did not run), the dossier's voices, the
  Library card's export, the saved town's export, and the search results (the harness's query was echoed, no measure).
  Read in code: all eight sites read the library's traditions through the one selector, and no other read of the
  library's traditions is in `src/` outside the closed page's own files.
- The readers' register: DRAW 6 to 7, DISPLAY 9 to 2, CLOSED 16, MEASURED 9. Its classes read right; one site of the
  eight was never seen by the register's pattern (its own STATE says so) and is cured with the rest.

## 2. THE WORKSHOP: NOT READ

The browser runs (`tools/g2.cjs`; the tip's build closed, the tip's and the base's dev servers opened, the base closed;
eight cells each) reached the Surveyor's door only as Cartographer and admin, as the gate reads, but not the workshop
in any state, so no stage was pressed. Read in code: two stages compile or price custom content (Content and Corpus);
both take the custom content door at the tip. Not a verdict.

## TOOLS

Committed under `tools/`: `lib.cjs`, `g1.cjs`, `g1sum.cjs`, `g2.cjs`, `g3.cjs` and `g3make.dc3.harness.js` (written, not
run), `g6.dc3.harness.jsx`. In scratch: the batch scripts and a summariser for the sixth guarantee.

## TO RESUME

Servers: in the checkout `VITE_SUPABASE_URL=https://mock.supabase.co VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e npm run build`,
then `npx vite preview --port 4173`; dev servers `npx vite --mode e2e --port 5174` (tip) and `--port 5175` (base worktree),
the same environment with `VITE_E2E_LOCAL_DATA=false`; `PW_CHROMIUM=/opt/pw-browsers/chromium`. Then: guarantee 2 with
a route into the workshop that opens it; guarantee 3 by `g3make` (copied into `tests/store/`, `DC3_DIR` set) and
`node tools/g3.cjs <server> <none|custom-content> <dir> <out>`; guarantee 4; guarantee 5 (the door tables' tests and
`tests/components/doorSites.walker.test.js` by name, base beside tip, and one plant each).
