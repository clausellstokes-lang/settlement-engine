#!/bin/sh
# run.sh <tree> <bundle.mjs> <plan.json> <out.jsonl> <from> <to> <chunk> : resumable, chunked births of plan rows [from, to)
# into out (one jsonl line a birth); RENAME-BUILD's run-e2.sh with a start row. Each chunk is a fresh node process.
TREE=$1; BUNDLE=$2; PLAN=$3; OUT=$4; FROM=$5; END=$6; CHUNK=$7
HERE=$(cd "$(dirname "$0")" && pwd)
while :; do
  node -e "const fs=require('fs');const f='$OUT';if(!fs.existsSync(f))process.exit(0);const s=fs.readFileSync(f,'utf8');if(s&&!s.endsWith('\n')){fs.writeFileSync(f,s.slice(0,s.lastIndexOf('\n')+1));console.log('trimmed torn line')}"
  N=$(cat "$OUT" 2>/dev/null | wc -l); AT=$((FROM + N))
  [ "$AT" -ge "$END" ] && break
  TO=$((AT + CHUNK)); [ "$TO" -gt "$END" ] && TO=$END
  echo "$(date -u +%T) chunk $AT..$TO"
  nice -n 10 node --max-old-space-size=4096 "$HERE/rboot.mjs" "$TREE" "$BUNDLE" "$PLAN" "$OUT" $AT $TO > "$OUT.chunk.log" 2>&1 || { echo "chunk exit $?"; tail -5 "$OUT.chunk.log"; exit 3; }
done
echo "shard done $(wc -l < "$OUT")"
