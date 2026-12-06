#!/bin/sh
# all2.sh (second pass): Basic and Advanced, new side, on the wash (pair) and on the sheet (alt-sheet/); owner pictures at dsf 2,
# measures at dsf 1. Old pictures and the first screens are not retaken here (see all.sh).
cd /tmp/claude-0/s/272501939186/scratchpad/samples/create || exit 1
R="node work/run2.cjs"; mkdir -p work/cap2 work/m2 alt-sheet
for w in 1440 390; do for st in basic advanced; do
  $R /create $st.html extra.css $w work/cap2/$st-wash-$w --auth --mode=$st --ground=wash --veil=0.62 > work/cap2/$st-wash-$w.log 2>&1 || echo "FAIL $st wash $w"
  cp work/cap2/$st-wash-$w-first.png $st-new-$w.png; cp work/cap2/$st-wash-$w-full.png $st-new-$w-full.png
  $R /create $st.html extra.css $w work/cap2/$st-sheet-$w --auth --mode=$st --ground=sheet --no-full > work/cap2/$st-sheet-$w.log 2>&1 || echo "FAIL $st sheet $w"
  cp work/cap2/$st-sheet-$w-first.png alt-sheet/$st-new-$w.png
  $R /create $st.html extra.css $w work/m2/$st-wash-$w --auth --mode=$st --ground=wash --veil=0.62 --dsf=1 --measure --no-full > work/m2/$st-wash-$w.log 2>&1 || echo "FAIL m $st $w"
done; done; echo done
