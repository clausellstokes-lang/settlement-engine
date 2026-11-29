#!/usr/bin/env python3
"""READER VOICES 2 scratch: mutants on the tip, each ALONE in the scratch worktree /home/user/wt/mut, restored by git.
usage: python3 -I mutants.py <out.tsv> [name ...]
A mutant is (name, file, old, new); `old` must occur exactly once. The voices' test files are run (never the whole suite);
RED = at least one test file fails = the rule is held by a test in the tree.
"""
import subprocess, sys, time, os, json, re
WT = '/home/user/wt/mut'
TESTS = [
    'tests/domain/voices/voicePlan.test.js', 'tests/domain/voices/voicesRulesHeld.test.js', 'tests/domain/voices/voicesRuinFilter.test.js',
    'tests/domain/voices/voicesLiarKind.test.js', 'tests/domain/voices/cardWordsMore.test.js', 'tests/domain/voices/voicesIneligible.test.js',
    'tests/domain/voices/voicesNoLineLimit.test.js',
    'tests/security/voicesVeil.test.js', 'tests/components/CardVoice.test.jsx', 'tests/components/cardVoiceSession.test.jsx',
    'tests/components/cardVoiceSessionPlan.test.jsx', 'tests/components/cardVoiceSites.test.jsx', 'tests/components/voicesOnlyInTheSlot.test.jsx',
    'tests/components/voicesShareSilent.test.jsx', 'tests/data/voicesLines.test.js', 'tests/lint/voicesLinesImporters.test.js', 'tests/pdf/cardVoicePdf.test.jsx',
]
SD = 'src/data/voices/saidLines.js'; VP = 'src/domain/voices/voicePlan.js'; CO = 'src/domain/voices/cardsOf.js'; HF = 'src/domain/voices/houseFamily.js'; CW = 'src/domain/voices/cardWords.js'
SORT = "pool.sort((a, b) => (a.tier - b.tier) || (Number(tempers.has(temperOf(a.npc))) - Number(tempers.has(temperOf(b.npc)))) || (a.rank - b.rank));"
MUTANTS = [
    # ── MINE: the four the chair named, and the planner's other new rules ──
    ('tier-first-reverted', VP, SORT, "pool.sort((a, b) => (Number(tempers.has(temperOf(a.npc))) - Number(tempers.has(temperOf(b.npc)))) || (a.tier - b.tier) || (a.rank - b.rank));"),
    ('tier-key-dropped', VP, SORT, "pool.sort((a, b) => (Number(tempers.has(temperOf(a.npc))) - Number(tempers.has(temperOf(b.npc)))) || (a.rank - b.rank));"),
    ('variety-key-dropped', VP, SORT, "pool.sort((a, b) => (a.tier - b.tier) || (a.rank - b.rank));"),
    ('seat-says-not-seat', VP, "case 'not-seat': return !ofSeat;", "case 'not-seat': return true;"),
    ('couldSay-always-true', VP, "if (!couldSay(card, n, t === 0)) return;", "if (!couldSay(card, n, t === 0) && false) return;"),
    ('couldSay-mouth-only', VP, "return domain.some((d) => declarationAdmits(declarationOf(d), now).admitted);", "return domain.length > 0 || now === null;"),
    ('couldSay-reads-taken', VP, "return domain.some((d) => declarationAdmits(declarationOf(d), now).admitted);", "return domain.some((d) => !taken.has(d.id) && declarationAdmits(declarationOf(d), now).admitted);"),
    ('couldSay-tier0-false', VP, "if (!couldSay(card, n, t === 0)) return;", "if (!couldSay(card, n, false)) return;"),
    ('liar-keeps-ruined-house', VP, " && instByName.has(/** @type {string} */ (cardHouseOf(n))));", ");"),
    ('liar-card-may-be-silent', VP, "c.kind === 'institution' && c.house === liar.house && !c.silent) || null", "c.kind === 'institution' && c.house === liar.house) || null"),
    ('liar-kind-by-name-only', VP, "criminalKindOf(str(instByName.get(tie.house)?.catalogId) || null, tie.house)", "criminalKindOf(null, tie.house)"),
    ('liar-not-always', VP, "const winners = live.filter((c) => c === liarCard\n      || ", "const winners = live.filter((c) => "),
    ('tempers-never-heard', VP, "    tempers.add(temperOf(who.npc));\n", ""),
    ('speaker-not-spent', VP, "    spoken.set(id, (spoken.get(id) || 0) + 1);\n", ""),
    ('line-not-taken', VP, "    taken.add(q.lineId);\n", ""),
    ('floor-off', VP, "if (quotes.size === 0 && npcs.some((n) => isLawfulSpeaker(n))) {", "if (false && quotes.size === 0 && npcs.some((n) => isLawfulSpeaker(n))) {"),
    ('ruin-filter-off', CO, "(liveInstitutions(s).filter((i) => i && typeof i === 'object'))", "((Array.isArray(s.institutions) ? s.institutions : []).filter((i) => i && typeof i === 'object'))"),
    ('ruined-person-speaks', CO, "const silent = !isLawfulSpeaker(npc) ? 'not-lawful' : ruined ? 'house-ruined' : cond ? cond.silent : powerFace ? null : 'no-house';", "const silent = !isLawfulSpeaker(npc) ? 'not-lawful' : cond ? cond.silent : powerFace ? null : 'no-house';"),
    ('criminal-kind-table-wrong', HF, "thieves_guild_powerful: 'theft', rookery: 'theft',", "thieves_guild_powerful: 'theft', rookery: 'extortion',"),
    ('criminal-kind-ignores-id', HF, "const id = catalogId || (", "const id = (") ,
    ('family-group-office-narrowed', HF, "office: Object.freeze(['hall', 'watch']),", "office: Object.freeze(['hall']),"),
    ('family-group-trade-widened', HF, "trade: Object.freeze(['market', 'inn', 'workshop', 'grain', 'pit', 'water']),", "trade: Object.freeze(['market', 'inn', 'workshop', 'grain', 'pit', 'water', 'field', 'show']),"),
    ('silent-families-emptied', HF, "export const SILENT_FAMILIES = Object.freeze(['criminal', 'works', 'exotic', 'access']);", "export const SILENT_FAMILIES = Object.freeze(['works', 'exotic', 'access']);"),
    ('arcane-row-dropped', HF, "  ['learning', /wizard|mage|enchanter|planar|teleportation/i],\n", ""),
    ('hired-force-word-emptied', CW, "'hired force': Object.freeze(['mercenary_quarter', 'hired_blades', 'adventurers_charter_hall', 'free_company_hall', 'multiple_adventurers_guilds']),", "'hired force': Object.freeze(['mercenary_quarter', 'hired_blades', 'adventurers_charter_hall', 'free_company_hall', 'multiple_adventurers_guilds', 'town_watch']),"),
    # ── THE CURES OF V-9 (added at fb28eb1f8): each new rule must be held by a test ──
    ('V9-1:data-word-dropped', SD, "welcoming: { text: 'Their people always turn out to help when something\\'s needed.', power: ['an organised body'] },", "welcoming: { text: 'Their people always turn out to help when something\\'s needed.' },"),
    ('V9-2:governments-ignored', CW, "  if (w.governments && !governments.some((g) => /** @type {ReadonlyArray<string>} */ (w.governments).includes(g))) return false;\n", ""),
    ('V9-2:governments-on-every-card', CO, "      governments: isSeat ? governments : [],\n", "      governments,\n"),
    ('V9-2:steward-moved-to-the-table', CW, "'mayor_and_council',\n  'guild_governance', 'guild_consortium', 'merchant_oligarchy', 'city_state_government', 'democratic_assembly']);\n/** One elder by name does not talk it through until all agree (household_elder, village_elder). */\nexport const NOT_TABLE_GOVERNMENTS = Object.freeze(['lord_s_reeve', 'lord_s_steward', ", "'mayor_and_council', 'lord_s_steward',\n  'guild_governance', 'guild_consortium', 'merchant_oligarchy', 'city_state_government', 'democratic_assembly']);\n/** One elder by name does not talk it through until all agree (household_elder, village_elder). */\nexport const NOT_TABLE_GOVERNMENTS = Object.freeze(['lord_s_reeve', "),
    ('V9-3:rising-6-not-anyone', SD, "    { id: 'SAID.crisis.rising.6', speaker: ['anyone'],", "    { id: 'SAID.crisis.rising.6', speaker: ['not-seat'],"),
    ('V9-4:inn-9-takes-a-card-word', SD, "        welcoming: { text: 'Strangers get the same welcome as anyone else here.' },", "        welcoming: { text: 'Strangers get the same welcome as anyone else here.', card: ['lodging'] },"),
    # ── V-9 (12) (added at 3fad8a1c6): "can say" means "can say a line still free"; the line before the tab's count ──
    ('V9-12a:couldSay-ignores-taken', VP, "const domain = domainOf(card, npc, tier0).filter((d) => !taken.has(d.id));", "const domain = domainOf(card, npc, tier0);"),
    ('V9-12b:tab-counted-before-line', VP, "    const q = chooseLine(card, who.npc, who.tier0);\n    if (!q) { outcome.set(ck(card), 'no-line'); return false; }\n    const id = str(who.npc.id);\n    spoken.set(id, (spoken.get(id) || 0) + 1);\n    speakers.set(ck(card), id);\n    order.push(ck(card));\n    tempers.add(temperOf(who.npc));\n", "    const id = str(who.npc.id);\n    spoken.set(id, (spoken.get(id) || 0) + 1);\n    speakers.set(ck(card), id);\n    order.push(ck(card));\n    tempers.add(temperOf(who.npc));\n    const q = chooseLine(card, who.npc, who.tier0);\n    if (!q) { outcome.set(ck(card), 'no-line'); return true; }\n"),
    # ── THE FIRST READER's FOURTEEN UNHELD RULES, re-applied on the tip (V-5: each must red now) ──
    ('R1:tension-officers-off', CO, "const exclude = new Set(npcs.filter((n) => named.some((/** @type {string} */ p) => holdsMembership(n, p))).map((n) => str(n.id)));\n    if (group === '", "const exclude = new Set();\n    if (group === '"),
    ('R1:crisis-not-first', CO, "export const VOICE_TABS = Object.freeze(['crisis', 'institutions', 'power', 'npcs', 'traditions', 'history']);", "export const VOICE_TABS = Object.freeze(['institutions', 'power', 'npcs', 'traditions', 'history', 'crisis']);"),
    ('R1:temper-fixed', VP, "return TEMPERS.includes(d) ? d : DEFAULT_TEMPER;", "return DEFAULT_TEMPER;"),
    ('R1:criminal-house-speaks', CO, "if (!family || SILENT_FAMILIES.includes(family)) return", "if (!family || SILENT_FAMILIES.filter((f) => f !== 'criminal').includes(family)) return"),
    ('R1:hideable-speaks', CO, "    if (isHideableHouse(inst)) return { family, silent: 'hideable', pools: [], state: '', fill: {}, marked: false };\n", ""),
    ('R1:slot-fill-off', VP, "  return ok ? out : null;", "  return out;"),
    ('R1:liar-mouth-not-spent', VP, "  if (liarId) spoken.set(liarId, T.personCap);\n", ""),
    ('R1:D-occupier-anywhere', CO, "exclude: new Set([...(c.exclude || []), ...[...occupierPeople].filter((id) => !own.has(id))]),", "exclude: new Set([...(c.exclude || [])]),"),
    ('R1:J-body-off', CW, "  if (w.body && body === false) return false;\n", ""),
    ('R1:lawful-no-veil-4', CO, "    && isHousePublic(/** @type {never} */ (n));", "    ;"),
    ('R1:lawful-ousted-4', CO, "!!str(n.name) && !!str(n.id) && !n.ousted && ", "!!str(n.name) && !!str(n.id) && "),
    # ── the four the first reader judged equivalent (stay as judged?) ──
    ('R1eq:session-dm-on', 'src/components/session/SessionMode.jsx', '<CardVoice kind="person" id={personCardId(n)} dm={false} />', '<CardVoice kind="person" id={personCardId(n)} />'),
    ('R1eq:D-own-card-speaks', CO, "pools: criminal || occupierPowers.has(name) ? [] : [`power.${state}`],", "pools: criminal ? [] : [`power.${state}`],"),
    ('R1eq:C-losers-kept', CO, "    for (const p of losesPowers) causePowers.delete(p);\n", ""),
    ('R1eq:occupier-rule-off', CO, "const exclude = ['seat-doubted', 'seat-captured'].includes(state)\n      ? new Set(npcs.filter((n) => [...gainers].some((p) => holdsMembership(n, p))).map((n) => str(n.id))) : new Set();", "const exclude = new Set();"),
    # V-9 (10) at 9a8e6e450: both rows of a split seat are of the seat
    ('V9-10a:body-card-not-of-the-seat', CO, "const isSeat = isRuler || seatNames.has(name);", "const isSeat = isRuler;"),
    ('V9-10b:depends-reads-own-row', VP, "case 'depends': return card.power ? !ofPower && !(seatNames.has(card.power) && ofSeat)", "case 'depends': return card.power ? !ofPower"),
    ('V9-10c:seat-names-body-only', CO, "const seatNames = new Set([ruler ? str(ruler.name) : '', seatName].filter(Boolean));", "const seatNames = new Set([seatName].filter(Boolean));"),
    ('V9-10d:governments-ruler-row-only', CO, "      governments: isSeat ? governments : [],\n", "      governments: isRuler ? governments : [],\n"),
    ('V9-10e:not-member-reads-both-rows', VP, "case 'not-member': return !!card.power && !ofPower;", "case 'not-member': return !!card.power && !ofPower && !(seatNames.has(card.power) && ofSeat);"),
    ('V9-10f:rule-tension-open-to-the-seat', CO, "    if (group === 'rule') for (const m of seatMembers) exclude.add(m);\n", ""),
]

