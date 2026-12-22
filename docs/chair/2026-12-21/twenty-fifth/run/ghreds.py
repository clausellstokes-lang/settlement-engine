# ghreds.py <run id> <out dir> : reads one run of the repository's own checks (GitHub's machines).
# Prints every job's result, then downloads the test reports (every part) and the browser parts' (<out dir>/BROWSER.json) and writes <out dir>/REDS.json
# ({tip, run, filesRun, redFiles, redCases, reds:[{file, case, first}]}), <out dir>/FILES.txt (every test file that ran) and a count by folder.
import json, subprocess, sys, os, zipfile, io, collections
R='repos/clausellstokes-lang/settlement-engine'
def api(path, raw=False):
    p=subprocess.run(['gh','api',path],capture_output=True,timeout=300)
    if p.returncode: raise SystemExit(f'gh {path}: '+p.stderr.decode()[:300])
    return p.stdout if raw else json.loads(p.stdout)
run,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True)
r=api(f'{R}/actions/runs/{run}'); print(r['head_branch'],r['head_sha'][:10],r['status'],r['conclusion'],r['run_started_at'],'->',r['updated_at'])
jobs=[]
for page in (1,2):
    j=api(f'{R}/actions/runs/{run}/jobs?per_page=100&page={page}')['jobs']; jobs+=j
    if len(j)<100: break
for j in sorted(jobs,key=lambda j:j['name']): print(f"  {str(j['conclusion'] or j['status']):10} {j['name']}")
arts={}
for a in api(f'{R}/actions/runs/{run}/artifacts?per_page=100')['artifacts']: arts[a['name']]=a['id']
reds=[]; files=set(); n=0
for name,i in sorted(arts.items()):
    if not name.startswith('test-ratchet-shard-'): continue
    z=zipfile.ZipFile(io.BytesIO(api(f'{R}/actions/artifacts/{i}/zip',raw=True)))
    for f in z.namelist():
        if not f.endswith('.json'): continue
        try: rep=json.loads(z.read(f))
        except Exception as e: print('  unread',name,f,e); continue
        if 'testResults' not in rep: continue
        for t in rep['testResults']:
            p=t['name']; p=p[p.index('/tests/')+1:] if '/tests/' in p else p
            files.add(p); bad=[a for a in t.get('assertionResults',[]) if a['status']=='failed']
            n+=len(t.get('assertionResults',[]))
            if t.get('status')=='failed' and not bad: reds.append({'file':p,'case':'(the file itself)','first':(t.get('message') or '')[:400]})
            for a in bad: reds.append({'file':p,'case':a['fullName'],'first':((a.get('failureMessages') or [''])[0])[:400]})
# the browser cases: each part hands up Playwright's own report
b=[]; bn=0; bs=collections.Counter()
def specs(x):
    yield from x.get('specs',[])
    for y in x.get('suites',[]): yield from specs(y)
for name,i in sorted(arts.items()):
    if not name.startswith('e2e-part-'): continue
    z=zipfile.ZipFile(io.BytesIO(api(f'{R}/actions/artifacts/{i}/zip',raw=True)))
    for f in z.namelist():
        if not f.endswith('.json'): continue
        try: rep=json.loads(z.read(f))
        except Exception as e: print('  unread',name,f,e); continue
        for x in specs(rep):
            for t in x.get('tests',[]):
                bn+=1; bs[t.get('status')]+=1
                if t.get('status')!='unexpected': continue
                m=[((q.get('error') or {}).get('message') or '') for q in t.get('results',[])]
                b.append({'file':'e2e/'+x.get('file','').replace('e2e/',''),'case':x.get('title',''),'project':t.get('projectName',''),'line':x.get('line'),'first':(m or [''])[0][:600]})
json.dump({'tip':r['head_sha'],'run':int(run),'casesRun':bn,'by':dict(bs),'reds':sorted(b,key=lambda x:(x['file'],x['line'] or 0))},open(os.path.join(out,'BROWSER.json'),'w'),indent=1)
if bn: print('browser cases',bn,dict(bs),'red files',len({x['file'] for x in b}))
d={'tip':r['head_sha'],'run':int(run),'filesRun':len(files),'casesRun':n,'redFiles':len({x['file'] for x in reds}),'redCases':len(reds),'reds':sorted(reds,key=lambda x:(x['file'],x['case']))}
json.dump(d,open(os.path.join(out,'REDS.json'),'w'),indent=1)
open(os.path.join(out,'FILES.txt'),'w').write('\n'.join(sorted(files))+'\n') # every test file that ran to its end
print({k:d[k] for k in ('filesRun','casesRun','redFiles','redCases')}, 'others:',[a for a in arts if not a.startswith(('test-ratchet-shard-','e2e-part-'))])
c=collections.Counter('/'.join(x['file'].split('/')[:2]) for x in reds)
print('  '+', '.join(f'{k} {v}' for k,v in c.most_common()))
