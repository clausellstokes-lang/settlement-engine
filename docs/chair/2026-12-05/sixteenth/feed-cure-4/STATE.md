# FEED-CURE 4 — state (a builder seat of the sixteenth chair; branch `lane/feed-cure-2026-12-06`)

HEAD at the start: `git rev-parse HEAD` = 90bd07a94e2381949b6a88a1368834886e783885 (FEED-CURE 3's close; it pushes nothing
more); the tree clean. CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Hours from `date -u`. Particulars that
reached this seat by message, and the figures of any failure, go into no pushed file (rule 13): they are in the seat's
final message only.

Seeds (scratch only, outside the tree, never committed): 12 births `feedcure4-birth-0..11` (village, town, city,
metropolis in turn; the criminal dial 80; the infiltrated stress chosen; the product's events applied to each hidden
house and power, a riot and a plague, each log entry kept as a save keeps it); 6 campaigns of two members each (births
paired in order), each with a politics ledger of an open bloc and a bloc that seats a hidden power beside an open one.
Scratch measurement files live in the git-ignored `artifacts/` folder and are never committed. Detached worktrees of
1f38496603 (FEED-CURE 3's parent), d373a01bed (part M's own commit) and a plant tree sit outside this checkout.

## PART H, A HIDDEN HOUSE IN ANY FORM: STOPPED ON ITS MEASURE (CONFIRMED; written 2026-12-06 19:40 UTC)
| item | finding |
|---|---|
| the guarantee measured | no road the lane's two tests read (the players' briefs, the player slices, the player view's Chronicle) carries a house its record hides, in any letter case or any form an identifier gives the name (`tests/fixtures/hiddenNameForms.js`) |
| the births | 8 of the 12 births hide at least one house (each road read on every birth and campaign that has one); none needed constructing |
| the roads | `playerSafeBrief` (a save and a record), `factionBrief` for the player, `selectSlices` in both scopes on four questions, and the Chronicle tab of `OutputContainer.jsx` in the player view on the 8 births that hide a house |
| the measure | the guarantee does NOT hold on one road: a hidden house is found there in a form the exact matcher does not see. The particulars went to the chair in this seat's final message only |
| what this seat did | STOPPED H, as the brief rules: no product file changed, and the two tests keep their matcher for houses until the chair rules the cure |

