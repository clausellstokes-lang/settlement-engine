// mechanical sweep: sex-wrong words in the printed honorific or stored title; doubled words on the rendered pages
import { readFileSync } from 'node:fs';
const cards = JSON.parse(readFileSync('/home/user/scratch/q2/cards.json', 'utf8'));
const MALE = /\b(Priest|Lord|Abbot|King|Father|Brother|Sir|Headman|Monk|Prince|Duke|Baron|Emir|Raja|Maharaja|Khan|Boyar|Godi|Dominus|Foreman|Dairyman|Tollman|Ferryman|Fisherman|Alderman|Spokesman|Goodman|Merchant Prince|Huey|Huehue|Beg|Basileus)\b/;
const FEMALE = /\b(Priestess|Lady|Abbess|Queen|Mother|Sister|Dame|Mistress|Nun|Princess|Duchess|Baroness|Emira|Rani|Maharani|Khatun|Boyarina|Gydja|Domina|Midwife|Goodwife|Alewife|Madam|Matron|Ilama|Begim|Basilissa|Sheikha)\b/;
const malew = (s) => { const m = MALE.exec(s || ''); return m && !(/Priestess/.test(s) && m[1] === 'Priest') ? m[1] : null; };
const femw = (s) => { const m = FEMALE.exec(s || ''); return m ? m[1] : null; };
const bad = {}; const ex = {};
const add = (k, c) => { bad[k] = (bad[k] || 0) + 1; (ex[k] ||= []).length < 6 && ex[k].push(`${c.town} ${c.culture} ${c.size} ${c.sex} face="${c.face}" hon="${c.hon}" title="${c.title}"`); };
for (const c of cards) {
  if (c.sex === 'female' && malew(c.hon)) add(`F holder, male word in honorific: ${malew(c.hon)}`, c);
  if (c.sex === 'male' && femw(c.hon)) add(`M holder, female word in honorific: ${femw(c.hon)}`, c);
  const tt = (c.title || '').replace(/^the /, ' ');
  if (c.sex === 'female' && /\b(priest|lord|abbot|headman|monk|king|father|brother|man)\b/.test(tt) && !/priestess/.test(tt)) add(`F holder, male word in stored title: ${tt.trim()}`, c);
  if (c.sex === 'male' && /\b(priestess|lady|abbess|mother|sister|wife|madam|matron)\b/.test(tt)) add(`M holder, female word in stored title: ${tt.trim()}`, c);
}
for (const [k, n] of Object.entries(bad).sort((a, b) => b[1] - a[1])) { console.log(n, k); for (const e of ex[k]) console.log('    ', e); }
// doubled words / glued honorifics on every rendered line (owner and players)
const renders = [...readFileSync('/home/user/scratch/render/title.jsonl', 'utf8').trim().split('\n'), ...readFileSync('/home/user/scratch/render/gov.jsonl', 'utf8').trim().split('\n')].map((l) => JSON.parse(l)).filter((r) => r.id.startsWith('tip/') || r.id.startsWith('new/'));
const dbl = {}; const dex = [];
for (const r of renders) for (const side of ['views', 'shareViews']) for (const [tab, ls] of Object.entries(r[side] || {})) for (const l of ls) {
  for (const m of l.matchAll(/\b(the|The|a|an|Lord|Lady|Priest|Priestess|Senior|Chief|Overseer|Keeper|Elder|Abbot|Abbess|Master|Mayor|Headman|Infirmarian)\s+\1\b/gi)) { const k = m[0]; dbl[k] = (dbl[k] || 0) + 1; if (dex.length < 12) dex.push(`${r.id} ${side} ${tab}: …${l.slice(Math.max(0, m.index - 60), m.index + 60)}…`); }
}
console.log('doubled:', JSON.stringify(dbl)); for (const e of dex) console.log('   ', e);
