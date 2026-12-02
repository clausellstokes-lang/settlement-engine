import json,sys,re
root=sys.argv[1]; rk=json.load(open(sys.argv[2]))
def rekey(path, items):
    s=open(path,encoding='utf-8').read(); n=0
    for it in items:
        # a row: ["<thing>","<reason>","<text120>","<hash>"] ; match by thing + old hash, inside this file's block
        pat=re.compile(r'\["%s","([^"]*)","((?:[^"\\]|\\.)*)","%s"\]'%(re.escape(it['th']),it['old']))
        m=list(pat.finditer(s))
        if len(m)!=1: continue
        new='["%s",%s,%s,"%s"]'%(it['th'],json.dumps(m[0].group(1)),json.dumps(it['text'][:120],ensure_ascii=False),it['neu'])
        s=s[:m[0].start()]+new+s[m[0].end():]; it['done']=path; n+=1
    open(path,'w',encoding='utf-8').write(s); return n
pt=rk['pt']; pc=rk['pc']
a=rekey(f'{root}/tests/lint/presumedThings.register.json',pt)
b=rekey(f'{root}/tests/lint/presumedThings.widened.register.json',[i for i in pt if 'done' not in i])
c=rekey(f'{root}/tests/lint/presumptionClasses.register.json',pc)
print('presumedThings main',a,'widened',b,'presumptionClasses',c)
for i in pt+pc:
    if 'done' not in i: print('NOT FOUND',i['th'],i['old'])
