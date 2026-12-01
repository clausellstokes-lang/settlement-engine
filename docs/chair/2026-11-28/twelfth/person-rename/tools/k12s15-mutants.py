# PERSON-RENAME 3 (point 124d, K12-S15 with K12-S14): the mutants of the final pass, each planted alone in a scratch worktree of the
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
M = [
 ('R9 "nothing moved" asks the settlement only (a daily-life-only move dropped)', [(NM, "  const same = JSON.stringify(settlement) === JSON.stringify(aiData.aiSettlement) && JSON.stringify(daily) === JSON.stringify(aiData.aiDailyLife);", "  const same = JSON.stringify(settlement) === JSON.stringify(aiData.aiSettlement);")]),
 ('R15 names-before restores every new-name leaf, whatever the copy holds there', [(PR, "    if (typeof r === 'string') return r.trim() === to && typeof c === 'string' && c.trim() === from ? c : r;", "    if (typeof r === 'string') return r.trim() === to ? from : r;")]),
 ('R19 the cascade on the copy takes its shields from the copy itself (namesFrom not handed)', [(FR, "    cascade: (c) => applyNpcRenameToSettlement(c, oldName, newName, namesFrom),", "    cascade: (c) => applyNpcRenameToSettlement(c, oldName, newName),")]),
 ('M15-a the shields read by PLACE again (F2: 4b14c3c7b\'s walk)', [(PR, "      return r.map((x) => { const k = idOf(x); return k ? back(x, (pool.get(k) || []).shift()) : x; });", "      return r.map((x, i) => back(x, Array.isArray(c) ? c[i] : undefined));")]),
 ('M15-b a name reference walked as prose (4b14c3c7b\'s rule)', [(NM, REFLEAF, "    if (target && references.has(path) && v.trim() === oldName) return referenceFollows ? newName : v;")]),
 ('M15-c an entry with no id read from the copy by place', [(PR, "      return r.map((x) => { const k = idOf(x); return k ? back(x, (pool.get(k) || []).shift()) : x; });", "      return r.map((x, i) => { const k = idOf(x); return k ? back(x, (pool.get(k) || []).shift()) : back(x, Array.isArray(c) ? c[i] : undefined); });")]),
 ('M14-a (re-matched) the name reference never follows', [(FR, FOLLOWS, "    referenceFollows: false,")]),
 ('M14-b (re-matched) follows whoever else held the name', [(FR, FOLLOWS, "    referenceFollows: true,")]),
 ('M14-c `via` not in the list', [(FR, LIST, "export const PERSON_COPY_NAME_REFERENCES = Object.freeze(new Set(['connectionsMap[].from', 'connectionsMap[].to', 'frictionPoints[].who']));")]),
 ('M14-d `who` not in the list', [(FR, LIST, "export const PERSON_COPY_NAME_REFERENCES = Object.freeze(new Set(['connectionsMap[].from', 'connectionsMap[].to', 'connectionsMap[].via']));")]),
 ('M14-e another PERSON of the exact name counted as a holder (twins block)', [(PR, "  if (!people.includes(from)) return false;", "  if (people.filter((n) => n === from).length !== 1) return false;")]),
 ('M14-f the services not counted', [(PR, ALONE, "  return ![...otherNamesOf({ ...rec, npcs: [] }), text(rec.name)].includes(from);")]),
 ('M14-g the town not counted', [(PR, ALONE, "  return ![...otherNamesOf({ ...rec, npcs: [] }), ...services].includes(from);")]),
 ('M14-h powers, houses and quarters not counted', [(PR, ALONE, "  return ![...services, text(rec.name)].includes(from);")]),
 ('M14-i (re-matched) asked of the record as handed (renamed)', [(FR, FOLLOWS, "    referenceFollows: personHoldsNameAlone(record, oldName),")]),
 ('S9-f2 (re-matched) the equality guard dropped', [(NM, LEAF, "    return (target && home(path)) || !sentence ? v : String(sentence(v));")]),
 ('S9-f (re-matched) every list entry `name` equal to the old name moves', [(NM, LEAF, "    return v.trim() === oldName ? (target && /\\[\\]\\.name$/.test(path) ? newName : v) : (target && home(path)) || !sentence ? v : String(sentence(v));")]),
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
