#!/bin/sh
# all2.sh (second pass): every capture. Owner pictures at dsf 2; measures at dsf 1. Opening line B at 390 only
# (B at 1440 is the first cut's, kept in ../alt as captured). The road is in ../alt/road and is not mounted.
cd /tmp/claude-0/s/272501939186/scratchpad/samples/landing/work
mkdir -p cap2 m2
L="node land.cjs"
for w in 390 1440; do
  $L / - - $w cap2/old-$w --old > cap2/old-$w.log
  $L / - ../extra.css $w cap2/new-$w --variant=A > cap2/new-$w.log
  $L / - - $w m2/old-$w --old --dsf=1 --no-full --measure > m2/old-$w.log
  $L / - ../extra.css $w m2/new-$w --variant=A --dsf=1 --no-full --measure > m2/new-$w.log
done
$L / - ../extra.css 390 cap2/alt-390 --variant=B > cap2/alt-390.log
$L / - ../extra.css 390 m2/alt-390 --variant=B --dsf=1 --no-full --measure > m2/alt-390.log
echo done
