#!/bin/sh
# run-chunks.sh <tree> <bundle> <plan.json> <out.jsonl> <end> <chunk> [env...]: resumes from the lines already in <out>; one fresh process per chunk
TREE=$1; BUNDLE=$2; PLAN=$3; OUT=$4; END=$5; CHUNK=$6
T=/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/t/build-tools
while :; do
  node -e "const fs=require('fs');const f='$OUT';if(!fs.existsSync(f))process.exit(0);const s=fs.readFileSync(f,'utf8');if(s&&!s.endsWith('\n')){fs.writeFileSync(f,s.slice(0,s.lastIndexOf('\n')+1));console.log('trimmed torn line')}"
  N=$(cat "$OUT" 2>/dev/null | wc -l)
  [ "$N" -ge "$END" ] && break
  TO=$((N + CHUNK)); [ "$TO" -gt "$END" ] && TO=$END
  echo "$(date -u +%T) chunk $N..$TO"
  node --max-old-space-size=3072 $T/rboot-plain.mjs $TREE $BUNDLE $PLAN $OUT $N $TO > $OUT.chunk.log 2>&1 || { echo "chunk exit $?"; tail -5 $OUT.chunk.log; exit 3; }
done
echo "$(date -u +%T) done $(wc -l < $OUT)"
