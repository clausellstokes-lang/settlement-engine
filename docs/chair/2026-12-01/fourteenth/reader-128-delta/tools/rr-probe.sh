#!/bin/sh
# READER 128 DELTA: rr-probe.sh <tree root> <probe basename, e.g. rr> <out file> [extra env assignments...]
# Copies tools/probes/<name>.probe.test.js[x].txt into the tree as an UNTRACKED .probe.test.js[x] under the same relative
# path, runs it BY NAME through scripts/gate-tail.sh (never a whole suite), and leaves its readings in <out file>.
# Nothing tracked in the tree changes.
ROOT=$1; NAME=$2; OUT=$3; shift 3
SRC=$(cd "$(dirname "$0")" && pwd)/probes
REL=docs/chair/2026-12-01/fourteenth/reader-128-delta/tools/probes
mkdir -p "$ROOT/$REL"
if [ -f "$SRC/$NAME.probe.test.jsx.txt" ]; then EXT=jsx; else EXT=js; fi
cp "$SRC/$NAME.probe.test.$EXT.txt" "$ROOT/$REL/$NAME.probe.test.$EXT"
rm -f "$OUT"
cd "$ROOT" && env RR_OUT="$OUT" RD_PROBE_OUT="$OUT" "$@" nice -n 5 sh scripts/gate-tail.sh -n 30 npx vitest run "$REL/$NAME.probe.test.$EXT"
