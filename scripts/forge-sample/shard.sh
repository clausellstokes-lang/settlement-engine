#!/bin/sh
# forge-sample/shard.sh <from> <to> <print> <changes> <dir outside the tree>: one shard of a large run, sealed. Says two numbers: rows done, faults found.
here="$(cd "$(dirname "$0")" && pwd)"; tools="$here/../../docs/chair/2026-12-23/twenty-sixth/tools"
# a fallen process leaves its block out and is tried once more; what is whole is sealed all the same, and its rows are said
node "$here/run.mjs" --from "$1" --to "$2" --jobs 4 --print "$3" --changes "$4" --out "$5/blocks" > /dev/null 2>&1
status=$?
[ "$status" -eq 0 ] || { node "$here/run.mjs" --from "$1" --to "$2" --jobs 2 --print "$3" --changes "$4" --out "$5/blocks" > /dev/null 2>&1; status=$?; }
node "$here/merge.mjs" --in "$5/blocks" --out "$5/shard-$1.json" --brief 1 || exit 1
node "$tools/seal.mjs" "$tools/chair-public.pem" "$5/shard-$1.json" "$5/shard-$1.seal" > /dev/null || exit 1
exit "$status"
