// PEOPLES COUNT 1, unit 3: whole names met twice in one town BEFORE the roster's collision rule qualifies them
// (src/generators/npcDisplayNames.js adds the role in brackets, or "the Elder" and "the Younger"). Reads the rosters
// unit3-rosters.mjs saved. Run: node .../scripts/unit3-collisions.mjs <rosters.json>
import fs from 'node:fs';
const rosters = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const bare = (n) => n.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+the (Eldest|Elder|Younger)( [IVX]+)?$/, '').trim();
const out = {};
for (const r of rosters) {
  const k = `${r.culture}\t${r.tier}`;
  out[k] ??= { towns: 0, withRepeat: 0, people: 0, qualified: 0 };
  const names = r.npcs.map((n) => bare(n.name));
  const c = names.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
  const rep = names.filter((x) => c.get(x) > 1).length;
  out[k].towns += 1; out[k].people += rep; if (rep) out[k].withRepeat += 1;
  out[k].qualified += r.npcs.filter((n) => n.name !== bare(n.name)).length;
}
console.log(['culture', 'tier', 'towns', 'towns with a whole name met twice before the qualifier', 'people bearing such a name', 'names printed with a qualifier'].join('\t'));
for (const [k, v] of Object.entries(out)) console.log([k, v.towns, v.withRepeat, v.people, v.qualified].join('\t'));
