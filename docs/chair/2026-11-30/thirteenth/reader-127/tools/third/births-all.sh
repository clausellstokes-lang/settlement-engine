#!/bin/sh
# births on tip, prev (1ef21e695), line (08bbea4e7), one tree at a time; each exit logged
for T in tip prev line; do
  sh /home/user/scratch/tools/births-tree.sh $T; echo "births $T exit $?"
done
