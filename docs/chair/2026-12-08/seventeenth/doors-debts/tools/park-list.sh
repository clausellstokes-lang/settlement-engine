#!/bin/sh
# park-list.sh — DOORS 18's measure: the FULL each-only park list and the live lighting census,
# read-only. The park arm prints only its first 12 names; this runs a throwaway copy of the
# sovereignty walker whose message prints every name, and runs the census arm under its own
# CENSUS_STASIS=1 switch (prints live/frozen/delta, asserts no equality, writes nothing).
# The copy lives beside the walker only for the run (ROOT is resolved from its own path) and
# is deleted on exit; it adds one file to the estate it scans, so read its figures only
# against another run of this same tool (the copy is counted in both).
# Run from the repository root:  sh docs/chair/2026-12-08/seventeenth/doors-debts/tools/park-list.sh <outfile>
set -u
OUT="${1:?usage: park-list.sh <outfile>}"
W=tests/lint/sovereigntyLightingContract.walker.test.js
C=tests/lint/zzDoors18ParkList.tmp.test.js
trap 'rm -f "$C"' EXIT INT TERM
sed 's/eachOnly\.slice(0, 12)\.map/eachOnly.map/' "$W" > "$C"
grep -q 'eachOnly.map(({ rel }) => rel)' "$C" || { echo "park-list: the walker's message changed; fix the sed" >&2; exit 2; }
{
  echo "== park arm (full list) at $(git rev-parse HEAD) $(date -u)"
  npx vitest run "$C" -t "EACH-FAMILY PARK DEBT" 2>&1 | sed -n '/MORE files now park/,/expected [0-9]* to be/p'
  echo "== census, live (CENSUS_STASIS=1, the walker's own read-only switch; real walker, not the copy)"
  rm -f "$C"
  CENSUS_STASIS=1 npx vitest run "$W" -t "THE CENSUS IS AN ASSERTION" 2>&1 | grep '\[lighting-census\]'
} > "$OUT"
cat "$OUT"
