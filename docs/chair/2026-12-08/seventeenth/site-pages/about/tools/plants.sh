#!/bin/sh
# plants.sh: ONE PLANT FOR EACH ARM of this lane's tests, applied in the tree, the test run, the file restored and
# shown byte for byte equal (sha256). Run from the repository's root: `sh docs/chair/2026-12-08/seventeenth/site-pages/about/tools/plants.sh [about|roadmap]`.
# A plant is `file|perl substitution|test file|arm title fragment`. Prints, per plant: the arm red (yes/no) and sha equal.
set -u
which="${1:-about}"
SCR="${SCR:-/tmp/site-page-about-plants}"; mkdir -p "$SCR"
plant() {
  f="$1"; sub="$2"; t="$3"; arm="$4"
  before=$(sha256sum "$f" | cut -d' ' -f1); cp "$f" "$SCR/backup"
  perl -0pi -e "$sub" "$f"
  if [ "$(sha256sum "$f" | cut -d' ' -f1)" = "$before" ]; then echo "PLANT DID NOT APPLY: $f :: $sub"; return; fi
  npx vitest run "$t" > "$SCR/run.log" 2>&1
  red=$(grep -c "FAIL .*$arm" "$SCR/run.log")
  cp "$SCR/backup" "$f"; after=$(sha256sum "$f" | cut -d' ' -f1)
  [ "$after" = "$before" ] && eq=equal || eq=DIFFERS
  echo "arm '$arm': red=$red; $(grep -E 'Tests ' "$SCR/run.log" | tr -s ' '); sha256 restored $eq"
}
if [ "$which" = about ]; then
  T=tests/design/aboutGrammar.test.jsx
  plant src/components/about/AboutWhatThisIs.jsx 's/className="sg-sheet sg-sheet--reading"/className="sg-sheet"/' $T '(a)'
  plant src/components/howto/AboutManifesto.jsx 's/<h3>\{title\}<\/h3>\n      <p>/<h3>{title}<\/h3>\n      <p style={{ fontSize: 13 }}>/' $T '(b)'
  plant src/components/howto/AboutManifesto.jsx 's/\{!first && <hr className="sg-rule" \/>\}//' $T '(c)'
  plant src/components/howto/AboutManifesto.jsx 's/className="sg-prose" style=\{\{ scrollMarginTop: ANCHOR_OFFSET \}\}/className="sg-prose"/' $T '(d)'
  plant src/components/howto/AboutManifesto.jsx 's/className="sg-plate sg-plate--sheet sg-block"/className="sg-plate sg-block"/' $T '(c)'
  plant src/config/pageBackgrounds.js "s/  'about-what-this-is': Object.freeze\(\{ wash: 'about', width: 'reading' \}\),\n//" $T '(e)'
fi
if [ "$which" = roadmap ]; then
  T=tests/design/roadmapGrammar.test.jsx
  . docs/chair/2026-12-08/seventeenth/site-pages/about/tools/plants-roadmap.inc
fi
