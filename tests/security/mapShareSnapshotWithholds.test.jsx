/** @vitest-environment jsdom */
/**
 * tests/security/mapShareSnapshotWithholds.test.jsx — THE SNAPSHOT A MAP SHARE MAKES TELLS NOTHING ITS MEMBERS' PAGES
 * WITHHOLD (SHARE, unit 2).
 *
 * The guarantee: no string of the living-world snapshot the share editor makes names a hidden power of any member (any
 * letter case, by the one fold of `publicSafe.js`), a house a member's players' page hides, or a title a member's players'
 * page withholds from a veiled person, in any of its five sections or in the realm-arc digest stored beside it; and no
 * field where a name belongs (a siege's target and coalition, a trade war's buyer and winner, a disposition, a chronicle
 * tick's affected towns, an arc line, the digest) prints a save id: it prints the member's name.
 *
 * Read AS THE EDITOR MAKES IT: the world map's share overlay (`MapShareEditorOverlay.jsx`) is mounted over the store, its
 * member view is the one it hands the editor, the owner presses "Share to gallery", and the bag the editor hands
 * `lib/gallery.js :: shareMap` is read (the snapshot and the digest it publishes). Campaigns of this file's own seeds:
 * four members each, the criminal dial and the infiltrated stress on one member at least (a hidden power, a hidden house
 * and a veiled person in each), the product's events on each hidden house and power, fourteen monthly ticks of
 * `advanceCampaignWorld` with war fronts and trade dependencies (sieges, trade wars, dispositions, a pantheon, arcs).
 * Every expectation is computed in the same run; every loop collects its cases and asserts once.
 *
 * Why the four other sections hold no hidden name is their construction (SHARE unit 1): the clock is numbers, the
 * pantheon is deities, the war network and the arcs are member names, commodity labels and deity names; the chronicle's
 * headlines pass the players' feed. This file pins it on the whole snapshot, so a section that ever reads a power, a
 * house or a person reds here.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const S = vi.hoisted(() => ({ state: /** @type {Record<string, any>} */ ({}), published: /** @type {any[]} */ ([]) }));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(S.state); }
  useStore.getState = () => S.state;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/gallery.js', () => ({
  shareMap: async (campaignId, opts) => { S.published.push(opts); return 'slug-1'; },
  unshareMap: async () => undefined,
  updateMapGalleryMetadata: async () => undefined,
  fetchCampaignGalleryFields: async () => null,
}));
vi.mock('../../src/lib/mapThumb.js', () => ({ captureMapThumb: async () => null, captureCampaignThumb: async () => null }));

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { foldCase, hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { institutionDisplayName, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions, institutionTargets } from '../../src/domain/events/targetRosters.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { SIMULATION_RULE_PRESETS } from '../../src/domain/worldPulse/simulationRules.js';
import MapShareEditorOverlay from '../../src/components/map/MapShareEditorOverlay.jsx';

afterEach(() => { cleanup(); });

const NOW = '2026-01-01T00:00:00.000Z';
const json = (v) => JSON.parse(JSON.stringify(v));
const isRec = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const listOf = (v) => (Array.isArray(v) ? v : []);
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wholeWord = (term, flags) => new RegExp(`(?<![\\p{L}\\p{N}])${esc(term)}(?![\\p{L}\\p{N}])`, flags);
const termOf = (value) => { if (typeof value !== 'string') return null; const t = value.trim().replace(/^the\s+/i, ''); return (t.match(/\p{L}/gu) || []).length >= 5 ? t : null; };
const printed = (card, key) => !!card && typeof card[key] === 'string' && card[key].trim() !== '';
const housesOf = (r) => { const dp = isRec(r.defenseProfile) && isRec(r.defenseProfile.institutions) ? r.defenseProfile.institutions : {}; return [...listOf(r.institutions), ...Object.values(dp).flatMap(listOf)].filter(isRec); };

const deity = (ref, name, align, law, rank) => ({ _deityRef: ref, name, alignmentAxis: align, lawAxis: law, rankAxis: rank });
const GODS = [deity('custom:sh_dawn', 'Dawnfather', 'good', 'lawful', 'major'), deity('custom:sh_maw', 'The Maw', 'evil', 'chaotic', 'major'),
  deity('custom:sh_ledger', 'The Ledger', 'evil', 'lawful', 'minor'), deity('custom:sh_still', 'The Still', 'neutral', 'neutral', 'minor')];
const KEYS = ['a', 'b', 'c', 'd'];
const TOPO = [
  [['war_front', 'a', 'b'], ['trade_dependency', 'c', 'a'], ['trade_dependency', 'd', 'a'], ['trade_route', 'b', 'c'], ['political_authority', 'c', 'd'], ['military_protection', 'd', 'b']],
  [['war_front', 'c', 'd'], ['war_front', 'a', 'd'], ['trade_dependency', 'b', 'c'], ['trade_dependency', 'a', 'c'], ['trade_route', 'a', 'b'], ['military_protection', 'b', 'd']],
];
const STRESS = [[{ type: 'war', severity: 0.8, k: ['a', 'b'] }, { type: 'racket', severity: 0.6, k: ['c'] }], [{ type: 'war', severity: 0.8, k: ['c', 'd'] }, { type: 'famine', severity: 0.5, k: ['b'] }]];
/** The campaigns: index, member tiers, member c's birth seed (a hidden power, house and veiled person), the rules. */
const CAMPAIGNS = Object.freeze([
  { i: 1, tiers: ['town', 'city', 'city', 'village'], c: 'share-1-c-2', crimAll: true, rules: 'realistic_regional' },
  { i: 2, tiers: ['city', 'metropolis', 'metropolis', 'town'], c: 'share-2-c', crimAll: false, rules: 'dramatic_campaign' },
  { i: 3, tiers: ['metropolis', 'village', 'metropolis', 'city'], c: 'share-3-c-2', crimAll: true, rules: 'dramatic_campaign' },
]);
const uuid = (i, k) => `5a4e0000-0000-4000-8000-${String(i * 10 + k).padStart(12, '0')}`;

function bear(seed, tier, crim, k) {
  const cfg = { ...(crim ? { priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] } : {}),
    primaryDeityRef: GODS[k % 2]._deityRef, primaryDeitySnapshot: GODS[k % 2], cultDeitySnapshots: [GODS[2 + (k % 2)]] };
  const s = json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...cfg }), null, { seed, customContent: {} }));
  return withPublicProse(s, composePublicProse(s));
}

