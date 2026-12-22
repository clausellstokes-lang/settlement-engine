# redsort.py <REDS.json> <out.json> [older REDS.json ...] : gives each red case a kind by its failure's text and its file, marks what an older list already knew,
# and prints a table (part x kind) and the widest causes (same first line with names and figures blanked)
import json,sys,re,collections
d=json.load(open(sys.argv[1])); reds=d['reds']
old={}
for p in sys.argv[3:]:
    for r in json.load(open(p))['reds']: old[(r['file'],r['case'])]=r['first']
STORED=re.compile(r'golden|Replay|landingFixture|engineService(Core|StoreParity)|foundingSeeds|entropyRootCensus|goldenViewModel|referenceTown|recordedTown',re.I)
PART=[('RUN 1',('tests/domain','tests/dossier','tests/display','tests/application')),('RUN 2',('tests/components','tests/ui','tests/design','tests/copy','tests/pdf','tests/foundry','tests/hooks','tests/map','tests/smoke')),
('RUN 3',('tests/generators','tests/store','tests/lib','tests/data','tests/property','tests/simulation','tests/soak-harness','tests/kernel','tests/interior','tests/perf','tests/generation.test'))]
def part(f):
    for n,ps in PART:
        if any(f.startswith(p) for p in ps): return n
    return 'RUN 4'
def kind(r):
    f,t=r['file'],r['first']
    if STORED.search(f): return 'stored town'
    if re.search(r'timed out|Hook timed out',t): return 'time'
    if re.search(r'Cannot find (module|package)|Failed to (resolve|load)|is not a function|is not defined|Cannot read prop|is not iterable|undefined \(reading',t): return 'throws'
    if re.search(r'Unable to find|getBy|getAllBy|Found multiple elements|TestingLibrary',t): return 'page: not found'
    if re.search(r'expected -?[\d.]+ to (be|equal|deeply equal|be less|be greater|be at|be close)|budget|ceiling|baseline|census|ratchet|frozen|register|inventory',t,re.I): return 'figure or register'
    if re.search(r"expected '.*' (to|not to) (contain|match|be|equal|include)|to (contain|match|include)|toContain|toMatch|String(Containing|Matching)",t,re.S): return 'word'
    if re.search(r'to deeply equal|to strictly equal|to equal|toEqual|toStrictEqual',t): return 'list or shape'
    return 'other'
def blank(t):
    t=t.split('\n')[0]; t=re.sub(r"'[^']*'|\"[^\"]*\"|`[^`]*`","'..'",t); t=re.sub(r'-?\d[\d,.]*','#',t); return t[:150]
T=collections.defaultdict(collections.Counter); C=collections.defaultdict(list)
for r in reds:
    r['part']=part(r['file']); r['kind']=kind(r); k=(r['file'],r['case']); r['known']=('same' if old.get(k,'')[:120]==r['first'][:120] else 'moved') if k in old else 'new'
    T[r['part']][r['kind']]+=1; T['all'][r['kind']]+=1; T['all']['known: '+r['known']]+=1; C[(r['kind'],blank(r['first']))].append(r)
json.dump(d,open(sys.argv[2],'w'),indent=1)
ks=sorted(k for k in T['all'] if not k.startswith('known')); print(f"{len(reds)} cases in {len({r['file'] for r in reds})} files; "+', '.join(f'{k} {v}' for k,v in T['all'].items() if k.startswith('known')))
for p in sorted(T): print(f"{p:6} {sum(v for k,v in T[p].items() if not k.startswith('known')):4} | "+', '.join(f'{k} {T[p][k]}' for k in ks if T[p][k]))
print('\nTHE WIDEST CAUSES')
for (k,b),rs in sorted(C.items(),key=lambda x:-len(x[1]))[:40]: print(f"{len(rs):4} cases {len({r['file'] for r in rs}):3} files | {k} | {b}")
