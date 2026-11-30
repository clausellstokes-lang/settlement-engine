// READER 127 Q5: tip code on towns saved at the base (base records) and on tip-born records
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const T = '/home/user/tip2/src';
const { applyNpcRenameToSettlement, applyFactionRenameToSettlement } = await import(`${T}/domain/factionRename.js`);
const { advanceTime } = await import(`${T}/domain/timeProgression.js`);
const { rulerKindOf } = await import(`${T}/domain/facts/rulerKind.js`);
const { powerKindOf } = await import(`${T}/domain/facts/powerKind.js`);
const { canonAll } = await import('/home/user/scratch/tools/phrases.mjs');
const ld = (tree, k) => JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${tree}/${k}.json.gz`)).toString('utf8'));
const sel = JSON.parse(readFileSync('/home/user/scratch/render/sel60.json', 'utf8')).map((r) => `${r.corpus}/${r.seed}`);
const FACES = ['the dean', 'the bishop', 'the hospitaller', 'the reeve', 'the granary reeve', 'the peat-reeve'];
let renOk = 0, renErr = 0, advOk = 0, advErr = 0, advDiff = 0; const advEx = []; const renEx = [];
for (const k of sel) {
  const b = ld('base', k); const t = ld('tip2', k);
  // (a) a person of the six faces renamed on the saved town
  const n = (b.npcs || []).find((x) => FACES.includes(x?.institution?.title));
  if (n) {
    try { const d = JSON.parse(JSON.stringify(b)); const r = applyNpcRenameToSettlement(d, n.name, `${n.name.split(' ')[0]} Renamed`); const s = JSON.stringify(d); renOk++; if (renEx.length < 4) renEx.push(`${k} ${n.name}: changed ${r.changed} touched ${r.touched.length}; stored title after rename "${d.npcs.find((x) => x.name.endsWith('Renamed'))?.title}"; old full name left ${s.split(n.name).length - 1}`); }
    catch (e) { renErr++; renEx.push(`${k} ERR ${String(e).slice(0, 160)}`); }
  }
  // (c) an advance of one month on the saved town and on the tip-born town, compared once the phrases are one token
  try {
    const ab = advanceTime(b, { interval: 'one_month' }); const at = advanceTime(t, { interval: 'one_month' }); advOk++;
    const strip = (x) => { const c = JSON.parse(JSON.stringify(x)); delete c.newSettlement?.publicProse; return canonAll(JSON.stringify(c)); };
    if (strip(ab) !== strip(at)) { advDiff++; const sa = strip(ab), st = strip(at); let i = 0; while (sa[i] === st[i]) i++; if (advEx.length < 4) advEx.push(`${k}: …${sa.slice(i - 80, i + 100)} ||| …${st.slice(i - 80, i + 100)}`); }
  } catch (e) { advErr++; advEx.push(`${k} ERR ${String(e).slice(0, 200)}`); }
}
console.log(JSON.stringify({ towns: sel.length, renOk, renErr, advOk, advErr, advDiffBeyondPhrases: advDiff }, null, 1)); renEx.forEach((e) => console.log(' REN', e)); advEx.forEach((e) => console.log(' ADV', e));
// (b) the governing power renamed: a saved Church Council town vs a tip-born Temple Council town (the stored kind 124b writes)
for (const k of ['V/dp-town-134', 'V/dp-town-87', 'V/dp-city-136']) {
  const b = ld('base', k); const t = ld('tip2', k);
  for (const [lbl, rec] of [['saved(old name)', b], ['tip-born(new name)', t]]) {
    const g = rec.powerStructure.factions.find((f) => f.isGoverning).faction;
    try { const s = JSON.parse(JSON.stringify(rec)); const r = applyFactionRenameToSettlement(s, g, 'The Lantern Synod', { storeKind: true }); const gf = s.powerStructure.factions.find((f) => f.isGoverning);
      console.log(`RENAME ${k} ${lbl}: ${g} -> ${gf.faction}; rulerKind before ${rulerKindOf(rec)} after ${rulerKindOf(s)}; stored kind ${JSON.stringify(powerKindOf(gf))}`);
    } catch (e) { console.log(`RENAME ${k} ${lbl} ERR ${String(e).slice(0, 200)}`); }
  }
}