/** What each member's players' page withholds: power names, house forms, veiled people's titles. */
function withheldOf(own) {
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

function runForward(s0) {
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

function campaignOf({ i, tiers, c, crimAll, rules }) {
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

/** The bag the share editor publishes, as the owner presses "Share to gallery" on the world map's overlay. */
async function publishedBy({ campaign, saves }) {
  S.state = { activeCampaignId: campaign.id, campaigns: [campaign], savedSettlements: saves, auth: { tier: 'premium', role: 'user', user: { id: 'owner-1' } }, updateSavedCampaign: () => {} };
  S.published = [];
  render(<MapShareEditorOverlay open onClose={() => {}} />);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Share to gallery/i })); });
  cleanup();
  return S.published[0];
}

function* stringsOf(v, path) {
  if (typeof v === 'string') { yield [path, v]; return; }
  if (Array.isArray(v)) { for (const x of v) yield* stringsOf(x, `${path}[]`); return; }
  if (isRec(v)) for (const [k, x] of Object.entries(v)) yield* stringsOf(x, path ? `${path}.${k}` : k);
}
/** A field where a name belongs (a field the page prints as a town's name or in a sentence). */
const NAME_FIELD = /(^|\.)(targetName|coalitionNames\[\]|buyerName|winnerName|affectedSettlementNames\[\]|realmArcLines\[\]|headline|summary)$|^warNetwork\.dispositions\[\]\.name$|^realmArcSummary$/;

/** @type {Array<{ label: string, campaign: any, saves: any[], bag: any }>} */
const RUNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const spec of CAMPAIGNS) { // seed-loop: collected
    const run = campaignOf(spec);
    RUNS.push({ label: run.campaign.name, ...run, bag: await publishedBy(run) });
  }
}, 900000);

