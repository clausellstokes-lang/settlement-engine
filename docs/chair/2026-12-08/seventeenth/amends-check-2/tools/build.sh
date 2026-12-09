#!/bin/sh
# build.sh: AMENDS CHECK 2. Build each named worktree once, outside the checkout, plain e2e mode:
#   npm run build -- --mode e2e --outDir <scratch>/dist/<name>
# The postbuild prerender looks for ./dist and fails, as told; the vite build itself is read from its own line.
# Usage: sh build.sh <scratch dir> <name>...   (each <scratch>/trees/<name> a detached worktree with node_modules)
S=$1; shift
for n in "$@"; do
  cd "$S/trees/$n" || exit 9
  start=$(date -u +%s)
  npm run build -- --mode e2e --outDir "$S/dist/$n" > "$S/logs/build-$n.log" 2>&1; rc=$?
  echo "$n: npm exit $rc, $(($(date -u +%s) - start)) s, vite: $(grep -c 'built in' "$S/logs/build-$n.log") 'built in' line(s), index.html $( [ -f "$S/dist/$n/index.html" ] && echo present || echo ABSENT ), tree status lines $(git status --short | wc -l)"
done
