#!/bin/sh
# READER 128 DELTA: rd-chain-fea.sh <scratch dir> — the chair's asks (a), (b), (c) on fea8cff6b as ONE serial chain, alone on
# the machine (one heavy run at a time), each probe BY NAME through scripts/gate-tail.sh (rr-probe.sh), its readings in its own
# file under <scratch>/fea/, its exit code logged. Trees: /home/user/wt/fea (fea8cff6b), /home/user/wt/base (the line 08bbea4e7).
#   (c) M: the mill plant (tools/probes/mill) on the LINE and on fea, the 18 line-born records storing the line's famine key;
#       then each tree's page (savedpage) and PDF (pdfocc) of its own planted towns;
#   (a) O: the 21 occupied towns, the LINE-BORN stored record and the newborn, through fea's page and fea's PDF (the line's
#       PDF of the stored record too; the line's page of it is results/f5-line-born-on-line-page.jsonl);
#   (b) R: my reroll plant with the displaced-slot instrument (tools/probes/rrd); B: births only, C and V, 1,800 (rdb-run.sh);
#   (a) S: the stored-record render of the 1,800 line-born records by fea (rds-run.sh), last.
S=$1; HERE=$(cd "$(dirname "$0")" && pwd); FEA=/home/user/wt/fea; LINE=/home/user/wt/base; F=$S/fea
mkdir -p "$F"; log() { echo "$(date -u +%T) $*" >> "$S/chainfea.log"; }
# the push's gap: the chain waits for <scratch>/go-fea, made by hand once the record is pushed (the pre-push hook is a heavy run)
until [ -f "$S/go-fea" ]; do sleep 10; done
probe() { tree=$1; name=$2; out=$3; shift 3; sh "$HERE/rr-probe.sh" "$tree" "$name" "$out" "$@" > "$out.log" 2>&1; c=$?; echo $c > "$out.code"; log "$name $(basename "$tree") -> $(basename "$out") exit $c"; }
withwarm() { node -e "const l=JSON.parse(require('fs').readFileSync('$1','utf8')); require('fs').writeFileSync('$2', JSON.stringify([l[0], ...l]))"; }
lsjson() { node -e "const fs=require('fs'); const d='$1'; fs.writeFileSync('$2', JSON.stringify(fs.readdirSync(d).filter((x)=>x.endsWith('.json')).sort().map((x)=>d+'/'+x)))"; }
log start
GREPF='stores laid in|food put by|grain merchant|price is not money'
probe "$LINE" mill "$F/mill-line.jsonl" RR_FILES="$S/famine18-line-born.json"
probe "$FEA" mill "$F/mill-fea.jsonl" RR_FILES="$S/famine18-line-born.json"
lsjson "$F/mill-line.jsonl.towns" "$F/mill-line-towns.json"; withwarm "$F/mill-line-towns.json" "$F/mill-line-towns-w.json"
lsjson "$F/mill-fea.jsonl.towns" "$F/mill-fea-towns.json"; withwarm "$F/mill-fea-towns.json" "$F/mill-fea-towns-w.json"
probe "$LINE" savedpage "$F/mill-page-line.jsonl" RR_FILES="$F/mill-line-towns-w.json" RR_GREP="$GREPF"
probe "$FEA" savedpage "$F/mill-page-fea.jsonl" RR_FILES="$F/mill-fea-towns-w.json" RR_GREP="$GREPF"
probe "$LINE" pdfocc "$F/mill-pdf-line.jsonl" RR_FILES="$F/mill-line-towns.json" RR_GREP="$GREPF"
probe "$FEA" pdfocc "$F/mill-pdf-fea.jsonl" RR_FILES="$F/mill-fea-towns.json" RR_GREP="$GREPF"
GREPO='collaborators|known faces'
withwarm "$S/occ21-line-born.json" "$F/occ21-line-born-w.json"; withwarm "$S/occ21-newborn.json" "$F/occ21-newborn-w.json"
probe "$FEA" savedpage "$F/occ-page-fea-stored.jsonl" RR_FILES="$F/occ21-line-born-w.json" RR_GREP="$GREPO"
probe "$FEA" savedpage "$F/occ-page-fea-newborn.jsonl" RR_FILES="$F/occ21-newborn-w.json" RR_GREP="$GREPO"
probe "$FEA" pdfocc "$F/occ-pdf-fea-stored.jsonl" RR_FILES="$S/occ21-line-born.json" RR_GREP="$GREPO"
probe "$FEA" pdfocc "$F/occ-pdf-fea-newborn.jsonl" RR_FILES="$S/occ21-newborn.json" RR_GREP="$GREPO"
probe "$LINE" pdfocc "$F/occ-pdf-line-stored.jsonl" RR_FILES="$S/occ21-line-born.json" RR_GREP="$GREPO"
probe "$FEA" rrd "$F/rrd-fea.jsonl"
sh "$HERE/rdb-run.sh" "$FEA" "$S/runs/fea-births" 3 > "$F/rdb.log" 2>&1; log "rdb fea exit $? ($(cat "$S"/runs/fea-births/rdb.*.code 2>/dev/null | tr '\n' ' '))"
sh "$HERE/rds-run.sh" "$FEA" "$S/runs/stored-fea" "$S/runs/base" 3 > "$F/rds.log" 2>&1; log "rds fea exit $? ($(cat "$S"/runs/stored-fea/rd.*.code 2>/dev/null | tr '\n' ' '))"
log done
