# DOORS CHECK 6: STATE

`git rev-parse HEAD` at seating: d31c879a84c60e2d470532c30ab9e3ba5d3b640e (DOORS 23 BUILT: the tip of `lane/doors-cures-2026-12-08`,
the cures' lane with the fourth join merged at d46359dd0, the join then at 36da4bddd5). Branch `lane/doors-check-6-2026-12-08`.
The lane's base for the cures: `git merge-base 753e6cd6d8 36da4bddd5` (the lane before DOORS 23's merge, against the join
before it) = 42626583b7535db1098c9b16f2c7da27aa54f4ef, the tree used as "the base" below. No pull request. No source and no
test changed. This file says what the release guarantees and whether each guarantee stands; the particulars went to the
chair by message.

| reading | guarantee | word |
|---|---|---|
| A | with nothing open, the DM Screen names neither the auspices nor the letter while the Realm is closed, and its empty line is the same line with the Realm closed and opened; with the Realm closed, "Session prep" and the three panels behind it are not shown; opened, the lane equals the join | DC6 STANDS (the chair's ruling stands) |
| B | while custom content is closed, an account import makes no custom content and says so plainly (the pack road, with a pack the product writes) | DC6 STANDS (one finding of the base's own on the opened road, outside the guarantee, by message) |
| C | on the join, while custom content is closed, a town shows only what its own record holds (the dossier's voices) | DC6 STANDS |

The order of reading was A, B, C. Every reading was finished.

## METHOD

The first readers' method and their tools used in place from the fourth reader's worktree (`doors-check-3/tools/lib.cjs`, the
recording double; `g3make.dc3.harness.js`, the three exports): a stub-configured build of the tip
(`VITE_SUPABASE_URL=https://mock.supabase.co`, exit 0, 311 route documents) served by `vite preview`; dev servers (`--mode
e2e`, the same stub configuration, `VITE_E2E_LOCAL_DATA=false`) of the tip, the join at 36da4bddd5, the base at 42626583b7
and the lane before the merge at 753e6cd6d8, each a detached worktree outside the checkout; every backend request recorded
and answered by the double, no live host reached; identities visitor, free, Cartographer and admin; widths 1440 and 390.
Doors opened only by the tests' own opener (`e2e/support/openDoors.js` in the browser, `tests/helpers/openDoors.js` in
jsdom) on a dev server or in a test process, never in a build. Own fixtures (one settlement, one custom institution, one
custom tradition); towns made by the product's own generation; nothing written to any product data. Every harness was
copied into a scratch worktree outside the checkout for one process and removed; every plant was made in that worktree and
taken out, sha256 restored equal.

## A. THE DM SCREEN'S RESOLUTION

(1) THE MERGE AGAINST GIT'S OWN MERGE. `git merge-tree --write-tree` of the merge commit's two parents (753e6cd6d8 and
36da4bddd5; their merge base 42626583b7) gives a tree that differs from the merge commit's tree in exactly three files,
by deletions only: `src/components/screen/DmScreen.jsx` 17 lines, `src/store/settlementContentRuntime.js` 3,
`tests/lint/presumedThings.widened.register.json` 12 (32 deletions, 0 insertions). The four files git merged by itself
are byte-identical in both. File by file:
- `settlementContentRuntime.js`: the conflict's markers and the lane's empty side deleted; the merged file is the join's
  byte for byte.
- `presumedThings.widened.register.json`: the lane's two rows and the markers deleted; the merged file is the join's byte
  for byte.
- `DmScreen.jsx`: the lane's side of the two conflicts (the four constants and their comments; the subtitle's line) and
  the markers deleted, and one line git had merged by itself outside the conflicts (the lane's in-component split, which
  named a constant the resolution removes). The merged file differs from the join's only by the door (the registry's
  import, the switch read once, the three withheld panels: 12 lines in, 5 out).
- The commit after the merge (d31c879a) touches none of the three.

(2) THE PAGE BY EXECUTION. Four identities, two widths, at `/screen`: nothing open, then a town made by the product's
own generator and opened by in-app navigation, read on the DM face and the Player face. States: the tip's build
(the Realm closed), the tip's dev server closed and opened, the join's dev server closed and opened, and the lane before
the merge (its two variants) closed and opened: 7 states, 56 contexts, 168 page reads, no page error, no off-origin request,
no horizontal overflow.
- With nothing open, every word the DM Screen prints is the same in every identity, width and state of the tip: its
  title, the two faces' switch, the card's title and the empty line. It names neither the auspices nor the letter, with
  the Realm closed and opened; there is no eyebrow and no subtitle; the one link goes to the Library. No door and no mark
  is drawn, and the page asks the backend for nothing of its own (the shell's sign-in reads are the same on the tip, the
  build and the join).
