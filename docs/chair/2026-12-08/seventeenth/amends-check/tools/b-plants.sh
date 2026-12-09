#!/bin/sh
S=/tmp/claude-0/s/215015382273/scratchpad
H=src/components/HowToUse.jsx; C=src/styles/guidePage.css; G=tests/components/guideGrammar.test.jsx
sh $S/vt.sh Btip b-clean $G
one() { file=$1; id=$2; label=$3; ( cd $S/wt/Btip && $P put $file $J $id ) && sh $S/vt.sh Btip $label $G; ( cd $S/wt/Btip && $P take $file ); }
one $H P6 b-P6
one $H P7 b-P7
one $C P8 b-P8
cd $S/wt/Btip && git status --porcelain | grep -v '^??'; echo "status checked"
