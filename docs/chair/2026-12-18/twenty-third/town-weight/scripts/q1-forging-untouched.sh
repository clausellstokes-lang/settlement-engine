#!/bin/sh
# TOWN WEIGHT 1, guarantee Q1, AMENDED BY NAME FOR TOWN WEIGHT 2's step (b2) alone (the chair's word of 11:26 UTC and
# its ruling (B) of 11:49 UTC on 2026-12-19): under src/generators/ and src/data/ the only changes from the lane's base
# (AMEND 1's tip) are the new pass's file, src/generators/weightPass.js, and its one call in
# src/generators/generateSettlementPipeline.js: two added lines there (its import and its call), none removed, each
# marked "TOWN WEIGHT 2". Committed or not.
# Run from the repository root: sh docs/chair/2026-12-18/twenty-third/town-weight/scripts/q1-forging-untouched.sh
# Exit 0 when that holds; exit 1 and what differs if not.
BASE=6a69553748aaf114db7a1b3745195acfa27b1fc9
PASS=src/generators/weightPass.js
CALL=src/generators/generateSettlementPipeline.js
CHANGED=$( { git diff --name-only "$BASE" -- src/generators src/data; git ls-files --others --exclude-standard -- src/generators src/data; } | sort -u)
OTHER=$(printf '%s\n' "$CHANGED" | grep -v -x -e "$PASS" -e "$CALL" | grep -v '^$')
if [ -n "$OTHER" ]; then echo "Q1 BROKEN: changed under src/generators or src/data beside the pass and its call:"; echo "$OTHER"; exit 1; fi
if [ ! -f "$PASS" ]; then echo "Q1 BROKEN: $PASS is missing"; exit 1; fi
ADDED=$(git diff "$BASE" -- "$CALL" | grep -c '^+[^+]')
REMOVED=$(git diff "$BASE" -- "$CALL" | grep -c '^-[^-]')
MARKED=$(git diff "$BASE" -- "$CALL" | grep '^+[^+]' | grep -c 'TOWN WEIGHT 2')
if [ "$ADDED" -ne 2 ] || [ "$REMOVED" -ne 0 ] || [ "$MARKED" -ne 2 ]; then
  echo "Q1 BROKEN: $CALL changes by $ADDED added ($MARKED marked) and $REMOVED removed lines; expected 2 added, both marked, none removed"; exit 1
fi
if [ "$(git diff "$BASE" -- "$CALL" | grep '^+[^+]' | grep 'weighFinalRecord(' | grep -c 'unweighed !== true')" -ne 1 ]; then echo "Q1 BROKEN: the call of the pass is not guarded by the town editor's one option, unweighed (TOWN SECOND 1, the chair's ruling of 05:25 UTC on 2026-12-20)"; exit 1; fi
echo "Q1 holds: under src/generators and src/data only $PASS and the two marked lines of $CALL differ from $BASE"
