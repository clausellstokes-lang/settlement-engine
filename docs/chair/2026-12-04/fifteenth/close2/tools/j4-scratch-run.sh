# usage: scratchrun.sh <label> <sha> <scratch test file> ENV=VAL  — copies the scratch test into the scratch tree, runs it, removes it
S=/tmp/claude-0/s/973094310580/scratchpad
label=$1; sha=$2; file=$3; shift 3
cd $S/g && git checkout -q --detach $sha || exit 9
dest=tests/ui/$(basename $file); case $file in *pdfFoot*) dest=tests/pdf/$(basename $file);; esac
cp $file $dest
export TMPDIR=$S/gates
echo "== $label at $(git rev-parse --short=10 HEAD) start $(date -u +%H:%M:%SZ)" > $S/gates/$label.log
env "$@" sh scripts/gate-tail.sh -n 15 npx vitest run $dest >> $S/gates/$label.log 2>&1
echo "exit $? end $(date -u +%H:%M:%SZ)" >> $S/gates/$label.log
rm -f $dest
