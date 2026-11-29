#!/bin/sh
# READER VOICES 2 scratch: the sequential queue (one heavy run at a time), started once the page renders have ended.
L=/home/user/rv2/logs; O=/home/user/rv2/out; TIP=/home/user/wt/tip
while ! grep -q '^EXIT 0' $L/pages-all.log; do sleep 20; done
echo "QUEUE START $(date -u)" > $L/queue.log
# 1. the rename and ruin pages (three towns each, the tip f29c9bb6b's source with my plants)
cd /home/user/rv2
node -e "
const fs=require('fs'); const pick=(c,seeds)=>JSON.parse(fs.readFileSync('plan-'+c+'.json','utf8')).filter(r=>seeds.includes(r.seed));
fs.writeFileSync('mut-C.json', JSON.stringify(pick('C',['dp-thorp-8','dp-town-42','dp-city-32','dp-village-5','dp-town-79','dp-city-70'])));"
for m in rename ruin ruin-status; do RV2_MUT=$m node --max-old-space-size=3072 tools/boot-pages.mjs $O/pages.mut.mjs mut-C.json $O/pages-mut-$m.jsonl 0 99 1 0 owner,pshare > $L/pages-mut-$m.log 2>&1; echo "pages $m exit $? $(date -u)" >> $L/queue.log; done
# 2. every voices test file ALONE at d9fcec972
cd $TIP
for f in tests/domain/voices/voicePlan.test.js tests/domain/voices/voicesRulesHeld.test.js tests/domain/voices/voicesRuinFilter.test.js tests/domain/voices/voicesLiarKind.test.js tests/domain/voices/cardWordsMore.test.js tests/domain/voices/voicesIneligible.test.js tests/domain/voices/voicesNoLineLimit.test.js tests/security/voicesVeil.test.js tests/components/CardVoice.test.jsx tests/components/cardVoiceSession.test.jsx tests/components/cardVoiceSessionPlan.test.jsx tests/components/cardVoiceSites.test.jsx tests/components/voicesOnlyInTheSlot.test.jsx tests/components/voicesShareSilent.test.jsx tests/data/voicesLines.test.js tests/lint/voicesLinesImporters.test.js tests/pdf/cardVoicePdf.test.jsx; do
  n=$(echo $f | tr '/' '_')
  sh scripts/gate-tail.sh -n 12 npx vitest run $f > $L/alone-$n.log 2>&1; echo "alone $f exit $? $(grep -E '^ +Tests ' $L/alone-$n.log | tr -s ' ')" >> $L/queue.log
done
# 3. the build tests on the fresh dist of d9fcec972
for f in tests/build/bootSmoke.test.js tests/build/voicesLinesChunk.test.js tests/build/voicesLinesLazy.test.js tests/build/pdfWorkerNoVoices.test.js tests/build/engineChunkLazy.test.js tests/build/vendorPdfLazy.test.js; do
  n=$(echo $f | tr '/' '_')
  VERIFY_DIST=1 sh scripts/gate-tail.sh -n 30 npx vitest run $f > $L/dist-$n.log 2>&1; echo "dist $f exit $? $(grep -E '^ +Tests ' $L/dist-$n.log | tr -s ' ')" >> $L/queue.log
done
# 4. tests/lint WHOLE on d9fcec972
sh scripts/gate-tail.sh -n 60 npx vitest run tests/lint --reporter=default --reporter=json --outputFile.json=$O/lint-tip.json > $L/lint-tip.log 2>&1; echo "lint whole exit $? $(grep -E '^ +Test Files ' $L/lint-tip.log | tr -s ' ') $(date -u)" >> $L/queue.log
# 5. the mutants
python3 -I /home/user/rv2/tools/mutants.py $O/mutants.tsv > $L/mutants.log 2>&1; echo "mutants exit $? $(date -u)" >> $L/queue.log
echo "QUEUE END $(date -u)" >> $L/queue.log
