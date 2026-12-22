/**
 * tests/security/mapShareSeeds.js — THE MAP SHARE'S SEED CAMPAIGNS (SHARE, unit 2; shared since SHARE 2).
 * Not a `*.test.js` file, so vitest never collects it as a suite.
 *
 * The campaigns the share's tests read, born and run forward as the product runs them: four members each, the
 * criminal dial and the infiltrated stress on one member at least (a hidden power, a hidden house and a veiled person
 * in each), the product's events on each hidden house and power, fourteen monthly ticks of `advanceCampaignWorld` with
 * war fronts and trade dependencies (sieges, trade wars, dispositions, a pantheon, arcs). `CAMPAIGNS` are SHARE's three
 * (unit 2); `MORE_CAMPAIGNS` are SHARE 2's own. Moved here verbatim from `mapShareSnapshotWithholds.test.jsx` so the
 * panel's test and the stored share's test read the same seeds.
 */
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { institutionDisplayName, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions, institutionTargets } from '../../src/domain/events/targetRosters.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { SIMULATION_RULE_PRESETS } from '../../src/domain/worldPulse/simulationRules.js';

export const NOW = '2026-01-01T00:00:00.000Z';
export const json = (v) => JSON.parse(JSON.stringify(v));
export const isRec = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
export const listOf = (v) => (Array.isArray(v) ? v : []);
export const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const wholeWord = (term, flags) => new RegExp(`(?<![\\p{L}\\p{N}])${esc(term)}(?![\\p{L}\\p{N}])`, flags);
export const termOf = (value) => { if (typeof value !== 'string') return null; const t = value.trim().replace(/^the\s+/i, ''); return (t.match(/\p{L}/gu) || []).length >= 5 ? t : null; };
export const printed = (card, key) => !!card && typeof card[key] === 'string' && card[key].trim() !== '';
export const housesOf = (r) => { const dp = isRec(r.defenseProfile) && isRec(r.defenseProfile.institutions) ? r.defenseProfile.institutions : {}; return [...listOf(r.institutions), ...Object.values(dp).flatMap(listOf)].filter(isRec); };

const deity = (ref, name, align, law, rank) => ({ _deityRef: ref, name, alignmentAxis: align, lawAxis: law, rankAxis: rank });
export const GODS = [deity('custom:sh_dawn', 'Dawnfather', 'good', 'lawful', 'major'), deity('custom:sh_maw', 'The Maw', 'evil', 'chaotic', 'major'),
  deity('custom:sh_ledger', 'The Ledger', 'evil', 'lawful', 'minor'), deity('custom:sh_still', 'The Still', 'neutral', 'neutral', 'minor')];
export const KEYS = ['a', 'b', 'c', 'd'];
export const TOPO = [
  [['war_front', 'a', 'b'], ['trade_dependency', 'c', 'a'], ['trade_dependency', 'd', 'a'], ['trade_route', 'b', 'c'], ['political_authority', 'c', 'd'], ['military_protection', 'd', 'b']],
  [['war_front', 'c', 'd'], ['war_front', 'a', 'd'], ['trade_dependency', 'b', 'c'], ['trade_dependency', 'a', 'c'], ['trade_route', 'a', 'b'], ['military_protection', 'b', 'd']],
];
export const STRESS = [[{ type: 'war', severity: 0.8, k: ['a', 'b'] }, { type: 'racket', severity: 0.6, k: ['c'] }], [{ type: 'war', severity: 0.8, k: ['c', 'd'] }, { type: 'famine', severity: 0.5, k: ['b'] }]];
/** The campaigns: index, member tiers, member c's birth seed (a hidden power, house and veiled person), the rules. */
export const CAMPAIGNS = Object.freeze([
  { i: 1, tiers: ['town', 'city', 'city', 'village'], c: 'share-1-c-2', crimAll: true, rules: 'realistic_regional' },
  { i: 2, tiers: ['city', 'metropolis', 'metropolis', 'town'], c: 'share-2-c', crimAll: false, rules: 'dramatic_campaign' },
  { i: 3, tiers: ['metropolis', 'village', 'metropolis', 'city'], c: 'share-3-c-2', crimAll: true, rules: 'dramatic_campaign' },
]);
export const uuid = (i, k) => `5a4e0000-0000-4000-8000-${String(i * 10 + k).padStart(12, '0')}`;

/** A member as it was born under the older law, by which a settlement may hold a hidden power of the forge's own. */
export function bear(seed, tier, crim, k, law = 2) {
  const cfg = { ...(crim ? { priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] } : {}),
    primaryDeityRef: GODS[k % 2]._deityRef, primaryDeitySnapshot: GODS[k % 2], cultDeitySnapshots: [GODS[2 + (k % 2)]] };
  const s = json(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...cfg }), _seatLawVersion: law }, null, { seed, customContent: {} }));
  return withPublicProse(s, composePublicProse(s));
}

