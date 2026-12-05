# M1 CULTURE LEAKS (HEADLINES, 2026-12-05): the judge's table. python3 m1_culture_leaks_analyse.py <OUTDIR>
# Classes as in ../M1-CULTURE-LEAKS.md: the 127 civic words move to titles; druid apart; 'Stable', 'pig iron' dropped; the names Regina, Wali dropped.
import json,glob,collections,re
import sys
T=[x for f in sorted(glob.glob(sys.argv[1] + '/*.json')) for x in json.load(open(f))]
C=['germanic','latin','celtic','arabic','norse','slavic','east_asian','mesoamerican','south_asian','steppe','greek']
CIVIC=re.compile(r"^(?:reeves?|alderm[ae]n|lord mayor|lord burgomaster|burgomasters?|sheriffs?|ealdorm[ae]n|thanes?|portreeve)$",re.I)
def page(h): return h['surface'] in ('owner','players') or (h['surface']=='pdf' and not h['view'].startswith('vm:'))
def klass(h):
  w=h['word'].lower(); c=h['cls']
  if c=='worship' and CIVIC.match(w): return 'titles'
  if c=='worship' and w.startswith('druid'): return 'druid'
  if c=='food' and (w=='stable' or (w=='pig' and 'pig iron' in h['line'].lower())): return None
  if c=='guild_nonEuropean': return 'guild (judgement)'
  if c=='feudal_nonEuropean': return 'feudal (judgement)'
  return c
CLS=['worship','druid','food','adventurers','titles','guild (judgement)','feudal (judgement)']
for t in T:
  for h in t['hits']: h['k']=klass(h)
rows={}
for k in CLS:
  for c in C:
    ts=[t for t in T if t['culture']==c]
    a=sum(any(h['k']==k and page(h) for h in t['hits']) for t in ts)
    s=sum(any(h['k']==k and page(h) and h['where2']=='stored' for h in t['hits']) for t in ts)
    p=sum(any(h['k']==k and page(h) and h['where2']=='print' for h in t['hits']) for t in ts)
    rows[(k,c)]=(a,s,p)
print('class'.ljust(20),' '.join(c[:7].rjust(11) for c in C))
for k in CLS: print(k.ljust(20),' '.join(f"{rows[(k,c)][0]}({rows[(k,c)][1]}/{rows[(k,c)][2]})".rjust(11) for c in C))
print('any foreign word (excl. judgement), towns:', sum(any(h['k'] in ('worship','druid','food','adventurers','titles') and page(h) for h in t['hits']) for t in T),'of',len(T))
# by surface
for surf in ['owner','players','pdf']:
  print(surf, {k: sum(any(h['k']==k and h['surface']==surf and page(h) for h in t['hits']) for t in T) for k in CLS})
# top lines across all classes (non-judgement)
L=collections.defaultdict(set); info={}
for t in T:
  for h in t['hits']:
    if not page(h) or h['k'] not in ('worship','druid','food','adventurers','titles'): continue
    key=h['line'][:200]; L[key].add(t['seed']); info[key]=(h['k'],h['where2'],h['storedPath2'] or h['view'],h['surface'])
for k,v in sorted(L.items(),key=lambda kv:-len(kv[1]))[:40]:
  i=info[k]; print(f'{len(v):3d} {i[0][:7]:7s} [{i[1]}] {i[2][:40]:40s} | {k[:150]}')
print('\n==== titles recount without the personal names Regina, Wali')
for t in T:
  for h in t['hits']:
    if h['k']=='titles' and h['word'] in ('Regina','Wali'): h['k']=None
print(' '.join(f"{c[:5]}:{sum(any(h['k']=='titles' and page(h) for h in t['hits']) for t in T if t['culture']==c)}({sum(any(h['k']=='titles' and page(h) and h['where2']=='stored' for h in t['hits']) for t in T if t['culture']==c)}/{sum(any(h['k']=='titles' and page(h) and h['where2']=='print' for h in t['hits']) for t in T if t['culture']==c)})" for c in C))
print('any foreign word (excl. judgement), towns:', sum(any(h['k'] in ('worship','druid','food','adventurers','titles') and page(h) for h in t['hits']) for t in T),'of',len(T))
print('by culture:', {c: sum(any(h['k'] in ('worship','druid','food','adventurers','titles') and page(h) for h in t['hits']) for t in T if t['culture']==c) for c in C})
# distinct source lines per class (names folded)
def fold(l): return re.sub(r"\b[A-Z][\w'’-]+(?: [A-Z][\w'’-]+)+",'N',l)
for k in ['worship','druid','food','adventurers','titles']:
  st=collections.defaultdict(set); pr=collections.defaultdict(set)
  for t in T:
    for h in t['hits']:
      if h['k']!=k or not page(h): continue
      (st if h['where2']=='stored' else pr)[(h['storedPath2'] or h['view']).split('.')[0] if h['where2']=='stored' else h['view']].add(fold(h['line'][:160]))
  print(f'--- {k}: stored distinct lines {sum(len(v) for v in st.values())} by root', {a:len(b) for a,b in sorted(st.items(),key=lambda x:-len(x[1]))[:8]})
  print(f'    print distinct lines {sum(len(v) for v in pr.values())} by view', {a:len(b) for a,b in sorted(pr.items(),key=lambda x:-len(x[1]))[:8]})
