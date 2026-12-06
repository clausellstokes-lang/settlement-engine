/** @vitest-environment jsdom */
/**
 * tests/security/campaignPanelPrintsNoSaveId.test.jsx — THE LIVING-WORLD PANEL OF A MAP SHARE PRINTS NO SAVE ID
 * (SHARE 2, unit A; the chair's ruling on SHARE unit 2's STOP part).
 *
 * The guarantee: no section of `CampaignStatePanel.jsx` prints a save's id, on either road a map share reaches its
 * readers by: the party link (`CampaignPlayerView` over `adaptUnlistedCampaign`, a `get_unlisted_map` payload) and the
 * gallery page (`CampaignWorldView` over a `get_gallery_map` payload, its War and Faith header tabs pressed). The panel
 * prints a settlement's NAME where the page holds one for that id and nothing where it does not: a public channel's
 * chip is titled `<type>: <from name> to <to name>` with both ends named, `<type>: <that name>` with one, the type alone
 * with neither. The names a page holds: on the gallery road its members (`old_id`, `name`); on both roads the id and
 * name pairs the snapshot itself carries (a siege's target and coalition, a trade war's buyer and winner, a
 * disposition, a chronicle tick's affected towns); a "name" that is its own id is no name.
 *
 * Read on the snapshot AS THE EDITOR MAKES IT (the overlay mounted over the store, "Share to gallery" pressed, the bag
 * handed to `shareMap` read through `publishMapParams`) and AS A ROW STORED BEFORE SHARE's unit 2 HOLDS IT (the
 * editor's member view without the save id, every name field falling back to the id), on SHARE's three seed
 * campaigns and SHARE 2's two (`mapShareSeeds.js`). Every expectation is computed in the same run; every loop
 * collects its cases and asserts once.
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
vi.mock('../../src/lib/gallery.js', async (orig) => ({
  ...(await orig()),
  shareMap: async (campaignId, opts) => { S.published.push(opts); return 'slug-1'; },
  unshareMap: async () => undefined,
  updateMapGalleryMetadata: async () => undefined,
  fetchCampaignGalleryFields: async () => null,
}));
vi.mock('../../src/lib/mapThumb.js', () => ({ captureMapThumb: async () => null, captureCampaignThumb: async () => null }));

import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { publishMapParams } from '../../src/lib/gallery.js';
import { adaptUnlistedCampaign } from '../../src/lib/galleryUnlisted.js';
import { mapShareWorldSnapshot } from '../../src/components/gallery/mapShareSnapshot.js';
import { buildRealmArcSummary } from '../../src/domain/display/realmArcSummary.js';
import { CAMPAIGNS, MORE_CAMPAIGNS, campaignOf, listOf } from './mapShareSeeds.js';
import MapShareEditorOverlay from '../../src/components/map/MapShareEditorOverlay.jsx';
import CampaignPlayerView from '../../src/components/gallery/CampaignPlayerView.jsx';
import CampaignWorldView from '../../src/components/gallery/CampaignWorldView.jsx';
import CampaignStatePanel from '../../src/components/gallery/CampaignStatePanel.jsx';

afterEach(() => { cleanup(); });

/** Every section a snapshot made before SHARE 2 could carry. */
const ALL_FIVE = Object.freeze(['worldClock', 'chronicle', 'pantheon', 'warNetwork', 'dashboard']);
const human = (v) => String(v || '').replace(/_/g, ' ');

/** The bag the share editor publishes, as the owner presses "Share to gallery" on the world map's overlay. */
async function publishedBy({ campaign, saves }) {
  S.state = { activeCampaignId: campaign.id, campaigns: [campaign], savedSettlements: saves, auth: { tier: 'premium', role: 'user', user: { id: 'owner-1' } }, updateSavedCampaign: () => {} };
  S.published = [];
  render(<MapShareEditorOverlay open onClose={() => {}} />);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Share to gallery/i })); });
  cleanup();
  return S.published[0];
}

