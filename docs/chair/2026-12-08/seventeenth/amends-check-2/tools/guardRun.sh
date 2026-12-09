#!/bin/sh
# guardRun.sh: AMENDS CHECK 2. Run the Guide's standing guard (or another e2e file, GUARD_FILE) N times against a
# served page, one JSON result a run, one summary line a run: passed / failed / flaky / skipped and the failed titles.
#   sh guardRun.sh <scratch> <worktree> <url> <label> <runs>
S=$1; W=$2; URL=$3; L=$4; N=${5:-1}; CFG=$(dirname "$0")/guard.config.cjs; CFG=$(cd "$(dirname "$CFG")" && pwd)/guard.config.cjs
i=1
while [ $i -le $N ]; do
  J=$S/runs/$L-$i.json; mkdir -p $S/runs
  ( cd "$W" && GUARD_TREE="$W" E2E_BASE_URL="$URL" GUARD_JSON="$J" GUARD_OUT="$S/pw-out/$L-$i" \
      npx playwright test --config "$CFG" --project chromium > "$S/runs/$L-$i.log" 2>&1 ); rc=$?
  echo "$L run $i: exit $rc, $(python3 -I -c "
import json,sys
d=json.load(open(sys.argv[1])); st=d.get('stats',{})
bad=[]
def walk(s,pre=''):
    for x in s.get('suites',[]): walk(x, pre+(s.get('title','')+' > ' if s.get('title') else ''))
    for sp in s.get('specs',[]):
        for t in sp.get('tests',[]):
            r=t.get('results',[])
            if any(z.get('status')!='passed' for z in r): bad.append(sp['title'])
for s in d.get('suites',[]): walk(s)
print('expected %s unexpected %s flaky %s skipped %s; not passed: %s' % (st.get('expected'),st.get('unexpected'),st.get('flaky'),st.get('skipped'), ' | '.join(bad) or 'none'))
" "$J" 2>&1)"
  i=$((i + 1))
done
