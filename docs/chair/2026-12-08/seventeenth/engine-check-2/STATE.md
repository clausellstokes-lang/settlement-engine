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

## Next
The stand-in (fresh edge bundles in the scratch worktree, three builds byte-equal; a flagged client; the real
handlers behind a local server with a recording double), then guarantee 1 row by row, the measure with (i) to (iii),
guarantee 2, guarantee 3.
