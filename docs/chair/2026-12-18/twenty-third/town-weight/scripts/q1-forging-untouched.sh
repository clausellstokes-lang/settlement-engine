#!/bin/sh
# TOWN WEIGHT 1, guarantee Q1: through (W0) to (W2) no file under src/generators/ or src/data/ changes on this lane.
# Run from the repository root: sh docs/chair/2026-12-18/twenty-third/town-weight/scripts/q1-forging-untouched.sh
# Exit 0 when nothing there differs from the lane's base (AMEND 1's tip), committed or not; exit 1 and the list if so.
BASE=6a69553748aaf114db7a1b3745195acfa27b1fc9
CHANGED=$( { git diff --name-only "$BASE" -- src/generators src/data; git ls-files --others --exclude-standard -- src/generators src/data; } | sort -u)
if [ -n "$CHANGED" ]; then echo "Q1 BROKEN: changed under src/generators or src/data:"; echo "$CHANGED"; exit 1; fi
echo "Q1 holds: nothing under src/generators or src/data differs from $BASE"
