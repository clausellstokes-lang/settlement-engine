# TAIL HANDOVER: point 124b's tail, from RENAME-BUILD to a second seat (the chair's word, 01:13 UTC on 2026-11-29)

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

RENAME-BUILD (session_01ACmDYZf5H7Wm25sRmifNnm) keeps the K3 line:
- the K3 page proof after K3-3, K3-3 (d), and K8 (i)'s table;
- K3-2 (4)'s routing, as ruled at 01:13;
- the 124b registers and "TIP? 124b".

THE SECOND SEAT takes K5, K6, K2-10, K2-11, K7 and K2-12. Each is MEASURE FIRST, and the measure goes to the chair before the build.
- The rulings are in the chair's `rename/RULINGS-RENAME-BUILD.md`, under "THE TWELFTH CHAIR", and in the chair's messages (K2-12 is in the 01:13 message).
- The seat's branch is cut from the line `lane/join-2026-11-14`, which holds point 124 (landed at 6c270dcfb, the line at d41511438).
- It does NOT hold 124b's K3/K4 (this branch). None of the tail units needs them, except where a unit reads a renamed POWER: say so to the chair if one does.

## K5: a town's name may open on any capital (READER 124's finding 8). CONFIRMED by grep at ba401a3b9; nothing built

- **The fault.** `properFill` tests `/^[A-Z]/`, so a town whose name opens on Ö or Á prints no desk blocks, and a rename to an ASCII name lights them. C dp-thorp-21 Ögedeidavan ("Ask where Ögedeidavan gets its salt…", the general desk) and dp-hamlet-49 Ögedeikum are the two C towns K1's TIP named.
- **TO CURE** (read the name with `/^\p{Lu}/u`, as `display/stateProse/defenseStateProse.js :: properFill` already does since L3):
  1. `src/domain/display/stateProse/generalStateProse.js` :: properFill (the `/^[A-Z]/` return, about line 172);
  2. `src/domain/display/stateProse/stressorsStateProse.js` :: properFill (about 153);
  3. `src/domain/display/stateProse/powerStateProse.js` :: properFill (about 190);
  4. `src/domain/display/criticalImportRow.js` :: properFill (about 68; economy imports it), with its MIRROR `src/domain/facts/criticalImportBroughtIn.js:42` (`proper`, "the desk's proper fill as a test": keep the two equal).
