// READER 127 Q8: the COMMITTED (stale, as deployed-if-built) aiGroundingBundle on new-named towns and their old-name twins
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const m = await import('/home/user/tip/supabase/functions/_shared/aiGroundingBundle.js');
const SWAP = [['High Temple Council', 'Ecclesiastical Council'], ['Temple Council', 'Church Council'], ['Council of Notables', 'Council of Aldermen'], ['high temple council', 'ecclesiastical council'], ['temple council', 'church council'], ['council of notables', 'council of aldermen'], ['high_temple_council', 'ecclesiastical_council'], ['temple_council', 'church_council'], ['council_of_notables', 'council_of_aldermen']];
const canon = (s) => { let x = s; for (const [n, o] of SWAP) x = x.split(n).join('<G>').split(o).join('<G>'); return x.replace(/\b([Aa])n? <G>/g, '$1 <G>'); };
const towns = ['V/dp-town-134', 'V/dp-town-26', 'V/dp-city-20', 'V/dp-town-7', 'V/dp-city-136', 'V/dp-town-41'];
for (const t of towns) {
  const now = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/tip/${t}.json.gz`)).toString('utf8'));
  let j = JSON.stringify(now); for (const [a, b] of SWAP) j = j.split(a).join(b); const old = JSON.parse(j);
  let pn, po, err = null;
  try { pn = JSON.stringify(m.buildAiGroundingPayload(now)); po = JSON.stringify(m.buildAiGroundingPayload(old)); } catch (e) { err = String(e).slice(0, 200); }
  if (err) { console.log(t, 'ERR', err); continue; }
  const gov = (now.powerStructure.factions || []).find((f) => f.isGoverning).faction;
  const a = canon(pn); const b = canon(po);
  let firstDiff = -1; for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) { firstDiff = i; break; }
  console.log(t, gov, 'payload bytes', pn.length, po.length, 'new name present', pn.includes(gov), 'equal once the name is one token:', a === b, firstDiff >= 0 ? `\n   new: …${a.slice(firstDiff - 80, firstDiff + 120)}\n   old: …${b.slice(firstDiff - 80, firstDiff + 120)}` : '');
}
