# HANDOVER: point 124b, from RENAME-BUILD to "RENAME-BUILD 2" (the chair's word, 05:06 UTC on 2026-11-29)

**The starting point.**
- The branch is `lane/stack-124-rename-wip-2026-11-28`; start from the commit that holds this file.
- The line `lane/join-2026-11-14` is merged in at d41511438 (point 124 landed there, its tip 6c270dcfb).
- The rulings are in the chair's `rename/RULINGS-RENAME-BUILD.md` ("THE TWELFTH CHAIR") and in the chair's messages; K3-2 (7) is quoted below.
- Read first: `STATE.md`, `K3-PROOF.md` (with its § K3-3 (d)), `K3c8-MEASURE.md`, `K3-2-6-PROOF.md`, `K3-2-7-MEASURE.md`, `K8-INVENTORY.md`, `K3-SIZES.md`.

**What is built** (each red first; the commit messages say each proof):
- K4, and K3-2 A1-A5 (952b66bd9);
- (1) the body case (a97e256a7);
- (2) the faces pin (322a415db);
- (3) the sizes (4dd206d63);
- K3-3 `kind.office` (bb26162a7, 11a2a0f61);
- K3-2 (4) occupier, craftPower, creditor (52c732ccd, ab5bd80a0);
- K3-2 (5)(6) `kind.dmGuild` and `kind.dmThievesGuild`, the pglite roads test and the kind-key guard (159b534f1, c05a7a6bc);
- the rulerKindLabel pin (c03b448b8).
K3-4 is WITHDRAWN (the honorific is a pick: K8).

## (a) K3-2 (7), AS RULED (the chair, 04:18 UTC), NOT BUILT

The chair's words, in short:

