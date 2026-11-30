# TIP? 124d — K12: a person's rename moves the GENERATED sentences about that person, by the town's rule (PERSON-RENAME 2)

> Written by PERSON-RENAME 2, the thirteenth chair's seat (session_01FbPLbfwr9Z4QGmaBvzwqyi), which resumed the twelfth chair's PERSON-RENAME at 95f42f101. **The tip is the commit that carries this file.** Its code is c920ede99's merge with the line b340f50a0, the two registers by their doors (856cc6234, 2d9b67e34), and **K12-S1** (READER 124d's stopper): red first 1e94208f8, the cure 89f8c61a8, the lighting census by its door 387d7923b. Every later commit is docs and results only.
> **SUPERSEDES the TIP sent at ae0488ccc**, which did not stand (the chair's ruling K12-S1, 09:53 UTC on 2026-11-30).
> **CONFIRMED** means executed by a seat of this lane, with its raw rows under `results/`. **PLAUSIBLE** means read, not executed.

## K12-S1: A NEW NAME THAT HOLDS THE OLD ONE (READER 124d's stopper; the cure before the landing)
- **The fault, CONFIRMED at ae0488ccc.** Two rules ran over one text in sequence, and the second found the old name inside what the first wrote:
  - "Minghao Ma" -> "Old Minghao Ma" wrote "Old Old Minghao Ma" in a keyed goal;
  - "-> Minghao Ma II" wrote "Minghao Ma II II";
  - "Daiyu Li" -> "Sir Daiyu Li (the elder)" wrote "Sir Sir Daiyu Li (the elder) the elder's".
  - There were two causes, as the reader read them: `goalRuleOf` composed `sentence(bare(v))`, and for a PLAIN name `bareOf` is the name itself; and `personNameRewrite` composed `full(possessive(v))`.
- **The cure (89f8c61a8): each form of the old name is rewritten ONCE, in ONE pass.**
  - `townRename.js :: rewrite` now runs a rename's steps over a text in order: the keyed goal's bare base, then the stripped possessive, then the full name.
  - What a step writes is MASKED by the K2-9 placeholder (no word character; fail-closed) from every later step. A step's shields are restored after it, exactly as the steps ran apart before.
  - `personBareNameRewrite` is now the keyed goal's WHOLE rule (the bare step first, then the sentence steps), and `factionRename.js :: goalRuleOf` takes it whole. Nothing composes one rule over another's output.
  - **One behaviour is made consistent, and it is stated here:** where the old bare base equals the new one ("Minghao Ma" -> "Minghao Ma (the elder)"), a keyed goal keeps the bare base. The bare step claims it, as any other bracketed new name writes its bare base into a keyed goal. Before, the full new name was written there.
- **Red first (1e94208f8; `results/s1/red-first.txt`):** three tests in `tests/domain/personRenameReachesSentences.test.js`, describe "K12-S1".
  - Red at ae0488ccc's src: "READER 124d's four renames ..." and "THE CLASS on V dp-village-98 and -99 ... (36 renames) ... and each RENAME BACK is byte for byte" (24 faults).
  - Green at base, a guard: "THE CLASS on a BRACKETED old name with a keyed goal ...". There the bare step's own shields already kept the passes apart.
- **The judge is a neutral ORACLE:** the same rename to a name of the same shape that holds no old name ("Odalric Venn", "Odalric Venn (the elder)"), its forms then swapped textually for the new name's (the stripped possessive, the full name, the bare base).
- **Mutants (`results/s1/mutants.txt`), each red, the tree restored after each:**
  - S1-M1, the mask dropped (what a step writes is visible to later steps): 2 red;
  - S1-M2, the claim dropped: 1 red;
  - S1-M3, the bare step run last: 3 red.
  - The earlier mutants on townRename's moved lines (M4, M5, M8) were re-run on the cure under their new spellings: each red (M4: 3, M5: 3, M8: 6 tests, over five test files).
- **PROVEN (CONFIRMED), at 387d7923b's code:**

| proof | before the cure (ae0488ccc) | at the cure |
|---|---|---|
| the reader's 36 renames (9 plain people on V dp-village-98 / -99 x 4 shapes): wrong against the oracle | 16 renames, 28 leaves (the reader's own detector: 14, 23) | **0** |
| the same: the rename back byte for byte | 28 of 36 | **36 of 36** |
| CORPUS-WIDE, every person the measure renames, x 4 containing shapes (C 9,276 / V 9,220 renames): wrong | C 7,718 renames, 18,542 leaves (control on C) | **C 0, V 0** |
| the same: back byte for byte | C 5,827 of 9,276 | **C 9,276, V 9,220 (all)** |
| the whole measure (`results/s1/k12d-summary.txt`) | | **identical line for line to the merge's** (31,493 / 31,141 -> 0; DM lines 22,877 / 22,571 as typed; others unmoved; back 4,621 of 4,624) |
| the keyed bare base (`bare-*` rows) | | **byte-identical to the merge's** (79 -> 0, 79 -> 0; another's 83 / 79 unmoved; the limit 116 / 162) |
| births (sha1) equal to b340f50a0's | | **900 / 900 and 900 / 900** |

