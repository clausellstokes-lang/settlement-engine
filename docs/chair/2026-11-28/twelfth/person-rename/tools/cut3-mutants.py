# PERSON-RENAME 4, CUT-3 mutants: each planted alone in the scratch worktree, the near tests run, the file restored.
import subprocess, sys, os
W = sys.argv[1]
T_RENAME = ['tests/store/personRenameGuard.test.js']
T_LINE = ['tests/components/personRenameRefusalLine.test.jsx']
T_NAMING = ['tests/components/personNamingRefusal.test.jsx']
T_ADD = ['tests/store/addDecreeIntent.test.js', 'tests/components/editShellPlusDoor.test.jsx']
T_EDIT = ['tests/store/editSlice.test.js', 'tests/components/cardEditorDialog.test.jsx']
PR = 'src/domain/personRename.js'; FR = 'src/domain/factionRename.js'; SRH = 'src/store/settlementRenameHelpers.js'
ES = 'src/store/editSlice.js'; NG = 'src/components/edit/personNameRefusal.js'; EC = 'src/components/settlement/EventComposer.jsx'
EMS = 'src/components/edit/EditModeShell.jsx'; NTL = 'src/components/edit/personNameRefusal.js'; HL = 'src/components/settlements/helpers.js'
CED = 'src/components/edit/CardEditorDialog.jsx'
M = [
 ('G1', 'the store asks no guard (the cascade called raw)', FR, "  return refused ? { changed: false, touched: [], refused } : applyNpcRenameToSettlement(settlement, oldName, newName);", "  return applyNpcRenameToSettlement(settlement, oldName, newName);", T_RENAME),
 ('G2', 'the store drops the refusal it was handed (says nothing)', SRH, "  if (refused) return { refused };", "", T_RENAME + T_EDIT),
 ('G3', 'the library asks no guard', FR, "  if (refused) return { changed: false, touched: [], changes: {}, refused };", "", T_RENAME),
 ('G4', 'the guard reads `held` only (forms dropped)', PR, "  if (!full && !forms.includes(to)) return null;", "  if (!full) return null;", T_RENAME),
 ('G5', 'the guard reads `forms` only (held dropped)', PR, "  const full = held.includes(to);", "  const full = false;", T_RENAME),
 ('G6', 'the guard trims nothing', PR, "  const from = text(oldName); const to = text(newName);\n  if (!from || !to || from === to) return null;\n  const { forms, held } = personShieldsOf(settlement, from, to);", "  const from = String(oldName); const to = String(newName);\n  if (!from || !to || from === to) return null;\n  const { forms, held } = personShieldsOf(settlement, from, to);", T_RENAME),
 ('G7', 'the editor maps the writer\'s refusal to rename_not_applied', ES, "  if (outcome && typeof outcome === 'object' && outcome.refused) return { ok: false, reason: 'name_taken', collision: outcome.refused };", "", T_RENAME + T_EDIT),
 ('G8', 'the holder\'s kind is always a person', PR, "    if (n && (text(f?.name) === to || text(f?.faction) === to || printedFormsOf({ powerStructure: { factions: [f] } }).powers.includes(to))) return { holder: n, kind: 'power' };", "    if (n && (text(f?.name) === to || text(f?.faction) === to || printedFormsOf({ powerStructure: { factions: [f] } }).powers.includes(to))) return { holder: n, kind: 'person' };", T_RENAME + T_LINE),
 ('G9', 'the line swaps held and form', NTL, "  return collision.held\n    ? t('edit.dialog.refusalNameHeld'", "  return !collision.held\n    ? t('edit.dialog.refusalNameHeld'", T_LINE),
 ('G10', 'the Library row\'s line asks no guard', HL, "  const refused = personRenameCollision(settlement, oldName, newName);\n  return refused ? nameTakenLine(refused, 'the name') : null;", "  return null;", T_LINE),
 ('N1', 'a new person is checked with no stand-in (the holder excluded as self)', PR, "  return personRenameCollision({ ...rec, npcs: [...(Array.isArray(rec.npcs) ? rec.npcs : []), { name: STAND_IN }] }, STAND_IN, newName);", "  return personRenameCollision(rec, String(newName), newName);", T_NAMING + T_ADD),
 ('N2', 'ASSIGN to an unknown name names no one new', NG, "  if (event.type === 'ASSIGN_NPC_TO_ROLE' && settlement && !findNpc(settlement, event.targetId)) return String(labelFromTarget(event.targetId) || '');", "", T_NAMING),
 ('N3', 'a batch reads no earlier newcomer', NG, "    rec = { ...rec, npcs: [...(Array.isArray(rec.npcs) ? rec.npcs : []), { name }] };", "", T_NAMING),
 ('N4', 'the composer\'s Apply unguarded', EC, "onApply={() => withNamingGuard(settlement, [assembleEvent()], (c) => setApplyRefusal(applyRefusalPayload({ veto: { code: 'npc_name_taken', detail: namingTakenLine(c) } }, currentKey)), onApply)}", "onApply={onApply}", T_NAMING),
 ('N5', 'the batch cart unguarded', EC, "withNamingGuard(settlement, staged, (c) => setBatchRefusal({ line: namingTakenLine(c) }), () => {", "((x) => x)(() => {", T_NAMING),
 ('N6', 'the shell hands no check to the add-person decree', EMS, "{ cardType, values, pools, namingCollision: personNamingCollision }", "{ cardType, values, pools }", T_ADD),
 ('N7', 'the binder ignores the check it is handed', ES, "    if (collision) return { ...refuseAdd('name_taken'), collision };", "", T_ADD),
 ('N9', 'the Surveyor applies unguarded', 'src/components/surveyor/InterpretApplyPanel.jsx', "const applyEvent = useCallback((event, options) => withNamingGuard(useStore.getState().settlement, [event],\n    (c) => ({ ok: false, veto: { code: 'npc_name_taken', detail: namingTakenLine(c) } }), () => storeApplyEvent(event, options)), [storeApplyEvent]);", "const applyEvent = storeApplyEvent;", T_NAMING + ['tests/components/surveyorInterpretApplyPanel.test.jsx']),
 ('N8', 'the create errand\'s line falls to the map (no holder named)', CED, "result?.reason === 'name_taken' && result?.collision ? namingTakenLine(result.collision) : ", "", T_NAMING + T_ADD),
]
os.chdir(W)
for (mid, what, f, old, new, tests) in M:
    src = open(f).read()
    if src.count(old) != 1:
        print(f'{mid}\tNOT PLANTED (anchor count {src.count(old)})\t{what}', flush=True); continue
    open(f, 'w').write(src.replace(old, new, 1))
    r = subprocess.run(['npx', 'vitest', 'run', *sorted(set(tests))], capture_output=True, text=True)
    open(f, 'w').write(src)
    out = r.stdout + r.stderr
    line = [l for l in out.split('\n') if l.strip().startswith('Tests ')]
    print(f'{mid}\t{"RED" if r.returncode else "SURVIVES"}\t{line[-1].strip() if line else "?"}\t{what}', flush=True)
subprocess.run(['git', 'diff', '--stat'])