**`face`:**
- The POSITIONS go under the owner-only rule as `kind.dmFace`, for the owner-side readers (the mint, the cast's faces, the pointer).
- The served kind holds THE ANSWER the shared page prints, `kind.leaderless`, BUT NOT AS TEXT: it holds WHICH leaderless line (the line's own id, or a small enum if the lines have none), and `leaderlessLineOf` prints the words from it. The pointer form names the stronger power from the live roster, as now.
- "A sentence stored as text at birth is the thing this program is trying to stop doing." If an id is truly not possible, say why before building.
- `kind.leaderless` joins `TRAVELLING_KIND_KEYS`; the guard's case covers `dmFace`.
- NOTE (mine): the rows of `data/stressPowerFaces.js` carry `leaderless` and `pointer` TEXT and no id. A small enum (a frozen, append-only list of the distinct leaderless lines, pinned like the faces table by `tests/data/stressPowerFacesAppendOnly.test.js`) is the likely shape. Name it to the chair first.

**`archetype`:**
- It travels where it is the label the page prints.
- Where a stored archetype would be "criminal" and the category is not: `kind.dmArchetype`, owner-only, with a planted guard case.
- NAMED LIMIT for the TIP: a stored "government" is ONE born name today (Elected Reeve). It is accepted because the page prints that label, and the office a seat was born as is not what the veil keeps. "other" is a class (3 | 5 names).

**The proofs asked:**
- red first, a stress power renamed (Quarantine Council) and served: no value of its kind maps one to one to its born name (the (ii) table re-run on the SERVED record: every served value a class or absent);
- the shared page's leaderless line unmoved on the 1 | 1 towns (C dp-thorp-126, V dp-metropolis-132), and the category label on the 1 | 2 (C dp-village-90, V dp-village-114, -120);
- with `dmFace` stripped, the owner's pages unmoved: 0 lines on the 150 + 150 (every 6th birth of C and V).

## (b) The files it will touch, and the tests that go red first

- `src/domain/facts/powerKind.js`: the shape, the writer's assembly `kindFromName`, `TRAVELLING_KIND_KEYS`, and the head.
- `src/domain/factionRename.js :: kindOfRecordBefore`: the writer; it computes face from `faceRowsOfName(oldName)`.
- `src/domain/people/stressPowerFaces.js`: `stressPowerRowOf` reads `kind.face` today and must read `kind.dmFace`; `leaderlessLineOf` must read `kind.leaderless`.
- `src/domain/factionArchetypes.js`: `factionArchetype` reads `kind.archetype`, so also `kind.dmArchetype`.
- `data/stressPowerFaces.js`: only if an enum of the leaderless lines is added. It is APPEND-ONLY and pinned.
- The tests: `tests/domain/powerKindKeepsOnRename.test.js` (cases (a)-(i): add the Quarantine Council served case, red first; the guard (i) covers dmFace); `tests/security/powerDmKindNeverServed.pglite.test.js` (add `dmFace` / `dmArchetype` to its fixture); `tests/architecture/powerKindNameReads.test.js` (the walker: keep counts and reasons true).

## (c) The registers

- **Moved by 124b, NOT re-taken (K-REG: named, each re-taken by its own door at the landing):**
  - the lighting census (`tests/lint/sovereigntyLightingContract.walker`): files 3,834 -> 3,841, 124b's new test files (K4's security test, powerKindKeepsOnRename, powerKindNameReads, stressPowerFacesAppendOnly, powerDmKindNeverServed, and the rest by K3/K4); titles too;
  - the wiring census (`tests/lint/proseWiringCensus.walker`, `node scripts/wiring-census.mjs --check`): "stale".
  - Run each door in CHECK mode and save its output under `registers/`, as `K-REGISTERS.md` did for point 124.
- **At exit 0 and to stay there (the chair's condition (4)):** `node scripts/check-observed-shape-readers.mjs` (shrink-only: a new top-level key on a power is a NEW identity: that is why the dm verdicts live inside the kind); `node scripts/check-writer-reach.mjs` (a key named like a field elsewhere can trip its bank: `craft` did, hence `craftPower`).

## (d) Every gate before "TIP? 124b"

- **The dependents**, each file alone. These are the 94 files that import `crimeSignal`, `thievesGuild`, `factionRename`, `facts/powerKind`, `npcGenerator` or `renameFaction`, plus the 70 that import `crisisCast`, `powerStrata`, `powerSupport`, `seatTable`, `seatCircumstances` (grep them again).
  - Pre-existing reds, so you do not chase them:
    - `tests/property/editCorpusRatchet` (3 tests: 328 vs 327, E8 10 vs 9, reaches; identical on dd57dfc54);
    - `tests/property/generatorGoldenMaster` (525 configs; identical on 952b66bd9; the owner's goldens);
    - `tests/domain/worldFactRederive`, `tests/generators/hookThemeDraws`, `tests/property/espionageDormancyFence` (each red on the line 6c270dcfb);
    - `tests/build/generationWorkerLazy`'s ceiling (the base's);
    - `tests/fixtures/brackwaterTables.js` is a fixture with no tests.
- **`tests/build` whole** under VERIFY_DIST=1 on a FRESH dist: the base's 13 exactly (engineBundleReplay ×3, engineServiceCore ×1, engineServiceStoreParity ×4, generationWorkerLazy ×1, vendorPdfLazy ×4). Green at c03b448b8.
- **`tests/lint`**: whole once, and each walker your change can touch alone. The line's four are pre-existing: proseCorpusBytes ×2, proseComposed, siteCoherenceRatchet C1. A fresh container needs `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08`, or ledgerCitationIntegrity reds at load.
- **The rest:** `npm run typecheck:ratchet` (ceiling 167) and `npm run typecheck:domain:strict` (ceiling 1113); the observed-shape and writer-reach checks at exit 0; eslint on every changed file.

## (e) What "TIP? 124b" must name

- **V's 7 pages beyond the name** after K3-3: A30 ×5 (the honorific pick: dp-thorp-2, -20, -68, dp-hamlet-25, -86) and A15 ×2 (dp-hamlet-83, dp-village-30). They are the ids' cure (K8), not 124b's.
- **The sizes** (`K3-SIZES.md`):
  - K3 alone: +1,316 / +535 / +526 first paint;
  - the generation worker +1,193 / +341 / +408 (no longer byte-identical; births 0);
  - 124b against the join's final tip: +2,311 / +881 / +606 at 4dd206d63, and +2,952 / +1,053 / +697 at c03b448b8;
  - the pin moved 0 bytes. Re-measure at the TIP.
- **The limits:**
  - "government" = Elected Reeve (above);
  - a classifier added later re-classes towns renamed before it (A4);
  - towns renamed before a verdict existed keep K3's rule (the name);
  - A5: the door id stays on the name;
  - the rename back is not byte for byte on 33 | 27 towns ("The Elder Council": the power cascade's article, pre-existing).
- **`K8-INVENTORY.md`** (the ids' design seat's first input; the chair: the id must be OPAQUE).
- **The registers named in (c).**

## (f) The harnesses, and what is written nowhere else

- **A births-only measure:** copy a vitest file into `tests/domain/zz_*.test.js` (add it to `$(git rev-parse --git-common-dir)/info/exclude`).
  - Drive it with `PLAN`, `RANGE`, `OUT` and the plans `rmeasure/tools/plan-{C,V}.json`.
  - Write with `appendFileSync`: the setup silences `console.log`.
  - Patterns: `tools/k3c8-measure.test.js.txt`; the reroll `tools/reroll-distribution.test.js.txt` (`SEEDS`, `CORPUS`, `N`, `K`).
- **The page proof:**
  - Build: `node tools/build-k3.mjs <tree> <out.mjs> <harness.jsx>`.
  - Run: `node tools/rboot-plain.mjs <tree> <bundle.mjs> <plan.json> <out.jsonl> <from> <to>` (absolute paths; about 10 small towns a minute; cities much slower).
  - `sharePage` / `ownerPage` return `{ views, picks }`: diff `.views`.
  - Patterns: `tools/k3p-harness.jsx` (+ `analyze-k3p.mjs`) and `tools/k3s7-harness.jsx` (renders the shared page with a kind field dropped).
  - The bundle is built ahead, so editing src while it runs does not change the run.
- **The surface instrumentation:** `build-k3m.mjs` with its `K3` map pointed at the classifiers (kept in scratch as `build-k3m2.mjs`; reproduce by editing the map). It logs each call by phase: stamp, owner, share.
- **The pglite fixture:** `tests/security/powerDmKindNeverServed.pglite.test.js` (net-current SQL by `netCurrentFn`, as gallerySeedLeak does).
- **Facts written nowhere else:**
  - The NPC reroll is RANDOM: compare in distribution, with two never-renamed stores for the spread.
  - `deriveStakes`' `factionId` holds the power's NAME (not `faction.<slug>`).
  - The crisis cast's `isOccupier` is called on no page (generation and the cast).
  - Every born creditor town also carries the `indebted` stress, so a creditor case needs the stress taken off (case (g)).
  - Full mode (`toPublicSafe` full, `_gallery_dm_full_json`) skips the recursive denylist BY DESIGN.
  - A DM share cannot hide a power whole: `card:faction:<id>` removes no power.
  - `faceRowsOfName` returns the two archetype rows [6, 22] for any name off the landed roster, so most powers' face is that class.
  - Messages from the chair can arrive 30-40 minutes late while a turn runs: read `ReadNotifications` every quarter hour.
  - Never end the turn while a run is in flight.
  - Take every hour from `date -u` in the same command.
