#!/bin/sh
# READER 128 DELTA: rd-chain-7.sh <scratch dir> — question (7) as ONE serial chain, alone on the machine (one heavy run at a
# time), every step BY NAME through scripts/gate-tail.sh (slice-run.sh), its exit code kept in its own .code file:
#   1. the six test files outside the builder's slice that pin a word the delta changed, at the TIP;
#   2. `tests/lint` whole, at the TIP;
#   3. the builder's slice (1,023 files) at the TIP, resumed (slice-run.sh skips a part whose .code exists);
#   4. every file red at the TIP in 1 to 3, run BY NAME at the BASE (the line 08bbea4e7), where the file exists there;
#   5. `npm run build`, the first paint and VERIFY_DIST tests/build at the BASE, then at the TIP (rd-build.sh). Last, so no
#      test above runs beside a built dist/.
# Needs <scratch>/SLICE-tip.txt (the builder's list) and <scratch>/shards/land128-*.tsv (the LAND128 shards' reds).
# Changes nothing tracked in any tree (dist/ is gitignored build output).
S=$1; HERE=$(cd "$(dirname "$0")" && pwd); TIP=/home/user/wt/tip; BASE=/home/user/wt/base
log() { echo "$(date -u +%T) $*" >> "$S/chain7.log"; }
log start
printf '%s\n' tests/components/exportSheetStrandedPick.test.jsx tests/domain/seat/holderOfSeat.test.js \
  tests/domain/seat/seatContest.test.js tests/domain/seat/seatTransfer.test.js tests/foundry/foundryFaithGate.test.js \
  tests/foundry/foundryManifest.test.js > "$S/outside6.txt"
sh "$HERE/slice-run.sh" "$TIP" "$S/outside6.txt" "$S/outside6-tip" 1; log "outside6 tip exit $(cat "$S/outside6-tip/part.0.code")"
echo tests/lint > "$S/lint.txt"
sh "$HERE/slice-run.sh" "$TIP" "$S/lint.txt" "$S/lint-tip" 1; log "tests/lint tip exit $(cat "$S/lint-tip/part.0.code")"
sh "$HERE/slice-run.sh" "$TIP" "$S/SLICE-tip.txt" "$S/slice-tip" 4; log "slice tip done: $(cat "$S"/slice-tip/part.*.code | tr '\n' ' ')"
: > "$S/tip-red-files.txt"
for d in outside6-tip lint-tip slice-tip; do
  node "$HERE/slice-fails.mjs" "$S/$d" "$S"/shards/land128-*.tsv > "$S/$d.summary.txt" 2>&1
  sed -n '/^RED FILES:/,/^NEW/p' "$S/$d.summary.txt" | awk 'NF==2 && $1 ~ /^[0-9]+$/ {print $2}' >> "$S/tip-red-files.txt"
done
: > "$S/base-red-list.txt"; for f in $(sort -u "$S/tip-red-files.txt"); do [ -f "$BASE/$f" ] && echo "$f" >> "$S/base-red-list.txt"; done
log "tip red files: $(sort -u "$S/tip-red-files.txt" | wc -l), at the base: $(wc -l < "$S/base-red-list.txt")"
if [ -s "$S/base-red-list.txt" ]; then sh "$HERE/slice-run.sh" "$BASE" "$S/base-red-list.txt" "$S/base-reds" 1; log "base reds exit $(cat "$S/base-reds/part.0.code")"; fi
sh "$HERE/rd-build.sh" "$BASE" "$S/build-base"; log "build base: build $(cat "$S/build-base/build.code") first-paint $(head -1 "$S/build-base/first-paint.txt") tests/build $(cat "$S/build-base/tests-build.code")"
sh "$HERE/rd-build.sh" "$TIP" "$S/build-tip"; log "build tip: build $(cat "$S/build-tip/build.code") first-paint $(head -1 "$S/build-tip/first-paint.txt") tests/build $(cat "$S/build-tip/tests-build.code")"
log done