- With a town open and the Realm closed: the dossier and the Session Ledger on the DM face, the dossier on the Player
  face; "Session prep" and the three panels behind it are not shown. Opened: "Session prep", the Auspice and the temper
  picker return on the DM face and the empty "Session prep" frame on the Player face, as on the join. The controls are
  the same five in both states.
- The build equals the tip's dev server, closed, on every face. Opened, the tip equals the join's own tree on every
  face (the join, which has no door on this page, reads the same closed as opened).
- The lane before the merge, closed, kept the letter and the auspices out of its eyebrow, subtitle and empty line by
  its variants; the tip's page carries no subtitle or eyebrow and its one line names neither, in every state.

(3) THE RE-CAST ARM (`tests/components/doorsCuresCensusRows.test.jsx`, 8 rows). Run by name in a scratch worktree at
the tip: 8 of 8. One plant for each row, each made in that worktree and taken out (sha256 of both planted files restored
equal every time): each plant reds its own row and no other, 8 of 8. The arm holds the guarantee it states. Asked
whether it still holds what the two spent arms held: in part; the answer and its particulars went to the chair by
message (two further plants, both green, are not findings: the tree holds neither form).

(4) NOTHING ELSE MOVED. By name at the tip: `tests/components/doorSites.walker.test.js` 4 of 4,
`tests/lint/presumedThings.walker.test.js` 43 of 43, `tests/store/customContentReaders.walker.test.js` 5 of 5 (exit 0);
the register's door `node scripts/presumed-things-door.mjs --check` exit 0 (fresh 0, stale 0, banked 4636). The doors'
tables counted by the walker's own scan in three trees, beside DOORS 23's: the lane before the merge 12, 15, 12, 12 = 51
rows and 46 asking files; the join alone 11, 15, 10, 11 = 47 and 43; the tip 12, 15, 11, 12 = 50 and 46. The tip's list
of asking files equals the lane's; the join's lacks exactly the lane's three. The one row gone is the join's own act.
All equal to DOORS 23's figures.

THE RULING JUDGED: it stands. Nothing behind the closed Realm is named, reachable or drawn on the DM Screen as it now
stands that the lane's variants kept out: the variants kept the letter and the auspices out of the page's head and
empty line, and the join's words carry no head line and an empty line that names neither; with a town open and the
Realm closed the page shows what the lane's showed (the dossier and the ledger) and nothing more. The whole page's words
with nothing open (the shell's header, navigation and footer with the screen's own) were read on the build at both
widths: the screen adds no Realm word to the shell's.

## B. THE PACK ROAD

THE PACK. The product writes a pack a person can save from the Compendium's custom content page: its Export control calls
the pack writer (`buildContentPack` in `src/lib/contentPacks.js`) over the account's library and downloads the result. On
the tip's dev server with custom content opened by the opener, that writer was called on the page from this reader's
own fixture (one custom institution), as the control calls it: a strict pack of the current format. The product's parser
accepts it with the door open (admitted, no warning; one entry prepared, none rejected), and the page's own Import control
reviews it as one validated entry. The older account export (the version before the archive) carrying that pack, with
one settlement of this reader's, is the pack road's file; the third reader's writer gave the other three exports (no
archive; an empty archive from the export's own writer; an archive that holds custom content).

THE IMPORT, free and Cartographer, four exports, 1440: 8 cells a state; the tip's build closed, the tip's dev server
closed and opened, the base closed and opened, the join closed and opened (7 states, 56 cells; each state read twice,
the second pass reading every printed line, preview and result, word for word). Every request recorded by the double.
- Closed on the tip (build and dev, 16 cells): no request reaches any custom content table or function; the only writes
  are the settlements of the three exports that import. The export with no archive and the one with an empty archive
  import their settlement with no notice. The export whose archive holds custom content writes nothing and prints the
  ruled sentence followed by the base's own "No dependent settlements or campaigns were imported." The pack's file writes
  its settlement, and the ruled sentence sits in the result's notices. No line names the paid tier. The build equals the
  dev server, 8 of 8.
