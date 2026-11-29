#!/bin/sh
# (g)(3): the writer-reach walker against the LINE's baseline: (A) the tip as it stands; (B) the tip with the leaf reading no noble pool
S=/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad
export TMPDIR=$S/g
cd /home/user/wt-plant
cp $S/g/baseline-line.json scripts/.writer-reach-baseline.json
sh scripts/gate-tail.sh -n 25 npx vitest run tests/lint/writerReach.walker.test.js > $S/g/A-tip-vs-line-baseline.txt 2>&1; echo "A exit $?" >> $S/g/progress.txt
cp src/domain/facts/powerKind.js $S/g/powerKind.orig.js
python3 - <<'PY'
p='src/domain/facts/powerKind.js'; s=open(p).read()
s=s.replace("import { FACTION_DESCRIPTORS, FACTION_DESCRIPTORS_EXTRA } from '../../data/powerData.js';\n","")
s=s.replace("export const NOBLE_NAMES = Object.freeze(new Set([...FACTION_DESCRIPTORS.noble, ...FACTION_DESCRIPTORS_EXTRA.noble]));","export const NOBLE_NAMES = Object.freeze(new Set([])); // READER PLANT: the leaf reads no noble pool")
open(p,'w').write(s)
PY
sh scripts/gate-tail.sh -n 25 npx vitest run tests/lint/writerReach.walker.test.js > $S/g/B-plant-vs-line-baseline.txt 2>&1; echo "B exit $?" >> $S/g/progress.txt
cp $S/g/powerKind.orig.js src/domain/facts/powerKind.js
cp $S/g/baseline-tip.json scripts/.writer-reach-baseline.json
git status --short >> $S/g/progress.txt
echo "DONE restored" >> $S/g/progress.txt
