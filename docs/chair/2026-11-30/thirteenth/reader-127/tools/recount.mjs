// READER 127 (second seat), question (4): the named limits re-counted on my own births.
// (a) SAVED: the line's births (a town saved at the line) read by the line's code and by the tip's code, owner and players:
//     every woman priest's honorific; (b) the woman boat-master and the woman headman on the tip's births;
// (c) a DM-edited woman dean (C dp-town-14, Floria Strabo, title edited to "the lamp-warden"), line and tip code.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const LS = '/home/user/w-line/src'; const TS = '/home/user/w-tip/src';
const { cardHonorificOf: lHon } = await import(`${LS}/domain/people/cardDoor.js`);
const { cardHonorificOf: tHon } = await import(`${TS}/domain/people/cardDoor.js`);
const { toPublicSafe: lPub } = await import(`${LS}/domain/display/publicSafe.js`);
const { toPublicSafe: tPub } = await import(`${TS}/domain/display/publicSafe.js`);
const ld = (t, k) => JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${t}/${k}.json.gz`)).toString('utf8'));
const safe = (f) => { try { return f(); } catch (e) { return `ERR ${String(e).slice(0, 60)}`; } };
const cnt = {}; const ex = {}; const add = (k, s) => { cnt[k] = (cnt[k] || 0) + 1; (ex[k] ||= []).length < 4 && ex[k].push(s); };
let boat = 0; const boatTowns = new Set(); let headman = 0; const headmanTowns = new Set(); let savedWomenPriests = 0;
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/line/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const key = `${c}/${f.replace('.json.gz', '')}`;
  const rec = ld('line', key); const lp = safe(() => lPub(rec)); const tp = safe(() => tPub(rec));
  const lpBy = new Map((lp.npcs || []).map((n) => [n.id, n])); const tpBy = new Map((tp.npcs || []).map((n) => [n.id, n]));
  for (const card of rec.npcs || []) {
    if (card?.institution?.title !== 'the priest' || card.gender !== 'female') continue;
    savedWomenPriests += 1;
    const lo = safe(() => lHon(card, rec)); const to = safe(() => tHon(card, rec));
    const lpc = lpBy.get(card.id); const tpc = tpBy.get(card.id);
    const lpl = lpc?.institution ? safe(() => lHon(lpc, lp)) : null; const tpl = tpc?.institution ? safe(() => tHon(tpc, tp)) : null;
    const tag = `${key} ${rec.culturalIdentity?.key ?? '?'} ${card.name} title="${card.title}"`;
    add(`SAVED woman priest, owner: line "${lo}" -> tip "${to}"`, tag);
    add(`SAVED woman priest, players: line "${lpl}" -> tip "${tpl}"`, tag);
  }
  const t = ld('tip', key);
  let b = 0; let h = 0;
  for (const card of t.npcs || []) {
    if (card?.gender === 'female' && card.institution?.title === 'the boat-headman' && card.title === 'the boat-master') b += 1;
    if (card?.gender === 'female' && card.institution?.title === 'the headman' && card.title === 'the chief') h += 1;
  }
  boat += b; if (b) boatTowns.add(key); headman += h; if (h) headmanTowns.add(key);
}
console.log('saved women priests (line births):', savedWomenPriests);
for (const [k, n] of Object.entries(cnt).sort((a, b) => b[1] - a[1])) console.log(`  ${n}\t${k}\t${ex[k].slice(0, 2).join(' | ')}`);
console.log('tip births: woman boat-master cards', boat, 'towns', boatTowns.size, [...boatTowns].filter((k) => k.startsWith('C')).length, 'C');
console.log('tip births: woman headman "the chief" cards', headman, 'towns', headmanTowns.size, [...headmanTowns].join(' '));
// (c) the DM-edited woman dean
for (const [tree, H, P] of [['line', lHon, lPub], ['tip', tHon, tPub]]) {
  const rec = ld(tree, 'C/dp-town-14');
  const card = (rec.npcs || []).find((n) => n.name === 'Floria Strabo');
  if (!card) { console.log(tree, 'no Floria Strabo'); continue; }
  const before = H(card, rec);
  card.title = 'the lamp-warden'; card.role = 'the lamp-warden';
  const pub = P(rec); const pc = (pub.npcs || []).find((n) => n.id === card.id);
  console.log(`DM-edited woman dean, ${tree}: face="${card.institution?.title}" gender=${card.gender}; honorific before edit "${before}", after edit owner "${H(card, rec)}" players "${pc ? H(pc, pub) : null}"`);
}
