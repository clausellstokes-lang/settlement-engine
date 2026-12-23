# sign.py <tree> <step>: the chair's last hand on the joined copy. Steps: 0 set, 1 spelling, 2 join row, 3 loose types, 4 hidden lines. Writes files only; commits are made by hand.
import json, subprocess, sys, re, os, unicodedata
T, STEP = sys.argv[1].rstrip('/'), sys.argv[2]
S=os.path.dirname(os.path.abspath(__file__))+'/'; L=T+'/tests/lint/'
def dump(path, doc, keys):
    d=json.load(open(path)); out=['{',' "_doc": '+json.dumps(d['_doc'],ensure_ascii=False)+',']
    for i,k in enumerate(keys):
        out.append(f' "{k}": ['); rows=doc[k]
        for j,r in enumerate(rows): out.append('  '+json.dumps(r,ensure_ascii=False,separators=(',',':'))+(',' if j<len(rows)-1 else ''))
        out.append(' ]'+(',' if i<len(keys)-1 else ''))
    out.append('}'); open(path,'w').write('\n'.join(out)+'\n')
def probe():
    p=L+'zzProbe.test.js'; open(p,'w').write(open(S+'probe.test.js').read()); o=S+'now.json'
    if os.path.exists(o): os.remove(o)
    r=subprocess.run([T+'/node_modules/.bin/vitest','run','--maxWorkers=1','tests/lint/zzProbe.test.js','-t','PROBE'],cwd=T,env={**os.environ,'PROBE_OUT':o},capture_output=True,text=True); os.remove(p)
    if not os.path.exists(o): print(r.stdout[-3000:]); sys.exit('probe failed')
    return json.load(open(o))
def sub(path, a, b, n=1):
    s=open(path).read(); assert s.count(a)==n,(path,a[:80],s.count(a)); open(path,'w').write(s.replace(a,b))
R='samenessHideable.existingReds.json'; H='samenessHideable.handPools.json'; Q='samenessHideable.houseReadings.json'; W='samenessHideable.walker.test.js'
if STEP=='0':
    f=T+'/src/domain/seat/crisisMovesUnsaid.js'
    sub(f,"const sent = housesOf(record).filter((i) => !shut('institution', i)).map((i) => i.name);","const sent = new Set(housesOf(record).filter((i) => !shut('institution', i)).map((i) => i.name));")
    sub(f,"housesOf(was).map((i) => i.name).filter((n) => !sent.includes(n))","housesOf(was).map((i) => i.name).filter((n) => !sent.has(n))")
