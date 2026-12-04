#!/bin/sh
# ACCEPT READ A (2026-12-04): run.sh <root> <tools dir> <out dir> <owner|player|pdf> [plan.json] [ids]
# The pilot's run.sh, changed: the tree's root and the tools' directory are arguments (the tools live in scratch,
# outside the repository; their node_modules is a symlink to the tree's); one render file per call (the caller runs
# them one at a time: one heavy run at a time); the file is NAMED on the vitest command line as well as in the config's
# include; `test.dir` is the tools' directory so vitest finds a file outside the root. Writes only into <out>.
ROOT=$1; HERE=$2; OUT=$3; WHICH=$4; PLAN=${5:-$HERE/plan.json}; ONLY=${6:-}
mkdir -p "$OUT"
cat > "$OUT/vitest.$WHICH.config.mjs" <<EOF
import react from '$ROOT/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '$ROOT', plugins: [react()], server: { fs: { strict: false } }, test: { dir: '$HERE', environment: 'node', include: ['$HERE/$WHICH.render.jsx'], testTimeout: 900000, hookTimeout: 900000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
EOF
( cd "$ROOT" && CRP_OUT="$OUT" CRP_PLAN="$PLAN" CRP_ONLY="$ONLY" npx vitest run --config "$OUT/vitest.$WHICH.config.mjs" "$HERE/$WHICH.render.jsx" > "$OUT/$WHICH.log" 2>&1; echo $? > "$OUT/$WHICH.code" )
if [ "$WHICH" = pdf ]; then for f in "$OUT"/*/*.pdf; do [ -f "$f" ] && pdftotext -layout "$f" "${f%.pdf}.txt"; done; fi
echo "done $WHICH: exit $(cat "$OUT/$WHICH.code")"
