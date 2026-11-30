# READER 124b: summary of r124b-reach2.jsx runs. python3 analyze-reach2.py <REACH-*.jsonl>...
import json, sys
from collections import Counter
for f in sys.argv[1:]:
    R = Counter(); ex = []
    for l in open(f):
        j = json.loads(l)
        if j.get('error'): R['errors'] += 1; ex.append((j['seed'], j['error'][:200])); continue
        R['towns'] += 1
        for road in ('pub', 'full'):
            a = j[road]
            R[f'{road} rows'] += a['rows']; R[f'{road} kinds'] += a['kinds']; R[f'{road} servedRows'] += a['servedRows']; R[f'{road} servedKinds'] += a['servedKinds']
            R[f'{road} kindMismatch'] += len(a['kindMismatch']); R[f'{road} unservedRowsWithKind'] += len(a['unservedRowsWithKind']); R[f'{road} kindsOffRow'] += len(a['kindsOffRow'])
            if a['kindMismatch'] or a['kindsOffRow']: ex.append((j['seed'], road, a['kindMismatch'][:3], a['kindsOffRow'][:3]))
        if j.get('pubHoldsOld'): R['pub holds a born name'] += 1; R['  of which only "Merchant oligarchy"/"Democratic assembly" (the house)'] += int(all(o in ('Merchant oligarchy', 'Democratic assembly') for o in j['pubHoldsOld']))
        for h in j.get('hides') or []:
            R['hides'] += 1; R['hide: public row stays'] += h['pubRow']; R['hide: public kind stays'] += h['pubKind']; R['hide: DM-full row stays'] += h['fullRow']; R['hide: DM-full kind stays'] += h['fullKind']; R['hide: kinds off a row (pub+full)'] += h['pubAudit'] + h['fullAudit']
    print(f.split('/')[-1], dict(R))
    for e in ex[:8]: print('  ', e)
