#!/bin/sh
# docs/chair/2026-12-04/fifteenth/close2/tools/doors.sh — THE REAL RUN OF THE LAST CLOSE'S DOORS, as one script.
#
# Run ONLY on the chair's word for the real run, under the owner's yes for the refresh of the stored figures and the golden
# door's signing, on the joined tip, from a CLEAN committed tree, in a checkout whose node_modules is a REAL directory (the
# dry run built the edge bundles over a symlinked node_modules and the engine meta then recorded an input outside the
# repository: three reproducibility rows red for that alone). It stops at the first failure and logs each door's exit and
# seconds. A door that is NOT a command (an inline pin re-taken by measurement, a register row by hand) is a MANUAL step: the
# script stops there with its instructions (DOORS-PLAN.md names each figure) and resumes with `--from <step>`.
#
# THE ORDER (by what each door reads), as dry-run at JOIN-1 (5f34f0a06) in a throwaway clone, 2026-12-05:
#   1. the doors that read only src/ and are not golden (steps 1-2);
#   2. the golden door under the signed record(s) (steps 3-11): the generator golden master, the dossier prose manifest, the
#      herald desk, the cartography calibration, the espionage fence (inside its chartered window), the lit manifest (its
#      first capture), then the pins that read the golden;
#   3. LAST the figures that count the tree or the build (steps 12-18): the edge bundles with the engine replay, the build,
#      the size ceilings (U3's order, the owner pre-approved the final measure), the mutation manifest, the lighting census.
#
# Every step: a commit by explicit paths after it (one family a commit; the golden family with its record, trailer
# `Owner-Signed: §NNN`). Usage:
#   sh doors.sh <the owner-signed re-record> <the lit manifest's capture record> [--from <step>]
set -u
RECORD="${1:?the signed shift record (docs/shift-records/<file>.json) for the re-records}"
LITRECORD="${2:?the signed shift record for the lit manifest's first capture}"
FROM=1
[ "${3:-}" = "--from" ] && FROM="${4:?--from needs a step number}"
LOG="${DOORS_LOG:-/tmp/doors-$(date -u +%Y%m%dT%H%M%SZ).log}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT" || exit 2

step() { # step <n> <name> <command...>   (n numeric; a proof shares its door's number)
  n="$1"; name="$2"; shift 2
  if [ "$n" -lt "$FROM" ]; then echo "skip $n $name" | tee -a "$LOG"; return 0; fi
  start=$(date -u +%s)
  echo "== $n $name: $* ($(date -u +%H:%M:%SZ))" | tee -a "$LOG"
  "$@" >> "$LOG" 2>&1; code=$?
  echo "== $n $name exit $code in $(( $(date -u +%s) - start ))s" | tee -a "$LOG"
  return $code
}
manual() { # manual <n> <name> <instructions>
  n="$1"; name="$2"; shift 2
  if [ "$n" -lt "$FROM" ]; then return 0; fi
  echo "== $n $name: MANUAL STEP — $*" | tee -a "$LOG"
  echo "   resume with: sh $0 $RECORD $LITRECORD --from $((n + 1))" | tee -a "$LOG"
  exit 10
}
clean() { [ -z "$(git status --porcelain)" ] || { echo "dirty tree before a door that needs a clean one" | tee -a "$LOG"; exit 3; }; }
# A door that writes and then fails BY DESIGN (the golden door throws after its write; a census refreeze exits non-zero):
# its proof is the plain run after it.
by_design() { "$@"; return 0; }
[ -L node_modules ] && { echo "node_modules is a symlink: the edge bundles would record inputs outside the repository" | tee -a "$LOG"; exit 4; }

