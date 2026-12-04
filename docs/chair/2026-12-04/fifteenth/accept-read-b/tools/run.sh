#!/bin/sh
# ACCEPT READ B (2026-12-04): run.sh <line|prod> <out dir> <owner|player|pdf> <plan.json> [ids, comma-separated]
# Brought up from the cold-read pilot's run.sh. Renders the plan's towns through ONE render file under its own vitest
# config written into <out> (root = the tree, include = the one file), then turns each PDF into text with pdftotext
# -layout. ONE render file per call (one heavy run at a time). Writes only into <out> (and, for `prod`, a copy of these
# tools inside production's worktree, at the same depth, so the relative imports resolve against master's src).
#   line  the tree these tools sit in (the read's tree, 9ef2cdc3a);
#   prod  production's worktree at $PROD (default /home/user/prod, master 813e14228), with prod/*.{mjs,jsx} over the copy.
# The file's exit code is written to <out>/<file>.code; its log to <out>/<file>.log.
HERE=$(cd "$(dirname "$0")" && pwd)
LINE_ROOT=$(cd "$HERE/../../../../../.." && pwd)
WHICH_TREE=$1; OUT=$2; NAME=$3; PLAN=$4; ONLY=${5:-}
PROD=${PROD:-/home/user/prod}
case "$WHICH_TREE" in
  line) ROOT=$LINE_ROOT; TOOLS=$HERE ;;
  prod) ROOT=$PROD; TOOLS=$PROD/docs/chair/2026-12-04/fifteenth/accept-read-b/tools
        mkdir -p "$TOOLS"
        cp "$HERE"/*.mjs "$HERE"/*.jsx "$TOOLS"/
        cp "$HERE"/prod/*.mjs "$HERE"/prod/*.jsx "$TOOLS"/ ;;
  *) echo "usage: run.sh <line|prod> <out> <owner|player|pdf> <plan.json> [ids]"; exit 2 ;;
esac
mkdir -p "$OUT"
cat > "$OUT/vitest.$NAME.config.mjs" <<EOF
import react from '$ROOT/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '$ROOT', plugins: [react()], test: { environment: 'node', include: ['$TOOLS/$NAME.render.jsx'], testTimeout: 1800000, hookTimeout: 1800000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
EOF
( cd "$ROOT" && CRP_OUT="$OUT" CRP_PLAN="$PLAN" CRP_ONLY="$ONLY" npx vitest run --config "$OUT/vitest.$NAME.config.mjs" > "$OUT/$NAME.log" 2>&1; echo $? > "$OUT/$NAME.code" )
if [ "$NAME" = pdf ]; then for f in "$OUT"/*/*.pdf; do [ -f "$f" ] && pdftotext -layout "$f" "${f%.pdf}.txt"; done; fi
echo "done: $WHICH_TREE $NAME exit $(cat "$OUT/$NAME.code")"
