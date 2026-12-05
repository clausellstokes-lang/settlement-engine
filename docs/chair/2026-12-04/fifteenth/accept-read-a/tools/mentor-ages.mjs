// usage: node mentor-ages.mjs <out/tree dir> — for each town: mentor_student relationships (npc1 = the elder's part),
// ages from the record's age bands; counts pairs where the elder's part is played by someone 10+ years younger.
import fs from 'node:fs';
const dir = process.argv[2];
const band = (a) => {
  if (typeof a !== 'string') return null;
  const m = a.match(/^(early|mid|late)?\s*-?\s*(teens|twenties|thirties|forties|fifties|sixties|seventies|eighties|nineties)$/i);
  if (!m) return null;
  const base = { teens: 13, twenties: 20, thirties: 30, forties: 40, fifties: 50, sixties: 60, seventies: 70, eighties: 80, nineties: 90 }[m[2].toLowerCase()];
  const off = m[1] ? { early: 2, mid: 5, late: 8 }[m[1].toLowerCase()] : 5;
  return base + off;
};
let tot = 0, inv10 = 0, inv = 0; const ex = [];
for (const t of fs.readdirSync(dir).sort()) {
  const f = `${dir}/${t}/record.json`; if (!fs.existsSync(f)) continue;
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  const ages = new Map();
  (function walk(o) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach(walk); return; }
    { const ag = o.physical?.age ?? o.age; if (typeof o.name === "string" && band(ag) != null && !ages.has(o.name)) ages.set(o.name, { n: band(ag), b: ag }); }
    for (const v of Object.values(o)) walk(v); })(r);
  const rels = r?.town?.relationships || [];
  let tTot = 0, tInv10 = 0;
  for (const x of rels) {
    if (x?.type !== 'mentor_student') continue;
    const a = ages.get(x.npc1Name), b = ages.get(x.npc2Name);
    if (!a || !b) { console.log(`${t}: no age for ${x.npc1Name} or ${x.npc2Name}`); continue; }
    tTot++; tot++;
    if (a.n < b.n) inv++;
    if (b.n - a.n >= 10) { tInv10++; inv10++; ex.push(`${t}: ${x.npc1Name} (${a.b}) in the elder's part for ${x.npc2Name} (${b.b}): "${x.description.slice(0, 70)}"`); }
  }
  console.log(`${t}: mentor lines ${tTot}, elder's part younger by 10+ years ${tInv10}`);
}
console.log(`TOTAL mentor lines ${tot}; elder's part younger at all ${inv}; younger by 10+ years ${inv10}`);
ex.forEach((e) => console.log(' - ' + e));
