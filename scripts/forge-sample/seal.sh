#!/bin/sh
# forge-sample/seal.sh <file> <name>: a file with figures, closed for the chair alone; only the closed one enters the tree
here="$(cd "$(dirname "$0")/../.." && pwd)/docs/chair/2026-12-23/twenty-sixth"
mkdir -p "$here/samples/sealed" && node "$here/tools/seal.mjs" "$here/tools/chair-public.pem" "$1" "$here/samples/sealed/$2.seal"