# ── 1. the doors that read only src/ ───────────────────────────────────────────────────────────────────────────
clean
# THE LANDING PAGE'S STORED TOWN FIRST (the chair, 2026-12-05: a door this plan was missing). src/components/home/landingFixture.js
# is a module under src/ (it feeds every door that reads src/, the edge bundles and first paint's size), so it is re-derived ONCE,
# here, after every merge and pick and before everything else. Its provenance (seed, weeks, settType) is read off the committed
# module, so the re-derivation is the same town. Then MANUAL 1b: the module's diff BY LEAF, old -> new, verbatim, for the owner's
# veto (it is the town a first-time visitor sees); and the STOCK narration (voice.narrated, the generator script's
# STOCK_NARRATION) re-grounded in the new receipts by hand if any receipt it cites moved (the module's own banner requires it).
LF=src/components/home/landingFixture.js
LF_SEED=$(grep -oE '"seed": *"[^"]+"' "$LF" | head -1 | sed -E 's/.*"([^"]+)"$/\1/')
LF_WEEKS=$(grep -oE '"weeks": *[0-9]+' "$LF" | head -1 | grep -oE '[0-9]+$')
LF_TYPE=$(grep -oE '"settType": *"[^"]+"' "$LF" | head -1 | sed -E 's/.*"([^"]+)"$/\1/')
[ -n "$LF_SEED" ] && [ -n "$LF_WEEKS" ] && [ -n "$LF_TYPE" ] || { echo "the landing fixture's provenance is unreadable" | tee -a "$LOG"; exit 1; }
cp "$LF" "${LOG%.log}-landingFixture.before.js"
# (re-derived ONCE by join3.sh, before the join doors; here it is only CHECKED)
step 1 landing-fixture-check node scripts/generate-landing-fixture.mjs --check || exit 1
step 1 landing-fixture-proof npx vitest run tests/build/landingFixtureFreshness.test.js || exit 1
step 1 landing-fixture-diff git diff --stat -- "$LF"
# THE SOAK PRIOR (the chair, 2026-12-05: a second door this plan was missing; precedents e7ffd352e CLOSE-DOORS-1B B3 and 4569e73aa
# CLOSE-7): src/domain/data/intentAtlas.distillate.json, a GENERATED artefact of the births, an input of the intent-atlas and engine
# bundles. Re-made ONCE here by its documented default run, after every merge and pick, before the edge bundles and the sizes;
# its diff summarised in manual 2 by dimension family (cells moved of cells, and any coarse band that flips).
cp src/domain/data/intentAtlas.distillate.json "${LOG%.log}-intentAtlas.distillate.before.json"
# (re-made ONCE by join3.sh, before the join doors; here it is only CHECKED by its test)
step 1 intent-atlas-distillate-proof npx vitest run tests/domain/intentAtlasSoakDistiller.test.js || exit 1
step 1 safetyReaderBytes by_design env SAFETY_READER_BYTES_RECORD=1 npx vitest run tests/ui/safetyReaderBytes.test.jsx
step 1 safetyReaderBytes-proof npx vitest run tests/ui/safetyReaderBytes.test.jsx || exit 1
# the wiring census (added at the third join's rehearsal, REHEARSAL RULED ruling 3): the census reads the six composers and
# the mount registry from src/, so it is re-taken here, by its own script; its inline counts follow by hand in step 2.
step 1 wiring-census node scripts/wiring-census.mjs || exit 1
step 1 wiring-census-check node scripts/wiring-census.mjs --check || exit 1
manual 2 inline-pins-by-measurement "FIRST THE SOAK PRIOR (join3.sh re-made it): its diff against the join's $SCRATCH/intentAtlas.distillate.before.json summarised by dimension family (cells moved of cells, and any coarse band that flips) in the join report; commit the distillate alone. THEN THE LANDING TOWN (join3.sh re-derived it): diff the join's $SCRATCH/landingFixture.before.js against src/components/home/landingFixture.js BY LEAF, old -> new, verbatim, into the join report for the owner's veto; if a receipt that voice.narrated cites moved, re-ground STOCK_NARRATION in scripts/generate-landing-fixture.mjs by hand and --emit again; say whether the region that public/landing-maps/realm-cnocby.* photographs moved (that capture is NOT freshness-tested); commit the module alone; and, BY THE CHAIR'S WORD (2026-12-05) under three conditions, tests/lint/presumedThings.widened.register.json's landingFixture.js row 'war' (reason 'after-base: close-false') re-keyed by hand from the old line (db13c4c73cfa5ca3, 'Wartime pressure disrupts trade flows. Trade route strain disrupts trade flows.') to the re-derived line ('Wartime pressure disrupts trade flows. Criminal pressure disrupts trade flows.', its hash as the walker reports it), precedent TAIL-CONTENT-CLOSE-2 2026-11-15 (cf045d918eb2fa33 -> db13c4c73cfa5ca3), its own commit. GUARD-LINE'S PRESUMEDTHINGS MOVE (THE CHAIR'S WORD, 2026-12-05, a PATH-ONLY move): tests/lint/presumedThings.widened.register.json, THREE rows re-keyed to src/domain/facts/beneathTheWalls.js (two under armedForce, one under house) with text and hash BYTE-IDENTICAL (only the path changes), and the src/generators/safetyLineTruth.js armedForce row 79d8a0b0977f7820 leaves ONLY if its line no longer exists there (show the grep); the register's count changes by exactly -1 (three moved, one out) or as measured: the before and after counts and the four rows in the commit body; a hash moved or a new presumption = STOP to the chair. FACTLAYERS (THE CHAIR'S WORD, 2026-12-05, on PDF-CURE's scratch proof): on the joined tree after the pdf merge, src/domain/facts/factLayers.js, the importsAsPrinted leaf's reads becomes, in alphabetical order, ['activeConditions', 'availableServices', 'config', 'economicState', 'economicViability', 'history', 'institutions', 'npcs', 'powerStructure', 'resourceAnalysis', 'stress', 'stressors', 'tier'] (tests/lint/factLayers.register.json NOT touched); its own commit, body: 'importsAsPrinted reaches the magic rule through madeHere -> localProductionAsPrinted -> withMagicRule -> magicalGoodOfferedHere -> townOffersFamily, whose derived-row pass reads the town's seat, siege and stress conditions eagerly. The read is real only where LOCAL PRODUCTION carries a magical label. Declared, not narrowed: a per-family, lazy pass in townOffers.js is named for after the deploy.'; proof: sh scripts/gate-tail.sh npx vitest run tests/lint/factLayers.walker.test.js (the strata arm green; a LAYER violation on the joined tree = STOP to the chair). THE PRESUMEDTHINGS RE-KEY'S CONDITIONS: (a) the key from the landing town as re-derived on the FULLY JOINED tree (after the last merge and pick), never a rehearsal's; (b) a ONE-ROW replacement (db13c4c73cfa5ca3 out, the new key in), reason unchanged, the register's row count unchanged, the old line and the new line printed in the commit body; (c) if the re-derived line no longer carries 'Wartime pressure', STOP to the chair (a new judgement, not a re-key). THEN: re-take by measurement, each with a dated note naming its cause (DOORS-PLAN rows 2a-2k): mergeLadderHeldKeys A2/A3/A5/A6; editCorpusRatchet A3/A4/A7; pipelinePinnedChoosers A6 (after the golden: step 10); x46NpcBand dark digests (the file's own loop, twice equal); institutionBudgetPromise BEFORE (its own loop, the factor forced to 1.0, twice equal); docs/content/prose-shift-register.json's five pins (its _pinIdiom; the +10 is owner-gated pool growth); proseCorpusBytes' six declared rows (a rise: the owner's); siteCoherenceRatchet C1 RULED (the chair, 2026-12-05, on PAGE-CURE's bisect): tests/lint/.site-coherence-baseline.json by hand, desert|mountain-flank|iron 2 -> 1 and desert|mountain-flank|ore 14 -> 15 (iron + ore 16 -> 16; the cell 26 -> 26), its cause in the commit: 19a5855f35 'B1(i)c (G52, G60): the Furrier's district stands where furs reach the place' (point 119, merged at 7d8b79401b; parent 9d22f040e4 green), seed scw0-a1 (metropolis, desert, road, mesoamerican): the ruled cure's cascade re-dealt the roster and the export draws lost 'Refined iron ingots', so 'Iron ore' is the decisive token; siteGenesis.js untouched. IF THE JOINED TREE MOVES ANY OTHER C1 ROW: STOP; proseComposed's UNDER_CLAIM 2,103 -> the final tip's measure (ruled OWED +223 by landing; any step no landing accounts for is a STOP; the OVER_CLAIM stays 19, D-9a); faithObservationFloorWf0 (e)(f) only on the chair's ruling (the bearing case no longer bears). THE THIRD JOIN'S ROWS (named by their builders, the door's): tests/lint/proseWiringCensus.walker.test.js's inline counts, each before -> after in the join report (at rehearsal 2: stateOrgan 53 -> 47, field roots 108 -> 109, predicates 108 -> 112, alias rows 25 -> 28, the tiers' held facts with no pool 33 -> 34, the field-synonym table as the module answers), then tests/data/dossierStateProseProjection.contract.test.js reads current; tests/lint/.prose-numerics-baseline.json re-taken by its own scanner, the procedure of JOIN-1's cb32477790: `node docs/chair/2026-12-04/fifteenth/close2/tools/retake-prose-numerics.mjs` (it reports the move: added 0, removed 0, the rows whose line moved; proven byte-identical on the line), then the same with `--write` (it REFUSES if any row is added or removed), the review that every moved row keeps its path, category and snippet (PDF-CURE named: EconomicsTab.jsx 7 rows, pdf/sections/EconomicsTrade.jsx 6, line only), its own commit; tests/lint/tradeListWriters.walker.test.js's WRITERS rows for src/pdf/sections/EconomicsTrade.jsx and SupplyChainFlow.jsx (stale after the routes); tests/pdf/pdfCureServicesVenture.test.jsx's Novoichi pins only if PDF-CURE's final has not cured them (theirs, at buy-hire's last sha); THE OBSERVED-SHAPE NEWS FAMILY re-recorded IN ONE ACT (precedent 3d50676bb; FAITH-CURE D-4 named it): scripts/lib/news-headline-contract.mjs, news-voice-contract.mjs and prose-family-contract.mjs with their RE-RECORDED notes, tests/lint/.news-headline-contract-baseline.json, .news-voice-baseline.json, .prose-family-contract-baseline.json and the walker literals (Wizard News introductions 424 -> 421; accumulated 2661 -> 2647, final 422 -> 419, unique 424 -> 421; scalarRows 38587 -> 38417, at rehearsal 3, re-measured on the joined tree), then observedShapeReaders' producers arm reads current (ONE commit; its message carries each figure before -> after, the chair's ruling R3 (2)); scripts/census/pool-dominance.register.json's row for the new pool ledger:NPC_STRUCTURE.magic__stable__subordinate RULED (the chair, 2026-12-05: THE ROW, measured on rehearsal 3 at 1 draw in 1 town of 2,050, top1 1, top5 1, lines 1, a pool authored with one line), at the join after all merges, by its own door with the report-only census refresh that rides with it; FIRST re-measure the pool on the fully joined tree: if it reads >= 10 towns, STOP (then a variant for FAITH-CURE, not a row) (node scripts/census/pool-dominance.mjs --bank-new: new rows only, no other row touched; about 140 s alone); commit each; then --from 3"

