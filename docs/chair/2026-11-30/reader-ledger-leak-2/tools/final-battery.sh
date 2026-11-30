#!/bin/sh
# READER LEDGER-LEAK 2: the battery for the final tip, one run after another, each with its own log and exit code.
#   sh final-battery.sh <detached worktree of the tip> <scratch copy of the tip> <tag>
TIP="$1"; COPY="$2"; TAG="$3"
S="${READER_SCRATCH:?set READER_SCRATCH to a scratch directory OUTSIDE the repository}"
T=/home/user/settlement-engine/docs/chair/2026-11-30/reader-ledger-leak-2/tools
L="$S/logs/final-$TAG"; O="$S/out/final-$TAG"; mkdir -p "$L" "$O"
step() { name="$1"; shift; date -u > "$L/$name.log"; "$@" >> "$L/$name.log" 2>&1; echo "EXIT $?" >> "$L/$name.log"; date -u >> "$L/$name.log"; echo "$name $(grep '^EXIT' "$L/$name.log")" >> "$L/_progress.log"; }
: > "$L/_progress.log"
cd "$T"
step a1 env CURE="$TIP" TOWNS=48 node a1-channels.mjs "$O/a1.json"
step c8 env CURE="$TIP" TOWNS=300 node c8-income-row-6d.mjs "$O/c8.json"
step b7 env CURE="$TIP" node b7-chronicle.mjs "$O/b7.json"
mkdir -p "$COPY/tests/reader"
for f in chronicle map-member party-link screen-roads pages-walk sentences frozen-tile; do
  case "$f" in map-member) n=mapMember;; party-link) n=partyLink;; screen-roads) n=screenRoads;; pages-walk) n=pagesWalk;; frozen-tile) n=frozenTile;; *) n="$f";; esac
  cp "$T/$f.test.jsx" "$COPY/tests/reader/$n.test.jsx"
done
cd "$COPY"
step chronicle env READER_IN="$O/b7.json" READER_OUT="$O/chronicle.json" npx vitest run tests/reader/chronicle.test.jsx
step mapMemberChronicle env READER_CHRONICLE=1 READER_TOWNS=8279 READER_OUT="$O/map-member-chronicle.json" npx vitest run tests/reader/mapMember.test.jsx
step mapMember env READER_TOWNS=8279,700 READER_OUT="$O/map-member.json" npx vitest run tests/reader/mapMember.test.jsx
step partyLink env READER_TOWNS=8279 READER_OUT="$O/party-link.json" npx vitest run tests/reader/partyLink.test.jsx
step screenRoads env READER_OUT="$O/screen.json" npx vitest run tests/reader/screenRoads.test.jsx
step pagesRest env READER_OUT="$O/pages-rest.json" READER_TOWNS=11,117,382,3827 READER_MODE=rest npx vitest run tests/reader/pagesWalk.test.jsx
step pagesPhone env READER_OUT="$O/pages-phone.json" READER_TOWNS=11,3827 READER_MODE=rest READER_WIDTH=phone npx vitest run tests/reader/pagesWalk.test.jsx
step sentences env READER_OUT="$O/sentences.json" npx vitest run tests/reader/sentences.test.jsx
cd "$T"
step mutants node m4-mutants-6i-6m.mjs "$COPY" "$O/m4.json" all
echo "BATTERY DONE" >> "$L/_progress.log"
