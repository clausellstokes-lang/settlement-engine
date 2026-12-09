#!/bin/sh
# usage: build.sh NAME... ; builds each worktree $S/wt/NAME into $S/dist/NAME, sequentially
S=/tmp/claude-0/s/215015382273/scratchpad
for n in "$@"; do
  ln -sfn /home/user/settlement-engine/node_modules $S/wt/$n/node_modules
  ( cd $S/wt/$n && npm run build -- --mode e2e --outDir $S/dist/$n > $S/logs/build-$n.log 2>&1; echo "exit $?" >> $S/logs/build-$n.log )
  ls $S/dist/$n/index.html >> $S/logs/build-$n.log 2>&1
done
