#!/bin/sh
# plantsBrowser.sh: SITE-PAGE GUIDE 6. The browser guard's plants (e2e/guide-reference-rows.spec.js). Each plant:
# sha256 the file, apply one change, build (mode e2e) into a scratch folder, restore the file from a copy, sha256 equal;
# then serve that build and run the guard against it (its case must red). Run from the repository root:
#   sh docs/chair/2026-12-08/seventeenth/site-pages/guide/tools/plantsBrowser.sh <scratch dir> <playwright config> [plant...]
# The config is the repository's own with the build served by the caller (E2E_BASE_URL) and the container's browser.
S=$1; CFG=$2; shift 2; PORT=4190
C=src/styles/guidePage.css
plant() {
  name="$1"; f="$2"; old="$3"; new="$4"
  a=$(sha256sum "$f" | cut -d' ' -f1); cp "$f" $S/plant.bak
  python3 -c "import sys;p,o,n=sys.argv[1:];s=open(p).read();assert s.count(o)==1,'not once';open(p,'w').write(s.replace(o,n))" "$f" "$old" "$new" || exit 9
  rm -rf $S/dist/plant-$name; npm run build -- --mode e2e --outDir $S/dist/plant-$name > $S/plant-build-$name.log 2>&1
  cp $S/plant.bak "$f"; b=$(sha256sum "$f" | cut -d' ' -f1)
  node node_modules/vite/bin/vite.js preview --outDir $S/dist/plant-$name --port $PORT --strictPort > $S/plant-serve-$name.log 2>&1 & srv=$!
  sleep 5
  E2E_BASE_URL=http://localhost:$PORT npx playwright test guide-reference-rows --config "$CFG" --project chromium > $S/plant-$name.log 2>&1
  kill $srv; wait $srv 2>/dev/null; PORT=$((PORT + 1))
  echo "$name | $f | $(grep -E '^ +[0-9]+ (passed|failed)' $S/plant-$name.log | tr -s ' ' | tr '\n' ' ')| sha $a -> $b $( [ "$a" = "$b" ] && echo EQUAL || echo DIFFER)"
}
for p in "$@"; do case $p in
  # B-1: the line's own ink taken away: the hover case must red (the line darkens with the label).
  hover) plant hover $C '.sg .sg-roll.guide-links .guide-after { color: var(--oc-ink-body); }' '' ;;
  # P8 (the reader's): the link laid inline: the row's right corner misses the link, every row, both widths.
  P8) plant P8 $C 'display: block; min-height: inherit; padding: var(--space-2) 0;' 'display: inline; min-height: inherit; padding: var(--space-2) 0;' ;;
esac; done
