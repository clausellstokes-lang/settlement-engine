// READER 127 (third seat) Q4: per woman office holder, the office and honorific words printed beside her name on the
// players' page (and the shared page) against the owner's page; a players' line naming her that the owner's page lacks.
import { readFileSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
const [HOLD, ...FILES] = process.argv.slice(2);
const holders = JSON.parse(readFileSync(HOLD, 'utf8'));
const byTown = new Map(); for (const h of holders) { if (!byTown.has(h.town)) byTown.set(h.town, []); byTown.get(h.town).push(h); }
const linesOf = (v) => (!v ? [] : Object.entries(v).flatMap(([t, ls]) => (Array.isArray(ls) ? ls : [ls]).map((x) => `${t} :: ${x}`)));
const st = { rows: 0, errors: 0, holders: 0, playersOnly: 0, sharedOnly: 0, ex: [], exS: [], playersLines: 0, ownerLines: 0 };
for (const f of FILES) { const rl = createInterface({ input: createReadStream(f), crlfDelay: Infinity }); for await (const l of rl) {
  if (!l.trim()) continue; const r = JSON.parse(l); st.rows++; if (r.error) { st.errors++; continue; }
  const town = r.id.replace(/^[a-z]\//, ''); const hs = byTown.get(town) || [];
  const own = new Set(linesOf(r.views).map((x) => x.replace(/^[^:]+ :: /, '')));
  for (const h of hs) { st.holders++;
    const pl = linesOf(r.shareViews).map((x) => x.replace(/^[^:]+ :: /, '')).filter((x) => x.includes(h.name));
    const sh = linesOf(r.dmShareViews).map((x) => x.replace(/^[^:]+ :: /, '')).filter((x) => x.includes(h.name));
    st.playersLines += pl.length; st.ownerLines += [...own].filter((x) => x.includes(h.name)).length;
    for (const x of pl) if (!own.has(x)) { st.playersOnly++; if (st.ex.length < 20) st.ex.push(`${town} ${h.name} (${h.office}): ${x.slice(0, 200)}`); }
    for (const x of sh) if (!own.has(x)) { st.sharedOnly++; if (st.exS.length < 10) st.exS.push(`${town} ${h.name}: ${x.slice(0, 200)}`); }
  }
} }
console.log(JSON.stringify({ rows: st.rows, errors: st.errors, holders: st.holders, ownerLinesWithHerName: st.ownerLines, playersLinesWithHerName: st.playersLines, playersLinesNotOnOwnerPage: st.playersOnly, sharedLinesNotOnOwnerPage: st.sharedOnly }));
for (const e of st.ex) console.log('  PLAYERS-ONLY', e);
for (const e of st.exS) console.log('  SHARED-ONLY', e);
