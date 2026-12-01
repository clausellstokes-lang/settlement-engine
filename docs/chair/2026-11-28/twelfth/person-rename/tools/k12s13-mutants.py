# PERSON-RENAME 3 (point 124d, K12-S13): the mutants of the new pass, each planted alone in a scratch worktree of the cure.
# READER 124d's survivors on 83a2faaa2 (S9-c, S9-d, S9-f, S11-M4, N9b) re-matched to the new text (their lines are gone: each is
# planted as the same fault in the new pass), the record's N21 and N9 against the copy, and this seat's own (O1-O6).
# Stage 1: the near files (fast); a mutant that survives stage 1 meets the bar on the 263 (stage 2) before it is called a survivor.
# usage: python3 k12s13-mutants.py <worktree> <out file>
import subprocess, sys
W = sys.argv[1]
FR = f'{W}/src/domain/factionRename.js'; PR = f'{W}/src/domain/personRename.js'; NM = f'{W}/src/lib/narrativeMutations.js'; AI = f'{W}/src/store/aiSlice.js'
PROSE = "    if (typeof v === 'string') return (target && home(path)) || v.trim() === oldName || !sentence ? v : String(sentence(v));"
M = [
 ('S9-f (re-matched) every list entry\'s `name` equal to the old name moves in the copy (the old key pass)', [(NM, PROSE, "    if (typeof v === 'string') return v.trim() === oldName ? (/\\[\\]\\.name$/.test(path) ? newName : v) : (target && home(path)) || !sentence ? v : String(sentence(v));")]),
 ('S9-f2 a leaf that IS the old name takes the no-id rule (the equality guard dropped)', [(NM, PROSE, "    if (typeof v === 'string') return (target && home(path)) || !sentence ? v : String(sentence(v));")]),
 ('S9-d (re-matched) a new blob is returned where nothing moved', [(NM, "  return same ? aiData : { ...aiData, aiSettlement: settlement, aiDailyLife: daily };", "  return { ...aiData, aiSettlement: settlement, aiDailyLife: daily };")]),
 ('S9-c (re-matched) the cascade\'s homes take the no-id rule again', [(NM, PROSE, "    if (typeof v === 'string') return v.trim() === oldName || !sentence ? v : String(sentence(v));")]),
 ('S11-M4 (re-matched) the prominent tie takes the keyed rule (N21, the record\'s, against the copy)', [(FR, "    rewriteSentences(prominent, PERSON_SENTENCE_HOMES.prominentRelationship, 'prominentRelationship', settlement, 'prominentRelationship'); // the town's ledger (phrasing is editable)", "    rewriteSentences(prominent, PERSON_SENTENCE_HOMES.prominentRelationship, 'prominentRelationship', settlement, 'prominentRelationship', () => edgeRule || sentence);")]),
 ('N9b the keyed goal\'s rule with no later mention (unchanged code; no born goal holds a later mention)', [(FR, "  const keyedGoal = withLaterMentions(personBareNameRewrite(isRecord(namesFrom) ? namesFrom : settlement, oldName, newName), isRecord(namesFrom) ? namesFrom : settlement, oldName, newName);", "  const keyedGoal = personBareNameRewrite(isRecord(namesFrom) ? namesFrom : settlement, oldName, newName);")]),
 ('O1 the shields from the record as handed (renamed already), not as it stood before', [(FR, "  const before = personNamesBefore(record, copy, oldName, newName);", "  const before = record;")]),
 ('O2 a token moves by its shown name, not by its id', [(NM, "    const said = mode === 'entity' && ids.includes(id) ?", "    const said = mode === 'entity' && shown.trim() === oldName ?")]),
 ('O3 the copy\'s own prose takes no rule', [(NM, "    return give(prose(out, '', target && !Array.isArray(out)));", "    return give(out);")]),
 ('O4 the record\'s cascade is not run on the copy (the copy\'s homes by the no-id rule alone)', [(NM, "    if (target && !Array.isArray(out)) cascade(out);", "")]),
 ('O5 the edit ledgers are no home (the DM\'s ledger value takes the no-id rule)', [(FR, "    home: (path) => PERSON_COPY_HOMES.has(path) || /(?:^|[.\\]])_userEdits(?:[.[]|$)/.test(path),", "    home: (path) => PERSON_COPY_HOMES.has(path),")]),
 ('O6 the copy\'s no-id rule has no later mention (the record\'s has)', [(FR, "    sentence: withLaterMentions(personNameRewrite(namesFrom, oldName, newName), namesFrom, oldName, newName),", "    sentence: personNameRewrite(namesFrom, oldName, newName),")]),
]
near = ['tests/store/personRenameAiCopyHomes.test.js', 'tests/store/personRenameAiCopy.test.js', 'tests/store/aiCopyRenamesInOrder.test.js', 'tests/lib/narrativeMutations.test.js', 'tests/store/personRenameHeldForms.test.js', 'tests/domain/personRenameReachesSentences.test.js']
bar = ['tests/store/personRenameAiCopyBar.test.js']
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
