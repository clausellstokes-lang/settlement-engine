#!/bin/sh
# Three plants on the scratch copy $S/plant, each restored byte for byte (sha256 equal).
# usage: S=<scratch dir holding plant/ (a git-archive copy of the tree, node_modules linked) and r2/ (an unplanted run)> sh plants.sh
S=${S:?set S to the scratch dir}
T=$(cd "$(dirname "$0")" && pwd)/proofPages.mjs
#T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
P=$S/plant
plant() { # n file sed-expr
  n=$1; f=$P/$2; ex=$3
  before=$(sha256sum "$f" | cut -d' ' -f1)
  cp "$f" "$f.orig"
  sed -i "$ex" "$f"
  echo "PLANT $n $2: $(diff "$f.orig" "$f" | grep '^[<>]' | tr '\n' ' ')"
  node $T build --tree $P --work $S/w-p$n || { echo "PLANT $n BUILD FAILED"; mv "$f.orig" "$f"; return 1; }
  mv "$f.orig" "$f"
  after=$(sha256sum "$f" | cut -d' ' -f1)
  echo "PLANT $n restored: before $before after $after $( [ "$before" = "$after" ] && echo EQUAL || echo DIFFERENT )"
  rm -rf $S/r-p$n
  node $T take --work $S/w-p$n --out $S/r-p$n --chromium /opt/pw-browsers/chromium
  echo "PLANT $n TAKE EXIT $?"
  node $T compare $S/r2 $S/r-p$n --md $S/plant$n.md --json $S/plant$n.json --quiet
  echo "PLANT $n COMPARE EXIT $?"
}
date -u
plant 1 src/components/howto/RoadmapPage.jsx "s/title: 'Where the world is going',/title: 'Where the world is going next',/"
plant 2 src/index.css "/^\.sf-readable-strip {/,/^}/ s/padding: 6px 12px;/padding: 6px 14px;/"
plant 3 src/design/tokens.js "s/BORDER:   '#C8B89A',/BORDER:   '#C8B89B',/"
date -u
