import json,sys,collections
SP=sys.argv[1]
GOVK={'ruler','body','office'}
for c in 'CV':
  old={json.loads(l)['seed']:json.loads(l) for l in open(f'{SP}/full1/full-{c}.jsonl')}
  towns=err=0; ng_with=0; g_without=0; dmserved=0; pos=0; offlist=0; coups=0; unseated=0; uns_with=0; uns_served_with=0; ng_served_with=0
  keydiff=collections.Counter(); other=[]; lost=0; lostT=set()
  for l in open(f'{SP}/full2/{c}.jsonl'):
    d=json.loads(l); towns+=1
    if d.get('err'): err+=1; print('ERR',d['seed'],d['err']); continue
    o=old[d['seed']]
    for i,p in enumerate(d['powers']):
      ok=p['ownerKind'] or {}; sk=p['servedKind'] or {}
      isg=('ruler' in ok)
      for k in sk:
        if k.startswith('dm'): dmserved+=1
        v=sk[k]
        if isinstance(v,list) and any(isinstance(x,int) and not isinstance(x,bool) for x in v): pos+=1
        if k not in ['ruler','body','families','archetype','office','craftPower']: offlist+=1
      ok0=o['powers'][i]['ownerKind'] or {}
      gone=set(ok0)-set(ok); came=set(ok)-set(ok0)
      for k in gone: keydiff['-'+k]+=1
      for k in came: keydiff['+'+k]+=1
      for k in set(ok)&set(ok0):
        if ok[k]!=ok0[k]: other.append((d['seed'],k))
      if p['servedBaseLine'] and not p['servedLine']: lost+=1; lostT.add(d['seed'])
      if p['ownerLine']!=p['bornLine']: other.append((d['seed'],'ownerLine'))
    # non-governing rows: governing determined by ruler presence? use coup rows for gov flag; for pre-coup use owner kinds: count rows w/ GOVK
    govcount=sum(1 for p in d['powers'] if GOVK & set((p['ownerKind'] or {})))
    if govcount>1: ng_with+=1
    co=d.get('coup')
    if co:
      coups+=1
      for r in co['owner']:
        if r['unseated']: unseated+=1; uns_with+= bool(r['keys'] and GOVK&set(r['keys']))
        if not r['gov'] and r['keys'] and GOVK&set(r['keys']): ng_served_with+=0
      for r in co['served']:
        if not r['gov'] and r['keys'] and GOVK&set(r['keys']): ng_served_with+=1
        if r['unseated'] and r['keys'] and GOVK&set(r['keys']): uns_served_with+=1
        if r['keys'] and any(k.startswith('dm') for k in r['keys']): dmserved+=1
  print(f'== {c}: towns {towns} err {err}; towns with >1 power holding ruler/body/office {ng_with}; served dm keys {dmserved}; served position arrays {pos}; served keys off the list {offlist}')
  print(f'   owner kind key changes vs db469ade4: {dict(keydiff)}; other value moves {len(other)} {other[:5]}')
  print(f'   lost leaderless lines {lost} on {len(lostT)} towns')
  print(f'   coups {coups}; unseated house rows {unseated}; of them holding ruler/body/office (owner) {uns_with}; served non-governing rows holding them {ng_served_with}; served unseated holding {uns_served_with}')