## PART D, THE SCENE'S GOLDEN: ONE CAUSE, PROVEN (CONFIRMED; written 2026-12-06 19:40 UTC)
| item | proof |
|---|---|
| the guarantee | the dormancy golden of the compiled town scenes (`tests/property/townCartographyDormancyGolden.test.js`) moves by one cause, the makers' record (part M), and by nothing else |
| green at M's parent | 1f38496603: 7 of 7 |
| red at M's own commit | d373a01bed: 1 red of 7 (the drift arm) |
| red at the tip | 90bd07a94e: 1 red of 7 (the drift arm), on the SAME rows as at M's commit (the lists of moved rows, by configuration and audience, compared: equal); and the whole projection of every one of the 54 rows at the tip equals M's commit's, byte for byte: the commits after M (P, W, the records) move no row |
| the DM's rows hold | by hash: the DM's 18 rows are identical at the parent and at the tip, and each still equals the golden |
| what differs on a moved row | among the manifest's 19 top-level parts, the moved rows differ in seven: the source's two digests (the map model's and the structure's), the terrain's heights, the buildings, the districts, the vegetation, the camera presets and the semantics. PARTS A READER SEES DRAWN ARE AMONG THEM: the terrain, the buildings, the vegetation and the districts are drawn differently on a moved row (why: PLAUSIBLE, not traced, that the scene's procedural layout follows the digest of the record it compiles, which moves with the record). The roads, the walls, the gates, the quays, the bridges, the space, the materials, the living layer, the budgets, the compiler, the provenance, the schema and the kind hold; no row gains or loses a top-level part; no row's count of buildings or of districts changes |
| what was already so | at the parent as at the tip, a player's scene is drawn from another record than the DM's (its terrain, buildings, vegetation and districts differ from the DM's on every configuration): M does not open a new difference between the DM's scene and the players', it moves the players' and the public's |
| NOT re-recorded | the golden is the owner's to sign, once, at the join. The rows by name and the figures: the final message |

## PART W2, THE WALKER COUNTS EVERY REFERENCE: BUILT (CONFIRMED; written 2026-12-06 19:48 UTC)
| item | proof |
|---|---|
| the guarantee | outside the definition (`publicSafe.js`) and the one function that makes the record at rest (`playersRecordAtRest.js`), the projection's name appears in code in `src` only in a listed file, as many times as listed; any other appearance fails with its file named, whatever its form: a call, the function handed as a value, a renamed destructuring, a namespace import, a re-export |
| the arm | arm (g) of `tests/security/playerFilesAtRest.test.js`, retitled to say what it now holds: it counts every appearance of the name (comments stripped; strings kept), and counts as an appearance each namespace import of the projection's module that does not spell the name (`import * as`, `export * from`, a dynamic import or a `require` not destructured by name); an import or a destructuring that renames the projection fails in any file; the record-at-rest file holds exactly its import and its one call. Files of every script extension are walked (`.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts`, `.cts`) |
| the measure first | by scan of `src` at 90bd07a94e: each of the seven listed files holds the name twice (its import and its one call); no namespace import, dynamic import or re-export of the projection's module exists outside the two own files |
| the listed files | the seven keep their reasons and their proving lines unchanged; each count restated 1 -> 2 as the arm now counts (the import and the one call) |
| red first: plants #183 to #188 (new) | one planted file per form, each in `src/domain/townMap/`, in a plant worktree outside this checkout: #183 the function handed as a value (`records.map(...)`); #184 a renamed destructuring of a dynamic import; #185 a static namespace import read by a computed key; #186 a dynamic import held whole and read by a computed key; #187 a named re-export; #188 a re-export of the whole module. Each: GREEN on the arm as it stood at 90bd07a94e (unseen), RED on the new arm with the planted file named; removed, no planted file left (`git status` checked) |
| the old forms still red | plant #180 (a bare call) on the new arm: red, the planted file named |
| green | the new arm on the clean tree: green; `eslint` on the file: clean |
| NAMED, owed | plants #183 to #188 are executed proofs here, not yet entries of `scripts/mutation-sweep.sh`: adding them changes that script (177 KB) and `scripts/mutation-coverage-manifest.json` (944 KB, its `meta:` claims), which this seat could not read whole inside its line (rule 1: a file changed is read whole). The six plant bodies are below, each a `check_caught_planted` entry in waiting (check: `npx vitest run tests/security/playerFilesAtRest.test.js -t listed --no-file-parallelism`) |

The plant bodies (`src/domain/townMap/<file>`):
- #183 `_mutsweepProjectionValue.js`: `import { toPublicSafe } from '../display/publicSafe.js'; export const plantValue = (records) => records.map(toPublicSafe);`
- #184 `_mutsweepProjectionRenamed.js`: `export async function plantRenamed(settlement) { const { toPublicSafe: project } = await import('../display/publicSafe.js'); return project(settlement); }`
- #185 `_mutsweepProjectionNamespace.js`: `import * as safe from '../display/publicSafe.js'; const KEY = ['toPublic', 'Safe'].join(''); export const plantNamespace = (settlement) => safe[KEY](settlement);`
- #186 `_mutsweepProjectionLoaded.js`: `export async function plantLoaded(settlement) { const safe = await import('../display/publicSafe.js'); return safe[['toPublic', 'Safe'].join('')](settlement); }`
- #187 `_mutsweepProjectionReexport.js`: `export { toPublicSafe } from '../display/publicSafe.js';`
- #188 `_mutsweepProjectionStar.js`: `export * from '../display/publicSafe.js';`
| no file under `src` changed | CONFIRMED (`git diff --stat 90bd07a94e -- src`: empty) |

## PART G, THE OWED GATES (CONFIRMED; written 2026-12-06 21:20 UTC)
| gate | the parent 1f38496603 | the tip |
|---|---|---|
| `tests/domain` whole, in four shards (`--shard=k/4`, each through `gate-tail.sh` and the gate mutex, each its own file; started 19:32, the last ended 20:27; the tree moved during the runs only in `tests/security` and this file) | the eight red tests below, run there by file in the parent's worktree: the SAME eight, title for title (8 red of 59 in the five files) | 1,455 files: shard 1, 3 red files (3 tests) of 364; shard 2, 364 green; shard 3, 2 red files (5 tests) of 364; shard 4, 363 green. Red by name: `editWorldFactResources` (A2, A6), `governmentNameClassifiers127` (127-31 F3), `mergeLadderHeldKeys` (A2, A5, A6), `townCartographyCalibration` (W2, the frozen measurement re-measured live), `worldFactRederive` (A7). NONE IS THIS LANE'S: each is red on the parent |
| the build and its byte ceilings (`npm run build`, the flagged dist the ratchet builds, then `tests/build/` with `VERIFY_DIST=1 VERIFY_ENGINE_REMOTE_DIST=1`) | 13 red of 634 in 5 files | the SAME 13 by title: `engineBundleReplay` (3), `engineServiceCore` (1), `engineServiceStoreParity` (4), `generationWorkerLazy` (the worker's ceiling), `vendorPdfLazy` (the first paint's raw, gzip and Brotli ceilings; the engine chunk's bound). The figures of each red ceiling, parent beside tip: the final message |
| what the lane's code moved in the build | | every emitted file but two keeps its raw bytes; two chunks grow: the save view's (`OutputContainer`) and the dossier search's. The town scene's and the map's chunks keep their raw bytes. The first paint's raw bytes are EQUAL; its gzip and Brotli figures move by tens of bytes (PLAUSIBLE cause, not traced: the content hashes in the names of lazy chunks it imports change at an equal length). Every ceiling green at the parent is green at the tip; the four ceilings red at the parent are red at the tip. NAMED, NOT RE-RECORDED |
| `tests/lint` whole | 23 red in 12 files, by name with its count: `chainPrintSites.walker` (1), `ledgerCitationIntegrity` (1), `mutationCoverageManifest` (1), `observedShapeReaders.walker` (3), `proseComposed.walker` (1), `proseCorpusBytes` (2), `proseWiringCensus.walker` (9), `ruinFilterRoster.walker` (1), `siteCoherenceRatchet` (1), `sovereigntyLightingContract.walker` (1), `tuningRegister.walker` (2), `writerReach.walker` (1) | the SAME 23 red in the SAME 12 files, title for title (compared): none is this lane's; `mutationCoverageManifest`'s one red is the parent's (this seat added no sweep label) |
| `tests/security` whole (after the last change to code or test) | | 206 files: 205 green, 1 skipped; 2,611 passed, 1 skipped; no red (the map share's planted arm passed under the directory's load this time) |
| `mapShareSnapshotWithholds` alone | | 4 of 4 green alone (unchanged, as ruled) |

## NEXT
- H: the chair rules the cure on this seat's measure (the final message); then the two tests take the wider matcher for houses, red first by a planted house.
- D: the golden's 28 player and public rows are the owner's to sign, once, at the join (one cause: part M).
- W2: plants #183 to #188 owed as entries of `scripts/mutation-sweep.sh` with their `meta:` claims (bodies above).
- G: nothing owed by this lane; the reds above are the parent's.

## WHAT CHANGED, FILE BY FILE
- `tests/security/playerFilesAtRest.test.js`: arm (g) (W2), its title, its count and its forms; no other arm touched.
- `docs/chair/2026-12-05/sixteenth/feed-cure-4/STATE.md`: this file.
- Nothing under `src`; no golden, register or stored figure re-recorded.
