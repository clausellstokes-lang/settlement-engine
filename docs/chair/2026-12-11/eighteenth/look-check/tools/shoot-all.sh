#!/bin/sh
# shoot-all.sh: LOOK PICTURES 1's whole run. Shoots every pane, then composes every picture.
#   sh shoot-all.sh <paneDir> <pictureDir>      (from the repository root, the dev server up on 5173)
set -ef
P="$1"; O="$2"; T="$(dirname "$0")"; mkdir -p "$P" "$O"
FIND="--find connection=^Connection:?$ --find jumpto=^Jump.to --find celer=Celer --find subtabs=css:[role=tablist][aria-label$=tabs],.lk-tabs__subs --find rating=css:.lk-rating --find head=css:.lk-head,.lk-bar__name,h1"
live() { [ -f "$P/$5.json" ] || node "$T/look-pictures.mjs" live "$1" "$2" "$3" "$4" "$P" "$5" $FIND; }
samp() { [ -f "$P/$3.json" ] || node "$T/look-pictures.mjs" sample "$1" "$2" "$P" "$3" $FIND; }
for W in 1440 390; do
  live city owner overview $W l-overview-city-$W;          samp look-f3-overview-city $W s-f3-overview-city-$W
  live city owner institutions $W l-institutions-city-$W;  samp look-f3-institutions-city $W s-f3-institutions-city-$W
  live thorp owner institutions $W l-institutions-thorp-$W; samp look-f3-institutions-thorp $W s-f3-institutions-thorp-$W
  live city owner economics $W l-economics-city-$W;        samp look-f3-economics-city $W s-f3-economics-city-$W
  live thorp owner economics $W l-economics-thorp-$W;      samp look-f3-economics-thorp $W s-f3-economics-thorp-$W
  live city players economics $W l-economics-players-city-$W; samp look-f3-economics-players-city $W s-f3-economics-players-city-$W
  live city owner npcs $W l-people-city-$W;                samp look-f3-people-city $W s-f3-people-city-$W
  live city owner history $W l-history-city-$W;            samp look-f1-history-city $W s-f1-history-city-$W
  live city owner dm_notes $W l-dmnotes-city-$W
  live city owner ai_notes $W l-ainotes-city-$W
  live city owner chronicle $W l-chronicle-city-$W;        samp look-notes-city $W s-notes-city-$W
done
[ -f "$P/dock-institutions-city-390.json" ] || node "$T/look-pictures.mjs" dock look-f3-institutions-city 390 "$P" dock-institutions-city-390
echo SHOT-ALL-DONE
