# ENGINE CHECK 2 — state (a reader seat of the seventeenth chair; branch `lane/engine-check-2-2026-12-08`)

Seat: ENGINE CHECK 2 (E2), a reader. Reads by execution; changes no source and no test. Start file:
`docs/chair/2026-12-08/seventeenth/prompts/START-ENGINE-CHECK-2.txt` on `lane/chair-2026-11-08` (record tip read:
9afc3b6523), with its seating prompt. CONFIRMED = executed in this seat; READ = read in the code, not run;
PLAUSIBLE otherwise. Hours from `date -u`. Particulars of a failing flow, a passable limit, or what the service keeps
beyond its header go to the chair by message only (rule 13).

## STATE 1 (written 2026-12-08 17:58 UTC)

- `git rev-parse HEAD` at the start: 1aeee92d6a89164e7519ff5687c34e28f90cf152 (the join `lane/fourth-join-2026-12-06`,
  exactly the seating prompt's sha). This branch was created there; it carries only files under this folder.
- THE TREE READ: a scratch merge, never pushed, in a separate worktree outside this checkout with its own `npm ci`:
  the join at 1aeee92d6a + the engine cure `lane/engine-cure-2026-12-06` at 37afa816946c2acf5f6a978b56c0424a21269a08.
  Local merge commit 99438bea63 (tree 735d87ec35; the pre-commit hook changed nothing: the tree before the commit
  equals the commit's).
- THE MERGE CONFLICTED IN TWO PLACES, BOTH RESOLVED AS THE SEATING PROMPT RULES THEM (CONFIRMED, no other conflict):
  (a) `src/copy/en.js`, above `staffOnly`: the cure's `rerollTooLarge` and `rerollFailed` with their comments first,
  then the join's comment over `staffOnly` (ending "(the chair's ruling on P27, 2026-12-06)"); the cure's older
  comment over `staffOnly` dropped. (b) `src/store/settlementRegenAction.js`, the imports: the cure's
  `sectionRerollRefusalOf, SECTION_REROLL_REFUSAL_REASONS` from `../lib/engineRefusal.js` and the join's
  `DOOR, doorClosed` from `../lib/underDevelopment.js`; the join's `engineRefusalOf, ENGINE_REFUSAL_REASONS` import
  dropped (the merged body names neither: CONFIRMED by search).
- BEFORE THE READ (CONFIRMED): `npx eslint src/store/settlementRegenAction.js src/copy/en.js` clean (exit 0) on the
  merged tree; the 20 test files that read that action or its sentences, by name, green (174 passed, 14 skipped):
  `tests/lib/engineRemoteRegenSection`, `engineRemoteRegenSectionSaid`, `engineRefusal`, `localEngineCallers`;
  `tests/build/engineGenerateRecordOpsRest`, `engineChunkLazy`; `tests/components/doorsWorksRows`,
  `doorSites.walker`, `refusalDoesNotTravel`, `refusalNotice`, `refusalSaysItOnce`;
  `tests/domain/generationLawsSavedPlace`, `legacyGeneratorQuarantine`, `seat/seatLawSavedTown`,
  `trouble/troubleLawSavedTown`; `tests/lint/densityCreateBoundary.walker`, `copyKeyResolution.walker`,
  `refusalNoticeCoverage.walker`; `tests/store/importPlantedSeedWalk`; `tests/copy/localeParity`.

### The product files this read rests on (blob at the scratch merge; a later merge is laid against these)
| Blob | File |
|---|---|
| 329fcda366 | `src/copy/en.js` (resolved, (a) above) |
| 938c28fc4e | `src/store/settlementRegenAction.js` (resolved, (b) above) |
| f82657a7a8 | `src/store/settlementRederiveAction.js` |
| d4522a6597 | `src/store/settlementGenerateAction.js` |
| b249de491f | `src/lib/engineRemote.js` |
| 3650c06593 | `src/lib/engineRefusal.js` |
| 7930c4154d | `src/lib/refusalReasons.js` |
| 894e7ee39d | `src/lib/generationClient.js` |
| 478ffddc70 / 16e98c9558 / 21214b0380 | `src/lib/localEngine.js` / `localEngine.absent.js` / `localPipeline.js` |
| 4ed51b72c4 | `src/lib/engineAbsentPaths.js` |
| 89024363e6 / 499d273967 | `src/lib/underDevelopment.js` / `src/lib/customContentDraw.js` |
| b38bd5dd87 | `src/components/surveyor/ConstructionPanel.jsx` |
| 4717b47618 | `vite.config.js` |
| fa7ea2cd49 / 31e289a3b5 | `supabase/functions/engine-generate/index.ts` / `engine-version/index.ts` |
| 42bed22d03 / 01e4c17ff8 | `supabase/functions/_shared/requestMeta.ts` / `rateLimit.ts` |
| 1af860bfec | `supabase/functions/_shared/engineBundle.meta.json` (committed, stale: rebuilt in the working tree only) |
| 4037656de2 | `e2e/support/engineFunction.js` (the loader) |

### THE FLOWS (guarantee 1's list), by what the person does; READ by search, each to be run
The four doors are closed (`src/lib/underDevelopment.js`: the Realm and map; the Compendium's custom content page; the
Gallery's Maps tab; the Gallery's Campaigns tab and a campaign's party link). Open pages reached by search:
Create, the landing, the Library, About, a town's dossier (on Create and in the Library), the Surveyor.
| # | Page | What the person does | Engine path (READ) |
|---|---|---|---|
| F1 | Create | forges a town (Basic; Advanced with settings and the toggle grids) | `generateSettlement` → generate |
| F2 | Create | forges again from a shown town (a new town) | the same |
| F3 | Create | forges a town inside a campaign (Place in region: a campaign picked) | the same, campaign set |
| F4 | Create | forges with a neighbour active (the "Neighbour active" wash) | the same; refused by name |
| F5 | Create | forges a founding world (a curated sample) | the same, sample fork |
| F6 | Library | "Generate" on a sample card | the same, sample fork |
| F7 | Library | applies a saved town's configuration, then forges on Create | the same, a stored config |
| F8 | Landing | the hero's forge | the same |
| F9 | Landing | the artifacts' forge (a fixture's seed) | the same |
| F10 | Landing, signed in | "Forge a follow-up" on the welcome-back card | to be traced by run |
| F11 | About | the forge-exact demo (a fixture's seed) | the same, sample fork |
| F12 | A town's dossier | rerolls the NPCs (a small town; a town made with every toggle forced) | `regenSection` → regenSection |
| F13 | A town's dossier | rerolls the history (the same two towns) | the same |
| F14 | A town's dossier | an edit, committed: the re-derivation | stepMeta + derive |
| F15 | The Surveyor, Build stage, Settlement scope | the construction preview | derive |
| F16 | (Instant World) | reached by search only from the map (Realm door): run to confirm no open page reaches it | none on an open page |
Behind a closed door, so not a flow of this release (each to be seen showing its door): Instant World; the Surveyor's
Realm scope and its autonomy stage; the custom content samples (the Compendium's page and the Surveyor's content
stage); the campaign content review (mounted only in the custom content page). Not the engine, excluded with its
reason: the narrator's regeneration (`StaleNarrativeModal` asks the AI narrative, not the engine); the world pulse
(the Realm's, closed, and in the browser by ruling). No generation was found by search on the DM screen, the Gallery,
Pricing, the Account or the legal pages: each is opened in the run to confirm.

## STATE 2: STOPPED AT THE LINE (written 2026-12-08 18:40 UTC, by the chair's order; context past the program's line)

CLOSE: `ENGINE CHECK 2 STOP F4`. Guarantee 1 is read in part; the measure, guarantee 2 and guarantee 3 are NOT READ
(only (ii) of the three was run). Particulars and one wording observation went to the chair by message.

### How the tree, the bundles, the seed and the stand-in are made (CONFIRMED; times of this container, never the site)
1. Scratch merge, outside the checkout: `git worktree add --detach ../merged 1aeee92d6a89164e7519ff5687c34e28f90cf152`,
   then in it `git merge --no-ff 37afa816946c2acf5f6a978b56c0424a21269a08`; resolve the two hunks exactly as STATE 1
   says (no other conflict); `git add` the two files; commit locally (the hook changes nothing: tree 735d87ec35).
   `npm ci` in it (its own install, about two minutes).
2. Fresh edge bundles: `sh tools/rebuild-edge.sh ../merged <outdir>` (three runs, byte-equal, about a minute).
   At this tree: engine sourceHash 8eb470a185dfdc2e, engineVersion 397547f2d0b01f6e (the same as the first reader's at
   582b51b569: no engine input moved), 498 inputs, none outside the tree; five bundles move from the committed ones
   (aiCharter, aiGrounding, aiOutputSchema, engine, intentAtlas). Restore: `sh tools/rebuild-edge.sh --restore ../merged`
   (done at 18:38 UTC; the folder's status is empty).
3. The client as served: in `../merged`, `VITE_ENGINE_REMOTE=true VITE_SUPABASE_URL=http://localhost:54321
   VITE_SUPABASE_ANON_KEY=standin-anon-key npx vite build --outDir <scratch>/dist-flagged --emptyOutDir` (43.8 s).
4. Seed: `node tools/make-seed.mjs <scratch>/seed.json` (accounts free, premium, staff, cc; JWT-shaped tokens with a
   session claim; profile and current-session rows).
5. Stand-in (from `../merged`, bundles fresh): `node tools/standin.mjs --root ../merged --dist <scratch>/dist-flagged
   --seed <scratch>/seed.json --record <scratch>/record.jsonl` (up in about five seconds; api :54321, client :4173).
   What stands in for the platform: the server sets `cf-connecting-ip` from the socket on every function call.
6. Runs: `node tools/g1.mjs <seed> <who> <flow...>` from `../merged` (Playwright, the pre-installed Chromium by path;
   about 10 to 30 s a flow). One line per flow: service calls (op:status:code, town and stamp), what the page says,
   client writes, page errors. Commands it takes: named flows (F1, F2, FORCEALL, SAVE, R_NPCS, R_HIST, VISIT,
   LANDING_HERO, LANDING_ART, ABOUT_EXACT, LIBRARY), `FAIL:<kind>:<npcs|history>`, and steps `GO:`, `CLICK:`,
   `CLICKLAST:`, `SELECT:`, `FILL:`, `PRESS:`, `MARK:`/`LINE:`, `EVAL:`. The stand-in keeps its tables in memory
   while it runs; a browser context is fresh per process (campaigns live in the browser).

### Guarantee 1, flow by flow (as a visitor V and signed in S; the flagged client against the real handler)
| # | Word | What was run (CONFIRMED unless said) |
|---|---|---|
| F1 Create forge | STANDS | V and S: one generate, 200, the town shown |
| F2 forge again | STANDS | V and S: one generate, 200, a new town |
| F3 inside a campaign | STANDS | S (premium; campaign made in the Library, picked in Advanced): generate 200, stamp standalone (vanilla), saved. Membership in the campaign not read |
| F4 neighbour active | NOT RUN | READ: no open page sets a neighbour in this tree (the store's `importedNeighbour` has no writer but its clear, and is not persisted). Store arm green: `tests/lib/engineRemoteStorePreflight.test.js` |
| F5 founding world (Create, "Visit …") | STANDS | V and S: generate 200 |
| F6 Library sample card | NOT RUN | `node tools/g1.mjs <seed> free GO:/settlements MARK:F6 "CLICK:^Visit Cnocby" LINE:F6` (a fresh account's Library) |
| F7 apply saved configuration | NOT RUN (its forge) | S: the edit mode's "Apply Saved Configuration & Regenerate" loads the town and its config onto Create, no call. The forge after it: `… "CLICK:^Open <town>" "CLICK:^Edit Dossier" "CLICK:^↩ Apply Saved Configuration" MARK:F7 "CLICK:^Regenerate draft" LINE:F7` after a `F1 SAVE` in the same stand-in |
| F8 landing hero | STANDS | V: the button goes to Create, no call (the forge there is F1). S: the landing is not served to an account (Create is) |
| F9 landing exact town | STANDS | V: generate 200, to Create |
| F10 forge a follow-up | NOT RUN | not reached: an account's landing address goes to Create; where the welcome-back card mounts for an account is to be found first |
| F11 About exact town | STANDS | V and S: generate 200 |
| F12 / F13 rerolls | STANDS | V: no reroll control is offered. S, small town, unsaved and saved: regenSection 200, the section changed, the save written. Force-all town, unsaved and saved: both sections refused for size by the real handler and said by the size sentence, nothing written. Saved small town: a refusal by the real handler (401), a server failure (503; 500 without JSON), an unreadable reply (200 not JSON; 200 without the section, both sections) and a fetch that throws (the connection dropped): each said a sentence, the town unchanged, nothing written. One wording observation by message |
| F14 re-derivation | (not on an open page) | READ: the re-derivation lane (`regenerateWithLayer`) is reached only through the campaign advance (`applyRosterDecreesAtTick` ← `campaignAdvanceSession`), behind the Realm's door. Run: an open-page edit (the event composer) applied locally and wrote the save with no service call. Store arm green: `tests/lib/engineRemoteRederive.test.js` |
| F15 Surveyor preview | NOT RUN | not reached: "Ask the Surveyor" opens a text entry that did not route to the Build stage by the words tried. READ: `ConstructionPanel.jsx` posts derive through the service. Store arm green: `tests/lib/engineRemoteSurveyorPreview.test.js`. Next: find the Build stage's entry (`SurveyorDoor`, `FloatingAffordances`, `InterviewPanel`) |
| F16 Instant World | STANDS (closed) | reached only from the map; `/realm` and `/map` show the Realm's door |
| The four doors | STANDS | `/realm`, `/map`: realm; `/compendium/custom`: custom-content; the Gallery's Maps and Campaigns tabs: share-maps, share-campaign (`[data-under-development]`) |
Store-level arms run green on the merged tree: `tests/lib/engineRemoteStorePreflight`, `engineRemoteSurveyorPreview`,
`engineRemoteRederive`, `engineRemoteTransport` (4 files, 34 tests).

### The measure and the three things
- (B), (C), (D): NOT READ. (i): NOT READ. (iii): NOT READ.
- (ii): PROVEN by run. The pin with the switch explicitly off is `tests/build/engineServiceStoreParity.test.js` (its
  `useCustomContent: false` arm); with `tests/build/engineBundleReplay.test.js` and `engineServiceCore.test.js`, green on
  the merged tree with fresh bundles in the working tree (3 files, 10 passed, 2 skipped by the known-stale rule).

### Guarantee 2 and guarantee 3: NOT READ
Seen in passing only: the real handler refused the force-all re-roll body as too large and a superseded session with
401. Guarantee 3's commands: `VITE_ENGINE_REMOTE=true npx vite build --outDir node_modules/.cache/engine-remote-dist
--emptyOutDir`, then `VERIFY_ENGINE_REMOTE_DIST=1 sh scripts/gate-tail.sh npx vitest run
tests/build/engineAbsentWhenRemote.test.js`; the module scan and the shared-helper list are owed.

### What a successor runs first
Steps 1 to 5 above, then F6, F7's forge, F10 and F15 (guarantee 1's rest), then the measure with (i) and (iii), then
guarantee 2, then guarantee 3. Tools committed beside this file under `tools/`; nothing of a by-message finding is in them.
