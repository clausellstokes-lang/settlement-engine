#!/bin/sh
# e2e runs, one at a time; plants on LegalRibbonRow.jsx restored from a copy and checked by sha256
T=/home/user/settlement-engine/docs/chair/2026-12-08/seventeenth/join-reds-check/tools; W=/home/user/jrc-plant; P=/home/user/jrc-place; SPEC=/tmp/claude-0/s/015625868689/scratchpad/pinned-footer.repointed.spec.js
F=src/components/footer/LegalRibbonRow.jsx
clean() { pkill -f 'vite.*--mode e2e' 2>/dev/null; pkill -f 'node .*vite' 2>/dev/null; true; }
eplant() { # $1 label, $2 sed
  cd $W && git checkout -q --detach -f 5d8f21c642 && cp $F /tmp/claude-0/s/015625868689/scratchpad/lrr.bk && b=$(sha256sum $F | cut -c1-16) && sed -i "$2" $F
  cmp -s $F /tmp/claude-0/s/015625868689/scratchpad/lrr.bk && echo "PLANT $1 DID NOT APPLY" && return
  echo "PLANT $1:"; diff /tmp/claude-0/s/015625868689/scratchpad/lrr.bk $F | grep '^[<>]' | cut -c1-220
  clean; sh $T/e2e-at.sh $W - -
  cp /tmp/claude-0/s/015625868689/scratchpad/lrr.bk $F; a=$(sha256sum $F | cut -c1-16); [ "$b" = "$a" ] && echo "RESTORED $b = $a" || echo "RESTORE FAILED $b $a"
}
echo "### E1 tip unplanted $(date -u +%H:%M:%SZ)"; clean; sh $T/e2e-at.sh $W 5d8f21c642 -
echo "### E2 Terms link hidden $(date -u +%H:%M:%SZ)"
eplant TERMS-HIDDEN 's|^                style={pageLinkStyle(isMobile)}$|                style={{ ...pageLinkStyle(isMobile), ...(t(row.key) === "Terms" ? { visibility: "hidden" } : {}) }}|'
echo "### E3 focusing a page link scrolls $(date -u +%H:%M:%SZ)"
eplant FOCUS-SCROLLS 's|^                onClick={(e) => { if (plainClick(e)) { e.preventDefault(); onNavigate(row.view); } }}$|                onFocus={() => window.scrollBy(0, 64)} onClick={(e) => { if (plainClick(e)) { e.preventDefault(); onNavigate(row.view); } }}|'
echo "### E4a reveal case, re-pointed spec, at a9b4c56be $(date -u +%H:%M:%SZ)"; clean; sh $T/e2e-at.sh $P a9b4c56be $SPEC -g 'generation reveal covers'
echo "### E4b reveal case, re-pointed spec, at ef60705866 $(date -u +%H:%M:%SZ)"; clean; sh $T/e2e-at.sh $P ef60705866 $SPEC -g 'generation reveal covers'
clean; echo "E2E EXIT 0 $(date -u +%H:%M:%SZ)"
