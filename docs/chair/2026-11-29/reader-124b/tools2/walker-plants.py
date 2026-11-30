# READER 124b: each of THE LIST's six reads, in its 912d98302 shape, planted ALONE in a new unlisted file; the walker must red on each.
import json, sys
P = {
 'R1a': "export const lineOf = (e) => (e.tie === 'competitive' && e.name === 'Occupation Authority' ? 'tense' : e.tie);\n",
 'R1b': "export const odd = (estranged, tense) => (estranged[0]?.name === 'Occupation Authority' || !tense);\n",
 'R2': "const GUILD_RE = /\\bguilds?\\b/i;\nconst namesGuild = (name) => typeof name === 'string' && GUILD_RE.test(name);\nexport const guildOf2 = (factions) => factions.some((f) => namesGuild(f?.faction) || namesGuild(f?.name));\n",
 'R5': "export function kept2(governing, winner) {\n  const fromGovernment = nameOf(governing);\n  const { pair } = pairLicense(contestKindOf(winner), fromGovernment);\n  return pair;\n}\n",
 'R6': "export const claimants2 = (factions) => factions.map((f) => nameOf(f)).filter((n) => /claimant/i.test(n));\n",
 'R7': "export function kind2(governing) {\n  const form = nameOf(governing);\n  const officeKind = formKindOf(form) ?? contestKindOf(governing);\n  return officeKind;\n}\n",
 'R8': "const LAWFUL = /autocra|militar|monarch/i;\nexport function order2(s) {\n  const governmentLabel = String(s?.powerStructure?.government || s?.config?.government || '');\n  if (LAWFUL.test(governmentLabel)) return 8;\n  return 0;\n}\n",
}
name, path = sys.argv[1], sys.argv[2]
open(path, 'w').write("// READER 124b scratch plant (never committed)\nimport { nameOf } from './rulingPower.js';\nimport { formKindOf, pairLicense, contestKindOf } from './seat/seatTable.js';\n" + P[name])
