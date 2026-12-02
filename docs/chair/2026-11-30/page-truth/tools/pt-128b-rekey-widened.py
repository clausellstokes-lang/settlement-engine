import json,sys
path=sys.argv[1]; items=json.load(open(sys.argv[2]))['pt']
L=open(path,encoding='utf-8').read().split('\n'); n=0
for it in items:
    hits=[i for i,l in enumerate(L) if l.strip().rstrip(',')=='"%s"'%it['old'] and L[i-3].strip().rstrip(',')=='"%s"'%it['th']]
    if len(hits)!=1: print('MATCHES',len(hits),it['th'],it['old']); continue
    i=hits[0]; ind=L[i][:len(L[i])-len(L[i].lstrip())]
    L[i]=ind+'"%s"'%it['neu']+(',' if L[i].rstrip().endswith(',') else '')
    L[i-1]=ind+json.dumps(it['text'][:120],ensure_ascii=False)+','
    n+=1
open(path,'w',encoding='utf-8').write('\n'.join(L)); print('re-keyed',n)
