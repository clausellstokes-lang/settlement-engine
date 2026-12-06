#!/bin/sh
# final.sh: owner pictures (dsf 2) and my measures (dsf 1). All through mount-top.cjs (the grammar's mount.cjs plus --top).
cd /tmp/claude-0/s/272501939186/scratchpad/samples/compendium
M=work/mount-top.cjs; R=work/raw; mkdir -p $R alt
run() { node $M "$@" > /dev/null 2>$R/err.txt || { echo "FAIL $*"; cat $R/err.txt; }; }
for spec in "entry /compendium/tier-village entry-new.html" "section /compendium/institutions section-new.html" "hub /compendium hub-new.html"; do
  set -- $spec; pg=$1; r=$2; f=$3
  for w in 1440 390; do
    full=""; [ "$pg" = section ] && [ "$w" = 390 ] && full="--no-full"
    run $r - - $w $R/$pg-old-$w --old --top $full
    run $r $f extra.css $w $R/$pg-new-$w --top
    run $r $f extra.css $w $R/$pg-m-$w --top --dsf=1 --no-full --measure
    run $r - - $w $R/$pg-oldm-$w --old --top --dsf=1 --no-full
    cp $R/$pg-old-$w-first.png $pg-old-$w.png; cp $R/$pg-new-$w-first.png $pg-new-$w.png
    [ -f $R/$pg-old-$w-full.png ] && cp $R/$pg-old-$w-full.png $pg-old-$w-full.png
    cp $R/$pg-new-$w-full.png $pg-new-$w-full.png
  done
done
for w in 1440 390; do
  run /compendium alt/hub-drawers.html extra.css $w $R/drawers-$w --top
  run /compendium alt/hub-drawers.html extra.css $w $R/drawers-m-$w --top --dsf=1 --no-full --measure
  cp $R/drawers-$w-first.png alt/hub-drawers-$w.png; cp $R/drawers-$w-full.png alt/hub-drawers-$w-full.png
  run /compendium/institutions alt/section-allopen.html extra.css $w $R/allopen-$w --top --dsf=1 --no-full
done
node work/pair.cjs
