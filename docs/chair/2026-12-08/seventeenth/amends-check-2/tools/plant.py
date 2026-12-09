# plant.py: AMENDS CHECK 2. Apply one named plant from a JSON file of plants to a worktree. A plant is
# {file, old, new} or {file, edits: [[old, new], ...]}; each old text must occur exactly once (checked before any write).
# Restoring is the caller's (a byte copy taken before), shown by sha256.
#   python3 -I plant.py apply <worktree> <plants.json> <name>
import json, sys
_, cmd, w, pf, name = sys.argv
p = json.load(open(pf))[name]
path = w + '/' + p['file']
s = open(path, encoding='utf-8').read()
edits = p.get('edits') or [[p['old'], p['new']]]
for old, new in edits:
    if s.count(old) != 1:
        sys.exit('old text occurs %d times: %r' % (s.count(old), old[:60]))
    s = s.replace(old, new)
open(path, 'w', encoding='utf-8').write(s)
