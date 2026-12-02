# PERSON-RENAME 4, CUT-3 and K12-S25..S28 mutants: each planted alone in the scratch worktree, the near tests run, the file restored.
# (cut3-mutants.py's G and N set with their anchors as they now stand, and the W set of the widened guard.)
import subprocess, sys, os
W = sys.argv[1]
T_RENAME = ['tests/store/personRenameGuard.test.js']
T_LINE = ['tests/components/personRenameRefusalLine.test.jsx']
T_NAMING = ['tests/components/personNamingRefusal.test.jsx']
T_ADD = ['tests/store/addDecreeIntent.test.js', 'tests/components/editShellPlusDoor.test.jsx']
T_EDIT = ['tests/store/editSlice.test.js', 'tests/components/cardEditorDialog.test.jsx']
T_WIDE = ['tests/store/personRenameGuardWide.test.js']
T_SURV = ['tests/components/surveyorInterpretApplyPanel.test.jsx']
SD = 'src/components/SettlementDetail.jsx'
PR = 'src/domain/personRename.js'; FR = 'src/domain/factionRename.js'; SRH = 'src/store/settlementRenameHelpers.js'
ES = 'src/store/editSlice.js'; NG = 'src/components/edit/personNameRefusal.js'; EC = 'src/components/settlement/EventComposer.jsx'
EMS = 'src/components/edit/EditModeShell.jsx'; NTL = 'src/components/edit/personNameRefusal.js'; HL = 'src/components/settlements/helpers.js'
CED = 'src/components/edit/CardEditorDialog.jsx'
M = [
 ('G1', 'the store asks no guard (the cascade called raw)', FR, "  return refused ? { changed: false, touched: [], refused } : applyNpcRenameToSettlement(settlement, oldName, newName, settlement, selfId);", "  return applyNpcRenameToSettlement(settlement, oldName, newName, settlement, selfId);", T_RENAME),
 ('G2', 'the store drops the refusal it was handed (says nothing)', SRH, "  if (refused) return { refused };", "", T_RENAME + T_EDIT),
 ('G3', 'the library asks no guard', FR, "  if (refused) return { changed: false, touched: [], changes: {}, refused };", "", T_RENAME),
 ('G4', 'the guard reads `held` only (forms dropped)', PR, "  if (!full && !forms.includes(to)) return null;", "  if (!full) return null;", T_RENAME),
 ('G5', 'the guard reads `forms` only (held dropped)', PR, "  const full = held.includes(to);", "  const full = false;", T_RENAME),
 ('G6', 'the guard trims nothing', PR, "  const from = text(oldName); const to = text(newName);\n  if (!from || !to || from === to) return null;\n  const { forms, held } = personShieldsOf(settlement, from, to);", "  const from = String(oldName); const to = String(newName);\n  if (!from || !to || from === to) return null;\n  const { forms, held } = personShieldsOf(settlement, from, to);", T_RENAME),
 ('G7', 'the editor maps the writer\'s refusal to rename_not_applied', ES, "  if (outcome && typeof outcome === 'object' && outcome.refused) return { ok: false, reason: 'name_taken', collision: outcome.refused };", "", T_RENAME + T_EDIT),
 ('G8', 'the holder\'s kind is always a person', PR, "    if (n && (n === to || printedFormsOf({ powerStructure: { factions: [f] } }).powers.includes(to))) return { holder: n, kind: 'power' };", "    if (n && (n === to || printedFormsOf({ powerStructure: { factions: [f] } }).powers.includes(to))) return { holder: n, kind: 'person' };", T_RENAME + T_LINE),
 ('G9', 'the line swaps held and form', NTL, "  return collision.held\n    ? t('edit.dialog.refusalNameHeld'", "  return !collision.held\n    ? t('edit.dialog.refusalNameHeld'", T_LINE),
 ('G10', 'the Library row\'s line asks no guard', HL, "  const refused = personNameRefusal(settlement, copies, oldName, newName);\n  return refused ? nameTakenLine(refused, 'the name') : null;", "  return null;", T_LINE),
 ('N1', 'a new person is checked with no stand-in (the holder excluded as self)', PR, "  return personNameRefusal({ ...rec, npcs: [...(Array.isArray(rec.npcs) ? rec.npcs : []), { name: STAND_IN }] }, copies, STAND_IN, newName);", "  return personNameRefusal(rec, copies, String(newName), newName);", T_NAMING + T_ADD),
 ('N2', 'ASSIGN to an unknown name names no one new', PR, "  if (event.type === 'ASSIGN_NPC_TO_ROLE' && settlement && !findNpc(settlement, event.targetId)) return String(labelFromTarget(event.targetId) || '');", "", T_NAMING),
 ('N3', 'a batch reads no earlier newcomer', NG, "    rec = { ...rec, npcs: [...(Array.isArray(rec.npcs) ? rec.npcs : []), { name }] };", "", T_NAMING),
 ('N4', 'the composer\'s Apply unguarded', EC, "onApply={() => withNamingGuard(settlement, [assembleEvent()], (c) => setApplyRefusal(applyRefusalPayload({ veto: { code: 'npc_name_taken', detail: namingTakenLine(c) } }, currentKey)), onApply, useStore.getState())}", "onApply={onApply}", T_NAMING),
 ('N5', 'the batch cart unguarded', EC, "withNamingGuard(settlement, staged, (c) => setBatchRefusal({ line: namingTakenLine(c) }), () => {", "((x) => x)(() => {", T_NAMING),
 ('N6', 'the shell hands no check to the add-person decree', EMS, "{ cardType, values, pools, namingCollision: (rec, name) => personNamingCollision(rec, name, useStore.getState()) }", "{ cardType, values, pools }", T_ADD),
 ('N7', 'the binder ignores the check it is handed', ES, "    if (collision) return { ...refuseAdd('name_taken'), collision };", "", T_ADD),
 ('N9', 'the Surveyor applies unguarded', 'src/components/surveyor/InterpretApplyPanel.jsx', "const applyEvent = useCallback((event, options) => withNamingGuard(useStore.getState().settlement, [event],\n    (c) => ({ ok: false, veto: { code: 'npc_name_taken', detail: namingTakenLine(c) } }), () => storeApplyEvent(event, options), useStore.getState()), [storeApplyEvent]);", "const applyEvent = storeApplyEvent;", T_NAMING + ['tests/components/surveyorInterpretApplyPanel.test.jsx']),
 ('N8', 'the create errand\'s line falls to the map (no holder named)', CED, "result?.reason === 'name_taken' && result?.collision ? namingTakenLine(result.collision) : ", "", T_NAMING + T_ADD),
 # K12-S25..S28: the widened guard
 ('W1', 'the lookup arm dropped', PR, "  if (folded) return { name: to, held: true, holder: folded, kind: 'person' };", "", T_WIDE),
 ('W2', 'both directions: x reads as y dropped', PR, "  return personNameReadsAs(a, b, own) || personNameReadsAs(b, a, own);", "  return personNameReadsAs(b, a, own);", T_WIDE),
 ('W3', 'both directions: y reads as x dropped (the reader\'s reverse door)', PR, "  return personNameReadsAs(a, b, own) || personNameReadsAs(b, a, own);", "  return personNameReadsAs(a, b, own);", T_WIDE),
 ('W4', 'the holder arm dropped (services, history events, stored names)', PR, "  if ([...personOtherHolders(record), ...storedNamesOf(record)].some((n) => n === to && n !== from)) {", "  if (false) {", T_WIDE),
 ('W5', 'the text arm dropped', PR, "  return hit ? { name: to, held: false, holder: hit.from, kind: 'text' } : null;", "  return null;", T_WIDE),
 ('W6', 'the text arm reads the record only (the AI copy dropped)', PR, "  const hay = [record, ...PERSON_COPY_TEXT_HOMES.map((k) => cp?.[k])]", "  const hay = [record]", T_WIDE + T_NAMING + T_LINE + T_SURV),
 ('W7', 'his own present forms counted as hits', PR, "  const steps = (personStepsOf(after, to, NEXT_STAND_IN) || []).filter((st) => !own.has(st.from));", "  const steps = personStepsOf(after, to, NEXT_STAND_IN) || [];", T_WIDE + T_RENAME),
 ('W8', 'the lookup key folds case only', PR, "  return n ? slugify(n.normalize('NFKD').replace(/\\p{M}/gu, '')) || n.normalize('NFKC').toLowerCase().replace(/\\s+/gu, ' ') : '';", "  return n ? n.toLowerCase() : '';", T_WIDE),
 ('W8b', 'the lookup key keeps the accents\' marks (the search folds them away)', PR, ".normalize('NFKD').replace(/\\p{M}/gu, ''))", ".normalize('NFKD'))", T_WIDE),
 ('W9', 'K12-S26 as literally written: a given name and a surname alone close a name', PR, "  return n ? /** @type {string[]} */ ([n, qualifiedPossessiveOf(n)].filter((x) => typeof x === 'string' && x)) : [];", "  return n ? personFormsOf(n) : [];", T_WIDE + T_RENAME),
 ('W10', 'the store hands the guard no copy', SRH, "applyPersonRename(state.settlement, oldName, trimmed, state, selfId)", "applyPersonRename(state.settlement, oldName, trimmed, null, selfId)", T_WIDE),
 ('W11', 'the shell\'s naming check reads no copy', EMS, "namingCollision: (rec, name) => personNamingCollision(rec, name, useStore.getState())", "namingCollision: (rec, name) => personNamingCollision(rec, name)", T_ADD),
 ('W12', 'the composer\'s Apply reads no copy', EC, ", onApply, useStore.getState())}", ", onApply)}", T_NAMING),
 ('W13', 'the batch cart reads no copy', EC, "          }, useStore.getState())}", "          })}", T_NAMING),
 ('W14', 'the Surveyor reads no copy', 'src/components/surveyor/InterpretApplyPanel.jsx', "() => storeApplyEvent(event, options), useStore.getState()), [storeApplyEvent]);", "() => storeApplyEvent(event, options)), [storeApplyEvent]);", T_SURV),
 ('W15', 'the Library\'s rename reads no copy', HL, "npcRenameChanges(save?.settlement, oldName, newName, aiDataOf(save))", "npcRenameChanges(save?.settlement, oldName, newName)", T_LINE),
 ('W16', 'the detail page\'s row reads no copy', SD, "npcRenameRefusalLine(currentSettlement, oldName, newName, detail?.saveData?.aiData)", "npcRenameRefusalLine(currentSettlement, oldName, newName)", T_LINE),
 ('W17', 'the reverse door says the form sentence (readsAs never set)', PR, "...(personNameReadsAs(to, crossed, own) ? {} : { readsAs: true })", "", T_WIDE),
 ('W18', 'a history event worded as an institution', PR, "    return named.includes(to) ? { name: to, held: true,", "    return true ? { name: to, held: true,", T_WIDE),
 ('W19', 'the text sentence\'s words dropped for the held one', NTL, "  if (collision.kind === 'text') return t('edit.dialog.refusalNameText', { name: collision.name, field });", "", T_WIDE + T_LINE),
 ('W21', 'the haystack joined whole (a stand-in in the mask\'s range closes the text arm at every naming door)', PR, ".filter((x) => !MASK.test(x)).join(", ".join(", T_NAMING + T_ADD + T_SURV),
 ('W22', 'the one list keeps the line\'s keys only (production\'s npc1Id / npc2Id dropped)', PR, "export const EDGE_END_KEYS = Object.freeze(['from', 'to', 'npc1Id', 'npc2Id']);", "export const EDGE_END_KEYS = Object.freeze(['from', 'to']);", T_WIDE),
 ('W23', 'the text arm skips no keyed home', PR, "stringsOf(ownHomesOut(v, selfIds))", "stringsOf(v)", T_WIDE),
 ('W24', 'the cascade reads its own two keys again (not the one list)', FR, "    const ends = edgeEndsOf(edge);", "    const ends = [edge.from, edge.to];", T_WIDE),
 ('W25', 'a goal keyed to him counted as another\'s text', PR, "    const keyed = ['short', 'long'].filter((w) => goalKeyedTo(g, w, ids));", "    const keyed = [];", T_WIDE),
 ('Y15', 'the batch cart checked against an EMPTY town (FINAL 6 (10))', EC, "withNamingGuard(settlement, staged,", "withNamingGuard({}, staged,", T_NAMING),
 ('Y19', 'a pass asks a new name field in other words (FINAL 6 (10))', 'supabase/functions/generate-narrative/prompts.ts', '"who": "<named party or parties>"', '"who": "<named party or parties>", "blamed": "<the one they blame>"', ['tests/store/personRenameCopyReferences.test.js']),
 ('B1', 'the batch door drops the refusal (FINAL 6 (6))', 'src/store/settlementPendingEdits.js', "    if (out && typeof out === 'object' && out.refused) return { ok: false, status: 'failed', reason: 'name_taken', receipt: { reason: 'name_taken', collision: out.refused } };", "", T_WIDE),
 ('B2', 'the workbench words the code, not the sentence (FINAL 6 (6))', 'src/components/dossier/SettlementWorkbench.jsx', "                      {nameLine || words(explanation)}", "                      {words(explanation)}", ['tests/components/settlementWorkbench.test.jsx']),
 ('Q1', 'the guard reads no queue at authoring (FINAL 6 (7))', PR, "  const rec = /** @type {Record<string, unknown>} */ (withQueuedNewcomers(settlement, copies));", "  const rec = /** @type {Record<string, unknown>} */ (settlement);", T_NAMING),
 ('Q2', 'the guard reads every save\'s queue (FINAL 6 (7))', PR, "    .filter((q) => q && String(q.saveId) === save).map((q) => q.event);", "    .filter((q) => q).map((q) => q.event);", T_NAMING),
 ('T1', 'the store names no card (twins renamed together, FINAL 6 (8))', SRH, "applyPersonRename(state.settlement, oldName, trimmed, state, selfId)", "applyPersonRename(state.settlement, oldName, trimmed, state)", T_WIDE),
 ('T2', 'the cascade scopes no home by id (FINAL 6 (8))', FR, "  const ownsId = (id) => !twinScoped || id === selfId;", "  const ownsId = (id) => true;", T_WIDE),
 ('T3', 'the copy pass hands no card on (FINAL 6 (8))', 'src/store/aiSlice.js', "oldName, newName, selfId))", "oldName, newName))", T_WIDE),
 ('K1', 'the text arm reads the copy but not its daily life (K12-S34 (4))', PR, "export const PERSON_COPY_TEXT_HOMES = Object.freeze(['aiSettlement', 'aiDailyLife']);", "export const PERSON_COPY_TEXT_HOMES = Object.freeze(['aiSettlement']);", T_WIDE),
 ('K2', 'the wrapper\'s any-case link not asked (K12-S34 (5))', PR, "  if (otherCase) return { name: to, held: false, holder: otherCase[0], kind: 'text' };", "", T_WIDE),
 ('M37', 'his own present name not masked (K12-S37: the put-back after "Old <P>" refused again)', PR, ".filter((x) => !MASK.test(x)).map(masked).join(", ".filter((x) => !MASK.test(x)).join(", T_WIDE),
 ('M37b', 'the mask takes every form of his name, not only what his rename rewrites (K12-S37: one list with the cascade)', PR, "  const mine = personRewriteFormsOf(from).sort((a, b) => b.length - a.length);", "  const mine = personFormsOf(from).sort((a, b) => b.length - a.length);", T_WIDE),
 ('W20', 'the set-up loop reads K12-S21 only (the helper)', 'tests/helpers/refusedRenameLegacyRoad.js', "personNameRefusal(rec, store.getState(), String(rec?.npcs?.[npcIndex]?.name || ''), newName)", "null", ['tests/store/personRenameHeldForms.test.js']),
]
os.chdir(W)
ONLY = set(filter(None, os.environ.get('ONLY', '').split(',')))
for (mid, what, f, old, new, tests) in M:
    if ONLY and mid not in ONLY: continue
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