- **THE LINE's OWN RENAMES, MEASURED, NOT CURED (the chair's "ALSO MEASURE"):** `tools/k12s1-line.test.js.txt`, `results/s1/line-town-power-summary.txt`. Every town renamed to "Old X" and "X Reach"; every power to "Old X" and "X Reformed"; judged against the oracle.
  - **The town's rename (`renameTownInRecord`): 0 wrong**, C 1,800 and V 1,800 renames.
  - **A power's rename (`applyFactionRenameToSettlement`) DOES write a doubled name:**
    - C: 6,268 of 6,940 renames, 55,392 leaves, in 742 towns;
    - V: 5,668 of 6,416 renames, 54,786 leaves, in 737 towns;
    - e.g. "The Elder Council carries out what the Old Old Occupation Authority decides." and "The Household Council Reformed Reformed keeps the seat".
  - **It is the LINE's.** On b340f50a0, the first 200 towns of each plan give identical rows (1,690 cases equal, 0 differ; 790 wrong leaves on both trees; `results/s1/line-base-control.txt`).
  - **The cause, as read (PLAUSIBLE, not executed apart):** `factionRename.js :: substituteName` runs its three passes in sequence: the article form "the X", the full name, the prose form. It is the same class, and it is for its own unit.

## FOR AN INDEPENDENT READER: WHERE TO LOOK
- **The rule:** `docs/chair/2026-11-28/twelfth/OWNER-ANSWERS-2026-11-30.md` section 1, on `lane/chair-2026-11-08`. The owner left K12 to the chair, and the chair decided the town's rule. A person's rename moves the GENERATED sentences about that person, with the town's shields and do-nothing rule. The DM's own words are never rewritten, on any path.
- **The chair's rulings to this lane** (recorded on the chair's branch; quoted in `STATE.md`):
  - the edit ledger's `originalValue` is the engine's sentence, and it FOLLOWS the rename;
  - the bare base in a keyed goal: BUILD;
  - merge b340f50a0 plainly;
  - first-paint growth of at most 1,500 B raw is SIGNED (thirteenth chair, 2026-11-30, under the owner's grant).
- **The code:**
  - `git diff b340f50a0 <tip> -- src` shows two files, `src/domain/factionRename.js` and `src/domain/townRename.js`.
  - In `factionRename.js`, `applyNpcRenameToSettlement` / `npcRenameChanges` add the sentence homes and the keyed goal's bare base.
  - In `townRename.js`, `personNameRewrite` gains the stripped possessive; `personBareNameRewrite` is new (the keyed goal's whole rule since K12-S1); and `rewrite` runs a rename's steps in one pass (K12-S1).
- **The tests:**
  - `tests/domain/personRenameReachesSentences.test.js` (new);
  - `tests/store/personRenameDuringAdvance.test.js` (new);
  - `tests/foundry/personRenamePrints.test.js` (new);
  - the moved pins: `tests/domain/npcRename.test.js`, `tests/domain/crisisRenameCascade.test.js` and `tests/property/editCorpusRatchet.test.js` ([21,14] -> [21,2]).
- **The registers**, each moved by its own door in its own commit:
  - NPC_NON_CASCADED_SURFACES goes 14 -> 2 (a shrink). Its 12 rows move to NPC_SENTENCE_SURFACES and cite the owner's page.
  - `scripts/.writer-reach-baseline.json` (`--write`): 83261724a, 6cb1c3bd4, and at the merge 856cc6234.
  - `tests/lint/.lighting-census-baseline.json`: e343c3bf0, f1ee003a3, at the merge 2d9b67e34, and at K12-S1 387d7923b (titles 32,379 -> 32,382; suiteTitles 9,025 -> 9,026).
  - writer-reach at K12-S1: `node scripts/check-writer-reach.mjs` exits 0 with no write; the walker is green.

## THE UNITS
| unit | commits | proof (CONFIRMED) |
|---|---|---|
| K12 red first | df5595e22 | 13 of 26 red on 8b450f0a5's src, each for its reason (`results/red-first-base-src.txt`) |
| K12 cure, the town's rule | e26606e1d; gate fixes 6af590456, a859f70ca | mutants M1-M9 each red (`results/mutants.txt`) |
| the bare base in a keyed goal: red first, cure, the intent read by its own key | 1971bc228, 4cdbdb454, 6c8651f00 | 7 of 18 red first (`results/red-first-bare-base.txt`); MB1-MB4 each red (`results/mutants-bare.txt`) |
| the merge with the line b340f50a0 | c920ede99, then 856cc6234 and 2d9b67e34 (the two registers, by their doors) | only the two registers conflicted; each was taken from b340f50a0 and regenerated by its door |

## THE MEASURE AT THE MERGE (2d9b67e34 vs b340f50a0; 900 + 900 births, plan-C and plan-V; `results/merge/`)
| measure | C | V |
|---|---|---|
| generated old-name leaves, before -> after | 31,493 -> **0** | 31,141 -> **0** |
| the stripped possessive | 49 -> 0 | 78 -> 0 |
| the keyed bare base (goals keyed by id to the person) | 79 -> 0 | 79 -> 0 |
| goals keyed to ANOTHER person (asserted unmoved) | 83 -> 83 | 79 -> 79 |
| other people's, houses' and powers' names unmoved | 2,319 / 2,319 | 2,305 / 2,305 |
| DM-written lines kept as typed (field and ledger value) | 22,877 / 22,877 | 22,571 / 22,571 |
| rename back (A to B to A) byte for byte | 4,621 of 4,624, both towns together | |
| births equal to b340f50a0's (sha1) | 900 / 900 | 900 / 900 |
| the shared page: stored stamp / served projection, old name | 334 -> 0 / 13,181 -> 0 | 341 -> 0 / 13,103 -> 0 |

- **The rename back's 3 exceptions are one cause, the generator's FULL possessive.** "Mist Finsson (the cartographer)'s" comes back as "Mist Finsson the cartographer's". The cases are C dp-city-40, C dp-metropolis-82 and V dp-town-148. This is named and tested ("THE NAMED EXCEPTION ...").
- **The PDF bytes** (`pdftotext`, V's six towns; `results/pdf/`): the renamed person's every old form prints 0. The full name was 26, 22, 26, 18, 32 and 21 before.

## THE FIRST PAINT (CONFIRMED 08:09 UTC, and again at the cure at 11:27 UTC, on 2026-11-30)
- **How measured:** `npm run build`, then `VERIFY_DIST=1 npx vitest run tests/build`. Run at 1d758f5d4 (the same src as 2d9b67e34), again at 6ed1a0fb7 (the cure's src, 89f8c61a8), and on b340f50a0 in a second worktree.
- **The tool:** `tools/firstpaint.mjs` replicates `tests/build/vendorPdfLazy.test.js :: entryStaticClosure` and `entryTransferMeasurement`. The test's own assertion messages print the same totals on both trees.
- **Rows:** `results/tip/first-paint-*.txt`; at the cure, `results/s1/first-paint-s1.txt`.

| first paint (8 files, the entry's static closure) | b340f50a0 | before K12-S1 (ae0488ccc) | **the tip (with K12-S1)** | growth at the tip |
|---|---|---|---|---|
| raw | 1,205,770 | 1,206,367 | **1,206,656** | **+886 B** (inside the signed 1,500 B; K12-S1 adds 289) |
| gzip (level 9) | 384,763 | 385,009 | 385,142 | +379 B |
| Brotli (quality 11) | 322,918 | 323,249 | 323,452 | +534 B |

- **Why it grows:** `townRename.js` is in the eager chain (settlementRenameHelpers imports it), and 124d adds the stripped possessive, `personShieldsOf`, `personBareNameRewrite`, `bareOf` and `strippedFormOf` to it. `factionRename.js` stays lazy (factionRenameDoorLazy is green).
  - Rollup moved code between the entry chunk and engine-core: index -5,078 B, engine-core +5,675 B.
  - The generation worker bundle went 2,746,240 -> 2,745,443 B.
- **tests/build, VERIFY_DIST=1:** 609 passed, 13 failed, 6 skipped on all three trees. They are the SAME 13 titles (`results/tip/tests-build-reds-*.txt`, `results/s1/tests-build-reds-s1.txt`; `diff` empty), all the line's:
  - vendorPdfLazy ×4 (the three first-paint budgets, which the line is already past at 1,205,770 against 1,175,492, and the engine-chunk size);
  - generationWorkerLazy ×1 (the worker ceiling);
  - engineBundleReplay ×3, engineServiceCore ×1 and engineServiceStoreParity ×4 (the edge bundle is stale against src: never rebuilt by a seat).

## THE GATES AT THE TIP (re-run at the cure where marked K12-S1)
| gate | result | against b340f50a0 |
|---|---|---|
| **K12-S1:** the touching test files (92: every test file this branch changed since 8b450f0a5, plus every test file naming the rename modules; tests/build excluded, run above; list in `results/tip/touching-files.txt`) | **2,014 of 2,018** (the 3 new tests in). The reds are editCorpusRatchet A3/A4/A7, and proseComposed A0b (a tests/lint file in the set; the line's). `results/s1/touching-reds-s1.txt` | editCorpusRatchet: the same 3 titles and the same assertion figures as on b340f50a0 (328 vs 327; E8 10 vs 9; [697, 282, 2791]; `results/tip/editCorpusRatchet-fail-*.txt`) |
| **K12-S1:** the 43 fast files naming the rename modules (domain, store, lib, foundry) | 457 of 457 at 89f8c61a8 | |
| `tests/lint` whole, once, through `sh scripts/gate-tail.sh` (at ae0488ccc; NOT re-run at the cure: its 18 touching lint files, the lighting walker and writer-reach were) | 236 files: 233 pass; 3,450 of 3,454 titles (exit 1). The 4 reds are proseComposed A0b, proseCorpusBytes RAW and GZIP, and siteCoherenceRatchet C1 (`results/tip/lint-whole-reds-tip.txt`) | the 3 files, run on both trees: the same titles and the same assertion messages (`results/tip/lint-reds-messages-*.txt`; `diff` empty). They are the line's |
| **K12-S1:** `npm run typecheck:ratchet` | exit 0: 167 errors, ceiling 167 (at 89f8c61a8) | |
| **K12-S1:** `npm run typecheck:domain:strict` | exit 0: 1,113 errors, ceiling 1,113 (at 89f8c61a8) | |
| **K12-S1:** `node scripts/check-observed-shape-readers.mjs` | exit 0 (at 89f8c61a8) | |
| **K12-S1:** registers moved | the lighting census by its door (387d7923b; the walker 34 of 34 without the variable); writer-reach holds (exit 0, no write) | |

- The predecessor's STATE said "83 touching files" without recording the list, so it could not be rebuilt. The 92 above are a recorded superset, defined by the rule in the table.
- `npm run check:tail` was NOT run, by the chair's ruling: the chair runs the whole suite in four shards on this TIP.

## READER 124c's FOUR "NOT CHECKED" ITEMS (step 3)
1. **Two people of one name.**
   - HELD by test:
     - "TWO PEOPLE OF ONE NAME: both keys move (the join cannot tell them apart), and no sentence moves (the do-nothing rule)". This is C, a plain name, and the rename back is byte for byte. It is a guard (green at base), and M5 (no do-nothing) reds it.
     - "the bare rule's own do-nothing: null where two people share the name, or where a stored name IS the bare base".
   - HELD by measure: 0 do-nothing cases in 1,800 births (`results/merge/k12d-summary.txt`). No natural birth has twins.
   - NOT HELD, and named as LIMITS:
     - **(L1)** A bracketed twin's stripped possessive is held by construction, not by a test: `personNameRewrite` composes the possessive rule only behind a non-null full rule. A test would be green on both trees, so it would not be a red-first case.
     - **(L2)** Renaming one twin moves BOTH people's names and keys. This is the 124c join by name (`settlementRenameHelpers.js :: renameNpcImpl` renames by the old name), so it is pre-existing and outside K12.
2. **A rename during an advance.**
   - HELD by test (`tests/store/personRenameDuringAdvance.test.js`, which drives a write into `renameNpcImpl`'s await):
     - "(a) the written record still holds the person: the rename lands on it, its sentences moved, in one act" (red first);
     - "(b) the write moved the roster under the index: the rename refuses and nothing moves";
     - "(c) the DM's words on the written record stay as typed; the engine's original follows" (red first).
   - NOT HELD, and named as LIMIT **(L3)**: the product's real advance is not driven.
     - `renameNpcImpl` refuses on a canon town (`phase === 'canon'`, checked before and inside the producer).
     - The advance refuses an uncanonized world (`campaignAdvanceSession.js:695`, `world_not_canonized`).
     - So whether a world advance can write an open DRAFT town during a person's rename is PLAUSIBLE only (read, not executed). So is a stale advance writing after the rename (the reverse order).
3. **A lifecycle "New X" after an owner's rename.**
   - HELD by test: "a LIFECYCLE "New X" after the owner's rename of the town: a person's rename moves the person's sentences and none of the town's". This is C, red first. The town's name, owner mark, configs and chronicle are unmoved, and the rename back is byte for byte.
   - NOT HELD, and named as LIMIT **(L4)**:
     - a bracketed (V) person on the reborn town (the sentence rule is the same function, which V dp-city-21's test holds on a born town);
     - the reverse order, a resettle after a person's rename (the resettle is a canon-world outcome, where a person's rename refuses).
4. **The PDF bytes and the Foundry zip.**
   - HELD by test (both red first): "C: the old name prints nowhere; the new one prints" and "V: ..." (`tests/foundry/personRenamePrints.test.js`). They cover the Foundry zip's own bytes (store-only, so plain UTF-8) and the view model the PDF draws from.
   - HELD by measure: the PDF's own bytes, with pdftotext on V's six towns: every old form 0.
   - NOT HELD, and named as LIMIT **(L5)**: the PDF's bytes inside a test. The hole is real but NOT cheap. Probed (`results/tip/pdf-decoder-probe.txt`): the repo's own reader (`tests/helpers/jsPdfPaintedText.js`) reads 0 of a react-pdf dossier's painted text where pdftotext reads 74 ("Guild Council"). A byte test needs a new react-pdf decoder, or pdftotext in CI.
- **No red-first case was added:** none of the holes is both real and cheap. L1 cannot be red first; L5 needs a new decoder; L2-L4 are outside K12's code or unreachable by the product's own guard.

## THE NAMED LIMITS (all)
- **(L0)** A bare base outside a keyed goal: C 116 and V 162 leaves are left, by the do-nothing rule. A second person shares the base, and the text cannot say which person it means.
- **(L1)-(L5)** as above.
- **(L6)** The AI copy (K2-10) shares `personNameRewrite`, with the possessive, but NOT the keyed bare base, which is record-only. It is covered only by K2-10's own tests.
- **(L7)** Not reached: cloud rows, the hosted database, the edge bundle (stale on the line; see tests/build).
- **(L8) THE LINE's, measured for the chair, not cured:** a power's rename writes a doubled name when the new name holds the old one: C 6,268 of 6,940 renames, V 5,668 of 6,416; identical on b340f50a0. See K12-S1 above. It is for its own unit.
- **(L9)** The AI copy (K2-10) takes the cured `personNameRewrite` (one pass) with no test of its own for the containing class. The rule is the same function the record's sentences use.
