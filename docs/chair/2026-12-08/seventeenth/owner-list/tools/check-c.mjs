// OWNER-LIST C: a page's extracted rows grouped by the builder's row id and set against STATE-C.md's old and new (SAME, PART: the
// product's sentences inside the table's, DIFF), the unlabeled count, and each changed en.js key matched to a table row by its new
// words (a match is a lead, not a ruling: check it). Run from the repository root:
//   node docs/chair/2026-12-08/seventeenth/owner-list/tools/check-c.mjs <diff-c.tsv> <file regex> [keys-c.tsv]
import fs from 'node:fs';
const [diffP, re, keysP] = process.argv.slice(2);
const S = fs.readFileSync('docs/chair/2026-12-08/seventeenth/words-build/STATE-C.md', 'utf8').split('\n');
const B = new Map(); let hdr = null;
for (const l of S) { if (!l.startsWith('|')) { hdr = null; continue; } const c = l.split(/(?<!\\)\|/).slice(1, -1).map((x) => x.trim()); if (/^-+$/.test(c[0])) continue; if (!hdr) { hdr = c.map((x) => x.toLowerCase()); continue; } const g = (k) => c[hdr.indexOf(k)] ?? ''; if (hdr.includes('old') && hdr.includes('new')) B.set(g('row'), { where: g('where'), old: g('old'), new: g('new') }); }
const n = (s) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/`/g, '').replace(/\s+/g, ' ').replace(/^"|"$/g, '').trim();
const [h, ...L] = fs.readFileSync(diffP, 'utf8').trim().split('\n'); const H = h.split('\t');
const G = new Map();
for (const l of L) { const d = Object.fromEntries(l.split('\t').map((v, i) => [H[i], v])); if (!new RegExp(re).test(d.file) || /en\.js$/.test(d.file)) continue; const g = G.get(d.id) || { o: [], n: [], k: [] }; (d.side === '-' ? g.o : g.n).push(d.text); g.k.push(d.key + ':' + d.file.split('/').pop().replace(/\.jsx?$/, '') + ':' + (d.bline || d.tline)); G.set(d.id, g); }
for (const [id, g] of G) {
  const b = B.get(id); const o = g.o.join(' '), nw = g.n.join(' ');
  if (id === '?') { console.log(`?? ${g.k.length} unlabeled`); continue; }
  const same = b && n(b.old) === n(o) && n(b.new) === n(nw);
  const inc = b && n(b.old).includes(n(o)) && n(b.new).includes(n(nw));
  console.log(`${same ? 'SAME' : inc ? 'PART' : 'DIFF'} ${id} [${b ? b.where : 'NO TABLE ROW'}] ${g.k[0]}${same ? '' : `\n   P-: ${o}\n   P+: ${nw}\n   B-: ${b ? b.old : ''}\n   B+: ${b ? b.new : ''}`}`);
}
if (keysP) for (const l of fs.readFileSync(keysP, 'utf8').trim().split('\n')) { const [f, k, a, z] = l.split('\t'); if (f !== 'en.js') continue; let hit = ''; for (const [id, b] of B) if (n(b.new) && (n(z).includes(n(b.new)) || n(b.new).includes(n(z))) && n(z).length > 3) { hit = id; break; } console.log(`KEY ${k} -> ${hit || 'NO ROW'} | ${a.slice(0, 90)} => ${z.slice(0, 90)}`); }