- **TO NAME, not cure** (each an ASCII capital test, but not a name into a proper slot):
  - `display/labelCase.js:111` (`/[A-Z]/` anywhere: a capital means "a writer chose its case"; a name with only a non-ASCII capital goes to tokenCase: check what that does to "Ögedeidavan" before naming it harmless);
  - `traditions/traditionDescription.js:352` and `crisis/crisisHooks.js:75` (house LABELS, catalogue words);
  - `generalStateProse.js` about 394, 524 (calamityFill) and 1366: common-noun fills that lower-case a label; a non-ASCII-capital value is refused, the safe side;
  - `summary/tonightSheet.js:238` (a want's lead word);
  - `pdf/lib/headlines.js:29` (an acronym test);
  - `components/compendium/CompendiumDashboard.jsx:136` (an index letter);
  - `generators/power/governanceNarrative.js:74`: a GENERATOR, and NO BIRTH MAY MOVE.
- **The measure the ruling asks:** the towns of C and V whose pages gain blocks (records moved 0), by the page harness below.

## K6: an id-less record keeps its page through a rename (READER 124's finding 9). READ, not run

- `normalizeSettlement :: contentId` hashes {name, tier, population, fingerprint}. READER 124: 3 births with `id` and `_seed` deleted, renamed BEFORE the minted id is saved, re-deal (3 of 3); once the minted id is carried, the rename keeps it.
- What I read: every store LOAD path normalizes, so the id is minted in memory before any rename:
  - `lib/saves.js` (loadNormalize);
  - `lib/accountImport.js` (the JSON import, line about 624);
  - `store/galleryImportSettlement.js` and `store/galleryImportMap.js`.
- The roads to CHECK BY EXECUTION:
  - the persisted DRAFT (the store's persist middleware: is a draft rehydrated without normalize?);
  - any road that hands the store a record it does not normalize;
  - a hand-built fixture.
- When is the id first STORED: the next save after the normalize.
- The ruled build (on the chair's word): the town's rename stores the id the record derives BEFORE the name changes, where none is stored. An existing field; no new shape.

## K2-10, K2-11, K2-12, K7: as the chair's messages and the rulings file state them

- **K2-10** (two renames committed together lose one in the AI copy; `aiSlice.js :: applyCosmeticRename` reads before its awaits). Measure first: two PERSON or two POWER renames committed together, on the LINE.
- **K2-11** (`config.customName` and `_config.customName` keep the old name; the served document holds it). Measure first: does a regeneration or a section reroll name the town by its old name?
- **K2-12** (`activeConditions[].causes[].reason`, `populationHistory[].reason` on pulsed towns; the campaign's stores).
- **K7** (`facts/causeHouses.js` answers a `house:` need by the house's catalogue NAME, `nativeSemanticName`).

## The harness tools (in `rename/build/tools/` on this branch, and the record's `rename/tools/` and `rmeasure/tools/`)

- **The corpora:** `rmeasure/tools/plan-C.json` and `plan-V.json` (900 births each, every size).
  - "small" = rows 0-99, 150-249 and 300-399 (thorps, hamlets, villages: 300).
- **A births-only measure:** copy a vitest file into `tests/domain/zz_*.test.js` (add it to `$(git rev-parse --git-common-dir)/info/exclude`), with `PLAN=…`, `RANGE=a-b`, `OUT=…jsonl`.
  - Write output with `appendFileSync`: the suite's setup silences `console.log`.
  - `tools/k3c8-measure.test.js.txt` is the pattern (birthConfig(row.config), loadGenerationLawPayloads first).
- **The page harness** (the pages as the app renders them, owner's and shared):
  - Build: `node tools/build-k3.mjs <tree> <out.mjs> <harness.jsx>` (esbuild, the store mocked; `rename-harness.jsx` exports `ownerPage` / `sharePage`).
  - Run: `node tools/rboot-plain.mjs <tree> <bundle.mjs> <plan.json> <out.jsonl> <from> <to>` (jsdom; ABSOLUTE paths; about 10 small towns a minute).
  - `tools/k3p-harness.jsx` is the pattern (born, renamed, the pages, the diff).
- **Sizes:** `tools/sizes.mjs <dist>` on a FRESH `rm -rf dist; npm run build`.

## The traps (each hit tonight)

- **A fresh container needs** `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08`, or `tests/lint/ledgerCitationIntegrity` reds at load.
- **`npx husky` in every checkout you push from.**
  - A worktree's `node_modules` symlink reads as dirty: add `node_modules` to `$(git rev-parse --git-common-dir)/info/exclude`.
  - The lighting census refreeze refuses a dirty tree.
- **Before every push:** `git fetch origin <branch>` and `git rev-list --count FETCH_HEAD..HEAD`; push only above 0. A tip the remote holds hands the hook no ref lines, and the hook runs the whole check.
- **Tests written through the editing tools can carry RAW private-use characters** where you meant ``: check with a script and write `\uXXXX`.
- **NEVER END THE TURN WHILE A RUN IS IN FLIGHT** (the chair's 00:40 rule). Wait in pieces under ten minutes; read `ReadNotifications` about every quarter hour.
- **Take every hour from `date -u` IN THE SAME COMMAND that writes it.** Twice tonight I wrote a guessed hour.
- **A gate is never read through a pipe:** `sh scripts/gate-tail.sh <command…>`.
- **`npx vitest run` with no file is never run.** One heavy run at a time; never edit `src/` while a measure that imports it is running.
- **Pre-existing reds, so you do not chase them:**
  - `tests/property/editCorpusRatchet.test.js`: 3, identical on dd57dfc54 and later: 328 vs 327; E8 10 vs 9; reaches [697, 282, 2791] vs [695, 275, 2179];
  - `tests/build/generationWorkerLazy` (the ceiling);
  - the line's four in `tests/lint` (proseCorpusBytes ×2, proseComposed, siteCoherenceRatchet C1);
  - `tests/build` under VERIFY_DIST=1: the base's 13;
  - `faithObservationFloorWf0`: 2 (K1b-4).
