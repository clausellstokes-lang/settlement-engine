#!/bin/sh
# e2e-five.sh <outdir> — the five specs behind the Realm's door, and the helper's own spec, each
# run alone by the start file's command (`npx playwright test e2e/<spec> --trace off`); the
# capture spec once more with its own flag (it then WRITES public/landing-maps/realm-cnocby.png
# and .provenance.json: this script copies both aside first and back after, and checks the
# sha256 equal).
#
# THE BROWSER: the repository's Playwright asks for its own Chromium revision; a cloud
# container may hold another under /opt/pw-browsers. When the asked revision is absent there,
# PLAYWRIGHT_BROWSERS_PATH is pointed at a folder of links naming the installed build by the
# asked revision. Nothing is installed and no configuration changes. Run from the repository root.
set -u
O=${1:?usage: e2e-five.sh <outdir>}
mkdir -p "$O"
ROOT=$(pwd)
if [ -d /opt/pw-browsers ]; then
  L="$O/pw-browsers"; mkdir -p "$L"
  for kind in chromium chromium_headless_shell; do
    want=$(node -e "const b=JSON.parse(require('fs').readFileSync('node_modules/playwright-core/browsers.json','utf8')).browsers.find(x=>x.name===process.argv[1].replace(/_/g,'-'));console.log(b?b.revision:'')" "$kind")
    have=$(ls -d /opt/pw-browsers/${kind}-[0-9]* 2>/dev/null | head -1)
    [ -n "$want" ] && [ -n "$have" ] && ln -sfn "$have" "$L/${kind}-${want}"
  done
  for d in /opt/pw-browsers/*-[0-9]*; do ln -sfn "$d" "$L/$(basename "$d")"; done
  export PLAYWRIGHT_BROWSERS_PATH="$L"
fi
for s in open-doors landing-realm-capture realm-herald-gate regional-causality visual-polish pinned-footer; do
  npx playwright test "e2e/$s.spec.js" --trace off --reporter=list > "$O/$s.log" 2>&1; echo "exit $?" >> "$O/$s.log"
done
K="$O/keep"; mkdir -p "$K"
cp public/landing-maps/realm-cnocby.png public/landing-maps/realm-cnocby.provenance.json "$K/"
CAPTURE_LANDING_REALM=1 npx playwright test e2e/landing-realm-capture.spec.js --trace off --reporter=list > "$O/landing-realm-capture.flag.log" 2>&1
echo "exit $?" >> "$O/landing-realm-capture.flag.log"
cp "$K/realm-cnocby.png" "$K/realm-cnocby.provenance.json" public/landing-maps/
for f in realm-cnocby.png realm-cnocby.provenance.json; do
  a=$(sha256sum "$K/$f" | cut -d' ' -f1); b=$(sha256sum "public/landing-maps/$f" | cut -d' ' -f1)
  [ "$a" = "$b" ] && echo "restored $f" >> "$O/restore.log" || echo "NOT RESTORED $f" >> "$O/restore.log"
done
for f in "$O"/*.log; do echo "== $(basename "$f")"; grep -E "passed|failed|skipped|^exit|RESTORED|restored" "$f"; done
cd "$ROOT"
