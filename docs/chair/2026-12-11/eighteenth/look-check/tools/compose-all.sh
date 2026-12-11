#!/bin/sh
# compose-all.sh: composes every picture of LOOK PICTURES 1 from the panes shoot-all.sh shot.
#   sh compose-all.sh <paneDir> <pictureDir>
set -ef
P="$1"; O="$2"; T="$(dirname "$0")"; mkdir -p "$O"
C="python3 -I $T/compose.py $P"
LIVE="LIVE TAB, this tree (the live tab as it stood when the look's lane was cut, 2026-12-05)"
pic() { # out live sample tab town width samplefile [--top]
  $C "$2" "$3" "$O/$1" "$LIVE: $4, $5, $6 px" "SAMPLE PAGE, NOT A LIVE TAB: $7, $6 px" $8
}
for W in 1440 390; do
  pic 01-overview-city-$W l-overview-city-$W s-f3-overview-city-$W "Overview, owner's page" "city" $W look-f3-overview-city.html
  pic 02-institutions-city-$W l-institutions-city-$W s-f3-institutions-city-$W "Institutions, owner's page" "city" $W look-f3-institutions-city.html --top
  pic 03-institutions-thorp-$W l-institutions-thorp-$W s-f3-institutions-thorp-$W "Institutions, owner's page" "thorp" $W look-f3-institutions-thorp.html
  pic 04-economics-city-$W l-economics-city-$W s-f3-economics-city-$W "Economics, owner's page" "city" $W look-f3-economics-city.html
  pic 05-economics-thorp-$W l-economics-thorp-$W s-f3-economics-thorp-$W "Economics, owner's page" "thorp" $W look-f3-economics-thorp.html
  pic 06-economics-players-city-$W l-economics-players-city-$W s-f3-economics-players-city-$W "Economics, players' page stamped at rest" "city" $W look-f3-economics-players-city.html
  pic 07-people-city-$W l-people-city-$W s-f3-people-city-$W "People, owner's page" "city" $W look-f3-people-city.html --top
  pic 08-history-city-$W l-history-city-$W s-f1-history-city-$W "History, owner's page" "city" $W look-f1-history-city.html
  pic 09-dm-notes-city-$W l-dmnotes-city-$W s-notes-city-$W "DM Notes, owner's page" "city" $W look-notes-city.html
  pic 10-ai-notes-city-$W l-ainotes-city-$W s-notes-city-$W "AI Notes, owner's page" "city" $W look-notes-city.html
  pic 11-chronicle-city-$W l-chronicle-city-$W s-notes-city-$W "Chronicle, owner's page" "city" $W look-notes-city.html
done
python3 -I -c "
from PIL import Image; import sys
im = Image.open(sys.argv[1]).convert('RGB'); im.save(sys.argv[2], quality=88, optimize=True)" "$P/dock-institutions-city-390.png" "$O/12-institutions-city-390-docked-row.jpg"
echo COMPOSE-ALL-DONE
