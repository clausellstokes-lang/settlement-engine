// READER 127-5 (after 127-4's pulse4.jsx): THE ADVANCE, line against tip, 127's words masked (mask5.mjs). One campaign of a group of towns on ONE tree's code, its own
// births; TICKS weekly ticks; at tick FORCE every town's office holder is OUSTED and replaced through the pulse's own successor
// path (`successorNpc.js :: replaceOustedNpcs`, which hands the seat on by `roleHandedTo`): a succession forced. Per tick, a hash
// with the office word folded of every output the pulse returns and of the saves; every role write recorded. compare: pulse4cmp.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { simulateCampaignWorldPulse } from 'TREE/src/domain/worldPulse/index.js';
import { replaceOustedNpcs } from 'TREE/src/domain/worldPulse/successorNpc.js';
import { ensureRegionalGraph } from 'TREE/src/domain/region/index.js';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { createPRNG } from 'TREE/src/kernel/prng.js';
const NOW = '2026-03-03T00:00:00.000Z';
const OFFICE = new Set(['Elder Priest', 'Elder Priestess']);
import { mask127 } from '../tools/mask5.mjs'; const fold = (s) => mask127(s);
const h = (v) => createHash('sha256').update(fold(JSON.stringify(v) ?? 'u')).digest('hex').slice(0, 12);
export async function run({ files, ticks, force, label }) {
  await loadGenerationLawPayloads();
  let saves = files.map((f, i) => ({ id: `s${i}`, name: f.split('/').pop(), phase: 'canon', settlement: JSON.parse(gunzipSync(readFileSync(f)).toString('utf8')), campaignState: { phase: 'canon', eventLog: [], locks: {} } }));
  let campaign = { id: `adv-${label}`, name: 'Advance', settlementIds: saves.map((s) => s.id),
    worldState: { rngSeed: `reader127-5-adv-${label}`, tick: 0, calendar: { elapsedWeeks: 0, elapsedMonths: 0, month: 1, year: 1, season: 'spring' }, simulationRules: { seasonsEnabled: true }, stressors: [] },
    regionalGraph: ensureRegionalGraph({ edges: saves.slice(1).map((s, i) => ({ id: `e${i}`, from: saves[i].id, to: s.id, relationshipType: i % 2 ? 'rival' : 'trade_partner' })) }),
    wizardNews: { currentTick: 0, entries: [] } };
  const perTick = []; const roleWrites = []; const forced = [];
  for (let t = 0; t < ticks; t++) {
    if (t === force) {
      saves = saves.map((s, i) => {
        const holder = (s.settlement.npcs || []).find((n) => OFFICE.has(n.role)) || (s.settlement.npcs || []).find((n) => ['the dean', 'the bishop', 'the priest'].includes(n.institution?.title) && n.gender === 'female');
        if (!holder) return s;
        const next = replaceOustedNpcs(s.settlement, [holder.name], createPRNG(`reader127-5-succ-${label}-${i}`));
        const succ = (next.npcs || []).find((n) => n.id && String(n.id).startsWith('npc.successor_'));
        forced.push(`${s.name}: ${holder.name} (${holder.gender}, ${holder.role}) -> ${succ?.name} role "${succ?.role}"`);
        return { ...s, settlement: next };
      });
    }
    const before = new Map(saves.flatMap((s) => (s.settlement.npcs || []).map((n) => [`${s.id}|${n.id}`, n.role])));
    const r = simulateCampaignWorldPulse({ campaign, saves, interval: 'one_week', now: NOW });
    const updates = new Map((r.settlementUpdates || []).map((u) => [String(u.saveId), u.settlement]));
    saves = saves.map((s) => (updates.has(s.id) ? { ...s, settlement: updates.get(s.id) } : s));
    campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews || campaign.wizardNews };
    for (const s of saves) for (const n of s.settlement.npcs || []) { const b = before.get(`${s.id}|${n.id}`); if (b !== undefined && b !== n.role) roleWrites.push(`t${t} ${s.name} ${n.name} (${n.gender}): ${b} -> ${n.role}`); }
    perTick.push({ t, ws: h(r.worldState), up: h(r.settlementUpdates || []), sel: h(r.selected || []), auto: h(r.autoApplied || []), news: h(r.wizardNews || null), saves: h(saves.map((s) => s.settlement)), moved: (r.settlementUpdates || []).length });
  }
  const finalHolders = saves.map((s) => (s.settlement.npcs || []).filter((n) => OFFICE.has(n.role)).map((n) => `${s.name}:${n.name}|${n.gender}|${n.role}`)).flat();
  return { label, towns: files.length, ticks, force, perTick, roleWrites, forced, finalHolders, finalSaves: h(saves.map((s) => s.settlement)) };
}
