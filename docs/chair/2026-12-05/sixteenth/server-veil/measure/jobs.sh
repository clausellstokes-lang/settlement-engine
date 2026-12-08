# SERVER-VEIL 8 (paused); SERVER-VEIL 9: S may be given in the environment (a successor's scratch differs). Set S to a scratch dir outside the tree holding rec-lane, rec-reader (gen-records.mjs) and worktrees p0 (b76253a2a5), p1 (a8ed2e4f5e), tip, each with node_modules linked
#!/bin/sh
# usage: jobs.sh <trees...>  -- writes one job line per (tree, chain, set, slice); runs them 3 at a time, each bounded
S=${S:-/tmp/claude-0/s/817779232702/scratchpad}
M=/home/user/settlement-engine/docs/chair/2026-12-05/sixteenth/server-veil/measure
: > $S/joblist
for t in "$@"; do for c in hosted nodefaults; do
  for a in $(seq 0 30 210); do echo "$t $c lane $a:$((a+30)) per" >> $S/joblist; done
  echo "$t $c lane 240 set" >> $S/joblist
  for a in $(seq 0 30 540); do echo "$t $c reader $a:$((a+30)) per" >> $S/joblist; done
  echo "$t $c reader 570 set" >> $S/joblist
done; done
cat $S/joblist | xargs -P 3 -L 1 env S=$S sh $M/run1.sh
echo ALLDONE >> $S/jobs.done
