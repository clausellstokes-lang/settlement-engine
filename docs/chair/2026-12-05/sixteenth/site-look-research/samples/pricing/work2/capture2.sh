#!/bin/sh
# capture2.sh: the second pass's pictures and measures. Run from the sample folder.
set -e
G=../grammar
node work/gen2.cjs
mkdir -p alt-sheet
for w in 1440 390; do
  node $G/mount.cjs /pricing - - $w work2/old-$w --old > /dev/null
  node $G/mount.cjs /pricing new.html extra.css $w work2/new-$w --ground=wash --veil=0.62 > /dev/null
  node $G/mount.cjs /pricing new.html extra.css $w work2/m-new-$w --ground=wash --veil=0.62 --dsf=1 --measure --no-full > /dev/null
  node $G/mount.cjs /pricing new.html extra.css $w work2/sheet-$w --ground=sheet --no-full > /dev/null
  cp work2/old-$w-first.png old-$w.png; cp work2/old-$w-full.png old-$w-full.png
  cp work2/new-$w-first.png new-$w.png; cp work2/new-$w-full.png new-$w-full.png
  cp work2/sheet-$w-first.png alt-sheet/new-$w.png
done
