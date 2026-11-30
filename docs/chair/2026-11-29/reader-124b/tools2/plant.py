# plant.py <tree> <name>: apply one named plant to the scratch tree (prints the file it changed); restore with restore.py
import sys, shutil, os
tree, name = sys.argv[1], sys.argv[2]
P = {
 'P2': ('src/domain/facts/powerKind.js', "  kind.occupier = OCCUPIER_NAMED.test(named);\n", "  kind.occupier = OCCUPIER_NAMED.test(named);\n  if (kind.occupier) kind.occupiedBy = 'occupier';\n"),
 'P4': ('src/domain/factionRename.js', "    if (kind && dmKind) { kind.dmGuild = dmKind.guild; kind.dmThievesGuild = dmKind.thievesGuild; }\n", "    if (kind && dmKind) { kind.dmGuild = dmKind.guild; kind.dmThievesGuild = dmKind.thievesGuild; }\n    if (kind && kind.occupier) kind.occupiedBy = 'occupier';\n"),
 'P5': ('src/domain/seat/formVerdicts.js', "    faith: faithOfLabel(label),\n", "    faith: faithOfLabel(label),\n    label: String(form),\n"),
 'P6': ('src/domain/factionRename.js', "    if (kind && dmKind) { kind.dmGuild = dmKind.guild; kind.dmThievesGuild = dmKind.thievesGuild; }\n", "    if (kind && dmKind) { kind.dmGuild = dmKind.guild; kind.dmThievesGuild = dmKind.thievesGuild; }\n    if (kind) kind.bornName = oldName;\n"),
}
f, old, new = P[name]
path = os.path.join(tree, f)
src = open(path).read()
assert src.count(old) == 1, (name, src.count(old))
bak = path + '.orig-reader'
if not os.path.exists(bak): shutil.copyfile(path, bak)
open(path, 'w').write(src.replace(old, new))
print(f)
