#!/bin/sh
# READER 127 (third seat) Q8: npm run build on the line, then the tip; each exit logged; then the entry's static closure
for T in line tip; do
  date -u +"%T start build $T"
  (cd /home/user/w-$T && rm -rf dist && npm run build > /home/user/scratch/build-$T.log 2>&1); E=$?
  echo "build $T exit $E"
  date -u +"%T end build $T"
  node /home/user/scratch/tools/closure.mjs /home/user/w-$T/dist > /home/user/scratch/closure-$T.json 2>&1; echo "closure $T exit $?"
done
