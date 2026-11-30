# READER 124b 2: mutants2.py <tree> <name>: one mutant against the code of 3095329bd (restore with ../tools2/restore.py).
# The first block is READER 124b's six (tools3/mutants.py: P4, M1b to M5) and its controls (M1, M6), unchanged.
# The second block is this seat's: K_<verdict> = an ALIAS write in factionRename.js (the spelling (i4) and (i3) do not see) of a
# stray plain key for the powers that hold ONE verdict the writer tells apart; N_<where> = a stray key NESTED one level below
# kind.form's eight pinned keys.
import sys, shutil, os
tree, name = sys.argv[1], sys.argv[2]
FR = 'src/domain/factionRename.js'; PK = 'src/domain/facts/powerKind.js'; FV = 'src/domain/seat/formVerdicts.js'; FP = 'src/domain/seat/formPatterns.js'
REC = "    if (kind) record.kind = kind;\n"
alias = lambda cond: (FR, REC, "    { const k2 = kind; if (k2 && (" + cond + ")) k2.zzStray = 'x'; }\n" + REC)
P = {
 'P4':   (FR, REC, "    if (kind && kind.occupier) kind.occupiedBy = 'occupier';\n" + REC),
 'M1spread': (FR, REC, "    if (kind) record.kind = { ...kind, ...(kind.occupier ? { occupiedBy: 'occupier' } : {}) };\n"),
 'M1bspread': (FR, REC, REC + "    if (kind && kind.occupier) record.kind = { ...record.kind, occupiedBy: 'occupier' };\n"),
 'M2alias':  (FR, REC, "    const k2 = kind; if (k2 && k2.occupier) k2.occupiedBy = 'occupier';\n" + REC),
 'M3assign': (FR, REC, "    if (kind && kind.occupier) Object.assign(kind, { occupiedBy: 'occupier' });\n" + REC),
 'M4return': (PK, "  return kind;\n}", "  return kind.occupier ? { ...kind, occupiedBy: 'occupier' } : kind;\n}"),
 'M5nested': (FV, "    faith: faithOfLabel(label),\n", "    faith: faithOfLabel(label),\n    occupied: /occupation/i.test(String(form)),\n"),
 'M6list':   (PK, "export const GOVERNING_VERDICTS = Object.freeze(/** @type {const} */ (['ruler', 'body', 'office', 'form']));", "export const GOVERNING_VERDICTS = Object.freeze(/** @type {const} */ (['ruler', 'body', 'office']));"),
 # this seat's
 'K_estate': alias("k2.estate"),
 'K_sovereign': alias("k2.sovereign"),
 'K_dmArchetype': alias("k2.dmArchetype"),
 'K_archetype': alias("k2.archetype"),
 'K_face': alias("k2.dmFace && k2.dmFace.length"),
 'K_commerceGuild': alias("k2.commerceGuild"),
 'K_dmGuild': alias("k2.dmGuild"),
 'K_families': alias("k2.families"),
 'K_anarchic': alias("k2.form && k2.form.order === 'anarchic'"),
 'K_lawful': alias("k2.form && k2.form.order === 'lawful'"),
 'K_martial': alias("k2.form && k2.form.war === 'martial'"),
 'K_pacifist': alias("k2.form && k2.form.war === 'pacifist'"),
 'K_nonGoverning': alias("!('ruler' in k2)"),
 'N_faith': (FV, "    faith: faithOfLabel(label),\n", "    faith: { ...faithOfLabel(label), occupied: /occupation/i.test(String(form)) },\n"),
 'N_pairs': (FV, "    pairs,\n", "    pairs: { ...pairs, occupied: String(/occupation/i.test(String(form))) },\n"),
 'Z3name': ('src/domain/rulingPowerCoup.js', "  return a.at - b.at;\n", "  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;\n"),
 # K8-17 (facts/crisisBody.js :: crisisBodyOf, f4f71a655), this seat's three: the name alone again; the name answering where a stored
 # kind says no (?? turned to ||); the creditor verdict answering for every crisis kind
 'K17name': ('src/domain/facts/crisisBody.js', "(creditor(f) ?? named.includes(String(f.faction ?? '')))", "(named.includes(String(f.faction ?? '')))"),
 'K17or': ('src/domain/facts/crisisBody.js', "(creditor(f) ?? named.includes(String(f.faction ?? '')))", "(creditor(f) || named.includes(String(f.faction ?? '')))"),
 'K17anykind': ('src/domain/facts/crisisBody.js', "const k = kind === 'indebted' ? powerKindOf(f) : null;", "const k = powerKindOf(f);"),
 'N_faithName': (FV, "    faith: faithOfLabel(label),\n", "    faith: { ...faithOfLabel(label), was: String(form) },\n"),
}
f, old, new = P[name]
path = os.path.join(tree, f)
src = open(path).read()
assert src.count(old) >= 1, (name, src.count(old))
if name == 'M4return':
    i = src.index('export function kindFromName('); j = src.index(old, i)
    out = src[:j] + new + src[j + len(old):]
else:
    assert src.count(old) == 1, (name, src.count(old))
    out = src.replace(old, new)
bak = path + '.orig-reader'
if not os.path.exists(bak): shutil.copyfile(path, bak)
open(path, 'w').write(out)
print(f)
