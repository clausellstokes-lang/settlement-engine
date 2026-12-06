#!/bin/sh
# all.sh: every capture of sample 6. Owner pictures at dsf 2; measures at dsf 1.
cd /tmp/claude-0/s/272501939186/scratchpad/samples/landing/work
L="node land.cjs"
for w in 1440 390; do
  $L / - - $w cap/old-$w --old > cap/old-$w.log
  $L / - ../extra.css $w cap/new-$w --variant=A > cap/new-$w.log
  $L / - ../extra.css $w cap/alt-$w --variant=B > cap/alt-$w.log
  $L / - - $w m/old-$w --old --dsf=1 --no-full --measure > m/old-$w.log
  $L / - ../extra.css $w m/new-$w --variant=A --dsf=1 --no-full --measure > m/new-$w.log
  $L / - ../extra.css $w m/alt-$w --variant=B --dsf=1 --no-full --measure > m/alt-$w.log
done
cp cap/old-1440-first.png ../old-1440.png; cp cap/old-390-first.png ../old-390.png
cp cap/new-1440-first.png ../new-1440.png; cp cap/new-390-first.png ../new-390.png
for s in old new; do for w in 1440 390; do cp cap/$s-$w-full.png ../$s-$w-full.png; done; done
for w in 1440 390; do cp cap/alt-$w-first.png ../alt/new-$w.png; cp cap/alt-$w-full.png ../alt/new-$w-full.png; done
echo done
