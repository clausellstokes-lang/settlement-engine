#!/bin/sh
# plants-first-hundred.sh: one plant for each arm of tests/design/firstHundredGrammar.test.jsx (SITE-PAGE FOUNDERS).
# From the repository's root: `S=<scratch dir> sh docs/chair/2026-12-08/seventeenth/site-pages/founders/tools/plants-first-hundred.sh`
# Each plant: sha256 the page, apply one edit (python, exact string, must match once), run the test file by name
# (verbose, to its own log), restore from a cp backup, and show the sha256 equal. Prints each plant's failing arms.
set -u
F=src/components/founders/FirstHundredPage.jsx
T=tests/design/firstHundredGrammar.test.jsx
S=${S:?set S to a scratch dir}
before=$(sha256sum "$F" | cut -d' ' -f1)
cp "$F" "$S/fh-plant-backup.jsx"
plant() { # $1 name, $2 old, $3 new
  python3 - "$F" "$2" "$3" <<'PY' || { echo "PLANT $1: pattern did not match once"; return 1; }
import sys
p, old, new = sys.argv[1:4]
s = open(p).read()
assert s.count(old) == 1, s.count(old)
open(p, 'w').write(s.replace(old, new))
PY
  npx vitest run "$T" --reporter=verbose > "$S/fh-plant-$1.log" 2>&1
  echo "PLANT $1 (exit $?): $(grep -c '^ *×' "$S/fh-plant-$1.log") red"
  grep '^ *×' "$S/fh-plant-$1.log" | sed 's/.*firstHundredGrammar.test.jsx > /   /; s/ [0-9]*ms$//'
  cp "$S/fh-plant-backup.jsx" "$F"
  after=$(sha256sum "$F" | cut -d' ' -f1)
  [ "$after" = "$before" ] && echo "   restored: sha256 equal ($after)" || { echo "   RESTORE FAILED"; exit 2; }
}
plant a-reading-sheet '<div className="sg-sheet sg-sheet--reading">' '<div className="sg-sheet">'
plant b-kicker '<div className="sg-kicker">' '<div>'
plant c-own-size '<p>Every world has people' '<p style={{ fontSize: 18 }}>Every world has people'
plant d-hall-anchor "href={viewToPath('founders')}" "href={viewToPath('first-hundred')}"
plant e-ruled-list '<ul className="sg-roll">' '<ul>'
plant e-notice '<div className="sg-notice sg-prose">' '<div className="sg-prose">'
