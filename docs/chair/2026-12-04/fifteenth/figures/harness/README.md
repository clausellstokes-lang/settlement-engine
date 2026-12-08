# The FIGURES render comparison (600 births, every players' tab, both stamp states)

Used for item 1 of the lane (base e32398b093 against the lane's tip). It writes, for each birth, each stamp state and each
of the 19 players' tabs at rest (`lib/gallery.js :: atRestDossier`, every fold opened), the page's text entries; `diff.mjs`
then classes the moved lines by tab and pairs those that differ only in a figure, a standing word or the three strings of
`src/data/printedFigureWords.js`.

To re-run on a tree (a detached worktree of each side, with `node_modules` linked):
1. Copy `harness.jsx` into `<tree>/tests/__figcmp/`, and `shard.test.jsx.txt` there four times as `shard-0.test.jsx` to
   `shard-3.test.jsx`, changing the shard number in each (the `0` in `shard: 0` and in the test's name).
2. `FIGCMP_PER_TIER=100 FIGCMP_OUT=<out> FIGCMP_TREE=<base|tip> sh scripts/gate-tail.sh npx vitest run tests/__figcmp`
   (about 17 minutes a tree on four cores).
3. `node diff.mjs <out> <other-lines.tsv>`.

Seeds: `figcmp-<tier>-<i>`, tiers thorp to metropolis, 100 each. Nothing here is a test of the suite; it is a measuring tool.

FIGURES 9 (2026-12-08): `FIGCMP_EDITED=1` renders, for each birth (born under the i-th stress of the faces table), the birth
and the same record as its owner edits it (`tests/helpers/dmEditedRecords.js`, which the tree must hold), each on three
roads: at rest unstamped, at rest stamped, and the owner's opted-in full share. The full share renders as the product
renders it: `PublicDossierView` passes `playerView={!shareDm}`, so its tabs take `publicDossier` with `playerView={false}`
(the DM's view of a public dossier); the scratch harness before this rendered it in the player view. Seeds are
`figcmp-<tier>-<i>:birth|edited`. Without the variable the harness runs as before.

FIGURES 10 (2026-12-08): `FIGCMP_PLAYER=1` adds a fourth road, `player`: the owner's own record (not a share) rendered with the
player view on (`publicDossier: false`, `playerView: true`), the page whose prose draws live from the veiled record
(`publicSafe.js :: publicVeiledRecordOf`). Without the variable the harness runs as before.
