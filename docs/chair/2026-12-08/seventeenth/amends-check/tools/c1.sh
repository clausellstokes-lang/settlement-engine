#!/bin/sh
S=/tmp/claude-0/s/215015382273/scratchpad
DM=src/components/screen/DmScreen.jsx; TL=src/components/tableLedger/TableLedgerPanel.jsx; T=tests/components/doorsCuresCensusRows.test.jsx
sh $S/vt.sh Ctip c-clean $T
one() { file=$1; id=$2; ( cd $S/wt/Ctip && $P put $file $J $id ) && sh $S/vt.sh Ctip c-$id $T; ( cd $S/wt/Ctip && $P take $file ); }
one $DM P9; one $DM P10; one $TL P11; one $DM P12; one $T P13; one $DM P14
cd $S/wt/Ctip && git status --porcelain | grep -v '^??'; echo "status checked"
