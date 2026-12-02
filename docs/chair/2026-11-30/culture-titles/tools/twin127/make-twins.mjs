// CULTURE-TITLES 3 (127-31, 127-32): THE TWINS. For each holder town (C+V's 8 from the births, the soak's 6 from soak.jsx), the born
// record and its TWIN: her minted office word put back ("Elder Priestess" -> "Elder Priest") in its three homes (npcs[].role,
// relationships[].npc1Role / npc2Role), nothing else (what a 1ef21e695 birth holds). Writes twin/*.json.gz and twin/plan-{born,twin}.json.
//   node make-twins.mjs <scratch>   (expects <scratch>/births/<tree>/V/*.json.gz and <scratch>/soak/*.json.gz)
import fs from 'node:fs'; import z from 'node:zlib';
const S = process.argv[2]; const TREE = process.argv[3] || 'tip5';
const V = ['dp-village-126', 'dp-village-127', 'dp-village-148', 'dp-village-16', 'dp-village-31', 'dp-village-49', 'dp-village-51', 'dp-village-70'];
const SOAK = ['soak1k-122', 'soak1k-266', 'soak1k-440', 'soak1k-524', 'soak1k-824', 'soak1k-992'];
const srcs = [...V.map((s) => [`V/${s}`, `${S}/births/${TREE}/V/${s}.json.gz`]), ...SOAK.map((s) => [s, `${S}/soak/${s}.json.gz`])];
fs.mkdirSync(`${S}/twin`, { recursive: true }); const plan = { born: [], twin: [] }; let moved = 0;
for (const [id, f] of srcs) { const t = JSON.parse(z.gunzipSync(fs.readFileSync(f)).toString());
  for (const c of t.npcs || []) if (c.role === 'Elder Priestess') { c.role = 'Elder Priest'; moved++; }
  for (const r of t.relationships || []) for (const k of ['npc1Role', 'npc2Role']) if (r[k] === 'Elder Priestess') { r[k] = 'Elder Priest'; moved++; }
  const out = `${S}/twin/${id.replace('/', '_')}.json.gz`; fs.writeFileSync(out, z.gzipSync(JSON.stringify(t)));
  plan.born.push({ id, file: f }); plan.twin.push({ id, file: out }); }
fs.writeFileSync(`${S}/twin/plan-born.json`, JSON.stringify(plan.born)); fs.writeFileSync(`${S}/twin/plan-twin.json`, JSON.stringify(plan.twin));
console.log('towns', srcs.length, 'leaves put back', moved);
