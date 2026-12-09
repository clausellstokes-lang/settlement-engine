#!/bin/sh
# plantVT.sh: AMENDS CHECK 2, part A2. Each plant, one at a time, in each named worktree (outside the checkout): sha256
# the planted file; apply ONE plant (plant.py); run the plant's test file by name (vitest, through gate-tail); restore
# the file from its byte copy; sha256 again. One line a plant a tree: the counts, the failing tests' titles, the sha.
# The plants' texts live in a file outside the repository (RULE 13).
#   sh plantVT.sh <scratch> <plants.json> <tree name>:<worktree>... -- <plant>...
S=$1; P=$2; shift 2; D=$(cd "$(dirname "$0")" && pwd); TREES=""
while [ "$1" != "--" ]; do TREES="$TREES $1"; shift; done; shift
for n in "$@"; do
  f=$(python3 -I -c "import json,sys;print(json.load(open(sys.argv[1]))[sys.argv[2]]['file'])" "$P" "$n")
  t=$(python3 -I -c "import json,sys;print(json.load(open(sys.argv[1]))[sys.argv[2]]['test'])" "$P" "$n")
  for tw in $TREES; do
    tn=${tw%%:*}; W=${tw#*:}
    a=$(cd "$W" && sha256sum "$f" | cut -d' ' -f1); cp "$W/$f" "$S/plantA.bak"
    python3 -I "$D/plant.py" apply "$W" "$P" "$n" || { echo "$n @ $tn: PLANT NOT APPLIED"; continue; }
    ( cd "$W" && sh scripts/gate-tail.sh npx vitest run "$t" > "$S/logs/plantA-$n-$tn.log" 2>&1 ); rc=$?
    cp "$S/plantA.bak" "$W/$f"; b=$(cd "$W" && sha256sum "$f" | cut -d' ' -f1)
    fails=$(grep -E '^ +(×|✗|FAIL) ' "$S/logs/plantA-$n-$tn.log" | sed -E 's/^ +//' | cut -c1-160 | sort -u | tr '\n' ';')
    echo "$n @ $tn | $t | exit $rc | $(grep -E '^ +Tests +' "$S/logs/plantA-$n-$tn.log" | tr -s ' ' | head -1) | failing: ${fails:-none} | $f sha256 $a -> $b $( [ "$a" = "$b" ] && echo EQUAL || echo DIFFER)"
  done
done
