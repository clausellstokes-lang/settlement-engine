# PERSON-RENAME 3 (point 124d, K12-S14): the mutants of the name-reference rule, each planted alone in a scratch worktree of the
# cure; and the K12-S13 guard's line, which this ruling changed, again. Stage 1: the near files; a survivor meets the bar on the
# server-built copies (stage 2). usage: python3 k12s14-mutants.py <worktree> <out file>
import subprocess, sys
W = sys.argv[1]
FR = f'{W}/src/domain/factionRename.js'; PR = f'{W}/src/domain/personRename.js'; NM = f'{W}/src/lib/narrativeMutations.js'; AI = f'{W}/src/store/aiSlice.js'
PROSE = "    if (typeof v === 'string') return v.trim() === oldName ? (target && reference(path) ? newName : v) : (target && home(path)) || !sentence ? v : String(sentence(v));"
REF = "    reference: personHoldsNameAlone(namesFrom, oldName) ? (path) => PERSON_COPY_NAME_REFERENCES.has(path) : () => false,"
LIST = "export const PERSON_COPY_NAME_REFERENCES = Object.freeze(new Set(['connectionsMap[].from', 'connectionsMap[].to', 'connectionsMap[].via', 'frictionPoints[].who']));"
M = [
 ('M14-a the name reference never followed (5f510d6e7\'s guard)', [(FR, REF, "    reference: () => false,")]),
 ('M14-b followed whether or not the old name was his alone', [(FR, REF, "    reference: (path) => PERSON_COPY_NAME_REFERENCES.has(path),")]),
 ('M14-c `via` not in the list', [(FR, LIST, "export const PERSON_COPY_NAME_REFERENCES = Object.freeze(new Set(['connectionsMap[].from', 'connectionsMap[].to', 'frictionPoints[].who']));")]),
 ('M14-d `who` not in the list', [(FR, LIST, "export const PERSON_COPY_NAME_REFERENCES = Object.freeze(new Set(['connectionsMap[].from', 'connectionsMap[].to', 'connectionsMap[].via']));")]),
 ('M14-e another PERSON of the exact name counted as a holder (twins block: 2a3def61b\'s rule)', [(PR, "  if (!people.includes(from)) return false;", "  if (people.filter((n) => n === from).length !== 1) return false;")]),
 ('M14-f the services not counted', [(PR, "  return ![...otherNamesOf({ ...rec, npcs: [] }), ...services, text(rec.name)].includes(from);", "  return ![...otherNamesOf({ ...rec, npcs: [] }), text(rec.name)].includes(from);")]),
 ('M14-g the town not counted', [(PR, "  return ![...otherNamesOf({ ...rec, npcs: [] }), ...services, text(rec.name)].includes(from);", "  return ![...otherNamesOf({ ...rec, npcs: [] }), ...services].includes(from);")]),
 ('M14-h powers, houses and quarters not counted', [(PR, "  return ![...otherNamesOf({ ...rec, npcs: [] }), ...services, text(rec.name)].includes(from);", "  return ![...services, text(rec.name)].includes(from);")]),
 ('M14-i asked of the record as handed (renamed), not as it stood before', [(FR, REF, "    reference: personHoldsNameAlone(record, oldName) ? (path) => PERSON_COPY_NAME_REFERENCES.has(path) : () => false,")]),
 ('S9-f2 again (the equality guard dropped: a leaf that IS the old name takes the no-id rule)', [(NM, PROSE, "    if (typeof v === 'string') return (target && home(path)) || !sentence ? v : String(sentence(v));")]),
 ('S9-f again (every list entry `name` equal to the old name moves)', [(NM, PROSE, "    if (typeof v === 'string') return v.trim() === oldName ? (target && (reference(path) || /\\[\\]\\.name$/.test(path)) ? newName : v) : (target && home(path)) || !sentence ? v : String(sentence(v));")]),
]
near = ['tests/store/personRenameAiCopyHomes.test.js', 'tests/store/personRenameAiCopy.test.js', 'tests/store/aiCopyRenamesInOrder.test.js', 'tests/lib/narrativeMutations.test.js']
bar = ['tests/store/personRenameAiCopyServerBar.test.js']
SRC = ['src/domain/factionRename.js', 'src/domain/personRename.js', 'src/lib/narrativeMutations.js', 'src/store/aiSlice.js']
def restore(): subprocess.run(['git', 'checkout', '--', *SRC], cwd=W, check=True)
def run(tests):
    r = subprocess.run(['npx', 'vitest', 'run', '--maxWorkers=2', *tests], cwd=W, capture_output=True, text=True)
    log = r.stdout + r.stderr
    fails = [l.strip() for l in log.splitlines() if l.strip().startswith('×')]
    summ = [l.strip() for l in log.splitlines() if l.strip().startswith('Tests ')]
    return r.returncode, summ, fails
out = open(sys.argv[2], 'w')
restore(); rc, summ, fails = run(near); out.write(f'## BASE (no mutant), the near files: exit {rc}; {summ}\n' + ''.join(f'  {x}\n' for x in fails[:8])); out.flush()
for name, edits in M:
    ok = True
    for f, old, new in edits:
        src = open(f).read()
        if src.count(old) != 1: out.write(f'## {name}: NOT PLANTED (the text occurs {src.count(old)} times)\n'); ok = False; break
        open(f, 'w').write(src.replace(old, new))
    if ok:
        rc, summ, fails = run(near)
        if rc == 0:
            rc2, summ2, fails2 = run(bar)
            out.write(f'## {name}: the near files exit 0 {summ}; THE BAR: exit {rc2}; {summ2}\n' + ''.join(f'  {x[:200]}\n' for x in fails2[:6]))
        else:
            out.write(f'## {name}: RED, exit {rc}; {summ}\n' + ''.join(f'  {x[:200]}\n' for x in fails[:8]))
    out.flush(); restore()
r = subprocess.run(['git', 'status', '--short'], cwd=W, capture_output=True, text=True); out.write('restored; git status of the scratch worktree: ' + (r.stdout.strip() or 'clean') + '\n')