describe('the snapshot a map share makes tells nothing its members\' players\' pages withhold', () => {
  test('AS THE EDITOR MAKES IT: no section names a hidden power, a hidden house or a withheld title, and no name field prints a save id', () => {
    const faults = [];
    for (const { label, saves, bag } of RUNS) {
      const all = [...stringsOf(bag.worldSnapshot, ''), ['realmArcSummary', bag.realmArcSummary || '']];
      const withheld = saves.map((s) => withheldOf(s.settlement));
      const ids = saves.map((s) => s.id);
      for (const [path, text] of all) {
        for (const w of withheld) {
          for (const n of w.powers) if (foldCase(text).includes(foldCase(n))) faults.push(`${label} ${path}: hidden power "${n}"`);
          for (const n of w.houses) if (wholeWord(n, 'u').test(text)) faults.push(`${label} ${path}: hidden house "${n}"`);
          for (const n of w.titles) if (wholeWord(n, 'iu').test(text)) faults.push(`${label} ${path}: withheld title "${n}"`);
        }
        if (NAME_FIELD.test(path) && ids.some((id) => text.includes(id))) faults.push(`${label} ${path}: a save id where a name belongs: ${text}`);
      }
    }
    expect(faults).toEqual([]);
  });

  test('NOT VACUOUS: each campaign hides a power, a house and a title; every section and the digest are written; the name fields are filled', () => {
    const seen = { sieges: 0, tradeWars: 0, dispositions: 0, pantheon: 0, chronicle: 0, arcs: 0, digest: 0, nameFields: 0 };
    const hides = [];
    for (const { label, saves, bag } of RUNS) {
      const w = saves.map((s) => withheldOf(s.settlement));
      hides.push(`${label}: ${[w.some((x) => x.powers.length), w.some((x) => x.houses.length), w.some((x) => x.titles.length)].join(' ')}`);
      const snap = bag.worldSnapshot;
      expect(Object.keys(snap).filter((k) => !/schemaVersion/i.test(k)).sort()).toEqual(['chronicle', 'dashboard', 'pantheon', 'warNetwork', 'worldClock']);
      seen.sieges += snap.warNetwork.sieges.length; seen.tradeWars += snap.warNetwork.tradeWars.length; seen.dispositions += snap.warNetwork.dispositions.length;
      seen.pantheon += snap.pantheon.length; seen.chronicle += snap.chronicle.length; seen.arcs += snap.dashboard.realmArcLines.length;
      seen.digest += bag.realmArcSummary ? 1 : 0;
      seen.nameFields += [...stringsOf(snap, '')].filter(([path]) => NAME_FIELD.test(path)).length;
    }
    expect(hides).toEqual(RUNS.map((r) => `${r.label}: true true true`));
    expect(Object.entries(seen).filter(([, n]) => n === 0)).toEqual([]);
  });

  test('PLANTED: a chronicle line naming each hidden power (in another letter case too) and each hidden house reaches the snapshot the editor publishes as none of them', async () => {
    const { campaign, saves, label } = RUNS[0];
    const withheld = saves.map((s) => withheldOf(s.settlement));
    const powers = [...new Set(withheld.flatMap((w) => w.powers))];
    const houses = [...new Set(withheld.flatMap((w) => w.houses))];
    const lines = [...powers.map((n) => `${n} buys favour at the fairs.`), ...powers.map((n) => `${n.toUpperCase()} WINS THE TOLL.`), ...houses.map((n) => `Word spreads of the ${n} at the river gate.`)];
    const tick = Number(campaign.worldState.tick) || 1;
    const pulseHistory = [...listOf(campaign.worldState.pulseHistory), ...lines.map((headline, k) => ({ tick: tick + 1 + k, selectedOutcomes: [{ id: `planted.${k}`, applyMode: 'auto', headline, summary: '', targetSaveId: saves[2].id }] }))];
    const bag = await publishedBy({ campaign: { ...campaign, worldState: { ...campaign.worldState, pulseHistory } }, saves });
    const text = JSON.stringify(bag.worldSnapshot);
    const named = [...powers.filter((n) => foldCase(text).includes(foldCase(n))), ...houses.filter((n) => wholeWord(n, 'u').test(text))];
    expect([powers.length > 0, houses.length > 0, label]).toEqual([true, true, label]);
    expect(named).toEqual([]);
  });

  test('CONTROL: a member\'s name prints where its id is held (each siege\'s target, each trade war\'s buyer and winner, each disposition)', () => {
    const wrong = [];
    let pairs = 0;
    for (const { label, saves, bag } of RUNS) {
      const nameOf = new Map(saves.map((s) => [s.id, s.name]));
      const net = bag.worldSnapshot.warNetwork;
      const check = (id, name) => { if (!nameOf.has(id)) return; pairs += 1; if (name !== nameOf.get(id)) wrong.push(`${label}: ${id} printed as "${name}"`); };
      for (const s of net.sieges) { check(s.targetId, s.targetName); s.coalition.forEach((id, k) => check(id, s.coalitionNames[k])); }
      for (const t of net.tradeWars) { check(t.buyerId, t.buyerName); check(t.winnerId, t.winnerName); }
      for (const d of net.dispositions) check(d.id, d.name);
    }
    expect(pairs).toBeGreaterThan(5);
    expect(wrong).toEqual([]);
  });
});
