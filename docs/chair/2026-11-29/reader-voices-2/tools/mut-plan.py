#!/usr/bin/env python3
"""READER VOICES 2 scratch: python3 -I mut-plan.py <name> [<name> ...] : for each named mutant of mutants.py, a hard-linked copy of
the exported d9fcec972 tree with the one file mutated (trees/m_<name>), then ONE plans bundle holding d9fcec972 and every copy
(out/plans.mut.bundle.mjs), so a surviving mutant can be shown to move the plan or not (equivalent on the corpora or not)."""
import os, re, shutil, subprocess, sys
import os as _os
T = '/home/user/rv2/trees'; BASE = _os.environ.get('RV2_BASE', 'd9fcec972')
src = open('/home/user/rv2/tools/mutants.py').read().split('\ndef sh(')[0]
ns = {}; exec(src, ns)
table = {m[0]: m for m in ns['MUTANTS']}
keys = []
for name in sys.argv[1:]:
    _, path, old, new = table[name]
    key = 'm_' + re.sub(r'[^A-Za-z0-9]', '_', name)
    dst = os.path.join(T, key)
    if os.path.exists(dst): shutil.rmtree(dst)
    subprocess.run(['cp', '-al', os.path.join(T, BASE), dst], check=True)
    f = os.path.join(dst, path)
    text = open(f).read(); assert text.count(old) == 1, (name, text.count(old))
    os.unlink(f); open(f, 'w').write(text.replace(old, new))
    assert open(os.path.join(T, BASE, path)).read().count(old) == 1, 'the base tree was touched'
    keys.append(key)
subprocess.run(['node', 'gen-plans-entry.mjs', '/home/user/rv2/tools/plans.mut.entry.jsx', BASE, BASE] + keys, cwd='/home/user/rv2/tools', check=True)
r = subprocess.run(['node', 'build.mjs', 'plans.mut.entry.jsx', '/home/user/rv2/out/plans.mut.bundle.mjs'], cwd='/home/user/rv2/tools')
print('bundle exit', r.returncode, keys)
sys.exit(r.returncode)
