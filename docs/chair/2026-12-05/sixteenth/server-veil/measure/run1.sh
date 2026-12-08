# SERVER-VEIL 8 (paused); SERVER-VEIL 9: S may be given in the environment (a successor's scratch differs). Set S to a scratch dir outside the tree holding rec-lane, rec-reader (gen-records.mjs) and worktrees p0 (b76253a2a5), p1 (a8ed2e4f5e), tip, each with node_modules linked
#!/bin/sh
S=${S:-/tmp/claude-0/s/817779232702/scratchpad}
M=/home/user/settlement-engine/docs/chair/2026-12-05/sixteenth/server-veil/measure
t=$1; c=$2; k=$3; r=$4; m=$5; o=$S/out/$t-$c-$k-$(echo $r | tr : _)-$m.jsonl
[ -s $o ] && grep -q '"done":true' $o && exit 0
cd $S/$t || exit 9
if [ $m = set ]; then sp=1; else sp=0; fi
SKIP_PER=$sp BLANK_PSEUDONYM=1 timeout 3600 node --import $M/env-register.mjs $M/roads.mjs hash $S/rec-$k $r all $o $c > $o.err 2>&1
echo "$t $c $k $r $m exit $? $(date -u +%H:%M:%S)" >> $S/jobs.done
