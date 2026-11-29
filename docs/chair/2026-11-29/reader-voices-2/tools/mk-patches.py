#!/usr/bin/env python3
"""READER VOICES 2 scratch: python3 -I mk-patches.py <out dir> : every mutant of mutants.py as a patch against the HEAD of my
scratch worktree /home/user/wt/mut (it must be clean): NN-<name>.patch by the list's order; each is checked with
`git apply --check` after the tree is restored. A mutant whose text no longer occurs once is reported, never written."""
import os, re, subprocess, sys
WT = '/home/user/wt/mut'; OUT = sys.argv[1]
ns = {}; exec(open('/home/user/rv2/tools/mutants.py').read().split('\ndef sh(')[0], ns)
def sh(cmd): return subprocess.run(cmd, shell=True, cwd=WT, capture_output=True, text=True)
assert sh('git status --porcelain --untracked-files=no').stdout.strip() == '', 'the scratch worktree is not clean'
head = sh('git rev-parse --short=9 HEAD').stdout.strip()
os.makedirs(OUT, exist_ok=True)
ok = bad = 0
for i, (name, path, old, new) in enumerate(ns['MUTANTS'], 1):
    f = os.path.join(WT, path); src = open(f).read()
    if src.count(old) != 1:
        print(f'{i:02d} {name}: NOT WRITTEN, the text occurs {src.count(old)} times in {path} at {head}'); bad += 1; continue
    open(f, 'w').write(src.replace(old, new))
    diff = sh(f'git diff -- {path}').stdout
    sh(f'git checkout -- {path}')
    out = os.path.join(OUT, f'{i:02d}-{re.sub(r"[^A-Za-z0-9._-]", "-", name)}.patch')
    open(out, 'w').write(diff)
    chk = sh(f'git apply --check {out}')
    assert chk.returncode == 0, (name, chk.stderr)
    ok += 1
assert sh('git status --porcelain --untracked-files=no').stdout.strip() == '', 'not restored'
print(f'{ok} patches against {head} in {OUT}; {bad} not written')
