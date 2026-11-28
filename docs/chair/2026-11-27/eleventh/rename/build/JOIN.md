# POINT 124's JOIN (`lane/stack-124-cure2-2026-11-28`): the chair's rulings K2-4 to K2-7 and K-REG-2

RENAME-BUILD, 2026-11-28. The branch is cut from 91a2a825f (point 124's tip, code = 864b6e493); it merges the line, `lane/join-2026-11-14` at 14f4acfd7. Every figure below is a script's or a test's (CONFIRMED) unless marked PLAUSIBLE.

## The commits

| commit | what |
|---|---|
| 9bccdbe4b | **K2-4.** The town's rename copies an edited record through `domain/clone.js :: deepClone`. `deepCloneHotPath` was RED on 91a2a825f; it is now green, with the rename tests. |
| d15169715 | **K2-6.** `substituteWholeWord` moves to the leaf `lib/wholeWord.js` (re-exported by `narrativeMutations.js`). `vite.config.js` pins the leaf to the eager kernel chunk (the chair accepted it, 19:58 UTC). |
| 9e06e5832 | The merge of 14f4acfd7. Clean. |
| c540f4e62 | **K2-5.** `rekeyUserEditOriginal` reads the ledger through `isEdited`'s own read site (`ledgerOf`). The observed-shape check exits 0 against the line's baseline, unchanged. |
| a1e52d761 | **K2-7.** The line's case "nothing laid by alone still prints MODERATE v1" is re-pointed by meaning: C dp-thorp-19 now draws v4, so the case moves to C dp-thorp-13. A mutant reds it; its row is in `K1-REPOINTS.md`. |
| c5bf2d887 | The wiring census, by its own door: the stamp only, producerIndexFiles 1470 -> 1472, ROWS 0. |
| 06e333035 | The lighting census, by its own door: files 3829 -> 3834 (point 124's five test files). The fall of titles is traced below. |
| 0b7ddf8c0 | Writer-reach, by its own door: shapesDigest 08f7da56 -> 76c3328f; cohort 1366 -> 1366. |
| edc9dae70 | **K-REG-2 (1).** The news-voice, news-headline and prose-family contracts and the OSR walker's producers arm, re-recorded once through their own libraries in ruling OC1's form. The cause is K1b; the five introductions all go into applied|tradition, 18 -> 23. |

## K2-6 on fresh dists (`rm -rf dist; npm run build`; `tools/firstpaint.mjs`, entry + modulepreloads)

| tree | modulepreloads | first paint raw / gzip / Brotli | vendorPdfLazy absence arm; engineChunkLazy preload arm |
|---|---|---|---|
| 9bccdbe4b (K2-4 alone) | 8 (narrative-mutations) | 1,200,339 / 383,054 / 321,569 | RED / RED |
| the leaf without the pin (not committed) | 8; the leaf is folded INTO narrative-mutations | 1,200,339 / 383,032 / 321,544 | RED / RED |
| d15169715 (K2-6) | **7** | 1,199,008 / 382,494 / 321,208 | **green / green** |

The other four reds in those two files are the base's own: the engine-size arm and three first-paint budgets.

**The bytes proof of K2-4 and K2-6** (`tools/k24-harness.jsx`). The town's rename by its one writer, with no edit and with both homes edited through `applyUserEdit`, was compared by JSON sha1 at 91a2a825f and at d15169715. It differs on **0 of 900 C and 0 of 900 V**, with and without an edited home, and the born record also differs on 0. `editedAt` is the clock's and is held out of the hash.

## The sizes, for the owner's signing (fresh dists; `tools/sizes.mjs`; `results/JOIN-sizes-*.json`)

| chunk | the join (raw / gzip / Brotli) | against the line 14f4acfd7 | against 5ad631588 |
|---|---|---|---|
| first paint (entry + 7 modulepreloads) | 1,199,052 / 382,496 / 321,232 | +2,605 / +1,026 / +936 | +2,605 / +1,022 / +931 |
| the generation worker | 2,744,088 / 847,914 / 648,617 | +0 / +0 / +0 | +0 / +0 / +0 |
| the engine chunk | 937,182 / 307,197 / 249,477 | -65 / -27 / -320 | -65 / -28 / -195 |
| the PDF render worker | 3,150,676 / 1,019,971 / 830,082 | +305 / +118 / +324 | +273 / -10 / +40 |
| the advance worker | 3,007,219 / 972,512 / 757,415 | +148 / +20 / +101 | -47,685 / -14,921 / -10,852 |

The generation worker's file is byte-identical in all three builds (the same hashed name, `generation.worker-9WZMNtSE.js`). That is NOTED, not chased.

## The registers (K-REG-2): the lighting census's fall, traced

The census counts only CREDITED files' titles; a parked file counts none. Here are the figures by the census's own readers (`tools/titledump.sh`, a scratch copy of the walker, deleted after):

| | files | parked | titles | suiteTitles |
|---|---|---|---|---|
| the line 14f4acfd7 | 3,829 | 509 | 32,170 | 8,949 |
| point 124's tip 91a2a825f | 3,832 | 511 | 32,102 | 8,935 |
| the join edc9dae70 | 3,834 | 511 | 32,123 | 8,942 |

**77 titles are present at the line or at 91a2a825f and absent at the join** (`results/JOIN-titles-absent.json`). All 77 are the line's, and none is a finding:
- **69 are in the two files point 124's K1b re-point PARKED** (f383108a9, ruling K1b-1): `tests/security/traditionDescriptionSharedPage.test.js` (61) and `tests/domain/dossierSearchTraditions.test.js` (8).
  - The re-point kept the old arm VERBATIM in a loop over the record's earlier forms (0.9.0 and stampless), and added its 0.10.0 twin. The census cannot see a title made in a loop (`TEST_UNREGISTERED: it`; `SUITE_NOT_STRAIGHT_LINE: describe`), so it parks the file.
  - **Every case still runs.** Both files were run on each tree: the line 69 of 69 passed; the join 73 of 73 passed.
  - Every title of the line runs verbatim at the join, except two. Each of those two runs twice, under the 0.9.0 and the stampless form, and beside its 0.10.0 twin:
    - "the party link serves those rows byte for byte, and they are the owner's set, not one derived from id";
    - "searching the name of a rite the id-derived set holds but the owner's set does not finds nothing".
- **8 are K1's re-points**, each a title changed one for one, with its meaning kept:

| file | the line's title | the join's |
|---|---|---|
| defenseRingNoteProjection | soak1k-10, soak1k-11 and **soak1k-41**: … three variants in all | … **soak1k-35** … |
| defenseRingNoteProjection | … (no seed: the original sentence) | … (no seed; since point 124 keyed on the id the share keeps) |
| repeatOnceTonightTraditions | **soak1k-48**: "Kept in Seedtime, the eleventh and twelfth weeks." once … | **soak1k-53**: "Kept in Highsun, the sixth and seventh weeks." once … |
| traditionsSameWindowChain | **soak1k-5441**: the same over a two-week window | **soak1k-3478** … |
| defenseWordsFindings | V dp-hamlet-114, -115, **-126** … | … **-121** … |
| fortuneLastingSentence | … under other **names** | … under other **ids**: point 124 keys the pick on the id |
| fortuneMeritSentence | … under other **names** | … under other **ids** … |
| traditionDescription | THE DRAW KEY carries … (String(_seed ?? id), …) | … (point 124: the town's pick key, its id, else String(_seed ?? id), …) |

## The gates on the join

- `tests/lint` whole on a1e52d761: 10 files red. Four are the line's own; seven are point 124's registers, re-taken above. **On edc9dae70: 3 files red, 4 tests, exactly the line's four.**
- `tests/build` whole under VERIFY_DIST=1 on a FRESH dist of 0b7ddf8c0: **13 red, exactly the base's**: engineBundleReplay ×3, engineServiceCore ×1, engineServiceStoreParity ×4, generationWorkerLazy's ceiling ×1, and vendorPdfLazy's engine-size arm and three first-paint budgets ×4. 609 passed.
