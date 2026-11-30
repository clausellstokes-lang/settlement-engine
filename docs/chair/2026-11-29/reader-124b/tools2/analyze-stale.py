# READER 124b: summary of the stale-name census (r124b-stale.jsx): by path pattern, towns and leaves, owner record and public road
import json, sys
from collections import defaultdict
for f in sys.argv[1:]:
    own = defaultdict(lambda: [0, 0, None]); pub = defaultdict(lambda: [0, 0, None]); n = 0; err = 0
    for l in open(f):
        j = json.loads(l)
        if j.get('error'): err += 1; continue
        n += 1
        for side, agg in (('owner', own), ('pub', pub)):
            for k, v in (j.get(side) or {}).items():
                a = agg[k]; a[0] += 1; a[1] += v[0]; a[2] = a[2] or (j['seed'], v[1])
    print(f'== {f.split("/")[-1]}: towns {n}, errors {err}')
    for side, agg in (('OWNER', own), ('PUBLIC', pub)):
        print(f'  {side}:')
        for k, a in sorted(agg.items(), key=lambda x: -x[1][0]): print(f'    {a[0]:4d} towns {a[1]:5d} leaves  {k}   e.g. {a[2]}')
