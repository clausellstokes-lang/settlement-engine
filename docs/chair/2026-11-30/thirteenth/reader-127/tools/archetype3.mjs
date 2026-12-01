// READER 127 Q4: worldPulse/npcAgency.js :: inferRoleArchetype on every card, base code on base births vs tip code on tip births
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const { inferRoleArchetype: baseInfer } = await import('/home/user/w-line/src/domain/worldPulse/npcAgency.js');
const { inferRoleArchetype: tipInfer } = await import('/home/user/w-tip/src/domain/worldPulse/npcAgency.js');
const GOV = new Set(JSON.parse(readFileSync('/home/user/scratch/d/d-line-tip.json', 'utf8')).holdsGov);
let cards = 0, moved = 0; const byFace = {}; const towns = new Set(); const ex = [];
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/tip/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const key = `${c}/${f.replace('.json.gz', '')}`; if (GOV.has(key)) continue; // the 45 re-dealt towns aside (their cards differ by birth)
  const tb = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/line/${c}/${f}`)).toString('utf8'));
  const tt = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/tip/${c}/${f}`)).toString('utf8'));
  const bn = tb.npcs || []; const tn = tt.npcs || [];
  for (let i = 0; i < Math.min(bn.length, tn.length); i++) {
    if (bn[i]?.name !== tn[i]?.name) continue;
    cards++;
    const a = baseInfer(bn[i]); const b = tipInfer(tn[i]);
    if (a !== b) { moved++; towns.add(key); const k = `${tn[i]?.institution?.title} (${tn[i].gender}): ${a} -> ${b}`; byFace[k] = (byFace[k] || 0) + 1; if (ex.length < 5) ex.push(`${key} ${tn[i].name}: base role "${bn[i].role}" -> tip role "${tn[i].role}": ${a} -> ${b}`); }
  }
}
console.log(JSON.stringify({ cards, moved, towns: towns.size, byFace }, null, 1)); for (const e of ex) console.log(' ', e);
