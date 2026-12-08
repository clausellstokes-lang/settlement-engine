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

## Part 2: this seat's scan of the flagged build's module list (CONFIRMED, 19:14 to 19:40 UTC). Word: STANDS

- THE BUILDS (tools beside this file): the base tree is a second scratch worktree at the doors' base c0a157a5ce with
  its own `npm ci`. Four builds, one at a time, each the tree's own `vite.config.js` plus a read-only observer
  (`tools/scan.config.mjs`, run with `--configLoader native`) that writes every bundle's module graph and every chunk's
  rendered modules: merged with the switch on and off, base with the switch on and off (about 32 to 39 s each).
  The observer changes nothing: `node tools/compare-dist.mjs <the test's dist> <the observed dist>` gives 1199 files
  each, 0 differences. Each flagged build is four bundles (the main build and the custom content preview, world pulse
  and PDF workers); each unflagged build adds the generation worker.
- THE FILES READ: the doors, `git diff --name-only c0a157a5ce 1aeee92d6a` (291); the cure,
  `git diff --name-only 582b51b569 37afa81694` (23; 582b51b569 is the merge base of the cure and the join, the step-12
  merge the cure's lane was cut from through ENGINE CHECK 1's d96fd003fa); union 311, of them 103 under `src/`.
  102 are modules of a build, and the flagged build keeps all 102.
- HOW THE SCRIPT TELLS A GENERATOR MODULE FROM A HELPER (`tools/scan.mjs`, by the build's own graph, not by name):
  the generator's four doors into the client are the seam (`src/lib/localEngine.js`), the re-derivation entry
  (`src/lib/localPipeline.js`), the pipeline entry (`src/generators/generateSettlementPipeline.js`) and the generation
  worker. GENERATOR SIDE = every module reachable from them in the UNFLAGGED build (497 at base and at merged).
  A GENERATOR MODULE = a generator-side module whose code the FLAGGED build does not render (181 at base and at
  merged): code the client would carry only to generate. A HELPER = a generator-side module whose code the flagged
  build renders, because client code that is not generation reaches it. GENERATOR PROPER (the doors, the step
  registry `src/generators/pipeline.js`, the core `src/workers/generationRequest.js`, the service entry) is a finding
  if listed in a flagged chunk at all. A change cannot turn a generator module into a helper: the generator modules
  are taken on the BASE tree, and every one whose code the merged flagged build renders is reported with what reaches it.
- RESULTS (`node tools/scan.mjs --tree ../merged --flagged … --unflagged … --base-tree ../base --base-flagged …
  --base-unflagged … --changed <the 311> --out <dir>`): (a) generator proper in the flagged build: 0. (b) generator
  modules at base whose code the merged flagged build renders: 0. (c) generator-side modules new since base that
  ship: 0. (d) of the 102 kept changed files, 0 import a generator module whose code ships. Three import a
  generator-side module that renders no code: `ConfigurationPanel.jsx` and `gallery/galleryUtils.js` import
  `src/domain/cultureProfiles.js` (a 466-byte re-export boundary), `settlement/EventComposer.jsx` imports
  `src/data/goods/chains.js` and `identity.js`. One of these edges is new since base (`galleryUtils.js`, the
  Gallery's culture labels); the corpus behind the boundary, `src/data/cultureProfiles.js`, renders 80,481 bytes at
  base and at merged alike, so the new edge brings no new code. Rollup lists 13 generator-side modules in flagged
  chunks with 0 rendered bytes, the same 13 at base and at merged (no code ships from them).
- A FIRST RUN OF THE SCRIPT SAID RED, WRONGLY, and was corrected before any word: it compared "included" at base
  with "listed" at merged, so the 13 zero-byte modules above read as brought in. Read alike (code rendered at both
  trees), they are the same at both. Recorded so a successor does not meet it again.
- THE PLANT (a scratch copy, `git worktree add --detach ../plant <the scratch merge>` with its own `npm ci`; never
  committed): four lines appended to `src/lib/customContentDraw.js` (a file the doors added, kept by the flagged
  build) importing `generateSingleNPC` from `src/generators/npcGenerator.js` (a generator module: absent from the
  flagged build) and holding it on `globalThis`. The scan on that build: VERDICT red; (b) 15 generator modules
  rendered, `npcGenerator.js` 19,744 bytes reached from `src/lib/customContentDraw.js`, and its closure
  (`hookVariety`, `npc/factionLeaderSecret`, `npc/dealingGuard`, `npc/powerBand`, `people/poolMap`, `roleCategory`,
  `src/kernel/rngContext.js`, …); (d) `customContentDraw.js` flagged by an edge new since base. PART 1'S TEST ON THE
  SAME PLANTED BUILD: 10 of 10 passed, exit 0. Its needles do not see a step module; this scan does. The copy was
  restored (sha256 of the file equal to the scratch merge's, ef3ad70d445944b5; status empty).

## Part 3: the list owed before the release is declared (CONFIRMED, 19:30 to 19:45 UTC)

`SHARED-HELPERS.md` beside this file: **21 modules** of `src/generators/` whose code the flagged build renders,
each with its size, whether the town generator reaches it too, and what client code reaches it and why. The same 21
names at the same sizes on the base tree. The source maps (the first reader's method) give the same 21, name for
name. 27 is reproduced by no definition tried (25 unique listed, 25 and 29 by chunk pair, 28 with the kernel); the
chair's method is not in the record; the list says what the difference most likely is, marked INFERRED.

## THE WORD: GUARANTEE 3 STANDS (`ENGINE CHECK 5 STANDS`)

The flagged build of the scratch merge carries no generator module: the test with its built arms is green (part 1);
no generator module and no part of one ships, and no file the doors' lanes or the cure changed brought one in (part
2, with the plant seen by the scan and missed by the test's needles); 21 helper modules of the generator's folder ship,
each for a named client use (part 3). For the chair's eye, not a finding: three of the 21 compute in the browser by
design rather than read: row 1 (the template narrative), row 4 (conflicts between saved towns, a function named
`generate…Deterministic`, not on the town generator's graph) and row 10 (the generation run's world law, built to
explain a forced house). Whether the release counts any of them as "the generator" is the chair's to rule; by this
seat's rule (code the client carries only to generate) none is.

## What a successor runs to repeat it (scratch outside the checkout; tools beside this file)

1. `git worktree add --detach ../merged 1aeee92d6a…` then `git merge --no-ff 37afa81694…`, the two ruled resolutions,
   commit (tree 735d87ec35); `git worktree add --detach ../base c0a157a5ce`; `npm ci` in each.
2. Part 1: in `../merged`, the build and the test exactly as above.
3. Part 2: the four observed builds (`SCAN_OUT=<d>/graphs [VITE_ENGINE_REMOTE=true] npx vite build --config
   tools/scan.config.mjs --configLoader native --outDir <d>/dist --emptyOutDir`, from each tree's root), then
   `tools/compare-dist.mjs` and `tools/scan.mjs` with the 311 changed paths.
4. Part 3: `VITE_ENGINE_REMOTE=true npx vite build --sourcemap --outDir <d> --emptyOutDir` and
   `tools/sourcemap-count.mjs <d>`; the list from the scan's `shared-generators.tsv`.