def sh(cmd, **kw):
    return subprocess.run(cmd, shell=True, cwd=WT, capture_output=True, text=True, **kw)

def main():
    out = sys.argv[1]
    only = set(sys.argv[2:])
    assert sh('git status --porcelain --untracked-files=no').stdout.strip() == '', 'the scratch worktree is not clean'
    rows = []
    with open(out, 'a') as f:
        for name, path, old, new in MUTANTS:
            if only and name not in only:
                continue
            src = open(os.path.join(WT, path)).read()
            n = src.count(old)
            if n != 1:
                line = f'{name}\tNOT-APPLIED\tthe text occurs {n} times in {path}\t\t'
                print(line); f.write(line + '\n'); f.flush(); continue
            open(os.path.join(WT, path), 'w').write(src.replace(old, new))
            t0 = time.time()
            # two stages: the domain and security files first; the rest only if the mutant survives them
            STAGE1 = [t for t in TESTS if t.startswith('tests/domain/') or t.startswith('tests/security/') or t.startswith('tests/data/')]
            STAGE2 = [t for t in TESTS if t not in STAGE1]
            failed_files, failed_tests = [], []; total = 0; nfail = 0; rc = 0; stages = 0
            for stage in (STAGE1, STAGE2):
                stages += 1
                r = sh('npx vitest run ' + ' '.join(stage) + ' --reporter=json --outputFile=/home/user/rv2/out/mut-run.json', timeout=1800)
                try:
                    j = json.load(open('/home/user/rv2/out/mut-run.json'))
                    for tf in j.get('testResults', []):
                        bad = [a for a in tf.get('assertionResults', []) if a.get('status') == 'failed']
                        if tf.get('status') == 'failed' or bad:
                            failed_files.append(os.path.relpath(tf['name'], WT))
                            failed_tests += [a.get('fullName', '')[:150] for a in bad][:3]
                    total += j.get('numTotalTests') or 0; nfail += j.get('numFailedTests') or 0
                except Exception as e:
                    failed_files.append(f'(no json: {e})')
                try: os.remove('/home/user/rv2/out/mut-run.json')
                except OSError: pass
                rc = rc or r.returncode
                if r.returncode != 0:
                    break
            dt = time.time() - t0
            class R: pass
            r = R(); r.returncode = rc
            sh(f'git checkout -- {path}')
            assert sh('git status --porcelain --untracked-files=no').stdout.strip() == '', 'not restored'
            verdict = 'RED' if r.returncode != 0 else 'SURVIVES'
            line = f'{name}\t{verdict}\texit {r.returncode}; {nfail} of {total} tests failed; stages {stages}; {dt:.0f}s\t{" | ".join(sorted(set(failed_files)))}\t{" || ".join(failed_tests[:4])}'
            print(line); f.write(line + '\n'); f.flush()

main()
