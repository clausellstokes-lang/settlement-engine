#!/bin/sh
# make-mlhk-probe.sh <test file> > mlhk.probe.test.js: mergeLadderHeldKeys with its five figure lines (309, 330, 515, 533, 539
# at 11266dd3b5's text) made expect.soft, and the escalating trials listed to PROBE_OUT after line 302. Run by tools/probe-at.sh.
echo "import { appendFileSync as __afs } from 'node:fs';"
awk 'NR==309||NR==330||NR==515||NR==533||NR==539 { sub(/expect\(/, "expect.soft(") } { print } NR==302 { print "    __afs(process.env.PROBE_OUT || \"/dev/null\", escalating.map((t) => `ESC ${t.label} | ${t.key} | live=${JSON.stringify(t.live)}`).sort().join(\"\\n\") + \"\\n\");" }' "$1"
