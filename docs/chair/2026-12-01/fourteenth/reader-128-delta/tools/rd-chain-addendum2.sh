#!/bin/sh
# READER 128 DELTA: rd-chain-addendum2.sh <scratch dir> — the chair's addendum 2 on edae4c23a (128-S15), serial, one heavy run at
# a time, every run BY NAME through scripts/gate-tail.sh, its exit logged:
#   1. the ONE-HOLDER plant (`tools/probes/oh`) on the SAME 30 line-born stored records at the line, fea8cff6b, f6e81a0fa and
#      edae4c23a (only the reroll code differs);
#   2. my 440 rerolls (`tools/probes/rrd`, each result hashed) at fea8cff6b and at edae4c23a: compared byte for byte;
#   3. the two 128-S14 sentences as printed, lit and unlit (`tools/probes/pdf`) at edae4c23a;
#   4. births only, C and V, at edae4c23a against fea8cff6b's; 5. `tests/lint` whole; 6. LAST the build and the first paint.
S=$1; HERE=$(cd "$(dirname "$0")" && pwd); L=/home/user/wt/base; FEA=/home/user/wt/fea; F6=/home/user/wt/f6e; E=/home/user/wt/eda; A=$S/addendum2
mkdir -p "$A"; log() { echo "$(date -u +%T) $*" >> "$S/chain-addendum2.log"; }
log "start: E $(git -C "$E" rev-parse --short HEAD)"
for R in "$E"; do mkdir -p "$R/docs/chair/2026-12-01/fourteenth/reader-128-delta/tools"; cp "$HERE/walk.shared.mjs" "$HERE/birth.shared.mjs" "$R/docs/chair/2026-12-01/fourteenth/reader-128-delta/tools/"; done
for P in "line:$L" "fea:$FEA" "f6e:$F6" "eda:$E"; do n=${P%%:*}; R=${P#*:}; sh "$HERE/rr-probe.sh" "$R" oh "$A/oh-$n.jsonl" RR_STORED="$S/runs/base" > "$A/oh-$n.log" 2>&1; log "oh $n exit $?"; done
sh "$HERE/rr-probe.sh" "$FEA" rrd "$A/rrd-fea.jsonl" > "$A/rrd-fea.log" 2>&1; log "rrd fea exit $?"
sh "$HERE/rr-probe.sh" "$E" rrd "$A/rrd-eda.jsonl" > "$A/rrd-eda.log" 2>&1; log "rrd eda exit $?"
sh "$HERE/rr-probe.sh" "$E" pdf "$A/pdf-eda.jsonl" > "$A/pdf-eda.log" 2>&1; log "pdf eda exit $?"
sh "$HERE/rdb-run.sh" "$E" "$A/births" 3 > "$A/rdb.log" 2>&1; log "rdb eda exit $? ($(cat "$A"/births/rd.*.code | tr '\n' ' '))"
node "$HERE/births-cmp.mjs" "$S/runs/fea-births" "$A/births" > "$A/births-vs-fea.txt" 2>&1; log "births eda vs fea: $(head -1 "$A/births-vs-fea.txt")"
echo tests/lint > "$A/lint.txt"; sh "$HERE/slice-run.sh" "$E" "$A/lint.txt" "$A/lint" 1; log "tests/lint exit $(cat "$A/lint/part.0.code")"
sh "$HERE/rd-build.sh" "$E" "$A/build"; log "build $(cat "$A/build/build.code") first-paint $(head -1 "$A/build/first-paint.txt") tests/build $(cat "$A/build/tests-build.code")"
log done
