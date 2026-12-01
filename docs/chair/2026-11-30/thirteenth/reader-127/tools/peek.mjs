// node peek.mjs <tree> <townKey> <name> : every rendered line naming <name>, and every line holding Elder Priest(ess)/Headman, owner and players
import { readFileSync } from 'node:fs';
const [T, KEY, NAME] = process.argv.slice(2);
const r = readFileSync(`/home/user/scratch/render/dual-${T}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).find((x) => x.id === `${T}/${KEY}`);
if (!r || r.error) { console.log('NO ROW / ERR', r?.error?.slice(0, 300)); process.exit(0); }
for (const [page, views] of [['OWNER', r.views], ['PLAYERS', r.shareViews]]) {
  for (const [v, ls] of Object.entries(views || {})) for (const l of ls) {
    const hit = l.includes(NAME) || /Elder Priest|Headman\b/.test(l);
    if (hit) console.log(`${page} ${v} :: ${l.length > 260 ? l.slice(0, 260) + '…' : l}`);
  }
}
