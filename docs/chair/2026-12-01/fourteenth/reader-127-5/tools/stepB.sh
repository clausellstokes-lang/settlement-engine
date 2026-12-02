#!/bin/sh
# READER 127-5 (8): tests/lint whole at the tip and at the line; the two typechecks at the tip
S=/home/user/s5; R=$S/runs
date -u +"%T start lint tip"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 60 npx vitest run tests/lint --reporter=json --outputFile=$R/lint-tip.json > $R/lint-tip.log 2>&1); echo "lint tip exit=$?"
date -u +"%T start lint line"
(cd /home/user/line && sh scripts/gate-tail.sh -n 60 npx vitest run tests/lint --reporter=json --outputFile=$R/lint-line.json > $R/lint-line.log 2>&1); echo "lint line exit=$?"
date -u +"%T start typechecks tip"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 20 npm run typecheck:ratchet > $R/tc-ratchet-tip.log 2>&1); echo "typecheck ratchet tip exit=$?"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 20 npm run typecheck:domain:strict > $R/tc-strict-tip.log 2>&1); echo "typecheck strict tip exit=$?"
date -u +"%T end B"
