// READER 127-5 (4): per plant, the words printed beside the planted person (every surface), tip and line, counted by snippet.
import { readFileSync, writeFileSync } from 'node:fs';
const r = JSON.parse(readFileSync('/home/user/s5/results/plants.json', 'utf8'));
const W = ['Mother Superior', 'Father Abbot', 'die Oberpriesterin', 'The Senior Priestess', 'the senior  priestess', 'the senior priestess', 'the senior priest', 'the chief priestess', 'the chief priest', 'Elder Priestess', 'Elder Priest', 'the priestess', 'the priest', 'the dean', 'the bishop', 'Senior Priestess', 'Senior Priest', 'Chief Priestess', 'Chief Priest', 'Priestess', 'Priest', 'Dean', 'Bishop', 'Vicar', 'Pastor', 'Reverend'];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const out = [];
for (const p of r) {
  const row = { id: p.id, label: p.label, set: p.set };
  for (const t of ['tip', 'line']) {
    const cnt = {}; const ex = {};
    for (const [k, v] of Object.entries(p[t] || {})) for (const s0 of v) { let s = s0;
      for (const w of W) { const re = new RegExp(`(?<![\\w-])${esc(w)}(?![\\w-])`, 'g'); if (re.test(s)) { cnt[w] = (cnt[w] || 0) + 1; (ex[w] ||= `${k}: ${s0.replace(/\s+/g, ' ').trim()}`); s = s.replace(new RegExp(`(?<![\\w-])${esc(w)}(?![\\w-])`, 'g'), '#'); } } }
    row[t] = cnt; row[`${t}Ex`] = ex;
  }
  out.push(row);
}
writeFileSync('/home/user/s5/results/plantjudge5.json', JSON.stringify(out, null, 1));
for (const o of out) { console.log(`\n${o.id} ${JSON.stringify(o.set)}\n  tip : ${JSON.stringify(o.tip)}\n  line: ${JSON.stringify(o.line)}`); }
