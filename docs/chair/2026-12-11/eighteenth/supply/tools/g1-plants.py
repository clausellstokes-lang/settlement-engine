import subprocess, hashlib, os, re, sys
# g1-plants.py (SUPPLY 1, G1's plants): python3 docs/chair/2026-12-11/eighteenth/supply/tools/g1-plants.py [n...], from the root.
# P8 as first written struck the printed name (a load error, not the arm); it is mended below and was run again: red on (e).
S='/tmp/claude-0/s/061815486171/scratchpad'
MOD='src/data/supplyGoods.js'
sha=lambda p: hashlib.sha256(open(p,'rb').read()).hexdigest()
def run():
    r=subprocess.run(['sh','scripts/gate-tail.sh','-n','400','npx','vitest','run','tests/joins/supplyGoods.test.js'],capture_output=True,text=True,env={**os.environ,'TMPDIR':S})
    fails=sorted(set(re.findall(r'FAIL\s+tests/joins/supplyGoods.test.js > (.+?)(?: > |\n)',r.stdout)))
    m=re.search(r'Tests\s+(.*)',r.stdout)
    return r.returncode, (m.group(1).strip() if m else '?'), fails
def plant(label, old, new, path=MOD):
    before=sha(path); s=open(path).read()
    assert s.count(old)==1, (label, s.count(old))
    open(path,'w').write(s.replace(old,new))
    code,tests,fails=run()
    open(path,'w').write(s)
    print(f'{label}\texit {code}\t{tests}\t{"; ".join(fails)}\trestored sha256 equal: {sha(path)==before}')
P=[
 ('P1 (a,f) a walked name dropped ("Hops")', "hops: good('Hops', 'raw', ['Hops'])", "hops: good('Hops', 'raw', [])"),
 ('P2 (b) one name under two entries ("Tanned leather" also under boots)', "'boots', 'Boots and shoes'", "'boots', 'Boots and shoes', 'Tanned leather'"),
 ('P3 (b) a compound naming no entry', "'Iron + fuel': Object.freeze(['bar_iron', 'fuel'])", "'Iron + fuel': Object.freeze(['bar_iron', 'fuell'])"),
 ('P4 (c) the resolver strikes a plural', "String(name).trim().toLowerCase();", "String(name).trim().toLowerCase().replace(/s$/, '');"),
 ('P5 (c) the resolver strikes a trailing bracket', "String(name).trim().toLowerCase();", "String(name).trim().toLowerCase().replace(/\\s*\\([^)]*\\)$/, '');"),
 ('P6 (d) twins parted ("Milled lumber" its own entry)', "'Milled lumber', ", ""),
 ('P7 (d) two goods made one (tanned leather under raw hides)', "'leather', 'Tanned leather', ", "'leather', "),
 ('P8 (e) a class name written as several goods', "'Luxury goods', ", ""),
 ('P9 (g) a printed name with "and"', "boots: good('Boots',", "boots: good('Boots and shoes',"),
 ('P10 kind outside the five', "hops: good('Hops', 'raw',", "hops: good('Hops', 'carried',"),
 ('P11 (b) an invented name', "'boots', 'Boots and shoes'", "'boots', 'Boots and shoes', 'Leather boots'"),
 ('P12 an entry not frozen', "const good = (name, kind, names) => Object.freeze({ name, kind, names: Object.freeze(names) });", "const good = (name, kind, names) => ({ name, kind, names: Object.freeze(names) });"),
]
which=sys.argv[1:] or None
for i,(l,o,n) in enumerate(P):
    if which and str(i+1) not in which: continue
    if l.startswith('P6'):
        s=open(MOD).read(); before=sha(MOD)
        s2=s.replace("'Milled lumber', ","",1).replace("  sawn_timber:","  milled_lumber: good('Milled lumber', 'worked', ['Milled lumber']),\n  sawn_timber:",1)
        open(MOD,'w').write(s2); code,tests,fails=run(); open(MOD,'w').write(s)
        print(f'{l}\texit {code}\t{tests}\t{"; ".join(fails)}\trestored sha256 equal: {sha(MOD)==before}'); continue
    if l.startswith('P7'):
        s=open(MOD).read(); before=sha(MOD)
        s2=s.replace("'leather', 'Tanned leather', ","'leather', ",1).replace("raw_hides: good('Raw hides', 'raw', [","raw_hides: good('Raw hides', 'raw', ['Tanned leather', ",1)
        open(MOD,'w').write(s2); code,tests,fails=run(); open(MOD,'w').write(s)
        print(f'{l}\texit {code}\t{tests}\t{"; ".join(fails)}\trestored sha256 equal: {sha(MOD)==before}'); continue
    if l.startswith('P8'):
        s=open(MOD).read(); before=sha(MOD)
        s2=s.replace("['Luxury goods', 'luxury'","['luxury'",1).replace("export const SUPPLY_COMPOUND_NAMES = Object.freeze({\n","export const SUPPLY_COMPOUND_NAMES = Object.freeze({\n  'Luxury goods': Object.freeze(['fine_cloth', 'jewellery']),\n",1)
        open(MOD,'w').write(s2); code,tests,fails=run(); open(MOD,'w').write(s)
        print(f'{l}\texit {code}\t{tests}\t{"; ".join(fails)}\trestored sha256 equal: {sha(MOD)==before}'); continue
    plant(l,o,n)
# P13 (h): a file under src imports the table
p='src/data/zzSupplyPlant.js'; open(p,'w').write("import { SUPPLY_GOODS } from './supplyGoods.js';\nexport const X = SUPPLY_GOODS;\n")
code,tests,fails=run(); os.remove(p)
print(f'P13 (h) a file under src imports the table\texit {code}\t{tests}\t{"; ".join(fails)}\tplanted file removed: {not os.path.exists(p)}')
print('module sha256', sha(MOD), 'test sha256', sha('tests/joins/supplyGoods.test.js'))
