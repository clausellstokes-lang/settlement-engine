#!/bin/sh
# PAGE-TRUTH 128 (2026-11-30, PAGE-TRUTH 2; the chair's ruling 128-S1): pt-mktree.sh <out dir> <files...>
# A scratch tree OUTSIDE the repository: `git archive b340f50a0` + exactly the named files from 82e20ba4e (UNIT-PROOFS.md's
# lists), node_modules symlinked from this checkout, and this tools directory copied in for the measure. Run from the repo root.
R=$1; shift; [ -n "$R" ] || { echo "usage: pt-mktree.sh <out dir> <files...>"; exit 2; }
rm -rf "$R"; mkdir -p "$R"
git archive b340f50a0 | tar -x -C "$R"
ln -s "$(pwd)/node_modules" "$R/node_modules"
mkdir -p "$R/docs/chair/2026-11-30/page-truth" && cp -r docs/chair/2026-11-30/page-truth/tools "$R/docs/chair/2026-11-30/page-truth/"
for f in "$@"; do mkdir -p "$R/$(dirname "$f")"; git show "82e20ba4e:$f" > "$R/$f"; done
echo "$R ready"
