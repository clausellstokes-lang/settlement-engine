# THE INSTRUMENT LIVES, ITS FIRST RUNG MEASURED: THE CORPUS's SAVE ROW AS THE PRODUCT's (RENAME-TAIL; written 04:24 UTC on 2026-11-29)

The chair's ruling of 03:41: measure in the K9 scratch tree, nothing committed. TREE `../k9` = this branch at 304627c54 (src as
906609cf2) + `tools/k9-save-row.patch`:
- the corpus's producer 2 save rows, by `K9_SAVE_ROW`:
  - (A) `config` alone added, as the product writes it (`SaveToLibraryButton.jsx`: `config: settlement._config || null`);
  - (B) the rows written and listed by the product's own local writer (`lib/saves.js :: saves.save` then `saves.list`, the
    store's full entry: 15 keys, no `phase`, as the product has it);
- SCRATCH ONLY: the gate's two drift stops bypassed (a corpus edit is a detector-source edit);
- `src/lib/supabase.js` lines 17 to 19 `import.meta.env` read as `import.meta.env?.`: WITHOUT IT `lib/saves.js` CANNOT LOAD IN
  PLAIN NODE (CONFIRMED: "Cannot read properties of undefined (reading 'VITE_SUPABASE_URL')"), so (B) costs a product file.

The control is the same tree with no variant. Each instrument was run ALONE, three times. Prints are in `results/k9-save-row/`.
CONFIRMED by execution unless marked.

## THE GATE (`check-observed-shape-readers.mjs`, legacy-leaf, the baseline's own mode), against the control
| | A | B |
|---|---|---|
| NEW rows | 3 rows, 4 reads, 2 files | 51 rows, 79 reads, 22 files |
| the rename's `config on save` x4 (settlementRenameHelpers.js), NEW on the control | gone: judged, and it passes | gone: judged, and it passes |
| frozen rows GONE | 85 rows, 122 reads, 53 files | 109 rows, 160 reads, 70 files |
| ... GONE TRUE: `<key> on save`, the key now produced | 4 rows, 8 reads (`config on save`: customContentUsage, deriveRegionalState x5, relationshipGraph, campaignContentBindingSession) | 28 rows, 46 reads (config, tier, aiData, savedAt, versionHistory, seed, accessState) |
| ... GONE BY EROSION: `<key> on config` | 81 rows, 114 reads | the same 81, 114 |
| frozen rows lowered | 2 (`on config`, erosion) | the same 2 |
| rows raised | 0 | 0 |

THE EROSION, CONFIRMED (`results/k9-save-row/homes-*.json`):
- On the control, `config` is a single-homed name (home: settlement). Under A and B it gains a second home, `save`.
- The legacy detector's UNGROUNDED rule binds only single-homed names (`legacy-reader-shape-scan.mjs:338`). So every
  `<x>.config` read whose `<x>` the resolver cannot follow stops being judged.
- The shape's keys are the same 32, so not one of the 81 rows is found false. Examples: `causalState.js:977`
  `s?.config?.primaryDeitySnapshot`; `mutateWorld.js` `config.nearbyResourcesState`.
- Under B the single-homed names also change: 1,308 -> 1,312. Lost: config and three `wnpc_*` ids. Gained: aiData and the four
  toggle bags.

THE NEW ROWS, LISTED, NOT TUNED:
- A: `_cutRoutes on config` x2 and `nearbyResourcesState on config` (`deriveRegionalState.js:143, :205`, now grounded on
  save.config), and `magicExists on _config` (`settlementConfigMigration.js`). The product writes those keys under its own
  conditions (`configSlice.js:35`; the events; `settlementConfigMigration.js:50`); the corpus's config is a born `_config` of 6
  keys. The corpus's reach, not the product's fault (PLAUSIBLE: read, not run).
- B: A's four, plus:
  - 63 reads on `aiData` (aiSettlement, aiDailyLife, chronicle, eventNarrativeSnapshots, pinnedNpcs, dossierNotes,
    narrativeMode, narrativeGeneratedAt, narrativeSourceFingerprint);
  - 11 on `institutionToggles` (require, allow, forceExclude).
  - The corpus's rows carry `aiData: {}` and `{}` toggles, as a fresh save does. The product fills them later (the AI layer,
    the wizard), so they are unproduced in the corpus.
- AND ONE ABOUT THE PRODUCT: `phase on save` (`domain/campaign/canon.js:15`, `save?.phase || save?.campaignState?.phase ...`).
  No product row carries `phase`: the first arm is dead on every row.

## THE OTHER INSTRUMENTS, EACH ALONE
| instrument | control | A | B |
|---|---|---|---|
| `observedShapeReaders.walker` | 4 red: SHRINK-ONLY, ERASURE GUARD, LIVE ESTATE (this branch's two identities; the scratch's digest), A1/A7 (reads 2,206 -> 2,210, identities 1,551 -> 1,552: the rename's four) | 5 red: those, plus the UI cohort (identities 129 -> 123, files 49 -> 45). ERASURE GUARD: 86 rows, 85 marked "INSTRUMENT EROSION" (the 81, and the 4 true `config on save` it cannot tell apart), 1 lawful repair (normalizeSettlement's neighbourNetwork, K6). Banked explained writers 79 -> 78: `migrationDirection on config` ERODED, a declared identity | 5 red: ERASURE 110 (109 marked erosion); UI cohort 129 -> 123, files 43; banked 79 -> 78 |
| `newsHeadlineContract`, `newsVoiceContract` walkers | green 8, 8 | green 8, 8 | green 8, 8 |
| `proseFamilyContract.walker` | green 8 | green 8 | green 8 |
| graph, migration, flavorFields census, sentinel, baseline | green 8, 26, 7, 35, 59 | the same | the same |
| `check-writer-reach.mjs` | HOLD, judged 12,726 (LIT 705) | HOLD 12,727 (LIT 706) | HOLD 12,740 (LIT 710, LIT-NAME 10,624) |

## WHAT A GOVERNED BUNDLE WOULD HOLD (read, not built)
- `scripts/lib/observed-shape-corpus.mjs` (producer 2's rows): a DETECTOR SOURCE, so a schema rung (46 -> 47), migrations in two
  acts, with its `--migration-review` bundle and the re-frozen `scripts/.observed-shape-readers-baseline.json`.
- For B also: `src/lib/supabase.js` (`?.`, a product file) and the corpus's localStorage stand-in.
- Its rows:
  - the true clears (A 4/8; B 28/46) and the rename's 4;
  - the new identities, which `--write` may not add (A 3; B 51), each admitted by the rung;
  - the walker's literals (the UI cohort 129/49; banked 79), and `tests/lint/observedShapeBank.literal.js` if a banked row moves.
- THE STOP IN IT: the 81 eroded rows and the 2 lowered ones. One of them is a declared explained writer. A `--write` banks the
  loss, and the erasure guard calls that a STOP.
- The legacy detector is byte-frozen (blob 0310fa9f). So either rung keeps those rows only:
  - by a ruling on each eroded row; or
  - by the gate judging in the exact-origin mode, which binds no leaf name.
- Making `config` single-homed again by naming the save's config otherwise would shape the corpus to the detector: not proposed.
- NEIGHBOURNETWORK's re-address (K6) is the same under A and B (settlementId.js NEW 1, normalizeSettlement.js lawful repair):
  its own door, in the same pass.
