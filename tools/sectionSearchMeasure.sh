#!/bin/sh
# SITE-PAGE CREATE K, step A: run tools/sectionSearchMeasure.jsx against a tree (a checkout with node_modules).
# Usage: SECTION_SEARCH_TEXTS='["guild",...]' sh tools/sectionSearchMeasure.sh <tree> <out.json>
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
TREE=$(cd "$1" && pwd); OUT=$(cd "$(dirname "$2")" && pwd)/$(basename "$2")
T="$TREE/tools/__sectionSearchMeasure.test.jsx"
mkdir -p "$TREE/tools" && cp "$HERE/sectionSearchMeasure.jsx" "$T"
trap 'rm -f "$T"' EXIT
cd "$TREE" && SECTION_SEARCH_OUT="$OUT" npx vitest run "tools/__sectionSearchMeasure.test.jsx"