- Opened: the tip equals the join, 8 of 8, and equals the base, 8 of 8, in what is written, what is asked of the custom
  content tables and what the result prints (the only difference is the section's introduction, the join's words). The
  base closed equals the base opened (the find reproduced: the door does nothing for the base's import).
- The tree used for "the base": 42626583b7, confirmed as `git merge-base 753e6cd6d8 36da4bddd5`.
- One finding of the base's own, on the opened road and outside the guarantee, went to the chair by message.

## C. THE DOSSIER'S VOICES

BY CODE (read whole: `src/domain/voices/voicePlan.js`, `src/domain/voices/cardsOf.js`, `src/lib/customContentDraw.js`,
`src/domain/traditions/customFounding.js`, `src/domain/traditions/shownTraditions.js`, `src/components/primitives/CardVoice.jsx`).
A voice plan CAN carry a tradition. Every tradition the town shows is a card of the plan's Traditions tab, keyed
`tradition:<id>`: the record's own id where the record holds its traditions (its lit mirror), else the motif's element
and act. The library's traditions join the shown set only where the record holds no mirror, and reach the plan only
through the voices' provider, which reads the one selector; while custom content is closed the selector gives none. A
tradition's card speaks when it has a pool (its act is one of the six rite acts, or the town has a crisis), wins its
draw under the tab's odds and cap (or is tried by the page's floor), and finds a lawful speaker with a line still free
on the page; every tradition pool has lines anyone may say.

BY EXECUTION. A search over 36 towns made by the store's own generation (three tiers, twelve seeds each; the door opened,
a library holding one custom tradition of this reader's) found the plan quoting a tradition card in 32 towns and the
library tradition's own card in 7 (in 9 where the record holds it). Two seeds were then read one cell a process, in the
third reader's way: the town made with the door closed, without a library and with one, in separate processes; a town
whose own record holds the tradition, read with the library absent and present; the door opened; the join (the tip)
beside the base: 8 processes a seed, the plan read through the tree's own selector and the Traditions tab rendered
inside the voices' provider with its quotes awaited.
16 processes, every exit 0; one town fingerprint per seed across all 8 of its processes, so the without and with
comparison is evidence.
- On the join with the door closed, the selector gives no tradition, and the town made with the library equals the town
  made without it, plan and tab: the library's tradition is on neither, and no quote of it shows (both seeds).
- On the base closed the library's tradition shows on the Traditions tab and its card's quote shows under it (the find
  reproduced in the voices, both seeds). Opened, the join equals the base, with and without the library (both seeds).
- The town whose own record holds the tradition reads the same in every tree, state and library: 1 distinct read of 8
  for each seed (on the first seed its card's quote shows; on the second its card is not drawn, the same everywhere).
- The voices are read by execution; with the third and fourth readers', the eight sites of the selector are read by
  execution.

## TOOLS

Committed under `tools/` (they show no step of a finding): `dm.cjs` (the DM Screen driver), `shell.cjs` (the whole page's
words), `aggDm.cjs` (its summariser), `countDoorSites.mjs` (the doors' tables and asking files by the walker's own scan),
`aggImport.cjs` (the import runs' summariser), `voicesSearch.harness.jsx` and `voicesCell.harness.jsx` (the voices'
harnesses, copied into a scratch tree as a `.test.jsx` for one process and removed), `aggVoices.cjs`. They read the
third reader's recording double in place. In scratch, not committed: the plants and their runner, the pack's maker and
the import driver, and the batch scripts (they carry the forms and the roads, which went to the chair by message).

## TO RESUME

Worktrees outside the checkout (detached): `../join` 36da4bddd5, `../base` 42626583b7, `../lane` 753e6cd6d8, `../plant` the
tip (plants and harnesses, always restored), `../dc4` the fourth reader's tools; `node_modules` linked from the checkout
(`npm ci`, the lockfile equal in all trees). Servers: the build `vite preview --port 4173`; dev servers `npx vite --mode
e2e` with `VITE_SUPABASE_URL=https://mock.supabase.co VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e VITE_E2E_LOCAL_DATA=false`
on 5174 (tip), 5175 (base), 5176 (join), 5177 (lane); `PW_CHROMIUM=/opt/pw-browsers/chromium`. The third reader's
`g3make` needs `--environment jsdom` on the tip.
