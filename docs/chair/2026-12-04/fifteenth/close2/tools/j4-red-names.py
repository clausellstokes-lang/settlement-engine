import json,sys
d=json.load(open(sys.argv[1]))
print('tests', d['numTotalTests'], 'passed', d['numPassedTests'], 'failed', d['numFailedTests'], 'files failed', d['numFailedTestSuites'])
for f in d['testResults']:
    bad=[a['fullName'] for a in f['assertionResults'] if a['status']=='failed']
    if f['status']=='failed': print(f['name'].split('/g/')[-1], len(bad), (f.get('message') or '')[:120].replace('\n',' '))
    for b in bad: print('   -', b[:150])
