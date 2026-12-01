// READER 127 (third seat): for every dual-hat card (an office in its role) of a births dir, every tie row naming the card:
// does the row's stored role equal the card's stored role? By the card's sex. node tiecheck.mjs <dir> <dualhat.json>
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [D, DH] = process.argv.slice(2);
const rows = JSON.parse(readFileSync(DH, 'utf8')).rows;
const byTown = new Map(); for (const r of rows) { if (!byTown.has(r.town)) byTown.set(r.town, []); byTown.get(r.town).push(r); }
const out = { holders: 0, ties: 0, equal: 0, differ: [], bySex: {} };
for (const [town, hs] of byTown) {
  const t = JSON.parse(gunzipSync(readFileSync(`${D}/${town}.json.gz`)).toString('utf8'));
  for (const h of hs) {
    out.holders++;
    const card = (t.npcs || []).find((n) => n.name === h.name);
    for (const rel of t.relationships || []) for (const side of ['1', '2']) {
      if (rel[`npc${side}Name`] !== h.name) continue;
      out.ties++; const w = rel[`npc${side}Role`];
      const k = `${h.gender}`; out.bySex[k] = out.bySex[k] || { ties: 0, equal: 0 }; out.bySex[k].ties++;
      if (w === card.role) { out.equal++; out.bySex[k].equal++; } else out.differ.push([town, h.name, h.gender, card.role, card.title, w]);
    }
  }
}
console.log(JSON.stringify({ holders: out.holders, ties: out.ties, equal: out.equal, differ: out.differ.length, bySex: out.bySex }));
const kinds = {}; for (const d of out.differ) { const k = `${d[2]} role="${d[3]}" title="${d[4]}" tie="${d[5]}"`; kinds[k] = (kinds[k] || 0) + 1; }
for (const [k, n] of Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(n, k);
