# PERSON-RENAME 3 (point 124d, K12-S17): the mutants of the final pass, each planted alone in a scratch worktree of the
# cure: READER 124d's (fourth seat) holes R9, R15, R19; the new code (the shields by id; a name reference never prose); K12-S14's
# mutants re-matched to the new text; the K12-S13 guard's line again. Stage 1: the near files; a survivor meets the two bars.
# usage: python3 k12s15-mutants.py <worktree> <out file>
import subprocess, sys
W = sys.argv[1]
FR = f'{W}/src/domain/factionRename.js'; PR = f'{W}/src/domain/personRename.js'; NM = f'{W}/src/lib/narrativeMutations.js'; AI = f'{W}/src/store/aiSlice.js'
LEAF = "    return v.trim() === oldName || (target && home(path)) || !sentence ? v : String(sentence(v));"
REFLEAF = "    if (target && references.has(path)) return referenceFollows && v.trim() === oldName ? newName : v; // a name, never a sentence"
FOLLOWS = "    referenceFollows: personHoldsNameAlone(namesFrom, oldName),"
LIST = "export const PERSON_COPY_NAME_REFERENCES = Object.freeze(new Set(['connectionsMap[].from', 'connectionsMap[].to', 'connectionsMap[].via', 'frictionPoints[].who']));"
ALONE = "  return ![...otherNamesOf({ ...rec, npcs: [] }), ...services, text(rec.name)].includes(from);"
REF = '    if (target && references.has(path)) return !referenceFollows ? v : v.trim() === oldName ? newName : keyed && !(newName.includes(oldName) && v.includes(newName)) ? String(keyed(v)) : v;'
M = [
 ('M17-a a two-party reference never follows (a9652ae56\'s rule)', [(NM, REF, "    if (target && references.has(path)) return !referenceFollows ? v : v.trim() === oldName ? newName : v;")]),
 ('M17-b the doubling guard dropped', [(NM, REF, "    if (target && references.has(path)) return !referenceFollows ? v : v.trim() === oldName ? newName : keyed ? String(keyed(v)) : v;")]),
 ('M17-c a two-party reference takes the no-id rule (null after a drop to a namesake\'s base)', [(NM, REF, "    if (target && references.has(path)) return !referenceFollows ? v : v.trim() === oldName ? newName : sentence && !(newName.includes(oldName) && v.includes(newName)) ? String(sentence(v)) : v;")]),
 ('M17-d a two-party reference follows whoever else held the name', [(NM, REF, "    if (target && references.has(path)) return v.trim() === oldName ? (referenceFollows ? newName : v) : keyed && !(newName.includes(oldName) && v.includes(newName)) ? String(keyed(v)) : v;")]),
]
near = ['tests/store/personRenameAiCopyHomes.test.js', 'tests/store/personRenameAiCopy.test.js', 'tests/store/aiCopyRenamesInOrder.test.js', 'tests/lib/narrativeMutations.test.js']
bar = ['tests/store/personRenameAiCopyServerBar.test.js', 'tests/store/personRenameAiCopyBar.test.js']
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
