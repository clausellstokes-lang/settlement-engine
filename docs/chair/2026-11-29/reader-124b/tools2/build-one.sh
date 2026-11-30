#!/bin/sh
# build-one.sh <tree> <tag>: npm run build in <tree> with the dump wrapper; the dist copied to $S/r2/vite/dist-<tag>
S=/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad
TREE=$1; TAG=$2
sh $S/r2/vite/mkwrap.sh $TREE $S/r2/vite/graph-$TAG.json > $TREE/reader-124b-wrap.config.mjs
cd $TREE && echo "$(date -u +%T) build $TAG at $(git log --oneline -1 | cut -c1-12)" && npm run build -- --config $TREE/reader-124b-wrap.config.mjs > $S/r2/vite/build-$TAG.log 2>&1; rc=$?
rm -f $TREE/reader-124b-wrap.config.mjs
echo "$(date -u +%T) build $TAG exit $rc"
[ $rc -eq 0 ] && rm -rf $S/r2/vite/dist-$TAG && cp -r $TREE/dist $S/r2/vite/dist-$TAG
