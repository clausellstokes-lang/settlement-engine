// READER 124b 2: node analyze-voices.mjs <VOICES-*.jsonl...>: the voices' plan under a power's rename, card by card.
// A card is [kind, id, text, speaker, role, liar]. A POWER card's key is read from its name at the tip, so born and renamed power
// cards are paired by the roster position of the power the key names; every other card by its key. The words are compared with each
// power's old and new name folded to one token (the {seat} fill is the name itself).
import { readFileSync } from 'node:fs';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const slug = (n) => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
function arm(olds, news, born, renamed, T, tag, seed, ex) {
  const pairs = []; olds.forEach((o, i) => { if (o) pairs.push([o, i]); if (news[i]) pairs.push([news[i], i]); }); pairs.sort((a, b) => b[0].length - a[0].length);
  const canon = (t) => { let s = String(t); for (const [n, i] of pairs) { const bare = n.replace(/^the\s+/i, ''); s = s.replace(new RegExp(`(?:[Tt]he\\s+)?${esc(bare)}`, 'g'), `§P${i}`); } return s; };
  const posOf = (id, list) => { const i = list.findIndex((n) => n && (`faction.${slug(n)}` === id || n === id)); return i >= 0 ? `power@${i}` : (/^faction\.at\d+$/.test(id) ? `power@${id.slice(10)}` : `power:${id}`); };
  const keyed = (cards, list) => new Map(cards.map((c) => [c[0] === 'power' ? posOf(c[1], list) : `${c[0]}:${c[1]}`, c]));
  const B = keyed(born, olds); const R = keyed(renamed, news);
  let moved = false;
  for (const k of new Set([...B.keys(), ...R.keys()])) { const b = B.get(k); const r = R.get(k); const kind = (b || r)[0];
    let st;
    if (b && !r) st = 'quote lost'; else if (!b && r) st = 'quote gained';
    else if (canon(b[2]) !== canon(r[2])) st = 're-dealt: other words'; else if (b[3] !== r[3] || b[4] !== r[4]) st = 're-dealt: other speaker'; else st = b[2] !== r[2] ? 'same (the name inside the words)' : 'same';
    T[`${tag} ${kind}: ${st}`] = (T[`${tag} ${kind}: ${st}`] || 0) + 1;
    if (!/^same/.test(st)) { moved = true; (T[`${tag} towns where a ${kind} card moves`] ||= new Set()).add(seed); if (ex.length < 14 && kind !== 'power') ex.push(`${seed} ${tag} ${kind} ${st}: ${JSON.stringify(b || null).slice(0, 150)} -> ${JSON.stringify(r || null).slice(0, 150)}`); }
  }
  T[`${tag} towns`] = (T[`${tag} towns`] || 0) + 1; if (moved) T[`${tag} towns where the plan moves`] = (T[`${tag} towns where the plan moves`] || 0) + 1;
  T[`${tag} cards born`] = (T[`${tag} cards born`] || 0) + born.length;
}
for (const f of process.argv.slice(2)) {
  const T = {}; const ex = []; let errors = 0; const served = { ownerAudience: 0, readerAudience: 0, readerOnOwnerRecord: 0 };
  for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); if (j.error) { errors += 1; ex.push(`${j.seed} ERROR ${j.error.slice(0, 200)}`); continue; }
    arm(j.olds, j.news, j.born, j.renamed, T, 'main', j.seed, ex); for (const k of Object.keys(served)) served[k] += j.served?.[k] || 0;
    if (j.coup) arm(j.coup.olds, j.coup.news, j.coup.born, j.coup.renamed, T, 'coup', j.seed, ex); }
  console.log(`== ${f.split('/').pop()}: errors ${errors}; quotes on the SERVED record: read as the owner ${served.ownerAudience}, read as the reader ${served.readerAudience}; the owner's record read as the reader ${served.readerOnOwnerRecord}`);
  for (const k of Object.keys(T).sort()) console.log(`   ${k}: ${T[k] instanceof Set ? T[k].size : T[k]}`);
  console.log(ex.map((x) => `   ${x}`).join('\n'));
}
