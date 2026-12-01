// READER 127-4: compare the twin's two trees (mint ON = tip, mint OFF), line by line, arm by arm. Every arm's output was hashed
// with the office word folded, so ANY difference is a difference beyond the office word.
// usage: node compare4.mjs <prefix e.g. $S/twin4/W> <out.json>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [P, OUT] = process.argv.slice(2);
const rd = (t) => ['a', 'b'].flatMap((x) => (existsSync(`${P}-${t}-${x}.jsonl`) ? readFileSync(`${P}-${t}-${x}.jsonl`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []));
const A = new Map(rd('tip').map((r) => [r.id, r])); const B = new Map(rd('off').map((r) => [r.id, r]));
const res = { towns: 0, errors: [], arms: {}, editTowns: [], twoHolders: 0, editSeedsDiffer: 0, editSeeds: 0, slotLoss: 0 };
const arm = (k) => (res.arms[k] ||= { items: 0, differ: 0, townsDiffer: 0, ex: [] });
for (const [id, a] of A) {
  const b = B.get(id); res.towns++;
  if (!b || a.error || b.error) { res.errors.push({ id, a: a.error, b: b?.error || (!b && 'missing') }); continue; }
  for (const k of ['plain', 'edit', 'hist', 'rare']) {
    const x = arm(k); let d = 0;
    for (let i = 0; i < Math.max(a[k].length, b[k].length); i++) { x.items++; if (a[k][i] !== b[k][i]) { x.differ++; d++; } }
    if (d) { x.townsDiffer++; if (x.ex.length < 12) x.ex.push(`${id}: ${d} of ${a[k].length}`); }
  }
  for (const k of ['cast', 'chook']) {
    const x = arm(k); let d = 0;
    for (const K of Object.keys(a[k])) { x.items++; if (a[k][K] !== b[k][K]) { x.differ++; d++; if (x.ex.length < 12) x.ex.push(`${id} ${K}`); } }
    if (d) x.townsDiffer++;
  }
  for (const k of ['hooks', 'io']) { const x = arm(k); x.items++; if (a[k] !== b[k]) { x.differ++; x.townsDiffer++; x.ex.push(id); } }
  // the edited holder's reroll, in detail
  let townDiff = 0, townTwo = 0, townLoss = 0;
  a.editSlots.forEach((sa, i) => {
    const sb = b.editSlots[i]; res.editSeeds++;
    if (a.edit[i] !== b.edit[i]) { res.editSeedsDiffer++; townDiff++; }
    if ((sa[3] || []).length > 1) { res.twoHolders++; townTwo++; }
    if (sb && sa[1] !== sb[1]) { res.slotLoss++; townLoss++; }
  });
  if (townDiff) res.editTowns.push({ id, seedsDiffer: townDiff, twoHoldersAtTip: townTwo, slotDiffers: townLoss, of: a.editSlots.length, tipEx: a.editSlots.find((s, i) => a.edit[i] !== b.edit[i]), offEx: b.editSlots.find((s, i) => a.edit[i] !== b.edit[i]) });
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, errors: res.errors.length, arms: Object.fromEntries(Object.entries(res.arms).map(([k, v]) => [k, `${v.differ}/${v.items} items, ${v.townsDiffer} towns`])), edit: { seeds: res.editSeeds, differ: res.editSeedsDiffer, towns: res.editTowns.length, twoHoldersAtTip: res.twoHolders, herSlotDiffers: res.slotLoss } }));
