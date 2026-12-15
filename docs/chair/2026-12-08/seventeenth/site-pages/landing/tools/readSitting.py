import json,sys,math
# readSitting.py FILE.jsonl PAGE_LABEL REFERENCE_LABEL: the three readings of one sitting by the chair's rule (2SE of the difference) and by the paired differences, and the drops at frames 189 to 233. SITE-PAGE LANDING 8.
rows=[json.loads(l) for l in open(sys.argv[1]) if l.strip().startswith('{')]
A,B=sys.argv[2],sys.argv[3]   # A = page under test, B = reference
def m(x): return sum(x)/len(x)
def v(x): mu=m(x); return sum((y-mu)**2 for y in x)/(len(x)-1)
def get(lab):
    r=[x for x in rows if x['label']==lab]
    return dict(raster=[x['rasterMsPerFrame'] for x in r], rest=[sum(p['restDrops'] for p in x['passes']) for x in r],
      start=[round(sum(p['startDrops'] for p in x['passes'])/3,3) for x in r], frames=[x['frames'] for x in r], h=[x['pageHeight'] for x in r],
      clus=[[j for p in x['passes'] for j in p['dropped'] if 189<=j<=233] for x in r])
a,b=get(A),get(B)
print('n',len(a['raster']),len(b['raster']),'frames',set(a['frames']),set(b['frames']),'h',set(a['h']),set(b['h']))
for k in ['raster','rest','start']:
    xa,xb=a[k],b[k]; d=m(xa)-m(xb); se2=2*math.sqrt(v(xa)/len(xa)+v(xb)/len(xb))
    n=min(len(xa),len(xb)); pd=[xa[i]-xb[i] for i in range(n)]; pse2=2*math.sqrt(v(pd)/n)
    print(f"{k}: {A} {xa}\n   {B} {xb}\n   mean {m(xa):.3f} vs {m(xb):.3f} diff {d:+.3f} 2SE {se2:.3f} {'OVER' if d>se2 else 'within'} | paired diff {m(pd):+.3f} 2SE {pse2:.3f} {'OVER' if m(pd)>pse2 else 'within'}")
print('cluster 189-233 drops a run:',A,[len(c) for c in a['clus']],B,[len(c) for c in b['clus']])
