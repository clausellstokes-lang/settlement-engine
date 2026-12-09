#!/bin/sh
# plantB1.sh: AMENDS CHECK 2, part B1. Each plant, one at a time, in the Guide tip's worktree (outside the checkout):
# sha256 the file; apply ONE change (plant.py: the old text must occur exactly once); build (mode e2e) into a scratch
# folder; run arm 5's file (tests/components/guideGrammar.test.jsx) by name while the plant stands; restore the file
# from its copy; sha256 again (EQUAL or not); then serve that build and run the standing guard
# (e2e/guide-reference-rows.spec.js) against it (guardRun.sh: container browser, no retries).
# The plants' texts live in a file outside the repository (RULE 13: a plant the guard does not see is sent by message).
#   sh plantB1.sh <scratch> <worktree> <plants.json> <name>...
S=$1; W=$2; P=$3; shift 3; D=$(cd "$(dirname "$0")" && pwd); PORT=4320
for n in "$@"; do
  f=$(python3 -I -c "import json,sys;print(json.load(open(sys.argv[1]))[sys.argv[2]]['file'])" "$P" "$n")
  a=$(cd "$W" && sha256sum "$f" | cut -d' ' -f1); cp "$W/$f" "$S/plant.bak"
  python3 -I "$D/plant.py" apply "$W" "$P" "$n" || { echo "$n: PLANT NOT APPLIED"; exit 9; }
  rm -rf "$S/dist/plant-$n"
  ( cd "$W" && npm run build -- --mode e2e --outDir "$S/dist/plant-$n" > "$S/logs/plant-build-$n.log" 2>&1 )
  built=$(grep -c 'built in' "$S/logs/plant-build-$n.log")
  ( cd "$W" && sh scripts/gate-tail.sh npx vitest run tests/components/guideGrammar.test.jsx > "$S/logs/plant-arm5-$n.log" 2>&1 ); arc=$?
  cp "$S/plant.bak" "$W/$f"; b=$(cd "$W" && sha256sum "$f" | cut -d' ' -f1)
  ( cd "$W" && node node_modules/vite/bin/vite.js preview --outDir "$S/dist/plant-$n" --port $PORT --strictPort > "$S/logs/plant-serve-$n.log" 2>&1 ) & srv=$!
  sleep 4
  g=$(sh "$D/guardRun.sh" "$S" "$W" "http://localhost:$PORT" "plant-$n" 1)
  pkill -f "vite.js preview --outDir $S/dist/plant-$n" ; wait $srv 2>/dev/null; PORT=$((PORT + 1))
  echo "$n | $f | vite built: $built | arm 5 (exit $arc): $(grep -E '^ +Tests +' "$S/logs/plant-arm5-$n.log" | tr -s ' ' | head -1) | guard: ${g#*: } | sha256 $a -> $b $( [ "$a" = "$b" ] && echo EQUAL || echo DIFFER)"
done
