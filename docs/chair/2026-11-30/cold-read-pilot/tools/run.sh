#!/bin/sh
# COLD-READ PILOT (2026-11-30): run.sh <out dir> [owner|player|pdf|all] [plan.json]
# Renders tools/plan.json's towns through the three render files, each under its own vitest config written into <out>
# (the sameness census's pattern: root = the repository, include = the one file), then turns each PDF into text with
# pdftotext -layout. Writes only into <out>. Each file's exit code is written to <out>/<file>.code.
ROOT=$(cd "$(dirname "$0")/../../../../.." && pwd)
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=$1; WHICH=${2:-all}; PLAN=${3:-$HERE/plan.json}
mkdir -p "$OUT"
one() {
  name=$1
  cat > "$OUT/vitest.$name.config.mjs" <<EOF
import react from '$ROOT/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '$ROOT', plugins: [react()], test: { environment: 'node', include: ['$HERE/$name.render.jsx'], testTimeout: 900000, hookTimeout: 900000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
EOF
  ( cd "$ROOT" && CRP_OUT="$OUT" CRP_PLAN="$PLAN" npx vitest run --config "$OUT/vitest.$name.config.mjs" > "$OUT/$name.log" 2>&1; echo $? > "$OUT/$name.code" )
}
case "$WHICH" in
  all) one owner & one player & one pdf & wait ;;
  *) one "$WHICH" ;;
esac
for f in "$OUT"/*/*.pdf; do [ -f "$f" ] && pdftotext -layout "$f" "${f%.pdf}.txt"; done
echo "done: owner $(cat "$OUT/owner.code" 2>/dev/null) player $(cat "$OUT/player.code" 2>/dev/null) pdf $(cat "$OUT/pdf.code" 2>/dev/null)"
