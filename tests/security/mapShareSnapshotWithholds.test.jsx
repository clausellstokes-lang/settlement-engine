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
 * member view is the one it hands the editor, the owner presses "Share", and the bag the editor hands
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

import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { foldCase } from '../../src/domain/display/publicSafe.js';
import { CAMPAIGNS as SHARED, bear, campaignOf, isRec, listOf, wholeWord, withheldOf } from './mapShareSeeds.js';
import { mapShareWorldSnapshot } from '../../src/components/gallery/mapShareSnapshot.js';
import MapShareEditorOverlay from '../../src/components/map/MapShareEditorOverlay.jsx';

afterEach(() => { cleanup(); });

// RE-KEYED 2026-12-23: the second campaign's infiltrated member was share-2-c, which stamps no hidden power under the older law now (3d53e4737e, what
// stands where); share-2-c-3 is the lowest share-2-c-# that hides a power, a house and a title. The other members and campaigns are as they were.
const CAMPAIGNS = SHARED.map((spec) => (spec.c === 'share-2-c' ? { ...spec, c: 'share-2-c-3' } : spec));

/** The bag the share editor publishes, as the owner presses "Share" on the world map's overlay. */
async function publishedBy({ campaign, saves }) {
  S.state = { activeCampaignId: campaign.id, campaigns: [campaign], savedSettlements: saves, auth: { tier: 'premium', role: 'user', user: { id: 'owner-1' } }, updateSavedCampaign: () => {} };
  S.published = [];
  render(<MapShareEditorOverlay open onClose={() => {}} />);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Share' })); });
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

/**
 * Every section the snapshot maker can make, the chronicle included. Since SHARE 2 the editor offers four (the server
 * stores no chronicle); the maker's chronicle (`mapShareSnapshot.js`, read through the players' feed) is the client half
 * a later lane serves, so this file reads it on the maker's own five-section snapshot, over the editor's member view.
 */
const ALL_FIVE = Object.freeze({ worldClock: true, chronicle: true, pantheon: true, warNetwork: true, dashboard: true });
const makerOf = ({ campaign, saves }) => mapShareWorldSnapshot(campaign.worldState, campaign.regionalGraph,
  saves.map((s) => ({ id: s.id, name: s.name, tier: s.tier, settlement: s.settlement })), ALL_FIVE);

/** @type {Array<{ label: string, campaign: any, saves: any[], bag: any, full: any }>} */
const RUNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const spec of CAMPAIGNS) { // seed-loop: collected
    const run = campaignOf(spec);
    RUNS.push({ label: run.campaign.name, ...run, bag: await publishedBy(run), full: makerOf(run) });
  }
}, 900000);

describe('the snapshot a map share makes tells nothing its members\' players\' pages withhold', () => {
  test('AS THE EDITOR MAKES IT: no section names a hidden power, a hidden house or a withheld title, and no name field prints a save id', () => {
    const faults = [];
    for (const { label, saves, bag, full } of RUNS) {
      const all = [...stringsOf(bag.worldSnapshot, ''), ...stringsOf(full, ''), ['realmArcSummary', bag.realmArcSummary || '']];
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
    for (const { label, saves, bag, full } of RUNS) {
      const w = saves.map((s) => withheldOf(s.settlement));
      hides.push(`${label}: ${[w.some((x) => x.powers.length), w.some((x) => x.houses.length), w.some((x) => x.titles.length)].join(' ')}`);
      expect(Object.keys(bag.worldSnapshot).filter((k) => !/schemaVersion/i.test(k)).sort()).toEqual(['dashboard', 'pantheon', 'warNetwork', 'worldClock']);
      const snap = full;
      expect(Object.keys(snap).filter((k) => !/schemaVersion/i.test(k)).sort()).toEqual(['chronicle', 'dashboard', 'pantheon', 'warNetwork', 'worldClock']);
      seen.sieges += snap.warNetwork.sieges.length; seen.tradeWars += snap.warNetwork.tradeWars.length; seen.dispositions += snap.warNetwork.dispositions.length;
      seen.pantheon += snap.pantheon.length; seen.chronicle += snap.chronicle.length; seen.arcs += snap.dashboard.realmArcLines.length;
      seen.digest += bag.realmArcSummary ? 1 : 0;
      seen.nameFields += [...stringsOf(snap, '')].filter(([path]) => NAME_FIELD.test(path)).length;
    }
    expect(hides).toEqual(RUNS.map((r) => `${r.label}: true true true`));
    expect(withheldOf(bear(CAMPAIGNS[0].c, 'city', true, 2, 3)).powers, 'a settlement of today holds no hidden power').toEqual([]);
    expect(Object.entries(seen).filter(([, n]) => n === 0)).toEqual([]);
  });

  test('PLANTED: a chronicle line naming each hidden power (in another letter case too) and each hidden house reaches neither the snapshot the editor publishes nor the maker\'s chronicle as any of them', async () => {
    const { campaign, saves, label } = RUNS[0];
    const withheld = saves.map((s) => withheldOf(s.settlement));
    const powers = [...new Set(withheld.flatMap((w) => w.powers))];
    const houses = [...new Set(withheld.flatMap((w) => w.houses))];
    const lines = [...powers.map((n) => `${n} buys favour at the fairs.`), ...powers.map((n) => `${n.toUpperCase()} WINS THE TOLL.`), ...houses.map((n) => `Word spreads of the ${n} at the river gate.`)];
    const tick = Number(campaign.worldState.tick) || 1;
    const pulseHistory = [...listOf(campaign.worldState.pulseHistory), ...lines.map((headline, k) => ({ tick: tick + 1 + k, selectedOutcomes: [{ id: `planted.${k}`, applyMode: 'auto', headline, summary: '', targetSaveId: saves[2].id }] }))];
    const planted = { campaign: { ...campaign, worldState: { ...campaign.worldState, pulseHistory } }, saves };
    const bag = await publishedBy(planted);
    const full = makerOf(planted);
    expect(full.chronicle.flatMap((slot) => slot.headlines).length).toBeGreaterThanOrEqual(2 * powers.length);
    const text = JSON.stringify([bag.worldSnapshot, full]);
    const named = [...powers.filter((n) => foldCase(text).includes(foldCase(n))), ...houses.filter((n) => wholeWord(n, 'u').test(text))];
    expect([powers.length > 0, houses.length > 0, label]).toEqual([true, true, label]);
    expect(named).toEqual([]);
  }, 60000);

  test('CONTROL: a member\'s name prints where its id is held (each siege\'s target, each trade war\'s buyer and winner, each disposition)', () => {
    const wrong = [];
    let pairs = 0;
    for (const { label, saves, bag } of RUNS) { // the editor's own snapshot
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
