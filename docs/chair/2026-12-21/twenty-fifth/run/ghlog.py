# ghlog.py <run id> <job name part> <out file> : saves one job's log of the repository's own checks and prints its failing lines
import json, subprocess, sys, re
R='repos/clausellstokes-lang/settlement-engine'
def api(p): 
    r=subprocess.run(['gh','api',p],capture_output=True,timeout=200)
    if r.returncode: raise SystemExit(r.stderr.decode()[:300])
    return r.stdout.decode('utf-8','replace')
run,part,out=sys.argv[1:4]
jobs=json.loads(api(f'{R}/actions/runs/{run}/jobs?per_page=100'))['jobs']
for j in jobs:
    if part.lower() not in j['name'].lower(): continue
    t=api(f"{R}/actions/jobs/{j['id']}/logs"); t=re.sub(r'\x1b\[[0-9;]*m','',t); t='\n'.join(l[29:] if re.match(r'^\d{4}-\d\d-\d\dT',l) else l for l in t.split('\n'))
    open(out,'w').write(t); print('==',j['name'],j['conclusion'],'steps:',[s['name'] for s in j['steps'] if s['conclusion']=='failure'],len(t.split('\n')),'lines')
