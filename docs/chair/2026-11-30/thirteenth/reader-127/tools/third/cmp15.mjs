// READER 127 (third seat): the 15 Elder Priest towns on five pairings (a tip/tip, b prev/prev, c line/line, d tip code on prev
// births, e tip code on line births). (1) per surface, lines printing "Elder Priest" (the man's word) / "Elder Priestess";
// (2) a vs d and a vs b and a vs e: every line that differs, with the office word folded ("Elder Priestess" -> "Elder Priest").
import { readFileSync, existsSync } from 'node:fs';
const R = '/home/user/scratch/render';
const ep = JSON.parse(readFileSync(`${R}/ep15.json`, 'utf8'));
const load = (p) => { const m = new Map(); for (const f of [`${R}/pages15-${p}.jsonl`, `${R}/surf15-${p}.jsonl`]) { if (!existsSync(f)) continue; for (const l of readFileSync(f, 'utf8').trim().split('\n')) { const r = JSON.parse(l); const k = r.id.slice(2); m.set(k, { ...(m.get(k) || {}), ...r }); } } return m; };
const P = Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((p) => [p, load(p)]));
const SURF = ['views', 'shareViews', 'dmShareViews', 'pdf', 'pdfvm', 'foundry', 'foundryDraft', 'tonight', 'tonightPlayers', 'grounding', 'voices', 'search', 'session', 'worldBook', 'worldBookPlayer'];
const linesOf = (r, s) => { const v = r?.[s]; if (!v) return []; if (Array.isArray(v)) return v.map(String); return Object.entries(v).flatMap(([t, ls]) => (Array.isArray(ls) ? ls : [ls]).map((x) => `${t} :: ${x}`)); };
const MAN = /\bElder Priest\b(?!ess)/; const HER = /\bElder Priestess\b/;
const fold = (s) => s.replace(/\bElder Priestess\b/g, 'Elder Priest');
let errors = 0;
for (const p of Object.keys(P)) for (const [k, r] of P[p]) { const e = Object.keys(r).filter((x) => /Err$|^error$/.test(x)); if (e.length) { errors++; console.log('ERR', p, k, e.map((x) => `${x}: ${String(r[x]).slice(0, 160)}`).join(' | ')); } }
console.log('render errors', errors, 'rows', Object.fromEntries(Object.entries(P).map(([p, m]) => [p, m.size])));
console.log('\n(1) per pairing, per surface: [man lines | her lines] summed over the 8 women\'s towns; then over the 7 men\'s towns');
for (const p of Object.keys(P)) {
  const row = {}; const rowM = {};
  for (const h of ep) { const r = P[p].get(h.town); for (const s of SURF) { const ls = linesOf(r, s); const man = ls.filter((x) => MAN.test(x)).length; const her = ls.filter((x) => HER.test(x)).length; const t = h.gender === 'female' ? row : rowM; t[s] = t[s] || [0, 0]; t[s][0] += man; t[s][1] += her; } }
  console.log(`${p} women:`, Object.entries(row).map(([s, [m, h]]) => `${s} ${m}|${h}`).join('  '));
  console.log(`${p} men:  `, Object.entries(rowM).map(([s, [m, h]]) => `${s} ${m}|${h}`).join('  '));
}
const diff = (x, y, label, foldIt) => {
  let n = 0; const out = [];
  for (const h of ep) {
    const rx = P[x].get(h.town); const ry = P[y].get(h.town);
    for (const s of SURF) {
      const lx = linesOf(rx, s).map((l) => (foldIt ? fold(l) : l)); const ly = linesOf(ry, s).map((l) => (foldIt ? fold(l) : l));
      const cx = new Map(); for (const l of lx) cx.set(l, (cx.get(l) || 0) + 1); const cy = new Map(); for (const l of ly) cy.set(l, (cy.get(l) || 0) + 1);
      const onlyX = [...cx].filter(([l, c]) => (cy.get(l) || 0) !== c).map(([l]) => l); const onlyY = [...cy].filter(([l, c]) => (cx.get(l) || 0) !== c).map(([l]) => l);
      if (onlyX.length || onlyY.length) { n += onlyX.length + onlyY.length; out.push(`${h.town} [${s}] -${onlyX.length} +${onlyY.length}: - ${onlyX.slice(0, 3).map((l) => l.slice(0, 170)).join(' || ')} | + ${onlyY.slice(0, 3).map((l) => l.slice(0, 170)).join(' || ')}`); }
    }
  }
  console.log(`\n(2) ${label}: ${n} differing lines`); for (const o of out.slice(0, 60)) console.log('  ', o);
};
diff('a', 'd', 'TWIN: tip code, tip-born vs 1ef21e695-born, office word folded', true);
diff('a', 'd', 'TWIN: tip code, tip-born vs 1ef21e695-born, raw', false);
diff('b', 'a', '1ef21e695 (its code, its births) vs the tip, raw', false);
diff('b', 'a', '1ef21e695 vs the tip, office word folded', true);
