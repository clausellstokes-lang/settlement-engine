// READER 127 DELTA: the honorific on both pages, saved towns (base records) under base code vs tip2 code, and tip2 births under tip2 code
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const B = '/home/user/base/src'; const T = '/home/user/tip2/src';
const { cardHonorificOf: bHon } = await import(`${B}/domain/people/cardDoor.js`);
const { cardHonorificOf: tHon } = await import(`${T}/domain/people/cardDoor.js`);
const { toPublicSafe: bPub } = await import(`${B}/domain/display/publicSafe.js`);
const { toPublicSafe: tPub } = await import(`${T}/domain/display/publicSafe.js`);
const ld = (tree, k) => JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${tree}/${k}.json.gz`)).toString('utf8'));
const safe = (f) => { try { return f(); } catch (e) { return `ERR ${String(e).slice(0, 80)}`; } };
const cnt = {}; const ex = {};
const add = (k, s) => { cnt[k] = (cnt[k] || 0) + 1; (ex[k] ||= []).length < 5 && ex[k].push(s); };
let savedCards = 0; let bornCards = 0; let towns = 0;
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/base/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const key = `${c}/${f.replace('.json.gz', '')}`; towns += 1;
  const rec = ld('base', key); const culture = rec.config?.culture || rec.culture || '?';
  const bp = bPub(rec); const tp = tPub(rec);
  const bById = new Map((bp.npcs || []).map((n) => [n.id, n])); const tById = new Map((tp.npcs || []).map((n) => [n.id, n]));
  for (const card of rec.npcs || []) {
    if (!card?.institution) continue; savedCards += 1;
    const face = card.institution.title; const sex = card.gender;
    const bo = safe(() => bHon(card, rec)); const to = safe(() => tHon(card, rec));
    const bpc = bById.get(card.id); const tpc = tById.get(card.id);
    const bpl = bpc && bpc.title != null && bpc.institution ? safe(() => bHon(bpc, bp)) : null;
    const tpl = tpc && tpc.title != null && tpc.institution ? safe(() => tHon(tpc, tp)) : null;
    const tag = `${key} ${culture} ${sex} face="${face}" title="${card.title}"`;
    if (bo !== to) add(`SAVED owner moved: ${face} (${sex}) "${bo}" -> "${to}"`, tag);
    if (bpl !== tpl) add(`SAVED players moved: ${face} (${sex}) "${bpl}" -> "${tpl}"`, tag);
    if (bpl != null && bo !== bpl) add(`LINE base owner!=players: ${face} (${sex}) "${bo}" / "${bpl}"`, tag);
    if (tpl != null && to !== tpl) add(`SAVED tip2 owner!=players: ${face} (${sex}) "${to}" / "${tpl}"`, tag);
  }
  const r2 = ld('tip2', key); const p2 = tPub(r2); const p2ById = new Map((p2.npcs || []).map((n) => [n.id, n]));
  for (const card of r2.npcs || []) {
    if (!card?.institution) continue; bornCards += 1;
    const pc = p2ById.get(card.id); if (!pc || pc.title == null || !pc.institution) continue;
    const o = safe(() => tHon(card, r2)); const p = safe(() => tHon(pc, p2));
    if (o !== p) add(`BORN tip2 owner!=players: ${card.institution.title} (${card.gender}) "${o}" / "${p}"`, `${key} ${r2.config?.culture} ${card.name} title="${card.title}"`);
  }
}
const out = { towns, savedCards, bornCards, cnt, ex };
writeFileSync('/home/user/scratch/d2/savedhon.json', JSON.stringify(out, null, 1));
const sum = (re) => Object.entries(cnt).filter(([k]) => re.test(k)).reduce((a, [, n]) => a + n, 0);
console.log({ towns, savedCards, bornCards, savedOwnerMoved: sum(/^SAVED owner moved/), savedPlayersMoved: sum(/^SAVED players moved/), savedMixedPages: sum(/^SAVED tip2 owner!=players/), bornMixedPages: sum(/^BORN/), lineMixedPages: sum(/^LINE/) });
