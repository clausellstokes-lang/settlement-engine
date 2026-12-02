#!/bin/sh
# READER 128 DELTA: rd-chain-addendum.sh <scratch dir> <tree root at the builder's new sha> — the chair's ONE short mechanical
# addendum after 128-S14 (the delta only), serial, one heavy run at a time, each run by name through scripts/gate-tail.sh:
#   1. the two sentences as printed for a LIT and an UNLIT town: `tools/probes/pdf` (A: every variant x phase and each variant's
#      own description as the export sheet shows it; B: the frozen card itself clicked, lit and unlit, its title as printed);
#   2. the displaced card by my plant: `tools/probes/rrd` (440 rerolls; the instrument reads `displacedSlotsOf` if it still exists);
#   3. births only, C and V (`rdb-run.sh`), against fea8cff6b's (`births-cmp.mjs`);
#   4. `tests/lint` whole (`slice-run.sh`);
#   5. LAST `npm run build`, the first paint and VERIFY_DIST tests/build (`rd-build.sh`).
S=$1; T=$2; HERE=$(cd "$(dirname "$0")" && pwd); A=$S/addendum; mkdir -p "$A"
log() { echo "$(date -u +%T) $*" >> "$S/chain-addendum.log"; }
log "start at $(git -C "$T" rev-parse HEAD)"
mkdir -p "$T/docs/chair/2026-12-01/fourteenth/reader-128-delta/tools" && cp "$HERE/walk.shared.mjs" "$HERE/birth.shared.mjs" "$T/docs/chair/2026-12-01/fourteenth/reader-128-delta/tools/"
sh "$HERE/rr-probe.sh" "$T" pdf "$A/pdf.jsonl" > "$A/pdf.log" 2>&1; log "pdf exit $?"
sh "$HERE/rr-probe.sh" "$T" rrd "$A/rrd.jsonl" > "$A/rrd.log" 2>&1; log "rrd exit $?"
sh "$HERE/rdb-run.sh" "$T" "$A/births" 3 > "$A/rdb.log" 2>&1; log "rdb exit $? ($(cat "$A"/births/rd.*.code 2>/dev/null | tr '\n' ' '))"
node "$HERE/births-cmp.mjs" "$S/runs/fea-births" "$A/births" > "$A/births-vs-fea.txt" 2>&1; log "births vs fea8cff6b: $(head -1 "$A/births-vs-fea.txt")"
echo tests/lint > "$A/lint.txt"; sh "$HERE/slice-run.sh" "$T" "$A/lint.txt" "$A/lint" 1; log "tests/lint exit $(cat "$A/lint/part.0.code")"
sh "$HERE/rd-build.sh" "$T" "$A/build"; log "build $(cat "$A/build/build.code") first-paint $(head -1 "$A/build/first-paint.txt") tests/build $(cat "$A/build/tests-build.code")"
log done
