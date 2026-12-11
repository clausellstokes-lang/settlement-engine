# usage: run.sh <label> <sha> <vitest paths...>   (one heavy run; json names to gates/<label>.json)
S=/tmp/claude-0/s/973094310580/scratchpad
label=$1; sha=$2; shift 2
cd $S/g && git checkout -q --detach $sha || exit 9
export TMPDIR=$S/gates
echo "== $label at $(git rev-parse --short=10 HEAD) start $(date -u +%H:%M:%SZ)" > $S/gates/$label.log
sh scripts/gate-tail.sh -n 25 npx vitest run "$@" --reporter=default --reporter=json --outputFile=$S/gates/$label.json >> $S/gates/$label.log 2>&1
echo "exit $? end $(date -u +%H:%M:%SZ)" >> $S/gates/$label.log
