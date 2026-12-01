// READER 128: node rd-arrival-size.mjs <run dir> — how many towns print, on the owner's page and on the players' page, a
// SENTENCE that places the reader in the scene in the second person (arriving, passing, being seen, coming again), the class
// of the walker's one OWED arrival line ("…sees your group, and is gone."), which its regex sees only through "your group".
// Counted per town (a town counts once per pattern family), by view; the commonest sentences printed with their counts.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const dir = process.argv[2];
const RE = /\b(you (?:reach|come|arrive|enter|walk|approach|pass|meet)|as you (?:come|walk|pass|move|approach|enter|arrive|reach)|watch(?:es)? you|sees? you|hits you|reaches you|every time you|your group|before you can see|you can see|you come in|you come into)\b/i;
const sentences = (l) => l.split(/(?<=[.!?])\s+(?=[A-Z{“"])/);
let towns = 0; const any = { owner: 0, player: 0, session: 0 }; const views = new Map(); const sent = new Map();
for (const f of readdirSync(`${dir}/t`).filter((x) => x.endsWith('.json.gz'))) {
  const j = JSON.parse(gunzipSync(readFileSync(`${dir}/t/${f}`)).toString('utf8')); towns++;
  const name = String(j.town?.name || '');
  const hit = { owner: false, player: false, session: false };
  const take = (page, view, l) => {
    for (const s of sentences(l)) {
      if (!RE.test(s)) continue;
      hit[page] = true;
      const vk = `${page}\t${view}`; views.set(vk, (views.get(vk) || new Set()).add(f));
      const k = `${page}\t${name ? s.split(name).join('{town}') : s}`; sent.set(k, (sent.get(k) || new Set()).add(f));
    }
  };
  for (const [v, ls] of Object.entries(j.owner.full)) for (const l of ls) take('owner', v, l);
  for (const l of j.session) take('session', 'session', l);
  for (const [v, ls] of Object.entries(j.player.full)) for (const l of ls) take('player', v, l);
  for (const p of Object.keys(hit)) if (hit[p]) any[p]++;
}
console.log(`towns ${towns}; a second-person arrival sentence on the owner's page in ${any.owner}, the players' page in ${any.player}, the session screen in ${any.session}`);
for (const [k, s] of [...views].sort((a, b) => b[1].size - a[1].size)) console.log(`view\t${s.size}\t${k}`);
for (const [k, s] of [...sent].sort((a, b) => b[1].size - a[1].size).slice(0, 40)) console.log(`sentence\t${s.size}\t${k.slice(0, 240)}`);
