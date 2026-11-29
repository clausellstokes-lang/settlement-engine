#!/bin/sh
# mk-tip.sh <sha> : export the tree of <sha>, make its planted copy, and bundle (a) the plant probe, (b) a one-tree plans bundle
# with the births, (c) the page harness. Everything lands under /home/user/rv2 (scratch).
set -e
SHA=$1
cd /home/user/settlement-engine
T=/home/user/rv2/trees
mkdir -p $T/$SHA && git archive $SHA src tests/components/pageCensusWalk.shared.mjs package.json | tar -x -C $T/$SHA
rm -rf $T/plant-$SHA && cp -r $T/$SHA $T/plant-$SHA
cd $T/plant-$SHA/src/data/voices && mv saidLines.js saidLines.orig.js && mv liarLines.js liarLines.orig.js
cp $T/plant/src/data/voices/saidLines.js saidLines.js && cp $T/plant/src/data/voices/liarLines.js liarLines.js
cd /home/user/rv2/tools
sed -e "s#TREE:plant/#TREE:plant-$SHA/#g" -e "s#TREE:f29c9bb6b/#TREE:$SHA/#g" plant.entry.jsx > plant.$SHA.entry.jsx
node build.mjs plant.$SHA.entry.jsx /home/user/rv2/out/plant.$SHA.bundle.mjs
if [ "$SHA" = d9fcec972 ]; then node gen-plans-entry.mjs /home/user/rv2/tools/plans.$SHA.entry.jsx $SHA f29c9bb6b $SHA; else node gen-plans-entry.mjs /home/user/rv2/tools/plans.$SHA.entry.jsx $SHA d9fcec972 $SHA; fi
node build.mjs plans.$SHA.entry.jsx /home/user/rv2/out/plans.$SHA.bundle.mjs
sed "s#@@TREE@@#TREE:$SHA#g" pages.tpl.jsx > pages.$SHA.jsx && node build.mjs pages.$SHA.jsx /home/user/rv2/out/pages.$SHA.mjs
echo "mk-tip $SHA done"
