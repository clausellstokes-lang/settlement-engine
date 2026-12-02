#!/bin/sh
# READER 128 DELTA: rd-chain-fea2.sh <scratch dir> — the gates of fea8cff6b as ONE serial chain after rd-chain-fea.sh, each run
# BY NAME through scripts/gate-tail.sh, its exit kept in <out>.code, nothing tracked changed (the history tree /home/user/wt/hist
# is a scratch worktree of this seat, moved between the delta's own commits):
#   the mill plant on the same 18 seeds born by the tip (a newborn's famine hook, the plant as in rd-chain-fea.sh);
#   RED FIRST: ab01c1481's src with fea8cff6b's two changed test files and two fixtures (/home/user/wt/rf2); the same at fea;
#   MY PLANT ON THE LINE-BORN STORED RECORDS (tools/probes/rrs) by fea's reroll;
#   MUTANTS: the 25 named files unmutated in /home/user/wt/mut (a plain copy of fea8cff6b's src and tests), then the 13;
#   THE SLICE OF THE DELTA: the 37 files naming a changed function, tests/lint, tests/architecture, tests/build whole, and the
#     25 files red at ab01c1481 (385 files; <scratch>/fea-slice.txt);
#   THE GATES: typecheck:ratchet, typecheck:domain:strict, eslint at fea; (d) the ratchet at 1d5d866db, cc9f83474, bc352b800
#     and the two tests/lint walkers at cc9f83474 and bc352b800 (the builder's refusals, re-run);
#   the /settlements phone floor at fea; LAST `npm run build`, the first paint and VERIFY_DIST tests/build at fea (rd-build.sh).
S=$1; HERE=$(cd "$(dirname "$0")" && pwd); FEA=/home/user/wt/fea; RF=/home/user/wt/rf2; MUT=/home/user/wt/mut; HIST=/home/user/wt/hist; F=$S/fea
mkdir -p "$F"; log() { echo "$(date -u +%T) $*" >> "$S/chainfea.log"; }
gate() { dir=$1; out=$2; shift 2; ( cd "$dir" && nice -n 5 sh scripts/gate-tail.sh -n 60 "$@" ) > "$out" 2>&1; c=$?; echo $c > "$out.code"; log "$(basename "$out") exit $c"; }
log start2
# the three page renders of rd-chain-fea.sh that could not load at 07:27 (walk.shared.mjs was not yet in the fea tree), again
probe() { tree=$1; name=$2; out=$3; shift 3; sh "$HERE/rr-probe.sh" "$tree" "$name" "$out" "$@" > "$out.log" 2>&1; c=$?; echo $c > "$out.code"; log "$name $(basename "$tree") -> $(basename "$out") exit $c"; }
probe "$FEA" savedpage "$F/mill-page-fea.jsonl" RR_FILES="$F/mill-fea-towns-w.json" RR_GREP='stores laid in|food put by|grain merchant|price is not money'
probe "$FEA" savedpage "$F/occ-page-fea-stored.jsonl" RR_FILES="$F/occ21-line-born-w.json" RR_GREP='collaborators|known faces'
probe "$FEA" savedpage "$F/occ-page-fea-newborn.jsonl" RR_FILES="$F/occ21-newborn-w.json" RR_GREP='collaborators|known faces'
# the new unforced repeat of my plant on fea8cff6b (C dp-city-23, rdd-C-dp-city-23-1) on the owner's and the players' page
probe "$FEA" rrpage "$F/rrpage-fea.jsonl" RR_FILES="$F/rrpage-files.json"
sh "$HERE/rr-probe.sh" "$FEA" mill "$F/mill-fea-newborn.jsonl" RR_FILES="$S/famine18-newborn.json" > "$F/mill-fea-newborn.jsonl.log" 2>&1; log "mill fea on the 18 NEWBORN records (born by ab01c1481 = fea's births) exit $?"
NEW="tests/domain/crisisHooks.test.js tests/generators/people/dealingLineOnceInTown.test.js"
gate "$RF" "$F/redfirst.log" npx vitest run --reporter=default --reporter=json --outputFile="$F/redfirst.json" $NEW
gate "$FEA" "$F/newtests-fea.log" npx vitest run --reporter=default --reporter=json --outputFile="$F/newtests-fea.json" $NEW
gate "$MUT" "$F/mut-baseline.log" npx vitest run $(cat "$S/mut-fea-baseline.txt")
sh "$HERE/rr-probe.sh" "$FEA" rrs "$F/rrs-fea.jsonl" RR_STORED="$S/runs/base" > "$F/rrs-fea.jsonl.log" 2>&1; log "rrs fea (my plant on the line-born stored records) exit $?"
python3 "$HERE/rd-mutants.py" "$MUT" "$HERE/../results/mutants-fea.json" "$F/mutants-fea.tsv" > "$F/mutants-fea.log" 2>&1; log "mutants exit $?"
sh "$HERE/slice-run.sh" "$FEA" "$S/fea-slice.txt" "$F/slice" 4; log "slice fea: $(cat "$F"/slice/part.*.code | tr '\n' ' ')"
gate "$FEA" "$F/tc-ratchet.log" npm run typecheck:ratchet
gate "$FEA" "$F/tc-strict.log" npm run typecheck:domain:strict
gate "$FEA" "$F/eslint.log" npm run lint
for c in 1d5d866db6 cc9f834745 bc352b800a; do git -C "$HIST" checkout -q --detach "$c"; gate "$HIST" "$F/tc-ratchet-$c.log" npm run typecheck:ratchet; done
for c in cc9f834745 bc352b800a; do git -C "$HIST" checkout -q --detach "$c"; gate "$HIST" "$F/walkers-$c.log" npx vitest run tests/lint/observedShapeReaders.walker.test.js tests/lint/domainAnyCastBaseline.test.js; done
gate "$FEA" "$F/phone-floor.log" npx vitest run tests/components/phoneChromeFloor.census.test.js
sh "$HERE/rd-build.sh" "$FEA" "$S/build-fea"; log "build fea: build $(cat "$S/build-fea/build.code") first-paint $(head -1 "$S/build-fea/first-paint.txt") tests/build $(cat "$S/build-fea/tests-build.code")"
log done2
