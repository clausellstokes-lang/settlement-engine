#!/bin/sh
# docs/chair/2026-12-04/fifteenth/close2/tools/doors.sh — THE REAL RUN OF THE LAST CLOSE'S DOORS, as one script.
#
# DRAFT (CLOSE 2, U2): the order and the commands. It is run ONLY on the chair's word for the real run, under the
# owner's yes for the refresh of the stored figures and the golden door's signing, on the joined tip, from a CLEAN
# committed tree (every door below that writes refuses a dirty tree, or must be run on one). It stops at the first
# failure and logs each door's exit. A door that is NOT a command (a figure kept by hand: an inline pin, a declared row,
# a by-identity re-key) is a MANUAL step: the script stops there with its instructions and resumes with `--from <step>`.
#
# THE ORDER (by what each door reads):
#   1. the doors that read only src/ and are not golden;
#   2. the golden door (the generator golden master, the lit manifest, the espionage fence's driven hash, the dossier
#      prose manifest, the herald desk, the cartography calibration), then the pins that read the golden;
#   3. LAST the figures that count the tree or the build: the edge bundles (npm run build:edge-shared, the engine
#      bundle's replay with it), the size ceilings (after the owner's signature only), the mutation manifest, the
#      lighting census.
#
# Every step: a commit by explicit paths after it (one family a commit), `sh scripts/gate-tail.sh` for every gate.
# Usage: sh doors.sh <signed shift record path> [--from <step>]
set -u
RECORD="${1:?the signed shift record (docs/shift-records/<file>.json) the owner signed for this close}"
FROM="${3:-1}"
LOG="${DOORS_LOG:-/tmp/doors-$(date -u +%Y%m%dT%H%M%SZ).log}"
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT" || exit 2

step() { # step <n> <name> <command...>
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
  echo "   resume with: sh $0 $RECORD --from $((n + 1))" | tee -a "$LOG"
  exit 10
}
clean() { [ -z "$(git status --porcelain)" ] || { echo "dirty tree before a door that needs a clean one" | tee -a "$LOG"; exit 3; }; }
# A door that writes and then fails BY DESIGN (the golden door throws after its write; a census refreeze exits non-zero):
# its proof is the plain run after it.
by_design() { "$@"; return 0; }

# ── 1. the doors that read only src/ ───────────────────────────────────────────────────────────────────────────
clean
step 1 safetyReaderBytes env SAFETY_READER_BYTES_RECORD=1 npx vitest run tests/ui/safetyReaderBytes.test.jsx || true
step 1p safetyReaderBytes-proof npx vitest run tests/ui/safetyReaderBytes.test.jsx || exit 1
manual 2 inline-pins-by-measurement "re-take by measurement, each with a dated note naming its cause (DOORS-PLAN rows 2a-2h): mergeLadderHeldKeys A2/A3/A5/A6, faithObservationFloorWf0 (e)(f), editCorpusRatchet A3/A4/A7, pipelinePinnedChoosers A6, x46NpcBand dark digests (the file's own loop, twice equal), institutionBudgetPromise BEFORE (the file's own loop, the factor forced to 1.0, twice equal), dossierStateProseProjection's shift register (docs/content/prose-shift-register.json, its row in the same commit), siteCoherenceRatchet (tests/lint/.site-coherence-baseline.json by hand, added rows ruled first), proseComposed's ceilings and proseCorpusBytes' declared row (a rise is the chair's signing); commit each; then --from 3"

