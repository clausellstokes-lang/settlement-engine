#!/bin/sh
# R6: each plant in a SCRATCH copy of the tip (never the reader's checkout), read by my focused
# check (pd-plant-check.cjs, the dev server on 5180) and by the builders' own case (their spec,
# the dev server Playwright starts on 5173), then taken out: the file's sha256 shown equal to
# the tip's blob. Usage: sh pd-plants.sh <scratch> <repo> <tip-sha>. One line per plant.
SP="$1"; REPO="$2"; TIP="$3"; T="$SP/trees/plant"; TOOLS="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$T" && mkdir -p "$T" && (cd "$REPO" && git archive "$TIP" | tar -x -C "$T") && ln -s "$REPO/node_modules" "$T/node_modules"
sed "s#trees/tip#trees/plant#g" "$SP/pw/tip.config.mjs" > "$SP/pw/plant.config.mjs"
(cd "$T" && node node_modules/vite/bin/vite.js --mode e2e --port 5180 --strictPort --host 127.0.0.1 > "$SP/logs/plant-dev.log" 2>&1) &
DEV=$!
sleep 8
export PD_REPO="$REPO" PD_TIP_URL="http://127.0.0.1:5180"
theirs() { # $1 the case's title prefix
  (cd "$T" && "$REPO/node_modules/.bin/playwright" test -c "$SP/pw/plant.config.mjs" -g "$1" --trace off --reporter=line > "$SP/logs/plant-theirs.log" 2>&1)
  sed -e 's/\x1b\[[0-9;]*[A-Za-z]//g' "$SP/logs/plant-theirs.log" | grep -E "^ +[0-9]+ (passed|failed)" | tr -s ' ' | tr '\n' ' '
}
echo "CONTROL (no plant): mine $(node "$TOOLS/pd-plant-check.cjs" P41-C) $(node "$TOOLS/pd-plant-check.cjs" P41b-C) $(node "$TOOLS/pd-plant-check.cjs" P43-C) $(node "$TOOLS/pd-plant-check.cjs" P44-C) $(node "$TOOLS/pd-plant-check.cjs" P42-C)"
while IFS='|' read -r ID FILE CASE FROM TO; do
  [ -z "$ID" ] && continue
  FROM=$(printf '%b' "$FROM"); TO=$(printf '%b' "$TO")
  F="$T/$FILE"; cp "$F" "$SP/plant.orig"
  WANT=$(cd "$REPO" && git show "$TIP:$FILE" | sha256sum | cut -c1-16)
  N=$(FROM="$FROM" perl -0ne '$c = () = /\Q$ENV{FROM}\E/g; print $c' "$F")
  FROM="$FROM" TO="$TO" perl -0pi -e 's/\Q$ENV{FROM}\E/$ENV{TO}/' "$F"
  PL=$(sha256sum "$F" | cut -c1-16); sleep 2
  MINE=$(node "$TOOLS/pd-plant-check.cjs" "$ID")
  THEIRS=$(theirs "$CASE")
  cp "$SP/plant.orig" "$F"; BACK=$(sha256sum "$F" | cut -c1-16); sleep 1
  echo "$ID matches=$N planted=$PL | mine $MINE | theirs ($CASE) $THEIRS | restored=$BACK tip=$WANT $( [ "$BACK" = "$WANT" ] && echo EQUAL || echo DIFFERENT )"
done < "$TOOLS/pd-plants.list"
kill $DEV 2>/dev/null
