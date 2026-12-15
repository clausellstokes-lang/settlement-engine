# SERVER-VEIL 8 (paused); SERVER-VEIL 9: S may be given in the environment (a successor's scratch differs). Set S to a scratch dir outside the tree holding rec-lane, rec-reader (gen-records.mjs) and worktrees p0 (b76253a2a5), p1 (a8ed2e4f5e), tip, each with node_modules linked
#!/bin/sh
S=${S:-/tmp/claude-0/s/817779232702/scratchpad}
# one <tree> <upTo> <rows>: the tool takes <rows> then <upTo> (SERVER-VEIL 9: the two were passed swapped; fixed)
M=/home/user/settlement-engine/docs/chair/2026-12-05/sixteenth/server-veil/measure
one() { cd $S/$1 && timeout 7000 node --import $M/env-register.mjs $M/roads.mjs median $S/rec-reader $3 $2 $S/med/$1-$3-$2.jsonl hosted > $S/med/$1-$3-$2.err 2>&1; echo "$1 $3 $2 exit $? $(date -u +%H:%M:%S)" >> $S/med/done; }
echo "start $(date -u +%H:%M:%S)" >> $S/med/done
one tip 216 64 & one tip all 64 & wait
one tip 216 570 & one tip all 570 & one p0 all 570 & wait
echo ALLDONE >> $S/med/done