/** The stored row's three world fields, as each arm makes them. */
function storedOf(arm, { campaign, saves, bag }) {
  if (arm === 'editor') {
    const p = publishMapParams({ ...bag });
    return { snapshot: p.p_world_snapshot, sections: p.p_world_sections, digest: p.p_realm_arc_summary };
  }
  // A row stored before SHARE's unit 2: the member view carried no save id, so every name lookup fell back to it.
  const members = saves.map((s) => ({ name: s.name, tier: s.tier, settlement: s.settlement }));
  const opts = Object.fromEntries(ALL_FIVE.map((k) => [k, true]));
  return { snapshot: mapShareWorldSnapshot(campaign.worldState, campaign.regionalGraph, members, opts), sections: [...ALL_FIVE],
    digest: buildRealmArcSummary({ worldState: campaign.worldState, regionalGraph: campaign.regionalGraph, settlements: members }) };
}

/** Every panel the page shows, as markup and as the chips' titles. */
const panelsOf = (container) => [...container.querySelectorAll('[data-testid="campaign-state-panel"]')];
const titlesOf = (panels) => panels.flatMap((p) => [...p.querySelectorAll('[title]')].map((el) => el.getAttribute('title')));

/** The party road: the link's payload through the adapter, the player view mounted. */
function partyRoad(stored) {
  const campaign = adaptUnlistedCampaign({ share_kind: 'map_with_campaign', name: 'Realm', slug: 's', world_snapshot: stored.snapshot, world_sections: stored.sections, realm_arc_summary: stored.digest });
  const { container } = render(<CampaignPlayerView campaign={campaign} />);
  const panels = panelsOf(container);
  const out = { html: panels.map((p) => p.outerHTML).join('\n'), titles: titlesOf(panels) };
  cleanup();
  return out;
}

/** The gallery road: a `get_gallery_map` payload's members and world, the view mounted, each header tab pressed. */
function galleryRoad(stored, saves) {
  const members = saves.map((s) => ({ old_id: s.id, name: s.name, tier: s.tier, settlement: null, public_slug: null }));
  const { container } = render(<CampaignWorldView detail={{ slug: 's', name: 'Realm', world: { snapshot: stored.snapshot, sections: stored.sections }, members }} />);
  const html = []; const titles = []; const tabs = [];
  const read = () => { const panels = panelsOf(container); html.push(...panels.map((p) => p.outerHTML)); titles.push(...titlesOf(panels)); };
  read();
  for (const name of ['War', 'Faith']) {
    const tab = screen.queryByRole('tab', { name });
    if (!tab) continue;
    tabs.push(name);
    fireEvent.click(tab);
    read();
  }
  cleanup();
  return { html: html.join('\n'), titles, tabs };
}

/** The names a page holds for an id, re-derived here from what each road's payload carries (the control). */
function heldBy(road, snapshot, saves) {
  const held = new Map();
  const hold = (id, name) => { if (id == null || typeof name !== 'string' || !name || name === String(id) || held.has(String(id))) return; held.set(String(id), name); };
  if (road === 'gallery') for (const s of saves) hold(s.id, s.name);
  const net = snapshot?.warNetwork || {};
  for (const s of listOf(net.sieges)) { hold(s.targetId, s.targetName); listOf(s.coalition).forEach((id, k) => hold(id, listOf(s.coalitionNames)[k])); }
  for (const w of listOf(net.tradeWars)) { hold(w.buyerId, w.buyerName); hold(w.winnerId, w.winnerName); }
  for (const d of listOf(net.dispositions)) hold(d.id, d.name);
  for (const t of listOf(snapshot?.chronicle)) listOf(t.affectedSettlementIds).forEach((id, k) => hold(id, listOf(t.affectedSettlementNames)[k]));
  return held;
}
/** A channel's chip title by the ruling. */
function titleByRuling(channel, held) {
  const from = held.get(String(channel.from)); const to = held.get(String(channel.to));
  if (from && to) return `${human(channel.type)}: ${from} to ${to}`;
  if (from || to) return `${human(channel.type)}: ${from || to}`;
  return human(channel.type);
}

