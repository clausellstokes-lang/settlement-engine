# plant.py <tree> <name>: one mutant against the cures at 89830a326 (restore with restore.py)
import sys, shutil, os
tree, name = sys.argv[1], sys.argv[2]
FR = 'src/domain/factionRename.js'; PK = 'src/domain/facts/powerKind.js'; FV = 'src/domain/seat/formVerdicts.js'
REC = "    if (kind) record.kind = kind;\n"
P = {
 'P4':   (FR, REC, "    if (kind && kind.occupier) kind.occupiedBy = 'occupier';\n" + REC),
 'M1spread': (FR, REC, "    if (kind) record.kind = { ...kind, ...(kind.occupier ? { occupiedBy: 'occupier' } : {}) };\n"),
 'M1bspread': (FR, REC, REC + "    if (kind && kind.occupier) record.kind = { ...record.kind, occupiedBy: 'occupier' };\n"),
 'M2alias':  (FR, REC, "    const k2 = kind; if (k2 && k2.occupier) k2.occupiedBy = 'occupier';\n" + REC),
 'M3assign': (FR, REC, "    if (kind && kind.occupier) Object.assign(kind, { occupiedBy: 'occupier' });\n" + REC),
 'M4return': (PK, "  return kind;\n}", "  return kind.occupier ? { ...kind, occupiedBy: 'occupier' } : kind;\n}"),
 'M5nested': (FV, "    faith: faithOfLabel(label),\n", "    faith: faithOfLabel(label),\n    occupied: /occupation/i.test(String(form)),\n"),
 'M6list':   (PK, "export const GOVERNING_VERDICTS = Object.freeze(/** @type {const} */ (['ruler', 'body', 'office', 'form']));", "export const GOVERNING_VERDICTS = Object.freeze(/** @type {const} */ (['ruler', 'body', 'office']));"),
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
