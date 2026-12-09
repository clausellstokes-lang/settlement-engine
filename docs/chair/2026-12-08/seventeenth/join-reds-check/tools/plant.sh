#!/bin/sh
# plant.sh <worktree> <sha|-> <target file> <sed script> <test file> [vitest args...]
# Plants a fault in <target file> (by the sed script), shows the planted lines, runs the ONE test file by name,
# restores the target from a copy and checks the restore by sha256 (equal or it says RESTORE FAILED).
WT=$1; SHA=$2; TGT=$3; SED=$4; TEST=$5; shift 5
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$WT" || exit 2
if [ "$SHA" != "-" ]; then git checkout -q --detach -f "$SHA" || exit 2; fi
BK=$(mktemp); cp "$TGT" "$BK"; before=$(sha256sum "$TGT" | cut -c1-16)
sed -i "$SED" "$TGT"
if cmp -s "$TGT" "$BK"; then echo "PLANT DID NOT APPLY ($TGT)"; exit 3; fi
echo "PLANT in $TGT:"; diff "$BK" "$TGT" | grep '^[<>]' | cut -c1-200
sh "$HERE/run-at.sh" "$WT" - "$TEST" "$@"; code=$?
cp "$BK" "$TGT"; after=$(sha256sum "$TGT" | cut -c1-16)
[ "$before" = "$after" ] && echo "RESTORED sha256 $before = $after" || echo "RESTORE FAILED $before != $after"
exit $code