const ARMS = Object.freeze(['editor', 'stored before the cure']);
/** @type {Array<{ label: string, campaign: any, saves: any[], bag: any, arms: Record<string, { stored: any, party: any, gallery: any }> }>} */
const RUNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const spec of [...CAMPAIGNS, ...MORE_CAMPAIGNS]) { // seed-loop: collected
    const run = campaignOf(spec);
    const bag = await publishedBy(run);
    const arms = {};
    for (const arm of ARMS) {
      const stored = storedOf(arm, { ...run, bag });
      arms[arm] = { stored, party: partyRoad(stored), gallery: galleryRoad(stored, run.saves) };
    }
    RUNS.push({ label: run.campaign.name, ...run, bag, arms });
  }
}, 900000);

describe('the living-world panel of a map share prints a name where the page holds one, and never a save id', () => {
  test('NO SECTION PRINTS A SAVE ID: the party road and the gallery road (its header tabs pressed), on the snapshot as the editor makes it and as a row stored before the cure holds it', () => {
    const faults = [];
    for (const run of RUNS) {
      const ids = run.saves.map((s) => s.id);
      for (const arm of ARMS) {
        const { party, gallery } = run.arms[arm];
        for (const [road, page] of [['party', party], ['gallery', gallery]]) {
          const n = ids.reduce((sum, id) => sum + page.html.split(id).length - 1, 0);
          if (n > 0) faults.push(`${run.label} ${arm} ${road}: ${n} save ids printed`);
        }
      }
    }
    expect(faults).toEqual([]);
  });

  test('THE CHANNEL CHIPS BY THE RULING: each public channel is titled with the names its page holds for its two ends', () => {
    const wrong = [];
    const forms = new Set();
    let chips = 0;
    for (const run of RUNS) {
      for (const arm of ARMS) {
        const { stored, party, gallery } = run.arms[arm];
        for (const [road, page] of Object.entries({ party, gallery })) {
          const held = heldBy(road, stored.snapshot, run.saves);
          for (const channel of listOf(stored.snapshot?.warNetwork?.channels)) {
            const want = titleByRuling(channel, held);
            chips += 1;
            forms.add(want.includes(' to ') ? 'both' : want.includes(':') ? 'one' : 'neither');
            if (!page.titles.includes(want)) wrong.push(`${run.label} ${arm} ${road}: no chip titled "${want}"`);
          }
        }
      }
    }
    expect(chips).toBeGreaterThan(20);
    expect(forms.has('both')).toBe(true);
    expect(wrong).toEqual([]);
  });

  test('NOT VACUOUS: every run has public channels, sieges and trade wars or dispositions; the gallery road shows its War tab', () => {
    const seen = [];
    for (const run of RUNS) {
      const net = run.arms.editor.stored.snapshot.warNetwork;
      const { tabs } = run.arms.editor.gallery;
      seen.push(`${run.label}: ${net.channels.length > 0} ${net.sieges.length + net.tradeWars.length + net.dispositions.length > 0} ${tabs.includes('War')}`);
    }
    expect(seen).toEqual(RUNS.map((r) => `${r.label}: true true true`));
  });

  test('PLANTED: a channel with one end the page holds a name for prints that name alone, and one with neither prints its type alone', () => {
    const snapshot = { schemaVersion: 1, warNetwork: { sieges: [], tradeWars: [], dispositions: [], channels: [
      { id: 'c1', type: 'trade_route', from: 'save-a', to: 'save-x', status: 'confirmed', strength: 0.5, goods: [] },
      { id: 'c2', type: 'war_front', from: 'save-y', to: 'save-z', status: 'confirmed', strength: 0.5, goods: [] },
      { id: 'c3', type: 'military_protection', from: 'save-a', to: 'save-b', status: 'confirmed', strength: 0.5, goods: [] },
    ] } };
    const { container } = render(<CampaignStatePanel snapshot={snapshot} sections={['warNetwork']} memberNames={new Map([['save-a', 'Ashford'], ['save-b', 'Brindle']])} />);
    const titles = titlesOf(panelsOf(container));
    expect(titles).toEqual(['trade route: Ashford', 'war front', 'military protection: Ashford to Brindle']);
    // anchored: the line above asserts the three chips present, so this markup is the live panel's
    expect(container.innerHTML).not.toMatch(/save-[xyz]/);
  });
});
