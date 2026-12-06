# keep-both for the manifest's rationale hunks: ours' lines, then theirs' lines whose key ours lacks; proven three-way
import json,subprocess,re,sys
p='scripts/mutation-coverage-manifest.json'; theirs_ref=sys.argv[1]
t=open(p).read()
pat=re.compile(r"<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n", re.S)
def keyof(l):
    m=re.match(r'\s*"([^"]+)"\s*:', l); return m.group(1) if m else None
while True:
    m=pat.search(t)
    if not m: break
    ol=[l for l in m.group(1).split('\n') if l.strip()]
    tl=[l for l in m.group(2).split('\n') if l.strip()]
    okeys={keyof(l) for l in ol}
    # ours' keys present anywhere already in file outside the hunk count too
    rest=t[:m.start()]+t[m.end():]
    tl=[l for l in tl if keyof(l) not in okeys and ('"%s":'%keyof(l)) not in rest]
    lines=ol+tl
    lines=[l.rstrip().rstrip(',')+',' for l in lines[:-1]]+[lines[-1].rstrip()] if lines else []
    # the last line keeps its comma if the line after the hunk is another row
    after=t[m.end():].lstrip()
    if lines and not after.startswith('}'): lines[-1]=lines[-1].rstrip(',')+','
    t=t[:m.start()]+''.join(l+'\n' for l in lines)+t[m.end():]
new=json.loads(t)
g=lambda r: json.loads(subprocess.check_output(['git','show',r+':'+p]))
O,T=g('HEAD'),g(theirs_ref)
B=g(subprocess.check_output(['git','merge-base','HEAD',theirs_ref]).decode().strip())
bad=[]
for sec in set(O)|set(T):
    if not isinstance(O.get(sec),dict): continue
    for k in set(O.get(sec,{}))|set(T.get(sec,{})):
        o,th,b=O.get(sec,{}).get(k),T.get(sec,{}).get(k),B.get(sec,{}).get(k)
        want = o if th==b else th if o==b else (o if o==th else 'CONFLICT')
        if want=='CONFLICT' or new.get(sec,{}).get(k)!=want: bad.append((sec,k))
print('three-way bad', bad)
if bad: sys.exit(1)
open(p,'w').write(t)