/** What each member's players' page withholds: power names, house forms, veiled people's titles. */
export function withheldOf(own) {
  const at = playersRecordAtRest(own);
  const shown = new Set(housesOf(at).map((h) => h.name));
  const houses = [...new Set(housesOf(own).filter((h) => typeof h.name === 'string' && h.name.trim() && !shown.has(h.name))
    .flatMap((h) => [h.name, institutionDisplayName(h), institutionHouseLabel(h)]).filter((f) => typeof f === 'string' && f.trim()))];
  const cards = new Map(listOf(at.npcs).map((c) => [c.id, c]));
  const pagesOwn = new Set(listOf(at.npcs).flatMap((c) => ['role', 'title'].filter((k) => printed(c, k)).map((k) => termOf(c[k])?.toLowerCase())).filter(Boolean));
  const titles = new Set();
  for (const card of listOf(own.npcs)) for (const key of ['role', 'title']) {
    const term = termOf(card?.[key]);
    if (term && !printed(cards.get(card.id), key) && !pagesOwn.has(term.toLowerCase())) titles.add(term);
  }
  return { powers: hiddenPowerNamesOf(own), houses, titles: [...titles] };
}

export function runForward(s0) {
  const w = withheldOf(s0);
  let live = s0; let applied = 0;
  const event = (type, targetId, payload = {}) => {
    const r = applyEvent({ settlement: live, systemState: null, event: { id: `${type}-${applied}`, type, targetId, payload, cause: 'world_event' }, now: NOW });
    if (r.veto) return; live = json(r.nextSettlement); applied += 1;
  };
  const houses = institutionTargets(live); const powers = buildTargetOptions(live, 'factions');
  const shownAtRest = new Set(housesOf(playersRecordAtRest(s0)).map((h) => h.name));
  for (const h of housesOf(s0).filter((x) => typeof x.name === 'string' && !shownAtRest.has(x.name))) { const id = houses.find((o) => o.name === h.name)?.id || h.name; event('DAMAGE_INSTITUTION', id); event('IMPAIR_INSTITUTION', id); }
  for (const name of w.powers) { const id = powers.find((o) => o.name === name)?.id || name; event('IMPAIR_FACTION', id, { severity: 0.6 }); event('EXPOSE_CORRUPTION', id); event('KILL_LEADER', id); }
  event('STARTED_RIOT', ''); event('PLAGUE', ''); event('RAID_OR_MONSTER_ATTACK', '');
  return live;
}

export function campaignOf({ i, tiers, c, crimAll, rules }) {
  let saves = KEYS.map((key, k) => {
    const s = runForward(bear(key === 'c' ? c : `share-${i}-${key}`, tiers[k], crimAll || key === 'c', k));
    return { id: uuid(i, k), key, name: s.name, tier: s.tier, phase: 'canon', settlement: s };
  });
  const idOf = Object.fromEntries(saves.map((s) => [s.key, s.id]));
  const simulationRules = rules === 'dramatic_campaign'
    ? { ...SIMULATION_RULE_PRESETS.dramatic_campaign.rules, infoMode: 'full' }
    : { ...SIMULATION_RULE_PRESETS.realistic_regional.rules, faithSpreadEnabled: true, religionDynamicsEnabled: true, infoMode: 'full' };
  let campaign = { id: `5a4e0000-0000-4000-9000-${String(i).padStart(12, '0')}`, name: `share-camp-${i}`, settlementIds: saves.map((s) => s.id), shareKind: 'map_with_campaign', isPublic: false,
    worldState: { rngSeed: `share-camp-${i}`, tick: 0, simulationRules, stressors: STRESS[(i >> 1) % 2].map((x, j) => ({ id: `ws.${x.type}.${j}`, type: x.type, severity: x.severity, affectedSettlementIds: x.k.map((q) => idOf[q]) })) },
    regionalGraph: ensureRegionalGraph({ channels: TOPO[i % 2].map(([type, f, t]) => ({ type, from: idOf[f], to: idOf[t], status: 'confirmed' })) }), wizardNews: { currentTick: 0, entries: [] } };
  for (let t = 0; t < 14; t++) {
    const r = advanceCampaignWorld({ campaign, saves: saves.map((s) => ({ ...s, campaignState: { phase: 'canon', eventLog: [], locks: {} } })), interval: 'one_month', now: `2026-03-01T00:${String(t).padStart(2, '0')}:00.000Z` });
    if (!r) break;
    campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews };
    saves = saves.map((x) => { const u = r.settlementUpdates.find((y) => String(y.saveId) === String(x.id)); return u ? { ...x, settlement: json(u.settlement) } : x; });
  }
  return { campaign, saves };
}

/** SHARE 2's own campaigns: other tiers, other seeds, both topologies, both rule sets. */
export const MORE_CAMPAIGNS = Object.freeze([
  { i: 4, tiers: ['village', 'town', 'metropolis', 'city'], c: 'share2-4-c', crimAll: false, rules: 'realistic_regional' },
  { i: 5, tiers: ['city', 'city', 'town', 'metropolis'], c: 'share2-5-c', crimAll: true, rules: 'dramatic_campaign' },
]);
