#!/bin/sh
# door-sizes.sh — DOORS 18's measure for the square door: one production build, then the
# first-paint terms (index.html, every render-blocking stylesheet, raw and gzip), the door's
# own lazy chunk (UnderDevelopment-*.js) and every built CSS file that names the door's panel.
# Run from the repository root:  sh docs/chair/2026-12-08/seventeenth/doors-debts/tools/door-sizes.sh <outfile>
set -u
OUT="${1:?usage: door-sizes.sh <outfile>}"
npm run build > "$OUT.build.log" 2>&1; code=$?
{
  echo "== build exit $code at $(git rev-parse HEAD) (tree $(git status --porcelain | wc -l) changed paths) $(date -u)"
  echo "index.html raw $(wc -c < dist/index.html)"
  for href in $(grep -o '<link[^>]*rel="stylesheet"[^>]*>' dist/index.html | grep -o 'href="[^"]*"' | sed 's/href="\/\{0,1\}//; s/"$//'); do
    echo "render-blocking css $href raw $(wc -c < "dist/$href") gzip $(gzip -9c "dist/$href" | wc -c)"
  done
  E=$(grep -o 'src="/assets/index-[^"]*\.js"' dist/index.html | sed 's/src="\///; s/"//')
  echo "entry js $E raw $(wc -c < "dist/$E") gzip $(gzip -9c "dist/$E" | wc -c)"
  for f in dist/assets/UnderDevelopment-*.js dist/assets/UnderDevelopment-*.css; do [ -f "$f" ] && echo "door chunk $f raw $(wc -c < "$f") gzip $(gzip -9c "$f" | wc -c)"; done
  echo "built css naming data-under-development: $(grep -l 'data-under-development' dist/assets/*.css 2>/dev/null | tr '\n' ' ')"
} > "$OUT"
cat "$OUT"
exit $code
