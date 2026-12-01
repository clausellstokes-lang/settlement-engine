// READER 127 (third seat) Q2/Q3: THE PULSE TWIN. One campaign of the given towns, run N weekly ticks on TREE's code, from two
// births dirs whose records differ only in the office word; every tick's output hashed with "Elder Priestess" folded.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { simulateCampaignWorldPulse } from 'TREE/src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from 'TREE/src/domain/region/index.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
const NOW = '2026-03-03T00:00:00.000Z';
const fold = (s) => s.replace(/Elder Priestess/g, 'Elder Priest');
const h = (v) => createHash('sha256').update(fold(JSON.stringify(v))).digest('hex').slice(0, 16);
export async function run({ dirA, dirB, towns, ticks, out }) {
  await loadGenerationLawPayloads();
  const res = { ticks, towns: towns.length, perTick: [], firstDiff: null, roleWrites: { A: [], B: [] } };
  const mk = (dir) => {
    const saves = towns.map((t, i) => ({ id: `s${i}`, name: t, phase: 'canon', settlement: JSON.parse(gunzipSync(readFileSync(`${dir}/${t}.json.gz`)).toString('utf8')), campaignState: { phase: 'canon', eventLog: [], locks: {} } }));
    const campaign = { id: 'twin', name: 'Twin', settlementIds: saves.map((s) => s.id),
      worldState: { rngSeed: 'reader127-twin', tick: 0, calendar: { elapsedWeeks: 0, elapsedMonths: 0, month: 1, year: 1, season: 'spring' }, simulationRules: { seasonsEnabled: true }, stressors: [] },
      regionalGraph: ensureRegionalGraph({ edges: saves.slice(1).map((s, i) => ({ id: `e${i}`, from: saves[i].id, to: s.id, relationshipType: 'trade_partner' })) }),
      wizardNews: { currentTick: 0, entries: [] } };
    return { campaign, saves };
  };
  const S = { A: mk(dirA), B: mk(dirB) };
  for (let t = 0; t < ticks; t += 1) {
    const hs = {};
    for (const k of ['A', 'B']) {
      const st = S[k];
      const before = new Map(st.saves.flatMap((s) => (s.settlement.npcs || []).map((n) => [`${s.id}|${n.id}`, n.role])));
      const r = simulateCampaignWorldPulse({ campaign: st.campaign, saves: st.saves, interval: 'one_week', now: NOW });
      const updates = new Map((r.settlementUpdates || []).map((u) => [String(u.saveId), u.settlement]));
      st.saves = st.saves.map((s) => (updates.has(s.id) ? { ...s, settlement: updates.get(s.id) } : s));
      st.campaign = { ...st.campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews || st.campaign.wizardNews };
      for (const s of st.saves) for (const n of s.settlement.npcs || []) { const b = before.get(`${s.id}|${n.id}`); if (b !== undefined && b !== n.role) res.roleWrites[k].push(`t${t} ${s.name} ${n.name} (${n.gender}): ${b} -> ${n.role}`); }
      hs[k] = { worldState: h(r.worldState), updates: h(r.settlementUpdates || []), selected: h(r.selected || []), auto: h(r.autoApplied || []), news: h(r.wizardNews || null), saves: h(st.saves.map((s) => s.settlement)) };
    }
    const same = JSON.stringify(hs.A) === JSON.stringify(hs.B);
    res.perTick.push({ t, same, A: hs.A, B: hs.B });
    if (!same && !res.firstDiff) {
      // the first differing leaf of the saves
      const flat = (v, p, o) => { if (v && typeof v === 'object') { for (const [k2, x] of Object.entries(v)) flat(x, `${p}.${k2}`, o); } else o.set(p, typeof v === 'string' ? fold(v) : v); return o; };
      const fa = flat(S.A.saves.map((s) => s.settlement), '', new Map()); const fb = flat(S.B.saves.map((s) => s.settlement), '', new Map());
      const d = []; for (const k2 of new Set([...fa.keys(), ...fb.keys()])) if (fa.get(k2) !== fb.get(k2)) d.push([k2, fa.get(k2), fb.get(k2)]);
      res.firstDiff = { t, leaves: d.length, sample: d.slice(0, 20) };
    }
  }
  writeFileSync(out, JSON.stringify(res, null, 1));
  return { ticks, same: res.perTick.filter((x) => x.same).length, firstDiff: res.firstDiff && { t: res.firstDiff.t, leaves: res.firstDiff.leaves }, roleWritesA: res.roleWrites.A.length, roleWritesB: res.roleWrites.B.length };
}
