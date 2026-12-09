import json,sys
L=[json.loads(l) for l in open(sys.argv[1]) if l.startswith('{"set"')]
def runs(set_,row): return [x for x in L if x['set']==set_ and x['row']==row]
def mid(v): v=sorted(v); return v[len(v)//2]
def fmt(x): return f"r{x['run']}: frames {x['frames']} (head {x['head']}/rest {x['rest']}), dropped {x['dropped']} (head {x['headDropped']}, rest {x['restDropped']}), raster {x['rasterMs']} ms = {x['rasterMsPerFrame']} ms/frame, named {' '.join(x['named']) or '-'}"
plan=[('create-basic@1440',[('tip','terms@1440'),('tip','pricing@1440')]),('create-basic@390',[('base','create-basic@390')]),('create-advanced@1440',[('base','create-advanced@1440')]),('create-advanced@390',[('base','create-advanced@390')])]
allpass=True
for row,refs in plan:
  P=runs('tip',row)
  print(f"== {row}: page = tip, {len(P)} runs")
  for x in P: print('  page '+fmt(x))
  R=[(s,runs(s,r)) for s,r in refs]
  for lab,rr in R:
    for x in rr: print(f"  ref {rr[0]['row']}/{lab} "+fmt(x))
  # (i)
  pr=max(x['rasterMsPerFrame'] for x in P); rr_=max(max(x['rasterMsPerFrame'] for x in rr) for _,rr in R)
  i_ok=pr<=1.25*rr_
  # (ii)
  pw=max(P,key=lambda x:(x['restShare'],x['restDropped'])); rw=max(max(x['restShare'] for x in rr) for _,rr in R)
  ii_ok= pw['restDropped']<=1 or pw['restShare']<=2*rw
  # (iii)
  pm=mid([x['headDroppedPerPass'] for x in P]); rm=max(mid([x['headDroppedPerPass'] for x in rr]) for _,rr in R)
  iii_ok=pm<=rm
  print(f"  (i) raster/frame worst: page {pr} vs ref {rr_} (bar {1.25*rr_:.3f}) {'PASS' if i_ok else 'FAIL'}")
  print(f"  (ii) rest share worst: page {pw['restShare']} ({pw['restDropped']}/{pw['rest']}) vs ref {rw} (bar {2*rw:.4f}) {'PASS' if ii_ok else 'FAIL'}")
  print(f"  (iii) head dropped/pass middle: page {pm} vs ref {rm} {'PASS' if iii_ok else 'FAIL'}")
  allpass&=i_ok and ii_ok and iii_ok
print('ALL', 'PASS' if allpass else 'FAIL')
