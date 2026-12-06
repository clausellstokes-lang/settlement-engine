#!/bin/sh
# prove.sh: the wash on four sample pages and two test inputs, at 1440 and 390: pictures (dsf 1) and measures.
cd /tmp/claude-0/s/272501939186/scratchpad/samples/grammar
S=/tmp/claude-0/s/272501939186/scratchpad/samples; G=ground; O=$G/out; M=${M:-mount.next.cjs}
run() { key=$1; shift; for w in 1440 390; do node $M "$@" $w $O/$key-$w --ground=wash --measure --scrolled --dsf=1 > $O/$key-$w.log 2>&1 || echo "FAIL $key $w"; done; }
run terms /terms $G/work/terms-reading.html -
run gallery /gallery $S/gallery/gallery-new.html $S/gallery/extra.css
run pricing /pricing $S/pricing/new.html $S/pricing/extra.css
run compendium /compendium $S/compendium/hub-new.html $S/compendium/extra.css
run notice /gallery $S/gallery/notice-new.html $S/gallery/extra.css
run multi /about $G/work/multi.html $G/work/multi.css
for f in $O/*-1440-summary.json $O/*-390-summary.json; do node -e 'const s=require(require("path").resolve(process.argv[1]));const g=(s.measure||{}).groundOffPaper||{};console.log(process.argv[1].split("/").pop().replace("-summary.json",""),s.washName,"widened",JSON.stringify(s.clearingWidened),"px",g.pixels,"off",g.offPaper,"boxes",g.boxesMeasured+"/"+g.of,"side",s.sideScroll,"outside",s.outside,"failing",s.measure&&s.measure.failing)' $f; done
