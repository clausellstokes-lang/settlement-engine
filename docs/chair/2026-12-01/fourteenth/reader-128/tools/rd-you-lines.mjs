// READER 128: node rd-you-lines.mjs <run dir> [regex] — every printed line of the owner's page, the session screen and the
// players' page that matches the regex (default: second person or the party, as a town line can say it), counted by TOWN
// (a line printed in a town counts once for that town), the town's own name folded to {town} so a template is one row.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [dir, re0] = process.argv.slice(2);
const RE = new RegExp(re0 || "\\b(you|your|yours|yourself|the players|the party|adventurers)\\b", 'i');
const rows = new Map(); let towns = 0;
for (const f of readdirSync(`${dir}/t`).filter((x) => x.endsWith('.json.gz'))) {
  const j = JSON.parse(gunzipSync(readFileSync(`${dir}/t/${f}`)).toString('utf8')); towns++;
  const name = String(j.town?.name || '');
  const seen = new Set();
  const take = (page, view, l) => {
    if (!RE.test(l)) return;
    const k = `${page}\t${name ? l.split(name).join('{town}') : l}`;
    if (seen.has(k)) return; seen.add(k);
    const r = rows.get(k) || { n: 0, views: new Set(), ex: `${j.summary.corpus}:${j.summary.seed}` }; r.n++; r.views.add(view); rows.set(k, r);
  };
  for (const [v, ls] of Object.entries(j.owner.full)) for (const l of ls) take('owner', v, l);
  for (const l of j.owner.chrome) take('owner', '(chrome)', l);
  for (const l of j.session) take('session', 'session', l);
  for (const [v, ls] of Object.entries(j.player.full)) for (const l of ls) take('player', v, l);
}
console.log(`towns ${towns}`);
for (const [k, r] of [...rows].sort((a, b) => b[1].n - a[1].n)) console.log(`${r.n}\t${[...r.views].slice(0, 3).join('|')}\t${r.ex}\t${k.slice(0, 300)}`);
