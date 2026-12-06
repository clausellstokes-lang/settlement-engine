#!/bin/sh
# all.sh: every capture of sample 4. Owner pictures at dsf 2 into work/cap/, then copied to the sample's names;
# measures at dsf 1 into work/m/. Usage: sh work/all.sh [cap|measure|both]
cd /tmp/claude-0/s/272501939186/scratchpad/samples/create || exit 1
R="node work/run.cjs"
mkdir -p work/cap work/m
what=${1:-both}
run() { # state side width args...
  st=$1; sd=$2; w=$3; shift 3
  if [ "$what" != measure ]; then $R "$@" $w work/cap/$st-$sd-$w > work/cap/$st-$sd-$w.log 2>&1 || echo "FAIL $st $sd $w";
    cp work/cap/$st-$sd-$w-first.png $st-$sd-$w.png; cp work/cap/$st-$sd-$w-full.png $st-$sd-$w-full.png; fi
  if [ "$what" != cap ]; then $R "$@" $w work/m/$st-$sd-$w --dsf=1 --measure > work/m/$st-$sd-$w.log 2>&1 || echo "FAIL m $st $sd $w"; fi
}
for w in 1440 390; do
  run first old $w /create - - --old
  run first new $w /create - - --edit=first-edits.js
  run first-in old $w /create - - --old --auth
  run first-in new $w /create - first-in.css --edit=first-edits.js --auth
  run basic old $w /create - - --old --auth --mode=basic
  run basic new $w /create basic.html extra.css --auth --mode=basic
  run advanced old $w /create - - --old --auth --mode=advanced
  run advanced new $w /create advanced.html extra.css --auth --mode=advanced
done
echo done