if STEP in('1','4'):
    n=probe(); bank=json.load(open(L+R)); k=lambda r:(r['pool'],r.get('vid'),r['sha'],r['why'])
    if STEP=='1':
        old=json.load(open(S+'second.json')) # the texts as they stood when the bank was last equal (c9cd959862)
        def plain(s):
            s=re.sub(r'(?i)towards\b','toward',s or ''); s=re.sub(r'(?i)i[sz](e|es|ed|er|ers|ing|ation|ations)\b',r'iz\1',s); return s
        spelled=0
        for i,r in enumerate(bank['rows']):
            nr=next((x for x in n['rows'] if x['pool']==r['pool'] and x['vid']==r['vid']),None)
            assert nr and nr['why']==r['why'],('row',r)
            if nr['sha']!=r['sha']:
                key=f"{r['pool']}|{r['vid']}"; assert plain(old['text'][key])==plain(n['text'][key]),(old['text'][key],n['text'][key]); bank['rows'][i]=nr; spelled+=1
        new={k(x) for x in n['hand']}; keep=[]
        for r in bank['hand']:
            if k(r) in new: keep.append(r); continue
            t=old['byKey'][f"{r['pool']}|{r['sha']}"]
            c=[x for x in n['hand'] if x['pool']==r['pool'] and x['why']==r['why'] and plain(n['byKey'][f"{x['pool']}|{x['sha']}"])==plain(t)]; assert len(c)==1,(r,t,c); keep.append(c[0]); spelled+=1
        order={k(x):i for i,x in enumerate(n['hand'])}; bank['hand']=sorted(keep,key=lambda r:order[k(r)])
        dump(L+R,bank,['rows','hand','watchBase']); left=[x for x in n['hand'] if k(x) not in {k(r) for r in bank['hand']}]
        print('spelled rows',spelled,'; lines left for the owner\'s point 21:',len(left)); [print('  ',x['pool'],x['sha'],n['byKey'][f"{x['pool']}|{x['sha']}"]) for x in left]
    else:
        hand=json.load(open(L+H)); have={r['pool'] for r in hand['rows']}
        F='src/data/people/nameFormRows.js :: '
        ten=[{'pool':'src/data/crisisMoves.js :: NOT_THE_RULERS_DOING','seat':'THE CHAIR (AB-24 point 21)','branch':'lane/quills-3-2026-12-22','commit':'81215189b'}]+[{'pool':F+x,'seat':'NAME FORMS 2 (a list of names, not a sentence pool; AB-24 point 21)','branch':'lane/fifth-join-2026-12-13','commit':'cd84eed1a'} for x in ('BISHOP_TITLES','HIGH_TITLES','LAND_AND_LOW_CRAFTS','NOBLE_GOVERNING_POWERS','NOBLE_HOUSES','SERVANT_HOUSES','SOVEREIGN_HOUSES','VILLAGE_LAND')]+[{'pool':'src/data/smallPlacePressures.js :: SMALL_PLACE_PRESSURES','seat':'THE CHAIR (AB-24 point 21)','branch':'lane/quills-3-2026-12-22','commit':'d102653ca'}]
        hand['rows']=sorted(hand['rows']+[r for r in ten if r['pool'] not in have],key=lambda r:r['pool']); dump(L+H,hand,['rows']); n=probe()
        before={k(r) for r in bank['hand']}; bank['hand']=n['hand']; assert [k(r) for r in bank['rows']]==[k(r) for r in n['rows']]
        dump(L+R,bank,['rows','hand','watchBase']); h=json.load(open(L+Q)); assert h['rows']==n['houses']; ho=len(h['hand']); h['hand']=n['handHouses']; dump(L+Q,h,['rows','hand'])
        total=len(bank['rows'])+len(bank['hand']); added=[x for x in n['hand'] if k(x) not in before]
        sub(L+W,'const EXISTING_CEILING = 247; // ',f'const EXISTING_CEILING = {total}; // THE OWNER\'S YES (2026-12-23, 04:37:58 UTC; AB-24 point 21), once, on the joined copy: 247 + the {len(added)} hook lines of `npcData.js :: NPC_FACTION_LOYALTY` a second reader read one by one. Before it: ')
        sub(L+W,'const HAND_CEILING = 84; // ',f'const HAND_CEILING = {len(hand["rows"])}; // THE OWNER\'S YES (2026-12-23, 04:37:58 UTC; AB-24 point 21), once: 84 + ten tables (eight lists of names, the small places\' pressures, the moves that are not the ruler\'s doing). Before it: ')
        print('tables',len(hand['rows']),'hand lines added',len(added),'house rows',ho,'to',len(h['hand']),'total',total); [print('  ',x['pool'],x['sha'],x['why'],n['byKey'][f"{x['pool']}|{x['sha']}"]) for x in added]
if STEP=='2':
    sub(T+'/tests/joins/labelJoins.test.js',"const FROZEN_LABEL_JOINS = Object.freeze({\n","const FROZEN_LABEL_JOINS = Object.freeze({\n  // THE OWNER'S YES (2026-12-23, 04:37:58 UTC; AB-24 point 21), once: the ready lines ask the sentence's own writer\n  // (governanceNarrative.js) in that writer's own words, a list of names; there is no id in it to join by.\n  'src/domain/editKit/ready/recentConflict.js': 1,\n")
if STEP=='3':
    r=subprocess.run(['node','scripts/count-domain-any.mjs','--update'],cwd=T,capture_output=True,text=True); print(r.returncode,(r.stdout+r.stderr)[:200])
    b=json.load(open(L+'.domain-any-baseline.json')); print(b['total'],len(b['files']))
    sub(L+'domainAnyCastBaseline.test.js','const CEILING = 2287;',f"// THE OWNER'S YES (2026-12-23, 04:37:58 UTC; AB-24 point 21), once, on the joined copy: 2195 to {b['total']}, the features ordered since\n// the base; they get real shapes after the opening. From here the figure falls only, as before.\nconst CEILING = {b['total']};")
