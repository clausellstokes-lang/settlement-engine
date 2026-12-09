#!/bin/sh
# A2: the clean run, then each plant: put, the arm's file by name, take out, sha256 shown.
S=/tmp/claude-0/s/215015382273/scratchpad; P="python3 $S/tools/plant.py"; J=$S/plants-A.json
GS=src/components/gallery/GallerySidebar.jsx; GP=src/components/GalleryPage.jsx; GL=src/components/gallery/GalleryList.jsx
R=tests/ui/gallerySidebarRestore.test.jsx; A=tests/components/aboutSplit.test.jsx
sh $S/vt.sh Atip clean-tip $R $A
one() { wt=$1; file=$2; id=$3; test=$4; label=$5
  ( cd $S/wt/$wt && $P put $file $J $id ) && sh $S/vt.sh $wt $label $test; ( cd $S/wt/$wt && $P take $file ); }
one Atip $GS P1 $R P1
one Atip $GS P2 $R P2
one Atip $GS P3 $A P3
one Atip $GP P4 $A P4-tip
one Abase $GP P4 $A P4-oldarm
one Atip $GL P5 $A P5
cd $S/wt/Atip && git status --porcelain | grep -v '^??' ; cd $S/wt/Abase && git status --porcelain | grep -v '^??'; echo "status checked"
