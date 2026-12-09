#!/bin/sh
# usage: buildcfg.sh NAME... ; the proof tool's "configured" build of worktree $S/wt/NAME into $S/dist/NAME-cfg
S=/tmp/claude-0/s/215015382273/scratchpad
for n in "$@"; do
  ( cd $S/wt/$n && VITE_SUPABASE_URL=https://mock.supabase.co VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e VITE_E2E_LOCAL_DATA=false \
    npm run build -- --mode e2e --outDir $S/dist/$n-cfg > $S/logs/buildcfg-$n.log 2>&1; echo "exit $?" >> $S/logs/buildcfg-$n.log )
  grep -c "built in" $S/logs/buildcfg-$n.log >> $S/logs/buildcfg-$n.log
done
