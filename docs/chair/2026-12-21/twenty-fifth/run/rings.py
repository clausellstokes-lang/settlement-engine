# rings.py <file written by chunkedges.mjs without pairs> : the rings among the named chunks
import re,sys
sys.setrecursionlimit(5000); E={}
for l in open(sys.argv[1]):
    m=re.match(r'\s+([\w.-]+)>([\w.-]+) \d+$',l)
    if m: E.setdefault(m[1],set()).add(m[2])
idx={};low={};st=[];on=set();out=[];n=[0]
def sc(v):
    idx[v]=low[v]=n[0]; n[0]+=1; st.append(v); on.add(v)
    for w in E.get(v,()):
        if w not in idx: sc(w); low[v]=min(low[v],low[w])
        elif w in on: low[v]=min(low[v],idx[w])
    if low[v]==idx[v]:
        c=[]
        while True:
            w=st.pop(); on.discard(w); c.append(w)
            if w==v: break
        if len(c)>1: out.append(sorted(c))
for v in list(E):
    if v not in idx: sc(v)
print('rings:',out or 'none')
