// 127-20's face key against a DM's edited title: the seat phrase of a dual-hat leader whose face word is the office's word,
// title edited (role, the office, kept), line code against tip code; and how many born cards are of that kind
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const L = await import('/home/user/w-line/src/domain/people/cardPowers.js');
const T = await import('/home/user/w-tip/src/domain/people/cardPowers.js');
const ld = (t, k) => JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${t}/${k}.json.gz`)).toString('utf8'));
const lastWord = (w) => String(w).toLowerCase().split(/[\s-]+/).filter(Boolean).pop() || '';
for (const [k, name] of [['V/dp-village-126', 'Eadgyth Klein'], ['V/dp-hamlet-3', 'Dervla Brennan']]) {
  for (const tree of ['line', 'tip']) {
    const rec = ld(tree, k); const c = rec.npcs.find((n) => n.name === name);
    const H = tree === 'line' ? L.cardHatsOf : T.cardHatsOf;
    const before = H(c); const edited = { ...c, title: 'the lamp-warden' };
    console.log(`${k} ${name} [${tree} code, ${tree} birth] face="${c.institution.title}" title="${c.title}" role="${c.role}": hats "${before}" | title edited to "the lamp-warden": "${H(edited)}"`);
  }
}
const kinds = {};
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/tip/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const rec = ld('tip', `${c}/${f.replace('.json.gz', '')}`);
  for (const n of rec.npcs || []) { const o = T.cardOfficeOf(n); if (o && lastWord(n.institution?.title) === lastWord(o)) { const k = `${n.institution.title} + ${o}`; kinds[k] = (kinds[k] || 0) + 1; } }
}
console.log('dual-hat cards whose face word is the office word (the tip births):', JSON.stringify(kinds));
