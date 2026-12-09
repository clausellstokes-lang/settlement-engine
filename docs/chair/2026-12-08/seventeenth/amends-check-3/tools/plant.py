#!/usr/bin/env python3
"""AMENDS CHECK 3 (Part A): put one plant into the lane's scratch worktree, run one test file BY
NAME through scripts/gate-tail.sh, take the plant out, and show the file's sha256 equal.

usage: python3 -I plant.py <tree> <label> <test-file> <planted-file> <old> <new> [<old2> <new2> ...]
Each <old> must occur in <planted-file> at least once; every occurrence is replaced.
Prints one line: label, the gate's exit code, the run's counts, the failing tests, the sha256 before
and after. The run's whole tail is kept beside it (<label>.log in $PLANT_LOGS).
"""
import hashlib, os, re, shutil, subprocess, sys

tree, label, test, target = sys.argv[1:5]
pairs = sys.argv[5:]
logs = os.environ.get('PLANT_LOGS', '/tmp')
path = os.path.join(tree, target)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
before = sha(path)
backup = path + '.ac3-backup'
shutil.copyfile(path, backup)
try:
    text = open(path, encoding='utf-8').read()
    for i in range(0, len(pairs), 2):
        old, new = pairs[i], pairs[i + 1]
        if old not in text:
            raise SystemExit(f'{label}: PLANT NOT PLACED, text not found: {old[:80]!r}')
        text = text.replace(old, new)
    open(path, 'w', encoding='utf-8').write(text)
    run = subprocess.run(['sh', 'scripts/gate-tail.sh', '-n', '4000', 'npx', 'vitest', 'run', test],
                         cwd=tree, capture_output=True, text=True, timeout=900)
    out = run.stdout + run.stderr
    open(os.path.join(logs, f'{label}.log'), 'w').write(out)
    plain = re.sub(r'\x1b\[[0-9;]*m', '', out)
    counts = ' '.join(re.findall(r'Tests\s+[^\n]*', plain)[-1:]) or 'no count'
    failing = sorted(set(m[-110:] for m in re.findall(r'FAIL\s+\S+\s+>\s+([^\n]+)', plain)))
    reason = 'EXCLUSION' if 'expectAbsentWithAnchor' in plain else (re.findall(r'(AssertionError[^\n]{0,120}|TypeError[^\n]{0,120}|Error: [^\n]{0,120})', plain)[:1] or '')
finally:
    shutil.copyfile(backup, path)
    os.remove(backup)
after = sha(path)
print(f'{label} | exit {run.returncode} | {counts} | failing: {failing} | why: {reason} | sha256 before {before[:16]} after {after[:16]} {"EQUAL" if before == after else "DIFFERENT"}')
