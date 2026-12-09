#!/usr/bin/env python3
"""plant.py (AMENDS CHECK 1): plant one exact text change in a file of a scratch worktree, and take it out.
  plant.py put  <file> <plant.json> <id>   saves <file>.ac-orig, prints sha256 before, applies the plant (old must occur once)
  plant.py take <file>                     restores <file> from <file>.ac-orig byte for byte, prints sha256 after
plant.json: {"<id>": {"old": "...", "new": "..."}} (kept off the pushed record where RULE 13 asks)."""
import hashlib, json, os, sys
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
cmd, f = sys.argv[1], sys.argv[2]
if cmd == 'put':
    spec = json.load(open(sys.argv[3]))[sys.argv[4]]
    src = open(f, encoding='utf-8').read()
    pairs = spec.get('pairs') or [[spec['old'], spec['new']]]
    for old, new in pairs:
        n = src.count(old)
        if n != 1: sys.exit(f'PLANT REFUSED: old text occurs {n} times in {f}')
        src = src.replace(old, new)
    if os.path.exists(f + '.ac-orig'): sys.exit('PLANT REFUSED: a plant is already in ' + f)
    open(f + '.ac-orig', 'wb').write(open(f, 'rb').read())
    print('sha256 before', sha(f), f)
    open(f, 'w', encoding='utf-8').write(src)
    print('planted', sys.argv[4])
elif cmd == 'take':
    open(f, 'wb').write(open(f + '.ac-orig', 'rb').read()); os.remove(f + '.ac-orig')
    print('sha256 after ', sha(f), f)
