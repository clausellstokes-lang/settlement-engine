#!/bin/sh
# capture.sh: every picture and measure of sample 2. Run from the sample folder.
set -e
G=../grammar
node work/gen.cjs
for w in 1440 390; do
  node $G/mount.cjs /pricing - - $w work/old-$w --old > /dev/null
  node $G/mount.cjs /pricing new.html extra.css $w work/new-$w > /dev/null
  node $G/mount.cjs /pricing new.html extra.css $w work/m-new-$w --dsf=1 --measure --no-full > /dev/null
  node $G/mount.cjs /pricing alt/new-words.html extra.css $w alt/words-$w > /dev/null
  node $G/mount.cjs /pricing alt/new-openA.html extra.css $w alt/openA-$w --no-full > /dev/null
  cp work/old-$w-first.png old-$w.png; cp work/old-$w-full.png old-$w-full.png
  cp work/new-$w-first.png new-$w.png; cp work/new-$w-full.png new-$w-full.png
done
