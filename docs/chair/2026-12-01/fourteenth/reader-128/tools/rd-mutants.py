#!/usr/bin/env python3
"""READER 128: rd-mutants.py <scratch archive root> <mutants.json> <out.tsv> [ids...]

Each mutant: {"id", "rule", "file", "old", "new", "tests": [...]}. For each: the file is read from the archive, `old` must
occur EXACTLY ONCE (else the mutant is reported NOT-APPLIED and nothing runs), it is replaced by `new`, the named test files
run through scripts/gate-tail.sh (never a whole suite), the file is restored from the pristine copy taken before, and the
restore is compared byte for byte. A mutant is KILLED when the run exits non-zero with at least one failed test; SURVIVED
when it exits 0. The TSV row: id, rule, verdict, exit, the runner's "Tests" line, the first failing test's title.
"""
import json, os, re, shutil, subprocess, sys, filecmp

root, spec, out = sys.argv[1], sys.argv[2], sys.argv[3]
only = set(sys.argv[4:])
muts = json.load(open(spec))
rows = []
for m in muts:
    if only and m['id'] not in only:
        continue
    path = os.path.join(root, m['file'])
    pristine = path + '.reader128.pristine'
    shutil.copyfile(path, pristine)
    src = open(path, encoding='utf8').read()
    n = src.count(m['old'])
    if n != 1:
        rows.append([m['id'], m['rule'], f'NOT-APPLIED (old occurs {n}x)', '', '', ''])
        os.remove(pristine)
        continue
    open(path, 'w', encoding='utf8').write(src.replace(m['old'], m['new'], 1))
    try:
        p = subprocess.run(['sh', 'scripts/gate-tail.sh', '-n', '400', 'npx', 'vitest', 'run', *m['tests']], cwd=root,
                           capture_output=True, text=True, timeout=1500)
        text = p.stdout + p.stderr
        code = p.returncode
    except subprocess.TimeoutExpired:
        text, code = 'TIMEOUT', 124
    finally:
        shutil.copyfile(pristine, path)
        same = filecmp.cmp(pristine, path, shallow=False)
        os.remove(pristine)
    tests = (re.findall(r'^\s*Tests\s+(.*)$', text, re.M) or [''])[-1].strip()
    fail = (re.findall(r'FAIL\s+(\S+ > .*)$', text, re.M) or [''])[0][:160]
    verdict = 'KILLED' if code != 0 and 'failed' in tests else ('SURVIVED' if code == 0 else f'ERROR({code})')
    rows.append([m['id'], m['rule'], verdict + ('' if same else ' (RESTORE MISMATCH)'), str(code), tests, fail])
    print('\t'.join(rows[-1]), flush=True)
with open(out, 'a', encoding='utf8') as f:
    for r in rows:
        f.write('\t'.join(r) + '\n')
