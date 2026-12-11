#!/bin/sh
# compose-choices.sh: the owner's choices side by side (the chair's further unit, 2026-12-11). Shoots, then composes.
#   sh compose-choices.sh <paneDir> <pictureDir>      (from the repository root, the dev server up on 5173)
set -ef
P="$1"; O="$2"; T="$(dirname "$0")"; mkdir -p "$P" "$O"
L="node $T/look-pictures.mjs"; R="python3 -I $T/compose.py --row"; S="SAMPLE PAGE, NOT A LIVE TAB"
for W in 1440 390; do
  for A in a b c; do [ -f "$P/accent-$A-$W.json" ] || $L sample look-institutions-city-$A $W "$P" accent-$A-$W; done
  [ -f "$P/rating-$W.json" ] || $L forms look-overview-city "The rating in three forms" $W "$P" rating-$W
  [ -f "$P/headorder-$W.json" ] || $L forms look-overview-city "The sheet head in two orders" $W "$P" headorder-$W
  [ -f "$P/total-$W.json" ] || $L forms look-economics-city "The total under the double rule" $W "$P" total-$W
  [ -f "$P/total-f3-$W.json" ] || $L crop look-f3-economics-city ".lk-secfold:has(.lk-account)" $W "$P" total-f3-$W
  $R "$O/13-accents-institutions-city-$W-top.jpg" \
    "$S: look-institutions-city-a.html, accent A, $W px, first two screens" "$P/accent-a-$W.top.png" \
    "$S: look-institutions-city-b.html, accent B, $W px, first two screens" "$P/accent-b-$W.top.png" \
    "$S: look-institutions-city-c.html, accent C, $W px, first two screens" "$P/accent-c-$W.top.png"
  $R "$O/14-rating-measure-overview-city-$W.jpg" \
    "$S: look-overview-city.html (S1), its note on the rating, form 1 of 3, $W px" "$P/rating-$W.0.png" \
    "$S: look-overview-city.html (S1), its note on the rating, form 2 of 3, $W px" "$P/rating-$W.1.png" \
    "$S: look-overview-city.html (S1), its note on the rating, form 3 of 3, $W px" "$P/rating-$W.2.png"
  $R "$O/15-head-order-overview-city-$W.jpg" \
    "$S: look-overview-city.html (S1), its note on the head's order, form 1 of 2, $W px" "$P/headorder-$W.0.png" \
    "$S: look-overview-city.html (S1), its note on the head's order, form 2 of 2, $W px" "$P/headorder-$W.1.png"
  $R "$O/16-total-economics-city-$W.jpg" \
    "$S: look-economics-city.html (S3), its note on the total, form 1 of 2, $W px" "$P/total-$W.0.png" \
    "$S: look-economics-city.html (S3), its note on the total, form 2 of 2, $W px" "$P/total-$W.1.png" \
    "$S: look-f3-economics-city.html (F3), its income account, $W px" "$P/total-f3-$W.png"
done
echo COMPOSE-CHOICES-DONE
