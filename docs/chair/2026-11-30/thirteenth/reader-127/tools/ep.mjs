// the 8 villages: every rendered line holding "Elder Priest" (the man's form) or "Elder Priestess", per tree and page
import { readFileSync } from 'node:fs';
const V = ['V/dp-village-126', 'V/dp-village-127', 'V/dp-village-148', 'V/dp-village-16', 'V/dp-village-31', 'V/dp-village-49', 'V/dp-village-51', 'V/dp-village-70'];
const tot = {};
for (const t of ['line', 'e0b8', 'tip']) {
  const rows = new Map(readFileSync(`/home/user/scratch/render/dual-${t}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((r) => [r.id.replace(/^[^/]+\//, ''), r]));
  for (const k of V) for (const [page, views] of [['owner', rows.get(k).views], ['players', rows.get(k).shareViews]]) {
    for (const [v, ls] of Object.entries(views)) for (const l of ls) {
      const man = (l.match(/\bElder Priest\b(?!ess)/g) || []).length; const her = (l.match(/\bElder Priestess\b/g) || []).length;
      if (man) { const kk = `${t} ${page} MAN`; tot[kk] = (tot[kk] || 0) + man; if (t === 'tip') console.log(`TIP ${page} ${k} ${v} :: ${l.slice(0, 160)}`); }
      if (her) { const kk = `${t} ${page} HER`; tot[kk] = (tot[kk] || 0) + her; }
    }
  }
}
console.log(JSON.stringify(tot, null, 1));
