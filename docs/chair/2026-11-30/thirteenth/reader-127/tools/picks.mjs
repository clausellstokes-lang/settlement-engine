// READER 127 DELTA F8: the printed honorific per face and sex, base code on base births vs tip2 code on tip2 births (owner page)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const { cardHonorificOf: bHon } = await import('/home/user/base/src/domain/people/cardDoor.js');
const { cardHonorificOf: tHon } = await import('/home/user/tip2/src/domain/people/cardDoor.js');
const ld = (tree, k) => JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${tree}/${k}.json.gz`)).toString('utf8'));
const dist = { base: {}, tip2: {} };
const add = (side, face, sex, h) => { const k = `${face} | ${sex}`; (dist[side][k] ||= {}); dist[side][k][h] = (dist[side][k][h] || 0) + 1; };
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/base/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const key = `${c}/${f.replace('.json.gz', '')}`;
  for (const [side, tree, H] of [['base', 'base', bHon], ['tip2', 'tip2', tHon]]) {
    const rec = ld(tree, key);
    for (const card of rec.npcs || []) { if (!card?.institution) continue; let h; try { h = H(card, rec); } catch (e) { h = 'ERR'; } add(side, card.institution.title, card.gender, String(h)); }
  }
}
writeFileSync('/home/user/scratch/d2/picks.json', JSON.stringify(dist, null, 1));
const faces = new Set([...Object.keys(dist.base), ...Object.keys(dist.tip2)]);
let changed = 0; const out = [];
for (const k of [...faces].sort()) { const a = JSON.stringify(dist.base[k] || {}); const b = JSON.stringify(dist.tip2[k] || {}); if (a !== b) { changed += 1; out.push(`${k}: base ${a} | tip2 ${b}`); } }
console.log('face|sex rows', faces.size, 'differing', changed); for (const o of out) console.log(' ', o.slice(0, 300));
