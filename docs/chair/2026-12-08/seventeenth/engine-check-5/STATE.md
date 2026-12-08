# ENGINE CHECK 5: state (a reader seat of the seventeenth chair; branch `lane/engine-check-5-2026-12-08`)

Seat: ENGINE CHECK 5 (E5), a reader. Its whole work is GUARANTEE 3 of the engine switch, "THE CLIENT CARRIES NO
GENERATOR, STILL", with the one list owed before the release is declared. Guarantees 1 and 2 and the measure are other
seats'. Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-ENGINE-CHECK-2.txt` on `lane/chair-2026-11-08`
(read as ENGINE CHECK 5), with its seating prompt (newer, and it wins where they differ). Changes no source and no test.
CONFIRMED = executed in this seat; READ = read in the code, not run. Hours from `date -u`; times and sizes are of this
container, never of the live site.

## The tree read (CONFIRMED, 2026-12-08 19:04 to 19:08 UTC)

- `git rev-parse HEAD` at the start: cc86fe3d019bbd4a736b868f5366411a93e96bdd (`lane/engine-check-2-2026-12-08`). This
  branch was created there and carries only files under this folder.
- A scratch merge, never pushed, in a worktree outside this checkout with its own `npm ci`:
  `git worktree add --detach ../merged 1aeee92d6a89164e7519ff5687c34e28f90cf152` (the join, exactly), then
  `git merge --no-ff 37afa816946c2acf5f6a978b56c0424a21269a08` (the engine cure, exactly).
- THE MERGE CONFLICTED IN EXACTLY THE TWO RULED PLACES, AND THIS SEAT RESOLVED BOTH AS RULED (no other conflict):
  (a) `src/copy/en.js`, above `staffOnly`: the cure's `rerollTooLarge` and `rerollFailed` with their comments first,
  then the join's comment over `staffOnly` (ending "(the chair's ruling on P27, 2026-12-06)"); the cure's older comment
  over `staffOnly` dropped. (b) `src/store/settlementRegenAction.js`, the imports: the cure's
  `sectionRerollRefusalOf, SECTION_REROLL_REFUSAL_REASONS` from `../lib/engineRefusal.js`, then the join's
  `DOOR, doorClosed` from `../lib/underDevelopment.js`; the join's `engineRefusalOf, ENGINE_REFUSAL_REASONS` dropped
  (the merged file names neither).
- The resolved blobs are byte-equal to ENGINE CHECK 2's: `src/copy/en.js` 329fcda366, `src/store/settlementRegenAction.js`
  938c28fc4e. Local commit 2d7488ce00 (the hook ran, lint-staged, and changed nothing), tree 735d87ec35: the same tree
  ENGINE CHECK 2 read.
- `npm ci` in the scratch merge (its own install) and in this checkout (so the hooks run on commit and push).

## Part 1: `tests/build/engineAbsentWhenRemote.test.js` with its built arms (CONFIRMED, 19:09 to 19:10 UTC)

- The flagged build, as the test asks, in the scratch merge:
  `VITE_ENGINE_REMOTE=true npx vite build --outDir node_modules/.cache/engine-remote-dist --emptyOutDir`: exit 0,
  built in 31.74 s, 627 files under `assets/` (624 scripts).
- The test, by name, through the gate wrapper:
  `VERIFY_ENGINE_REMOTE_DIST=1 sh scripts/gate-tail.sh npx vitest run tests/build/engineAbsentWhenRemote.test.js`:
  1 file passed, **10 tests passed, 0 skipped**, the gate's own exit 0. The ten: the mechanism's five (the plugin
  redirects the seam's two doors and the pipeline entry from their five importers and declines the rest; an unflagged
  build redirects nothing; the flag opens on exactly "true"; the absent twin carries the whole export surface and
  imports nothing; the seam is the one src module that constructs the generation worker) and the dist's five (the
  dist exists under VERIFY; a real build that took the twin; no generation worker emitted; no chunk carries the core's
  needle; no chunk carries the step registry's three needles).
- The dist arms' own figures, read from the same `assets/`: 624 scripts; the twin's code in 3; the core's needle in 0;
  the registry's three needles in 0/0/0; `generation.worker-*.js` files 0.
- What the test does not see: it reads needles (one string of the core, three of the registry) and the worker's file
  name. A step module or a generator helper carries none of them. That is what part 2's scan is for.

## Next

Part 2 (the scan of the flagged build's module list against every file the doors' lanes and the cure changed), then
part 3 (the list of shared helper modules that ship, by rendered module).
