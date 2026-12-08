#!/bin/sh
# rebuild-edge.sh — ENGINE CHECK 2: rebuild the edge bundles THREE times in a clean checkout with its own
# install (never a linked node_modules), compare them byte for byte, and leave the third build in the
# working tree for the stand-in. Restore with:  sh rebuild-edge.sh --restore <tree>
#
#   sh rebuild-edge.sh <tree> <outdir>
#
# Prints, per bundle, the committed sha256 and each run's sha256, and the engine meta's sourceHash and
# engineVersion per run. Nothing is committed; the committed bundles are restored byte for byte by --restore
# (git checkout of supabase/functions/_shared in <tree>, then `git status --short` of that folder must be empty).
set -eu
if [ "$1" = "--restore" ]; then
  cd "$2"; git checkout -- supabase/functions/_shared; echo "status after restore:"; git status --short supabase/functions/_shared; echo "(empty = restored)"; exit 0
fi
TREE="$1"; OUT="$2"; mkdir -p "$OUT"
cd "$TREE"
[ -L node_modules ] && { echo "REFUSED: node_modules is a link"; exit 3; }
sha256sum supabase/functions/_shared/*Bundle.js > "$OUT/committed.sha256"
for i in 1 2 3; do
  node scripts/build-edge-shared.mjs > "$OUT/build-$i.log" 2>&1
  sha256sum supabase/functions/_shared/*Bundle.js > "$OUT/run-$i.sha256"
  node -e "const m=require('./supabase/functions/_shared/engineBundle.meta.json');console.log('run $i engine sourceHash',m.sourceHash,'engineVersion',m.engineVersion,'inputs',m.inputs.length,'outside-tree inputs',m.inputs.filter(p=>p.startsWith('..')||p.startsWith('/')).length)"
done
echo "runs 1-3 byte-equal: $(cmp -s "$OUT/run-1.sha256" "$OUT/run-2.sha256" && cmp -s "$OUT/run-2.sha256" "$OUT/run-3.sha256" && echo YES || echo NO)"
echo "bundles that moved from the committed ones:"; diff "$OUT/committed.sha256" "$OUT/run-3.sha256" | grep '^>' | sed 's/^> [0-9a-f]* */  /' || true
