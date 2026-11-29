# READER 124b records analyser: python3 analyze-r124b-records.py <tip.jsonl> <line.jsonl>
# (e) births tip vs line; (e2) the owner roads; the world pulse's coup on born vs renamed; (b) the served kinds, value -> born names.
import json, sys
from collections import Counter, defaultdict
tip = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
line = {j['seed']: j for j in (json.loads(l) for l in open(sys.argv[2]) if l.strip())}
R = Counter(); ex = defaultdict(list)
val2born = defaultdict(lambda: defaultdict(set))   # served key -> value -> born names
val2towns = defaultdict(lambda: defaultdict(set))
servedKeySets = Counter()
for j in tip:
    if 'error' in j: R['errors'] += 1; ex['errors'].append((j['seed'], j['error'][:200])); continue
    R['towns'] += 1
    b = line.get(j['seed'])
    if b and 'error' not in b:
        R['vsLine.compared'] += 1
        if b['bornSha'] != j['bornSha']: R['vsLine.bornShaDiffer'] += 1; ex['bornDiffer'].append(j['seed'])
        if b.get('coupBornSha') != j.get('coupBornSha'): R['vsLine.coupBornShaDiffer'] += 1; ex['coupBornDiffer'].append(j['seed'])
    if j.get('bornKinds'): R['bornKinds>0'] += 1
    R['powers'] += len(j.get('olds') or []); R['renamesChanged'] += j.get('changed', 0)
    if j.get('servedHoldsOld'): R['servedHoldsOld'] += 1; ex['servedHoldsOld'].append((j['seed'], j['servedHoldsOld']))
    for road, ok in (j.get('roads') or {}).items():
        R[f'road.{road}.' + ('kept' if ok is True else 'LOST' if ok is False else 'ERR')] += 1
        if ok is not True: ex[f'road.{road}'].append((j['seed'], ok))
    c = j.get('coup')
    if c and c.get('bornError') is None and c.get('renError') is None and 'sameShape' in c:
        R['coup.towns'] += 1
        if c['bornKept']: R['coup.bornKept'] += 1
        if c['renKept']: R['coup.renKept'] += 1
        if c['bornKept'] != c['renKept']: R['coup.keptFlips'] += 1; ex['coup.keptFlips'].append((j['seed'], c['bornFrom'], c['bornWinner']))
        if not c['sameShape']: R['coup.shapeDiffers'] += 1; ex['coup.shapeDiffers'].append(j['seed'])
        for k in c.get('renKinds') or []:
            if k and any(x in k for x in ('ruler', 'body', 'office')): R['coup.renRowWithGoverningVerdicts'] += 1
    elif c: R['coup.errors'] += 1
    olds = j.get('olds') or []
    for i, s in enumerate(j.get('served') or []):
        k = s.get('kind')
        if not k: continue
        servedKeySets[tuple(sorted(k.keys()))] += 1
        for key, v in k.items():
            vv = json.dumps(v, sort_keys=True)
            val2born[key][vv].add(olds[i] if i < len(olds) else None); val2towns[key][vv].add(j['seed'])
            if key.startswith('dm'): R['served.dmKeys'] += 1
    for k in j.get('servedFull') or []:
        if k: R['servedFull.kinds'] += 1
print(json.dumps(R, indent=1, sort_keys=True))
for k, v in ex.items(): print('EX', k, len(v), v[:12])
print('SERVED KEY SETS', servedKeySets.most_common(12))
print('VALUES GIVEN BY ONE BORN NAME (served):')
for key, vals in val2born.items():
    for vv, names in vals.items():
        if len(names) == 1: print('  ', key, vv, '<-', list(names)[0], 'towns', len(val2towns[key][vv]))
print('VALUES GIVEN BY A FEW (2-3) BORN NAMES:')
for key, vals in val2born.items():
    for vv, names in vals.items():
        if 2 <= len(names) <= 3: print('  ', key, vv, '<-', sorted(names), 'towns', len(val2towns[key][vv]))
