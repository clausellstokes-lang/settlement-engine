import json,sys,statistics as S,math
rows=[json.loads(l) for l in open(sys.argv[1]) if l.startswith('{"set"')]
by={}
for r in rows: by.setdefault(r['set'],[]).append(r)
def lst(k,key='rasterMsPerFrame'): return [r[key] for r in sorted(by[k],key=lambda r:r['run'])]
b=lst('base')
print('base   ', b, 'mean %.3f sd %.3f worst %.3f'%(S.mean(b),S.stdev(b),max(b)))
for k in ['tip','nowash','mask']:
  if k not in by: continue
  t=lst(k); d=S.mean(t)-S.mean(b); se=math.sqrt(S.variance(t)/len(t)+S.variance(b)/len(b))
  print(k.ljust(7), t, 'mean %.3f sd %.3f worst %.3f | diff %.3f se %.3f 2se %.3f -> %s | worst/baseworst %.3f (bar 1.25)'%(S.mean(t),S.stdev(t),max(t),d,se,2*se,'REAL' if d>2*se else 'no real difference',max(t)/max(b)))
for k in by:
  print(k,'frames',sorted(set(r['frames'] for r in by[k])),'dropped',lst(k,'dropped'))