# ── 2. the golden door (the owner's signed record) ─────────────────────────────────────────────────────────────
clean
# the tuning inventory (the third join; it refuses a DIRTY tree, so it runs here, after manual 2 has committed the landing
# town and the hand pins, buy-hire BH-4 4153ab12c): SEAT_CIRCUMSTANCE_TUNING's dependents 4 -> 5 (townOffers.js);
# its own door re-takes the measured inventory and REFUSES any population growth without a DECLARED_GROWTH row, any moved
# signed digest, and a dirty tree: no ceiling can rise through it. The refreeze exits non-zero by design; the proof is the plain run.
step 3 tuning-inventory by_design env TUNING_INVENTORY_REFREEZE='close2 (the third join)' TUNING_INVENTORY_NOTE='the third join: SEAT_CIRCUMSTANCE_TUNING dependents moved (buy-hire BH-4 4153ab12c: townOffers.js; MS-1 rule: tradeListDisplay reaches townOffers -> seatCircumstances); no value moved' npx vitest run tests/lint/tuningRegister.walker.test.js
step 3 tuning-inventory-proof npx vitest run tests/lint/tuningRegister.walker.test.js || exit 1
[ -n "$(git status --porcelain -- tests/lint/.tuning-inventory.json)" ] && git commit -q -m "chore(registers): the tuning inventory re-taken by its own door at the third join (buy-hire BH-4 4153ab12c: SEAT_CIRCUMSTANCE_TUNING dependents 4 -> 5)" -- tests/lint/.tuning-inventory.json
clean
step 3 golden-master by_design env GOLDEN_SHIFT_SIGNED="$RECORD" UPDATE_GOLDEN=1 npx vitest run tests/property/generatorGoldenMaster.test.js
step 3 golden-master-proof npx vitest run tests/property/generatorGoldenMaster.test.js tests/lint/goldenFreeze.walker.test.js || exit 1
manual 4 commit-golden "commit the manifest, the register and the record together, trailer Owner-Signed: <the ODQ row>; then --from 5"
step 5 prose-manifest by_design env GOLDEN_SHIFT_SIGNED="$RECORD" node scripts/prose-manifest-cells.mjs --record
manual 6 prose-manifest-pins "the drift corpus's per-seed cells (one seed 72614 -> 72565) and the mixed-pool arm's 214 -> 213, by measurement with a dated note; proof: tests/property/dossierProseManifest.test.js + goldenFreeze walker; commit with the manifest; then --from 7"
step 7 herald-desk by_design env GOLDEN_SHIFT_SIGNED="$RECORD" UPDATE_GOLDEN=1 npx vitest run tests/property/heraldKnowledgeDeskGolden.test.js
manual 8 herald-pins "the row count 475 -> 471 (a dated line in the file's count log) and the refile arm's declared key (wizard_news.19 -> .23 belief_misjudgment); proof: the herald suite + goldenFreeze walker; commit; then --from 9"
step 9 cartography by_design env GOLDEN_SHIFT_SIGNED="$RECORD" UPDATE_CARTOGRAPHY_CALIBRATION=1 npx vitest run tests/domain/townCartographyCalibration.test.js
manual 10 cartography-pins-and-fence "W7's refusals (city 37 -> 36, metropolis 33 -> 25, village 8 -> 6) and W8's permille (hamlet 184 -> 187, village 53 -> 50, town 66 -> 65, city 49 -> 47, metropolis 56 -> 53) by measurement; proof: the calibration suite + walker; commit. THEN THE FENCE, ONLY inside the chartered window the chair names: node scripts/audit/refence.mjs . --produce <scratch.js> --header <block.txt>; GOLDEN_SHIFT_SIGNED=$RECORD node scripts/audit/door-write.mjs --surface espionage-dormancy-fence --from <scratch.js> (exit 3 by design); proof: the fence + walker; commit. THEN THE LIT MANIFEST: its register row in tests/fixtures/.golden-freeze-register.json by hand (surface generator-golden-master-lit, path, suite, recordEnv UPDATE_GOLDEN, sha256/rows null) with its record, committed; then --from 11"
step 11 lit-manifest by_design env GOLDEN_SHIFT_SIGNED="$LITRECORD" UPDATE_GOLDEN=1 npx vitest run tests/property/generatorGoldenMasterLit.test.js
step 11 lit-manifest-proof npx vitest run tests/property/generatorGoldenMasterLit.test.js tests/lint/goldenFreeze.walker.test.js || exit 1
manual 12 golden-pins "commit the lit manifest; then the pins that read the golden, by hand with dated lines: generationForkCensus A1 GOLDEN_CONTROL_HASH 71ea4d5f -> the new manifest row; worldFactRederive A7 (the golden's and the prose manifest's file sha); editWorldFactResources A2/A6 PRE_CHANGE (rows 0, 21, 42; the plant over a COPY); pipelinePinnedChoosers A6 32 -> 33; hookThemeDraws only on the chair's ruling; commit each; then --from 13"
step 13 golden-readers npx vitest run tests/generators/nameHeldThroughAssembly.test.js tests/generators/pipelinePinnedChoosers.test.js tests/generators/pipelinePinnedMode.test.js tests/generators/powerEconomyFreshness.test.js tests/generators/rosterFinalUnderHeldRoster.test.js tests/property/dmLayerGoldenIsolation.test.js tests/generators/generationForkCensus.test.js tests/domain/worldFactRederive.test.js tests/domain/editWorldFactResources.test.js || exit 1

