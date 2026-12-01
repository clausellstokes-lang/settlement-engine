#!/bin/sh
# READER 128: rd-probe.sh <tree root> <probe basename, e.g. u5bag> <out file> — copies tools/probes/<probe>.probe.test.jsx.txt
# into the tree as an untracked .probe.test.jsx beside its stored copy, runs it BY NAME through scripts/gate-tail.sh, and
# leaves its readings in <out file> (RD_PROBE_OUT) and the runner's tail on stdout. Nothing tracked in the tree changes.
ROOT=$1; NAME=$2; OUT=$3
SRC=$(cd "$(dirname "$0")" && pwd)/probes
REL=docs/chair/2026-12-01/fourteenth/reader-128/tools/probes
mkdir -p "$ROOT/$REL"
cp "$SRC/$NAME.probe.test.jsx.txt" "$ROOT/$REL/$NAME.probe.test.jsx"
rm -f "$OUT"
cd "$ROOT" && RD_PROBE_OUT="$OUT" nice -n 5 sh scripts/gate-tail.sh -n 25 npx vitest run "$REL/$NAME.probe.test.jsx"
