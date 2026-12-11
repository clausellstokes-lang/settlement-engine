import json,sys,collections
D='/tmp/claude-0/s/973094310580/scratchpad/census/'
def census(t):
    d=json.load(open(D+f'census-{t}.json'))
    by=collections.Counter(); 
    for k,v in d.items(): by[k.split('|')[1]]+=len(v['squeezed'])
    return d,by
for t in ['e32398b093','22a928ca02','7565206352']:
    try: d,by=census(t); print('census',t,dict(by),'rows',len(d))
    except Exception as e: print('census',t,'missing',e)
try:
    a,_=census('22a928ca02'); b,_=census('7565206352')
    diff=[(k,a[k]['pages'],b[k]['pages']) for k in a if a[k]['pages']!=b[k]['pages']]
    print('pages differ pdf-foot tip -> joined:', len(diff), 'of', len(a), diff[:12])
    c,_=census('e32398b093'); dd=[(k,c[k]['pages'],a[k]['pages']) for k in a if a[k]['pages']!=c[k]['pages']]
    print('pages differ e32398 -> pdf-foot tip:', len(dd), dd[:12])
except Exception as e: print(e)
def rm(t): return json.load(open(D+f'readermap-{t}.json'))
try:
    m={t:rm(t) for t in ['149fd6dd72','cc6c21e82b','7565206352']}
    def cnt(x,y): return sum(1 for s in m[x] for w in m[x][s] if m[y][s].get(w)!=m[x][s][w]), sum(len(v) for v in m[x].values())
    print('readermap 149fd6dd72 -> cc6c21e82b (pdf-foot):', cnt('149fd6dd72','cc6c21e82b'))
    print('readermap cc6c21e82b -> 7565206352 (price-names, log-mask):', cnt('cc6c21e82b','7565206352'))
    moved=[(s,w) for s in m['cc6c21e82b'] for w in m['cc6c21e82b'][s] if m['7565206352'][s].get(w)!=m['cc6c21e82b'][s][w]]
    print(collections.Counter(w for s,w in moved))
except Exception as e: print('readermap', e)
