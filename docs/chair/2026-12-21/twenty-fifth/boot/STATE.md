# BOOT lane STATE (lane/boot-2026-12-21)

Seat: BOOT 1. Base: lane/fifth-join-2026-12-13 at 9dfdb81e176e7555b9c8b749e53b877ba3c72d84 (join 27).
Written 13:12 UTC 2026-12-21.

## ORDER (the seating message, point 3)
- (a) reproduce on the base: build, smoke:boot, the cycle read whole.
- (b) first combined copy that is red: first-parent merges from join 23 on, each built and booted; a table.
- (c) cure by the smallest change that ends every chunk cycle; byte ratchet and first-paint figures old beside new.
- (d) a guard red while any chunk cycle stands or any built page throws at boot; red on base, green after; name what runs it.

## (a) REPRODUCED ON THE BASE (9dfdb81e)
- npm ci: exit 0. npm run build: exit 0 (built in 57s; 151 prerendered documents).
- npm run smoke:boot: exit 1, 633 chunks, 163/633 initialised, 4 problems:
  - STAGE 1: a CYCLE of 12 chunks:
    - coherence-lazy -> engine-core, fortune-merits, data-lazy
    - custom-registry -> data-lazy, custom-schema, engine-core
    - custom-schema -> engine-core
    - data-lazy -> engine-core
    - engine -> data-lazy, custom-registry, engine-core, coherence-lazy, resource-chains, fortune-merits, town-weight, generator-helpers, engine-core-lazy, custom-schema, settlement-normalize
    - engine-core -> town-weight
    - engine-core-lazy -> data-lazy, engine-core, custom-schema
    - fortune-merits -> engine-core, data-lazy
    - generator-helpers -> engine-core, coherence-lazy, data-lazy
    - resource-chains -> data-lazy, engine-core, custom-registry, coherence-lazy
    - settlement-normalize -> engine-core
    - town-weight -> engine-core, engine
  - STAGE 3: the app shell does not mount: "Cannot access 'Kc' before initialization", origin coherence-lazy.
  - STAGE 2: the same throw in coherence-lazy; 469 chunks inherit it.
  - STAGE 2: blotLate chunk: "addEventListener is not defined" (1 chunk). NOT part of the cycle; see RED ON THE BASE.
- THE CLOSING EDGES, read from the module graph (a scratch build config, not committed):
  - engine-core -> town-weight: src/domain/institutions/houseState.js imports src/domain/townEdit/weightWorking.js and src/domain/townEdit/townWeight.js.
  - town-weight -> engine: src/domain/townEdit/weightWorking.js imports src/generators/economy/localSupplyEvidence.js (one edge, the only one).
  - engine -> engine-core: many. So engine-core -> town-weight -> engine -> engine-core is the ring; every other chunk of the 12 hangs on it.

## (b) FIRST RED COMBINED COPY
- pending.

## (c) CURE
- pending.

## (d) GUARD
- pending. Known: smoke:boot is run by neither hook (pre-push on lane/* runs typecheck:ratchet, typecheck:domain:strict, lint; npm run check does not run it). tests/build/bootSmoke.test.js runs only under VERIFY_DIST=1 (CI).

## RED ON THE BASE (before any change)
- smoke:boot (above).

## BUILT, BY SHA
- none yet.

## NOT FOUND
## NOT BUILT
## FOR STRIKING
## SIGNED BY THE SEAT
## TESTS RE-AIMED
- none.

## RESUME PLAN
1. git fetch origin lane/boot-2026-12-21; check it out; npm ci.
2. Read this file; do the first unit marked pending in order (b), (c), (d).
3. (b): for each first-parent merge of lane/fifth-join-2026-12-13 from join 23 (3eefbb0b) to join 27 (9dfdb81e): a detached worktree, node_modules linked, npm run build, npm run smoke:boot; log exit and first problem.
4. (c): candidate cure: add src/generators/economy/localSupplyEvidence.js to the town-weight rule of vite.config.js (ends the town-weight -> engine edge); rebuild, smoke:boot, byte ratchet, first-paint budgets.
5. Push by git push origin HEAD:refs/heads/lane/boot-2026-12-21; read the hook's end from a file.
6. When (a) to (d) are done: one line to the chair with the tip.
