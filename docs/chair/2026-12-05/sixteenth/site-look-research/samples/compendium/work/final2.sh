#!/bin/sh
# final2.sh (second pass): owner pictures (dsf 2) and my measures (dsf 1), through work/mount-wash-top.cjs
# (the grammar's mount.cjs with the wash, plus --top and --probe). Pair on the wash at 0.62; sheet in alt-sheet/ (first screens only).
cd /tmp/claude-0/s/272501939186/scratchpad/samples/compendium
M=work/mount-wash-top.cjs; R=work/raw2; mkdir -p $R alt alt-sheet strengths
W="--ground=wash --veil=0.62"
run() { node $M "$@" > /dev/null 2>$R/err.txt || { echo "FAIL $*"; cat $R/err.txt; }; }
for spec in "entry /compendium/tier-village entry-new.html" "section /compendium/institutions section-new.html" "hub /compendium hub-new.html"; do
  set -- $spec; pg=$1; r=$2; f=$3
  for w in 1440 390; do
    full=""; [ "$pg" = section ] && [ "$w" = 390 ] && full="--no-full"
    run $r - - $w $R/$pg-old-$w --old --top $full
    run $r - - $w $R/$pg-oldm-$w --old --top --dsf=1 --no-full
    run $r $f extra.css $w $R/$pg-new-$w --top $W
    run $r $f extra.css $w $R/$pg-m-$w --top --dsf=1 --no-full --measure $W
    run $r $f extra.css $w $R/$pg-sheet-$w --top --no-full --ground=sheet
    run $r $f extra.css $w $R/$pg-sheetm-$w --top --dsf=1 --no-full --measure --ground=sheet
    cp $R/$pg-old-$w-first.png $pg-old-$w.png; cp $R/$pg-new-$w-first.png $pg-new-$w.png
    [ -f $R/$pg-old-$w-full.png ] && cp $R/$pg-old-$w-full.png $pg-old-$w-full.png
    cp $R/$pg-new-$w-full.png $pg-new-$w-full.png
    cp $R/$pg-sheet-$w-first.png alt-sheet/$pg-new-$w.png
  done
done
for w in 1440 390; do
  for v in 0.50 0.62 0.72; do
    run /compendium hub-new.html extra.css $w $R/hub-v$v-$w --top --no-full --ground=wash --veil=$v
    run /compendium hub-new.html extra.css $w $R/hub-vm$v-$w --top --dsf=1 --no-full --measure --ground=wash --veil=$v
    cp $R/hub-v$v-$w-first.png strengths/hub-veil$v-$w.png
  done
  run /compendium alt/hub-drawers.html extra.css $w $R/drawers-$w --top $W
  run /compendium alt/hub-drawers.html extra.css $w $R/drawers-m-$w --top --dsf=1 --no-full --measure $W
  run /compendium alt/hub-drawers.html extra.css $w $R/drawers-sheet-$w --top --no-full --ground=sheet
  cp $R/drawers-$w-first.png alt/hub-drawers-$w.png; cp $R/drawers-$w-full.png alt/hub-drawers-$w-full.png
  cp $R/drawers-sheet-$w-first.png alt-sheet/hub-drawers-$w.png
  run /compendium/institutions alt/section-allopen.html extra.css $w $R/allopen-$w --top --dsf=1 --no-full $W
done
node work/pair.cjs
echo DONE
