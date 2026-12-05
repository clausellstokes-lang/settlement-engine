# M2 THE MAGIC SHOP (HEADLINES, 2026-12-05): the judge behind ../M2-MAGIC-SHOP.md.
# python3 m2_magic_shop_analyse.py <harness OUT.json> <per-town result.json>
# FAM: the ten families, matched case-blind on the words below. OFFERED: a family is offered where ANY Services row (any
# category, by its name; the magic panel's rows by name and line) names it. A MENTION: a family named in the printed
# description of a magic house (MAGIC_HOUSES), in a chain card's printed output, or in a printed export. A town counts
# where a mention's family is not offered. "Ritual components" (a sacred site's raw good) is not a reagent (judgement).
import json,re,collections,sys
d=json.load(open(sys.argv[1]))
FAM=[('scrolls',r'scroll(?!\s*scribe)'),('spellcasting',r'spellcast|spell services|full spell|minor spells|spells for hire|healing spells|cantrip'),
 ('identification',r'identif'),('enchanting',r'enchant|warding'),('magic items',r'magic(?:al)? item'),('potions',r'potion|elixir|draught'),
 ('reagents',r'reagent|(?<!ritual )component(?!s? for)'),('teleportation',r'teleport'),('planar',r'planar|extraplanar'),('magical entertainment',r'magical entertainment|dream')]
def fams(text):
  t=text.lower(); return {f for f,rx in FAM if re.search(rx,t)}
MAGIC_HOUSES=re.compile(r"scroll scribe|enchanter|alchemist|mages|wizard|academy of magic|teleportation circle|planar|hedge wizard|dream parlor|druid",re.I)
res=[]
for t in d:
  P=set(); Pm=set()
  for k,v in t['allCats'].items():
    for r in v: P|=fams(r)
  rowsfull={r['name']:r for r in t['panel']}
  for r in t['panel']: Pm|=fams(r['name']+' '+(r['desc'] or ''))
  P|=Pm
  # full panel rows of all categories need descs too: allCats lacks desc; good enough with names
  mentions=collections.defaultdict(list)
  for h in t['houses']:
    if h['desc'] and MAGIC_HOUSES.search(h['name']):
      for f in fams(h['desc']): mentions[f].append(('house',h['name'],h['desc']))
  for c in t['chains']:
    if isinstance(c['outputs'],list):
      for o in c['outputs']:
        for f in fams(o): mentions[f].append(('chain',c['label'],o))
  for e in t['exports']:
    for f in fams(e): mentions[f].append(('export','',e))
  missing={f:v for f,v in mentions.items() if f not in P}
  roster={h['name'] for h in t['houses']}
  reverse=[r for r in t['panel'] if r['institution'] not in roster]
  res.append(dict(t=t,P=P,Pm=Pm,mentions=mentions,missing=missing,reverse=reverse))
n=len(res)
withMagic=[r for r in res if r['mentions'] or r['t']['panel']]
print('towns',n,'with any magic mention or panel row',len(withMagic))
print('A: towns where a description/chain/export names a magical good the Services tab does not offer:',sum(bool(r['missing']) for r in res))
src=collections.Counter(); famc=collections.Counter()
for r in res:
  kinds=set()
  for f,v in r['missing'].items():
    famc[f]+=1
    for m in v: kinds.add(m[0])
  for k in kinds: src[k]+=1
print('  by source (towns):',dict(src)); print('  by family (towns):',famc.most_common())
print('  by size:',{s:f"{sum(bool(r['missing']) for r in res if r['t']['size']==s)}/{sum(1 for r in res if r['t']['size']==s)}" for s in ['thorp','hamlet','village','town','city','metropolis']})
print('B reverse: towns where the magic panel offers a row whose house is not in the roster:',sum(bool(r['reverse']) for r in res), collections.Counter(x['institution'] for r in res for x in r['reverse']).most_common(5))
# reverse 2: panel offers a family that no description/chain/export names (informational)
print('panel non-empty towns',sum(bool(r['t']['panel']) for r in res),'; magic panel empty but mentions exist:',sum((not r['t']['panel']) and bool(r['mentions']) for r in res))
json.dump([{'seed':r['t']['seed'],'size':r['t']['size'],'culture':r['t']['culture'],'name':r['t']['name'],'missing':{f:v[:3] for f,v in r['missing'].items()},'panel':[x['name']+' @ '+x['institution'] for x in r['t']['panel']]} for r in res],open(sys.argv[2],'w'),ensure_ascii=False)
