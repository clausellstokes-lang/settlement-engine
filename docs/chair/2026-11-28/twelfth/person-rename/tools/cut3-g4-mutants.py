import subprocess, sys, os
W = sys.argv[1]
PR = 'src/domain/personRename.js'; NM = 'src/lib/narrativeMutations.js'; FR = 'src/domain/factionRename.js'
T = ['tests/store/personRenameCopyReferences.test.js']
M = [
 ('X3', 'the person-holds guard dropped', PR, "  if (!people.includes(from)) return false;\n", "", T),
 ('X11', 'a reference matched case-blind', NM, "return !referenceFollows ? v : v.trim() === oldName ? newName :", "return !referenceFollows ? v : v.trim().toLowerCase() === oldName.toLowerCase() ? newName :", T),
 ('X12', 'a reference matched untrimmed', NM, "return !referenceFollows ? v : v.trim() === oldName ? newName :", "return !referenceFollows ? v : v === oldName ? newName :", T),
 ('X13', 'a blocked reference home falls to the prose walk', NM, "    if (target && references.has(path)) return !referenceFollows ? v :", "    if (target && references.has(path) && referenceFollows) return !referenceFollows ? v :", T),
 ('X19', 'the holders asked of the COPY', FR, "    referenceFollows: personHoldsNameAlone(namesFrom, oldName),", "    referenceFollows: personHoldsNameAlone(isRecord(copy) ? copy : {}, oldName),", T),
 ('F3a', 'the list loses a name field (via)', FR, "'connectionsMap[].via', ", "", T),
 ('F3b', 'the list gains a field no pass asks', FR, "'frictionPoints[].who']", "'frictionPoints[].who', 'frictionPoints[].what']", T),
 ('G6', 'the guard trims nothing', PR, "  const from = text(oldName); const to = text(newName);\n  if (!from || !to || from === to) return null;\n  const { forms, held } = personShieldsOf(settlement, from, to);", "  const from = String(oldName); const to = String(newName);\n  if (!from || !to || from === to) return null;\n  const { forms, held } = personShieldsOf(settlement, from, to);", ['tests/store/personRenameGuard.test.js']),
]
os.chdir(W)
for (mid, what, f, old, new, tests) in M:
    src = open(f).read()
    if src.count(old) != 1:
        print(f'{mid}\tNOT PLANTED (anchor count {src.count(old)})\t{what}', flush=True); continue
    open(f, 'w').write(src.replace(old, new, 1))
    r = subprocess.run(['npx', 'vitest', 'run', *tests], capture_output=True, text=True)
    open(f, 'w').write(src)
    line = [l for l in (r.stdout + r.stderr).split('\n') if l.strip().startswith('Tests ')]
    print(f'{mid}\t{"RED" if r.returncode else "SURVIVES"}\t{line[-1].strip() if line else "?"}\t{what}', flush=True)
