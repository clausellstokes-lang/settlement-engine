#!/bin/sh
# READER 128 DELTA: rd-chain-addendum.sh <scratch dir> — the chair's ONE short mechanical addendum on f6e81a0fa (128-S14), the
# delta only, serial, one heavy run at a time, every run BY NAME through scripts/gate-tail.sh, its exit logged:
#   1. the two sentences AS PRINTED for a LIT and an UNLIT town: `tools/probes/pdf` (A: every variant x phase, each variant's own
#      description as the export sheet shows it, what each prints; B: the frozen card itself clicked, lit and unlit, its title);
#   2. my plant (`tools/probes/rrd`, 440 rerolls, each reroll's whole result hashed) at f6e81a0fa, and
#   3. the same at 547ac17fb (the cure BEFORE its trim, e5b4e7ab4) in /home/user/wt/hist: the rerolls compared byte for byte;
#   4. births only, C and V, at f6e81a0fa against fea8cff6b's;
#   5. E11 (a birth's titled rows guarded town-wide) applied to a plain copy of f6e81a0fa's `src` (/home/user/wt/mut): births
#      again, against f6e81a0fa's (the builder's "equivalent on births"); the file restored byte-equal;
#   6. `tests/lint` whole at f6e81a0fa; 7. LAST `npm run build`, the first paint and VERIFY_DIST tests/build at f6e81a0fa.
S=$1; HERE=$(cd "$(dirname "$0")" && pwd); T=/home/user/wt/f6e; U=/home/user/wt/hist; M=/home/user/wt/mut; A=$S/addendum
mkdir -p "$A"; log() { echo "$(date -u +%T) $*" >> "$S/chain-addendum.log"; }
log "start: T $(git -C "$T" rev-parse --short HEAD), U $(git -C "$U" rev-parse --short HEAD)"
for R in "$T" "$U" "$M"; do mkdir -p "$R/docs/chair/2026-12-01/fourteenth/reader-128-delta/tools"; cp "$HERE/walk.shared.mjs" "$HERE/birth.shared.mjs" "$R/docs/chair/2026-12-01/fourteenth/reader-128-delta/tools/"; done
sh "$HERE/rr-probe.sh" "$T" pdf "$A/pdf.jsonl" > "$A/pdf.log" 2>&1; log "pdf f6e exit $?"
sh "$HERE/rr-probe.sh" "$T" rrd "$A/rrd.jsonl" > "$A/rrd.log" 2>&1; log "rrd f6e exit $?"
sh "$HERE/rr-probe.sh" "$U" rrd "$A/rrd-untrim.jsonl" > "$A/rrd-untrim.log" 2>&1; log "rrd 547ac17fb exit $?"
sh "$HERE/rdb-run.sh" "$T" "$A/births" 3 > "$A/rdb.log" 2>&1; log "rdb f6e exit $? ($(cat "$A"/births/rd.*.code | tr '\n' ' '))"
node "$HERE/births-cmp.mjs" "$S/runs/fea-births" "$A/births" > "$A/births-vs-fea.txt" 2>&1; log "births f6e vs fea: $(head -1 "$A/births-vs-fea.txt")"
F=$M/src/generators/people/representatives.js; cp "$F" "$A/representatives.pristine.js"
python3 -c "
p='$F'; s=open(p).read(); o='const heldTitleRows = heldDealing instanceof Set ? new Set(heldDealing) : null;'; assert s.count(o)==1
open(p,'w').write(s.replace(o, 'const heldTitleRows = heldDealing instanceof Set ? new Set(heldDealing) : new Set();'))" && log "E11 applied in mut"
sh "$HERE/rdb-run.sh" "$M" "$A/births-e11" 3 > "$A/rdb-e11.log" 2>&1; log "rdb E11 exit $? ($(cat "$A"/births-e11/rd.*.code | tr '\n' ' '))"
cp "$A/representatives.pristine.js" "$F"; cmp -s "$F" "$T/src/generators/people/representatives.js" && log "E11 restored byte-equal" || log "E11 RESTORE MISMATCH"
node "$HERE/births-cmp.mjs" "$A/births" "$A/births-e11" > "$A/births-e11-vs-f6e.txt" 2>&1; log "births E11 vs f6e: $(head -1 "$A/births-e11-vs-f6e.txt")"
echo tests/lint > "$A/lint.txt"; sh "$HERE/slice-run.sh" "$T" "$A/lint.txt" "$A/lint" 1; log "tests/lint exit $(cat "$A/lint/part.0.code")"
sh "$HERE/rd-build.sh" "$T" "$A/build"; log "build $(cat "$A/build/build.code") first-paint $(head -1 "$A/build/first-paint.txt") tests/build $(cat "$A/build/tests-build.code")"
log done
