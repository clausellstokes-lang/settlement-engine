#!/bin/sh
# titledump.sh <tree> <out.json>: the lighting census's own readers, per test file (a scratch copy of the walker, deleted after)
TREE=$1; OUT=$2; F=$TREE/tests/lint/zzTitleDump.test.js
cp $TREE/tests/lint/sovereigntyLightingContract.walker.test.js $F
cat >> $F <<EOT
import { writeFileSync as zzWrite } from 'node:fs';
test('zz title dump', () => { zzWrite('$OUT', JSON.stringify(TEST_FILES.map(({ rel, src }) => ({ rel, reasons: parkReasonsFor(src), titles: liveTitlesIn(src), suites: liveSuiteTitlesIn(src) })))); });
EOT
cd $TREE && npx vitest run tests/lint/zzTitleDump.test.js -t "zz title dump" > $OUT.log 2>&1; echo "dump exit $?"
rm -f $F
