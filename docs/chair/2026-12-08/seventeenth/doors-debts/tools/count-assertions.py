#!/usr/bin/env python3
"""count-assertions.py — DOORS 18's measure for Part 2: runs one test file with an afterEach
appended that records, per test, its name and vitest's own assertionCalls; prints the count of
tests and the total of assertions made; restores the file byte for byte (sha256 checked).
Run from the repository root:
  python3 docs/chair/2026-12-08/seventeenth/doors-debts/tools/count-assertions.py tests/store/customContentDrawRuntime.test.js
"""
import hashlib, json, os, subprocess, sys, tempfile
path = sys.argv[1]
orig = open(path, 'rb').read()
before = hashlib.sha256(orig).hexdigest()
fd, log = tempfile.mkstemp(suffix='.jsonl'); os.close(fd)
probe = ("\nafterEach(() => { const s = expect.getState(); require('node:fs').appendFileSync("
         + json.dumps(log) + ", JSON.stringify({ name: s.currentTestName, n: s.assertionCalls }) + '\\n'); });\n")
open(path, 'wb').write(orig + probe.encode())
try:
    r = subprocess.run(['npx', 'vitest', 'run', path], capture_output=True, text=True)
finally:
    open(path, 'wb').write(orig)
after = hashlib.sha256(open(path, 'rb').read()).hexdigest()
rows = [json.loads(l) for l in open(log)]
os.unlink(log)
tail = [l for l in (r.stdout + r.stderr).splitlines() if 'Tests ' in l]
print(f'{path}: vitest exit {r.returncode}; {tail[-1].strip() if tail else "?"}')
groups = {}
for row in rows:
    key = 'closed' if ' closed: ' in row['name'] else 'opened' if ' opened: ' in row['name'] else 'other'
    g = groups.setdefault(key, [0, 0]); g[0] += 1; g[1] += row['n']
for k, (t, n) in groups.items():
    print(f'  {k}: {t} test(s), {n} assertion(s)')
print(f'  total: {len(rows)} test(s), {sum(r["n"] for r in rows)} assertion(s)')
print(f'  restored: sha256 {"EQUAL" if before == after else "DIFFERENT!"} {after}')
