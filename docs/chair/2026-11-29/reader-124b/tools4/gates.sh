#!/bin/sh
# READER 124b 2: gates.sh <tree> <outdir> [base]: each gate alone, read by its own exit code through the tree's scripts/gate-tail.sh
# (never through a pipe). One line per gate in <outdir>/SUMMARY.txt; each gate's tail beside it. ONE at a time.
TREE=$1; OUT=$2; BASE=${3:-b340f50a0}; mkdir -p $OUT; cd $TREE || exit 9
run() { name=$1; shift; t0=$(date -u +%T); sh scripts/gate-tail.sh -n 60 "$@" > $OUT/$name.log 2>&1; rc=$?; echo "$name | exit=$rc | $t0-$(date -u +%T) | $(grep -aE '^\s*(Test Files|Tests) ' $OUT/$name.log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ';')" >> $OUT/SUMMARY.txt; }
echo "GATES at $(git log --oneline -1 | cut -c1-60) started $(date -u +%T)" >> $OUT/SUMMARY.txt
run typecheck-ratchet npm run typecheck:ratchet
run domain-strict npm run typecheck:domain:strict
run observed-shape-readers node scripts/check-observed-shape-readers.mjs
run writer-reach node scripts/check-writer-reach.mjs
run wiring-census node scripts/wiring-census.mjs --check
CHANGED=$(git diff --name-only $BASE HEAD -- src tests scripts vite.config.js | grep -E '\.(js|jsx|mjs)$' | tr '\n' ' ')
run eslint-changed npx eslint $CHANGED
for t in tests/domain/powerKindKeepsOnRename.test.js tests/security/powerDmKindNeverServed.pglite.test.js tests/architecture/powerKindNameReads.test.js tests/domain/formVerdicts.test.js \
  tests/data/stressPowerFacesAppendOnly.test.js tests/domain/mandateTemperReach.test.js tests/domain/militaryStrength.test.js tests/domain/occupationLiberationUninstall.test.js \
  tests/property/faithUnseatingDormancyFence.test.js tests/security/renameKeepsTheVeil.test.jsx \
  tests/lint/observedShapeReaders.walker.test.js tests/lint/mutationCoverageManifest.test.js tests/lint/writerReach.walker.test.js tests/lint/sovereigntyLightingContract.walker.test.js \
  tests/lint/proseWiringCensus.walker.test.js tests/lint/negativeAssertionAnchor.walker.test.js tests/lint/netCurrentExtractorAnchor.walker.test.js tests/lint/ledgerCitationIntegrity.test.js \
  tests/architecture/helperCarriesNoDesk.test.js tests/components/dossierPhoneFloorAllViews.test.jsx tests/domain/dossierSearchTraditions.test.js tests/domain/nameHoldsItsRole.test.js \
  tests/domain/renameKeepsThePage.test.js tests/domain/seat/holderOfSeat.test.js tests/domain/seat/seatChainHolder.test.js tests/domain/seat/seatContest.test.js tests/domain/seat/seatLawSavedTown.test.js \
  tests/domain/seat/seatTransfer.test.js tests/domain/traditionDescription.test.js tests/domain/traditionDescriptionIds.test.js tests/generators/seat/seatHolderLines.test.js \
  tests/lint/traditionDescriptionFrames.walker.test.js tests/pdf/traditionsSection.test.jsx tests/security/functionEyeCopy.test.js tests/security/traditionDescriptionSharedPage.test.js; do
  [ -f "$t" ] || { echo "$(basename $t) | MISSING" >> $OUT/SUMMARY.txt; continue; }
  run "t-$(basename $t | sed 's/\.test\.jsx\?$//')" npx vitest run "$t"
done
for t in $(ls tests/lint/stablePickIds*.test.js tests/lint/seedLoopTotality*.test.js 2>/dev/null); do run "t-$(basename $t | sed 's/\.test\.jsx\?$//')" npx vitest run "$t"; done
echo "GATES DONE $(date -u +%T)" >> $OUT/SUMMARY.txt
