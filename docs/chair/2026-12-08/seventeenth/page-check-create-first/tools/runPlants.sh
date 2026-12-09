#!/bin/sh
# runPlants.sh <tree> <out dir> <spec.json>...: each plant in turn (plantRun.mjs), its summary into <out dir>/plants.log.
T=$(dirname "$0"); TREE=$1; OUT=$2; shift 2
mkdir -p "$OUT"
for spec in "$@"; do
  n=$(basename "$spec" .json)
  echo "=== $n $(date -u +%H:%M:%S)" >> "$OUT/plants.log"
  node "$T/plantRun.mjs" "$TREE" "$spec" "$OUT/$n.json" >> "$OUT/plants.log" 2>&1; echo "plantRun exit $?" >> "$OUT/plants.log"
  node "$T/vsum.mjs" "$OUT/$n.json" >> "$OUT/plants.log" 2>&1
done
echo "ALL DONE $(date -u +%H:%M:%S)" >> "$OUT/plants.log"