# ── 2. the golden door (the owner's signed record) ─────────────────────────────────────────────────────────────
clean
step 3 golden-master by_design env GOLDEN_SHIFT_SIGNED="$RECORD" UPDATE_GOLDEN=1 npx vitest run tests/property/generatorGoldenMaster.test.js
step 3p golden-master-proof npx vitest run tests/property/generatorGoldenMaster.test.js tests/lint/goldenFreeze.walker.test.js || exit 1
manual 4 commit-golden "commit the manifest, the register and the record together, trailer Owner-Signed: <the ODQ row>; then --from 5"
step 5 prose-manifest by_design env GOLDEN_SHIFT_SIGNED="$RECORD" node scripts/prose-manifest-cells.mjs --record
step 5p prose-manifest-proof npx vitest run tests/property/dossierProseManifest.test.js tests/lint/goldenFreeze.walker.test.js || exit 1
step 6 herald-desk by_design env GOLDEN_SHIFT_SIGNED="$RECORD" UPDATE_GOLDEN=1 npx vitest run tests/property/heraldKnowledgeDeskGolden.test.js
step 6p herald-desk-proof npx vitest run tests/property/heraldKnowledgeDeskGolden.test.js || exit 1
step 7 cartography by_design env GOLDEN_SHIFT_SIGNED="$RECORD" UPDATE_CARTOGRAPHY_CALIBRATION=1 npx vitest run tests/domain/townCartographyCalibration.test.js
step 7p cartography-proof npx vitest run tests/domain/townCartographyCalibration.test.js || exit 1
manual 8 espionage-fence "ONLY inside the chartered window the chair names (the fence's own text): node scripts/audit/refence.mjs . --produce <scratch.js> --header <block.txt>; GOLDEN_SHIFT_SIGNED=$RECORD node scripts/audit/door-write.mjs --surface espionage-dormancy-fence --from <scratch.js> (exit 3 by design); proof: the fence alone; commit; then --from 9"
manual 9 lit-manifest "the lit manifest has no register row and no fixture: the signing act's (the chair's word, DOORS-PLAN); then --from 10"
manual 10 golden-pins "the pins that read the golden, by hand with dated lines: generationForkCensus A1 GOLDEN_CONTROL_HASH (the new manifest row), worldFactRederive A7 (the golden's and the prose manifest's file sha), editWorldFactResources PRE_CHANGE (the plant over a COPY); hookThemeDraws only on the chair's ruling; commit each; then --from 11"
step 11 golden-readers npx vitest run tests/generators/nameHeldThroughAssembly.test.js tests/generators/pipelinePinnedChoosers.test.js tests/generators/pipelinePinnedMode.test.js tests/generators/powerEconomyFreshness.test.js tests/generators/rosterFinalUnderHeldRoster.test.js tests/property/dmLayerGoldenIsolation.test.js tests/generators/generationForkCensus.test.js tests/domain/worldFactRederive.test.js tests/domain/editWorldFactResources.test.js || exit 1

# ── 3. LAST: the figures that count the tree or the build ──────────────────────────────────────────────────────
clean
step 12 edge-bundles npm run build:edge-shared || exit 1
manual 13 commit-bundles "commit the six bundles and their metas with their inputs (all six within ten minutes); then --from 14"
step 14 edge-proof npx vitest run tests/edgeFunctions tests/build/engineBundleReplay.test.js tests/build/engineServiceCore.test.js tests/build/engineServiceStoreParity.test.js || exit 1
step 15 build npm run build || exit 1
manual 16 sizes "ONLY after the owner signs the five figures: re-record tests/build/vendorPdfLazy.test.js (raw/gzip/Brotli and the ARCH car 2 pin; the engine chunk) and tests/build/generationWorkerLazy.test.js (WORKER_BUNDLE_CEILING_BYTES) at the measured figures, each with its dated note; commit; then --from 17"
manual 17 mutation-manifest "every new guard a row in scripts/mutation-coverage-manifest.json (its rationale or its sweep label); commit; then --from 18"
clean
step 18 lighting-census by_design env LIGHTING_CENSUS_REFREEZE='close2 (the real run)' LIGHTING_CENSUS_NOTE='the last close: every door above' npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js
step 18p lighting-census-proof npx vitest run tests/lint/sovereigntyLightingContract.walker.test.js || exit 1
echo "== doors.sh done ($(date -u +%H:%M:%SZ)); log $LOG" | tee -a "$LOG"
