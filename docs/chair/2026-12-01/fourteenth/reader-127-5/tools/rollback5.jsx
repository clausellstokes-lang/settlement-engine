// READER 127-5 (3, roll-back): the LINE's code reading a town saved at the TIP, card by card, against the line's own record of the
// same birth: the campaign archetype (npcAgency.inferRoleArchetype), the seat phrase (cardPowers.cardHatsOf), the seat rank.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inferRoleArchetype } from 'TREE/src/domain/worldPulse/npcAgency.js';
import { cardHatsOf } from 'TREE/src/domain/people/cardPowers.js';
import { seatTitleRankOf } from 'TREE/src/domain/dossier/seatHolder.js';
export function run(out) {
  const B = '/home/user/s5/births'; const res = { towns: 0, cards: 0, archDiff: 0, archTowns: new Set(), byFace: {}, hatsDiff: 0, hatsTowns: new Set(), hatsEx: [], rankDiff: 0, gov: 0 };
  for (const sub of ['C', 'V']) for (const f of readdirSync(`${B}/line/${sub}`).filter((x) => x.endsWith('.gz')).sort()) {
    const L = JSON.parse(gunzipSync(readFileSync(`${B}/line/${sub}/${f}`)).toString()), T = JSON.parse(gunzipSync(readFileSync(`${B}/tip/${sub}/${f}`)).toString());
    const lm = new Map((L.npcs || []).map((n) => [n.id, n])); res.towns++;
    for (const t of T.npcs || []) {
      const l = lm.get(t.id); if (!l || l.name.replace(/ \(.*\)$/, '') !== t.name.replace(/ \(.*\)$/, '')) continue; res.cards++;
      const a = inferRoleArchetype(l), b = inferRoleArchetype(t);
      if (a !== b) { res.archDiff++; res.archTowns.add(`${sub}/${f}`); const k = `${t.institution?.title} (${t.title}): ${a} -> ${b}`; res.byFace[k] = (res.byFace[k] || 0) + 1; }
      const ha = cardHatsOf(l), hb = cardHatsOf(t); const norm = (s) => String(s).replace(/the senior priestess|the senior priest|the chief priestess|the chief priest|the priestess|the overseer|the granary keeper|the peat-master|the keeper of the sick/g, 'X').replace(/the dean|the bishop|the priest|the reeve|the granary reeve|the peat-reeve|the hospitaller/g, 'X');
      if (norm(ha) !== norm(hb)) { res.hatsDiff++; res.hatsTowns.add(`${sub}/${f}`); if (res.hatsEx.length < 8) res.hatsEx.push(`${sub}/${f} ${t.name}: line "${ha}" | tip-saved at the line "${hb}"`); }
      if (seatTitleRankOf(l) !== seatTitleRankOf(t)) res.rankDiff++;
    }
  }
  res.archTowns = res.archTowns.size; res.hatsTowns = res.hatsTowns.size;
  writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(JSON.stringify({ ...res, byFace: Object.keys(res.byFace).length, hatsEx: res.hatsEx.length }));
}
