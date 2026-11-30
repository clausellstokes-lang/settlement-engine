import json,sys,collections
SP=sys.argv[1]
for c in 'CV':
  towns=err=0; vals=collections.defaultdict(lambda: collections.defaultdict(set)); okeys=collections.Counter(); skeys=collections.Counter()
  lost=[]; ownerMoved=[]; servedPrinted=[]; posServed=0
  for l in open(f'{SP}/full-{c}.jsonl'):
    d=json.loads(l); towns+=1
    if d.get('err'): err+=1; continue
    for p in d['powers']:
      ok=p['ownerKind'] or {}; sk=p['servedKind'] or {}
      for k in ok: okeys[k]+=1
      for k,v in sk.items():
        skeys[k]+=1; vals[k][json.dumps(v,sort_keys=True)].add(p['old'])
        if isinstance(v,list) and any(isinstance(x,int) and not isinstance(x,bool) for x in v): posServed+=1
      if p['ownerLine']!=p['bornLine']: ownerMoved.append((d['seed'],p['old'],p['bornLine'][:40],p['ownerLine'][:40]))
      if p['servedLine']: servedPrinted.append((d['seed'],p['old']))
      if p['ownerLine'] and not p['servedLine']: lost.append((d['seed'],p['old'],p['ownerLine'][:50]))
  print(f'== {c}: towns {towns} err {err}; owner kind keys {dict(okeys)}; served kind keys {dict(skeys)}; served arrays of positions {posServed}')
  print(f'  owner leaderless line != born: {len(ownerMoved)} {ownerMoved[:3]}; served prints a line under a renamed power: {len(servedPrinted)}')
  print(f'  shared page LOSES the line: {len(lost)} powers on {len(set(x[0] for x in lost))} towns:'); [print('   ',x) for x in lost]
  for k,m in vals.items():
    singles=[(v,sorted(n)) for v,n in m.items() if len(n)==1]
    print(f'  served {k}: {len(m)} values; {len(singles)} given by ONE born name:', singles[:12])
