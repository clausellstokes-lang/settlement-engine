#!/bin/sh
# quick.sh <page> <route> <fragment> : dsf 1 captures for my own reading, old and new, both widths
cd /tmp/claude-0/s/272501939186/scratchpad/samples/compendium
M=work/mount-top.cjs; pg=$1; r=$2; f=$3; shift 3
for w in 1440 390; do
  node $M $r $f extra.css $w work/q/$pg-new-$w --dsf=1 --top "$@" > work/q/$pg-new-$w.log 2>&1 || echo FAIL new $w
done
