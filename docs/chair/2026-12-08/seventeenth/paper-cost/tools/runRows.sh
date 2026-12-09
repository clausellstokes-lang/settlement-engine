#!/bin/sh
# runRows.sh <out.jsonl> <variant,...> [pages] [widths] (PAPER COST 1): for each variant, page and width, three takes of
# jumpLayers.mjs (the jump's frame and the raster by layer) and one scrollCostByPass.mjs --runs 3 (the start of a pass),
# each line tagged with its variant. Sequential: no two measures share the machine. Bases: /terms from this tree's build
# on :4181, /pricing from the scratch merge's build on :4182 (tools/serve.mjs).
OUT=$1; VARS=$2; PAGES=${3:-terms,pricing}; WIDTHS=${4:-1440,390}
D=$(dirname "$0")
for v in $(echo $VARS | tr , ' '); do for pg in $(echo $PAGES | tr , ' '); do for w in $(echo $WIDTHS | tr , ' '); do
  port=4181; [ "$pg" = pricing ] && port=4182
  P=$(node "$D/plants.mjs" "$v" "$pg")
  for t in 1 2 3; do
    PLANT="$P" node "$D/jumpLayers.mjs" http://localhost:$port /$pg $w | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const o=JSON.parse(s);o.plant=null;o.variant='$v';o.take=$t;console.log(JSON.stringify(o))})" >> "$OUT"
  done
  PLANT="$P" node "$D/scrollCostByPass.mjs" --base http://localhost:$port --route /$pg --width $w --runs 3 | sed "s/^{/{\"variant\":\"$v\",\"kind\":\"pass\",/" >> "$OUT"
done; done; done