# ── 3. LAST: the figures that count the tree or the build ──────────────────────────────────────────────────────
clean
step 14 edge-bundles npm run build:edge-shared || exit 1
manual 15 commit-bundles "commit the six bundles and their metas with their inputs (within ten minutes of the build); then --from 16"
step 16 edge-proof npx vitest run tests/edgeFunctions tests/build/engineBundleReplay.test.js tests/build/engineServiceCore.test.js tests/build/engineServiceStoreParity.test.js || exit 1
step 17 build npm run build || exit 1
manual 18 sizes-manifest-census "U3's order: re-record tests/build/vendorPdfLazy.test.js (raw/gzip/Brotli and the ARCH car 2 pin; the engine chunk) and tests/build/generationWorkerLazy.test.js (WORKER_BUNDLE_CEILING_BYTES) at the FINAL measured figures (VERIFY_DIST=1), each with its dated note; commit. Every new guard a row in scripts/mutation-coverage-manifest.json; commit. THEN, on a clean tree, LAST: LIGHTING_CENSUS_REFREEZE='close2 (the real run)' LIGHTING_CENSUS_NOTE='the last close: every door above' npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js (fails by design), its plain run green, commit"
echo "== doors.sh done ($(date -u +%H:%M:%SZ)); log $LOG" | tee -a "$LOG"
