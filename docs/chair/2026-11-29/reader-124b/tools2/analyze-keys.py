# READER 124b: summary of r124b-keys.jsx (tip) or r124b-keys912.jsx (912) runs. python3 analyze-keys.py <C.jsonl> [<V.jsonl>]
import json, sys
from collections import Counter
for f in sys.argv[1:]:
    R = Counter(); keyD = Counter(); rd = Counter(); sd = Counter(); part = Counter(); coupD = Counter(); el = Counter(); fires = Counter(); towns = {}
    ex = []
    for l in open(f):
        j = json.loads(l)
        if j.get('error'): R['errors'] += 1; ex.append(('ERR', j['seed'], j['error'][:200])); continue
        R['births'] += 1; R['powers'] += j.get('powers', 0); R['changed'] += j.get('changed', 0); R['formKinds'] += j.get('formKinds', 0)
        for k in j.get('keyDiff', []): keyD[k.split(' ', 1)[1].split(' ')[0]] += 1; ex.append(('KEY', j['seed'], k))
        for d in j.get('readerDiff', []): rd[d[0]] += 1; towns.setdefault('owner ' + d[0], []).append(j['seed'])
        for d in j.get('servedDiff', []): sd[d[0]] += 1; towns.setdefault('served ' + d[0], []).append(j['seed'])
        p = j.get('partial')
        if p:
            R['partialBirths'] += 1
            for k, v in p.items():
                for d in v: part[f'{k}:{d[0]}'] += 1; towns.setdefault(f'partial {k} {d[0]}', []).append(j['seed'])
        c = j.get('pulseCoup')
        if c:
            R['coupBirths'] += 1
            coupD[f"kept born={c['bornKept']} renamed={c['renKept']}"] += 1
            if not c.get('sameLabel', True): coupD['label differs'] += 1; towns.setdefault('coup label', []).append(j['seed'])
            for d in c.get('readerDiff', []): coupD['after-coup ' + d[0]] += 1; towns.setdefault('coup ' + d[0], []).append(j['seed'])
            if c.get('nonGovForm'): coupD['pulse nonGovForm'] += 1
            if c.get('servedNonGovForm'): coupD['pulse servedNonGovForm'] += 1
        e = j.get('electionV2')
        if e:
            el['births'] += 1
            el[f"kept born={e['bornKept']} renamed={e['renKept']}"] += 1
            if e.get('nonGovForm'): el['deposed holds kind.form (owner)'] += 1
            if e.get('servedNonGovForm'): el['... served (public road)'] += 1
            if e.get('fullNonGovForm'): el['... DM-full share'] += 1
            for d in e.get('readerDiff', []): el['after-election ' + d[0]] += 1
        fz = j.get('fires') or {}
        if fz.get('order') is not None: fires['law_order moved off 50 by the label'] += 1
        if fz.get('sovereign'): fires['sovereign'] += 1
        if fz.get('guild'): fires['guild'] += 1
        if fz.get('mandate'): fires['mandate'] += 1
        if fz.get('crown') and any(fz['crown']): fires['crown'] += 1
        if fz.get('caretaker') and 'Household' in str(fz['caretaker']): fires['household caretaker'] += 1
        if fz.get('claimantsVacant'): fires['claimants (vacant plant)'] += 1
        if fz.get('will') not in (None, 50): fires['war will off 50'] += 1
    print(f'== {f.split("/")[-1]}: {dict(R)}')
    print('   keyDiff', dict(keyD)); print('   owner readerDiff', dict(rd)); print('   served readerDiff', dict(sd)); print('   partial', dict(part))
    print('   pulse coup', dict(coupD)); print('   election under law 2', dict(el)); print('   fires', dict(fires))
    for k, v in sorted(towns.items()): print(f'   towns {k}: {len(v)}: {" ".join(v[:12])}')
    for e in ex[:8]: print('  ', e)
