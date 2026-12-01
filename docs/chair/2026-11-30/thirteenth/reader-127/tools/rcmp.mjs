// READER 127 (second seat): the rendered pages of the 138 dual-hat towns, the line / e0b8bb8fa / the tip.
// (a) every line, on both pages, naming a dual-hat card whose title is a holder's form: the seat phrase, its twin, the
//     Connection row, the card's power line; the doubled office counted per tree;
// (b) e0b8 -> tip, every line that differs per town and page (the delta on the page), printed whole;
// (c) the office's word beside each woman holder of a 127 form, by tree: "Elder Priest" (the man's) / "Elder Priestess".
import { readFileSync, writeFileSync } from 'node:fs';
const R = (t) => new Map(readFileSync(`/home/user/scratch/render/dual-${t}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [r.id.replace(/^[^/]+\//, ''), r]));
const T = { line: R('line'), e0b8: R('e0b8'), tip: R('tip') };
const census = JSON.parse(readFileSync('/home/user/scratch/d/dualhat-tip.json', 'utf8')).rows.filter((r) => r.face && r.title && r.face !== r.title);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const lastWord = (w) => String(w).toLowerCase().split(/[\s-]+/).filter(Boolean).pop() || '';
const errs = Object.fromEntries(Object.entries(T).map(([t, m]) => [t, [...m.values()].filter((r) => r.error).map((r) => `${r.id}: ${r.error.slice(0, 200)}`)]));
const linesOf = (r, page) => Object.entries((page === 'owner' ? r.views : r.shareViews) || {}).flatMap(([v, ls]) => ls.map((l) => [v, l]));
const out = { rows: { line: 0, e0b8: 0, tip: 0 }, errors: errs, doubled: {}, perCard: [], deltaE0Tip: {}, deltaTowns: [] };
for (const t of Object.keys(T)) out.rows[t] = T[t].size;
// (a) + (c): per card, per tree, per page
for (const c of census) {
  const rec = { town: c.town, name: c.name, gender: c.gender, face: c.face, title: c.title, office: c.office, trees: {} };
  for (const t of Object.keys(T)) {
    const r = T[t].get(c.town); if (!r || r.error) { rec.trees[t] = 'ERR'; continue; }
    rec.trees[t] = {};
    for (const page of ['owner', 'players']) {
      const all = linesOf(r, page);
      const named = all.filter(([, l]) => l.includes(c.name));
      // the doubled office: "<name>, <any title> and <office>" where the office's last word is the face's
      const doubledRe = new RegExp(`${esc(c.name)}, the [^,.;]*? and ${esc(c.office)}\\b`);
      const same = lastWord(c.face) === lastWord(c.office);
      const doubled = same ? named.filter(([, l]) => doubledRe.test(l)) : [];
      const manOffice = all.filter(([, l]) => new RegExp(`\\b${esc(c.office)}(?![a-z])`).test(l) && l.includes(c.name));
      const herOffice = all.filter(([, l]) => /Elder Priestess/.test(l) && l.includes(c.name));
      rec.trees[t][page] = { named: named.length, doubled: doubled.map(([v, l]) => `${v} :: ${l}`), officeBesideName: manOffice.map(([v, l]) => `${v} :: ${l}`), elderPriestessBesideName: herOffice.map(([v, l]) => `${v} :: ${l}`) };
      if (doubled.length) { const k = `${t} ${page}`; out.doubled[k] = (out.doubled[k] || 0) + doubled.length; }
    }
  }
  out.perCard.push(rec);
}
// (b) the page delta, e0b8 -> tip, per town and page (lines as sets per view)
for (const key of T.tip.keys()) {
  const a = T.e0b8.get(key); const b = T.tip.get(key); if (!a || !b || a.error || b.error) continue;
  const d = [];
  for (const page of ['owner', 'players']) {
    const A = page === 'owner' ? a.views : a.shareViews; const B = page === 'owner' ? b.views : b.shareViews;
    for (const v of new Set([...Object.keys(A || {}), ...Object.keys(B || {})])) {
      const sa = new Set((A || {})[v] || []); const sb = new Set((B || {})[v] || []);
      for (const l of sa) if (!sb.has(l)) d.push(`${page} ${v} - ${l}`);
      for (const l of sb) if (!sa.has(l)) d.push(`${page} ${v} + ${l}`);
    }
  }
  if (d.length) { out.deltaTowns.push(key); out.deltaE0Tip[key] = d; }
}
writeFileSync('/home/user/scratch/d/rcmp.json', JSON.stringify(out, null, 1));
console.log('rows', JSON.stringify(out.rows), 'errors', JSON.stringify(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k, v.length]))));
console.log('doubled office lines (tree page: count):', JSON.stringify(out.doubled));
console.log('towns whose page moved e0b8 -> tip:', out.deltaTowns.length, out.deltaTowns.join(' '));
