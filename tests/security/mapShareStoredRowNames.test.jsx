/** @vitest-environment jsdom */
/**
 * tests/security/mapShareStoredRowNames.test.jsx — A MAP SHARE'S PLAYERS' PAGES PRINT A SETTLEMENT BY A NAME THEY HOLD,
 * OR NOT AT ALL, FOR ANY STORED ROW (SHARE 3; the amend of the security reader's guarantee 3).
 *
 * The guarantee: for any stored row, on either road a map share reaches its readers by (the party link: the player view
 * over `adaptUnlistedCampaign`; the gallery page: the campaigns list, its card and its opened detail, the War and Faith
 * header tabs pressed), no save id is printed where a settlement is named: in the living-world panel, in every print of
 * the stored realm-arc digest, in text or in any attribute. The rule that holds it: ONE predicate ("this text is an id,
 * not a name": shaped like a save id in any letter case with spaces round it ignored, or a whole token equal to an id
 * the page knows, read the same way) refused as a name by the panel's held names (`heldNames`, `nameFor`, `namesFor`),
 * and ONE helper for the stored digest (`heldDigest`): each id in it is replaced by the name the page holds for that id,
 * and a digest still holding an id is not printed at all. Every print of the stored digest reads through the helper
 * (the scan below).
 *
 * Read on: the rows the cured editor makes (the overlay mounted, "Share to gallery" pressed); a row stored before the
 * editor carried the save id (every name field and the digest holding ids); rows only a direct write makes (a name with
 * no id beside it, a name holding another member's id, an id in another letter case or with spaces round it, a
 * coalition whose names list is shorter than its ids, a channel with one end no member); and a trade war CONSTRUCTED in
 * the world state as the pulse's writer (`tradeWar.js :: evaluateTradeWar`) writes one, run through the maker. The seeds
 * are the lane's (`mapShareSeeds.js`). Every expectation is computed in the same run; every loop collects and asserts
 * once.
 *
 * THE CHECK COSTS NO MORE THAN THE ROW (SHARE 4): the predicate asks about all the known ids once for each text, not one
 * expression for each id. THE EQUALITY holds the cure to the rule as SHARE 3 wrote it (kept below verbatim as the
 * reference): the same answer for every text of the lane's rows and of ids of every shape, the same held names, the same
 * digest. THE WORK counts the work (expressions built and run, lookups made), never seconds: doubling the row at most
 * about doubles it. THE FOLD holds the cure's case-blind reading to the expression engine's on every letter it folds.
 * The scan also names a print of the stored digest written as a fallback or a conditional outside the helper.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const S = vi.hoisted(() => ({ state: /** @type {Record<string, any>} */ ({}), published: /** @type {any[]} */ ([]), items: /** @type {any[]} */ ([]), detail: /** @type {any} */ (null) }));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(S.state); }
  useStore.getState = () => S.state;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/store', () => {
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
  fetchGalleryMaps: async () => ({ items: S.items }),
  fetchGalleryMap: async () => S.detail,
}));
vi.mock('../../src/lib/mapThumb.js', () => ({ captureMapThumb: async () => null, captureCampaignThumb: async () => null }));

import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { publishMapParams } from '../../src/lib/gallery.js';
import { adaptUnlistedCampaign } from '../../src/lib/galleryUnlisted.js';
import { mapShareWorldSnapshot } from '../../src/components/gallery/mapShareSnapshot.js';
import { buildRealmArcSummary } from '../../src/domain/display/realmArcSummary.js';
import { stablePart } from '../../src/domain/worldPulse/worldState.js';
import { CAMPAIGNS, MORE_CAMPAIGNS, campaignOf, esc, json, listOf, wholeWord, withheldOf } from './mapShareSeeds.js';
import MapShareEditorOverlay from '../../src/components/map/MapShareEditorOverlay.jsx';
import CampaignPlayerView from '../../src/components/gallery/CampaignPlayerView.jsx';
import GalleryCampaigns from '../../src/components/gallery/GalleryCampaigns.jsx';
import * as Panel from '../../src/components/gallery/CampaignStatePanel.jsx';

afterEach(() => { cleanup(); });

const ALL_FIVE = Object.freeze(['worldClock', 'chronicle', 'pantheon', 'warNetwork', 'dashboard']);
/** Any run shaped like a save id's head (eight hex, a hyphen, four hex), in any letter case: what this test counts. */
const ID_HEAD = /[0-9a-f]{8}-[0-9a-f]{4}/gi;
/** A save id no member of any seed campaign holds (a channel's end that is no member). */
const FOREIGN = '5a4e0000-0000-4000-8000-0000ffffffff';

/** The bag the share editor publishes, as the owner presses "Share to gallery" on the world map's overlay. */
async function publishedBy({ campaign, saves }) {
  S.state = { activeCampaignId: campaign.id, campaigns: [campaign], savedSettlements: saves, auth: { tier: 'premium', role: 'user', user: { id: 'owner-1' } }, updateSavedCampaign: () => {} };
  S.published = [];
  render(<MapShareEditorOverlay open onClose={() => {}} />);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Share to gallery/i })); });
  cleanup();
  S.state = {};
  return S.published[0];
}

/** The stored row's world fields: as the cured editor makes them, or as a row stored before the editor carried the id. */
function storedOf(arm, { campaign, saves, bag }) {
  if (arm === 'editor') {
    const p = publishMapParams({ ...bag });
    return { snapshot: p.p_world_snapshot, sections: p.p_world_sections, digest: p.p_realm_arc_summary || '' };
  }
  const members = saves.map((s) => ({ name: s.name, tier: s.tier, settlement: s.settlement }));
  const opts = Object.fromEntries(ALL_FIVE.map((k) => [k, true]));
  return { snapshot: mapShareWorldSnapshot(campaign.worldState, campaign.regionalGraph, members, opts), sections: [...ALL_FIVE],
    digest: buildRealmArcSummary({ worldState: campaign.worldState, regionalGraph: campaign.regionalGraph, settlements: members }) };
}

/** The party road: the link's payload through the adapter, the player view mounted; the whole page. */
function partyRoad(stored) {
  const campaign = adaptUnlistedCampaign({ share_kind: 'map_with_campaign', name: 'Realm', slug: 's', description: 'A realm.', world_snapshot: stored.snapshot, world_sections: stored.sections, realm_arc_summary: stored.digest });
  const { container } = render(<CampaignPlayerView campaign={campaign} />);
  const out = { html: container.innerHTML, text: container.textContent || '' };
  cleanup();
  return out;
}

/** The gallery road: the campaigns list (its card), the detail opened, each header tab pressed; the whole page each time. */
async function galleryRoad(stored, saves) {
  S.items = [{ slug: 's', name: 'Realm', description: 'A realm.', tags: ['war'], member_count: saves.length, world_age: 'this-month', at_war: true }];
  S.detail = { slug: 's', name: 'Realm', kind: 'map_with_campaign', description: 'A realm.', tags: ['war'], realmArcSummary: stored.digest,
    world: { snapshot: stored.snapshot, sections: stored.sections }, members: saves.map((s) => ({ old_id: s.id, name: s.name, tier: s.tier, settlement: null, public_slug: null })) };
  const { container } = render(<GalleryCampaigns onNavigate={() => {}} />);
  const view = await screen.findByRole('button', { name: /Preview the campaign Realm/ });
  const html = [container.innerHTML]; const text = [];
  await act(async () => { fireEvent.click(view); });
  await waitFor(() => { expect(screen.queryByText(/Opening campaign/)).toBeNull(); expect(screen.queryByText(/no longer available/)).toBeNull(); });
  html.push(container.innerHTML); text.push(container.textContent || '');
  const tabs = [];
  for (const name of ['War', 'Faith']) {
    const tab = screen.queryByRole('tab', { name });
    if (!tab) continue;
    tabs.push(name);
    fireEvent.click(tab);
    html.push(container.innerHTML);
  }
  cleanup();
  S.items = []; S.detail = null;
  return { html: html.join('\n'), text: text.join('\n'), tabs };
}

/** Save ids printed on a page: each member's id in any letter case, and any other run shaped like an id's head. */
function idsPrinted(html, ids) {
  const low = html.toLowerCase();
  const member = ids.reduce((n, id) => n + low.split(id.toLowerCase()).length - 1, 0);
  const shaped = (html.match(ID_HEAD) || []).length;
  return { member, shaped };
}

/** The reader's shapes, each a row only a direct write makes, built on the cured editor's row of a campaign. */
function shapesOf(stored, saves) {
  const [A, B, C, D] = saves.map((s) => s.id);
  const [nA, nB] = saves.map((s) => s.name);
  const withNet = (extra) => {
    const snapshot = json(stored.snapshot);
    const net = snapshot.warNetwork;
    for (const [k, v] of Object.entries(extra)) net[k] = [...listOf(net[k]), ...v];
    return snapshot;
  };
  const upper = (t) => t.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, (m) => `  ${m.toUpperCase()} `);
  return [
    { shape: 'a name holding an id, no id beside it', snapshot: withNet({
      sieges: [{ targetName: A, coalitionNames: [B] }],
      tradeWars: [{ prizeId: 'p1', commodityLabel: 'Grain', buyerName: C, winnerName: D }],
      dispositions: [{ name: A, outcome: 'win' }] }), digest: stored.digest },
    { shape: "a name holding another member's id", snapshot: withNet({
      sieges: [{ targetId: A, targetName: B, coalition: [C], coalitionNames: [D] }],
      tradeWars: [{ prizeId: 'p2', commodityLabel: 'Grain', buyerId: B, buyerName: C, winnerId: D, winnerName: A }],
      dispositions: [{ id: C, name: D, outcome: 'loss' }] }), digest: stored.digest },
    { shape: 'an id in another letter case or with spaces round it', snapshot: withNet({
      sieges: [{ targetId: A, targetName: ` ${A.toUpperCase()} `, coalition: [B], coalitionNames: [` ${B} `] }, { targetName: ` ${C.toUpperCase()}` }],
      tradeWars: [{ prizeId: 'p3', commodityLabel: 'Grain', buyerId: C.toUpperCase(), buyerName: C.toUpperCase(), winnerId: ` ${D} `, winnerName: `${D.toUpperCase()} ` }],
      channels: [{ id: 'c-up', type: 'trade_route', from: A.toUpperCase(), to: ` ${B} `, status: 'confirmed', strength: 0.5, goods: [] }] }),
      digest: upper(stored.preCureDigest || stored.digest) },
    { shape: 'a coalition whose names list is shorter than its ids', snapshot: withNet({
      sieges: [{ targetId: A, targetName: nA, coalition: [B, C, D], coalitionNames: [nB] }] }), digest: stored.digest },
    { shape: 'a channel with one end no member', snapshot: withNet({
      channels: [{ id: 'c-far', type: 'war_front', from: A, to: FOREIGN, status: 'confirmed', strength: 0.5, goods: [] },
        { id: 'c-far2', type: 'trade_route', from: FOREIGN, to: FOREIGN.toUpperCase(), status: 'confirmed', strength: 0.5, goods: [] }] }),
      digest: stored.digest },
  ].map((r) => ({ ...r, sections: [...ALL_FIVE] }));
}

/** The constructed trade war: the buyer is member c (the member that hides a power, a house and a person), the winner
 *  member a, the incumbent member b, the commodity the channel from a to c carries; the entry as `evaluateTradeWar`
 *  writes it into `worldState.tradeWarState`. */
function withTradeWar({ campaign, saves }) {
  const [a, b, c] = saves;
  const channel = listOf(campaign.regionalGraph?.channels).find((ch) => ch.type === 'trade_dependency' && String(ch.from) === a.id && String(ch.to) === c.id);
  const good = listOf(channel?.goods)[0];
  const commodityId = String((typeof good === 'string' ? good : good?.id) || 'grain');
  const tick = Number(campaign.worldState.tick) || 1;
  const prizeId = `${stablePart(c.id)}:${stablePart(commodityId)}`;
  const tradeWarState = { ...(campaign.worldState.tradeWarState || {}),
    [prizeId]: { winnerId: a.id, incumbentId: b.id, buyerId: String(c.id), commodityId, lastFlipTick: tick, updatedTick: tick } };
  return { campaign: { ...campaign, worldState: { ...campaign.worldState, tradeWarState } }, saves, prizeId, buyer: c, winner: a };
}

/** @type {any[]} */
const RUNS = [];
/** @type {any[]} */
const SHAPES = [];
/** @type {any} */
let WAR = null;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const spec of [...CAMPAIGNS, ...MORE_CAMPAIGNS]) { // seed-loop: collected
    const run = campaignOf(spec);
    const bag = await publishedBy(run);
    const editor = storedOf('editor', { ...run, bag });
    const before = storedOf('before', { ...run, bag });
    const out = { label: run.campaign.name, ...run, editor, before, pages: {} };
    for (const [arm, stored] of [['editor', editor], ['before', before]]) {
      out.pages[arm] = { party: partyRoad(stored), gallery: await galleryRoad(stored, run.saves) };
    }
    RUNS.push(out);
  }
  const base = RUNS[0];
  for (const row of shapesOf({ ...base.editor, preCureDigest: base.before.digest }, base.saves)) { // seed-loop: collected
    SHAPES.push({ ...row, party: partyRoad(row), gallery: await galleryRoad(row, base.saves) });
  }
  const war = withTradeWar(base);
  const bag = await publishedBy(war);
  const arms = {};
  for (const [arm, stored] of [['editor', storedOf('editor', { ...war, bag })], ['before', storedOf('before', { ...war, bag })]]) {
    arms[arm] = { stored, party: partyRoad(stored), gallery: await galleryRoad(stored, war.saves) };
  }
  WAR = { ...war, arms, withheld: war.saves.map((s) => withheldOf(s.settlement)) };
}, 900000);

describe('a map share prints a settlement by a name its page holds, or not at all, for any stored row', () => {
  test('A ROW STORED BEFORE THE CURE: no save id on the party link or on the gallery (the card, the opened detail, its header tabs), the panel and the stored digest each place it is printed', () => {
    const faults = [];
    for (const run of RUNS) {
      const ids = run.saves.map((s) => s.id);
      for (const road of ['party', 'gallery']) {
        const n = idsPrinted(run.pages.before[road].html, ids);
        if (n.member + n.shaped > 0) faults.push(`${run.label} ${road}: ${n.member} member ids, ${n.shaped} id-shaped runs`);
      }
    }
    expect(faults).toEqual([]);
  });

  test('THE ROWS NO EDITOR MAKES: each of the reader\'s shapes prints no save id on either road', () => {
    const faults = [];
    const ids = RUNS[0].saves.map((s) => s.id);
    for (const row of SHAPES) {
      for (const road of ['party', 'gallery']) {
        const n = idsPrinted(row[road].html, ids);
        if (n.member + n.shaped > 0) faults.push(`${row.shape} ${road}: ${n.member} member ids, ${n.shaped} id-shaped runs`);
      }
    }
    expect(faults).toEqual([]);
  });

  test('THE CURED EDITOR\'S ROWS: no save id on either road, and the stored digest is printed as stored on both', () => {
    const faults = [];
    let digests = 0;
    for (const run of RUNS) {
      const ids = run.saves.map((s) => s.id);
      for (const road of ['party', 'gallery']) {
        const page = run.pages.editor[road];
        const n = idsPrinted(page.html, ids);
        if (n.member + n.shaped > 0) faults.push(`${run.label} ${road}: ${n.member} member ids, ${n.shaped} id-shaped runs`);
        if (run.editor.digest) { digests += 1; if (!page.text.includes(run.editor.digest)) faults.push(`${run.label} ${road}: the digest not printed as stored`); }
      }
    }
    expect(digests).toBeGreaterThan(4);
    expect(faults).toEqual([]);
  });

  test('THE GALLERY NAMES WHAT THE PARTY LINK CANNOT: a row stored before the cure prints its digest on the gallery by its members\' names, as the cured editor writes it', () => {
    const faults = [];
    let ided = 0;
    for (const run of RUNS) {
      if (!run.before.digest) continue;
      if ((run.before.digest.match(ID_HEAD) || []).length > 0) ided += 1;
      if (!run.pages.before.gallery.text.includes(run.editor.digest)) faults.push(`${run.label}: the gallery does not print the digest by name`);
    }
    expect(ided).toBeGreaterThan(2);
    expect(faults).toEqual([]);
  });

  test('THE DIGEST HELPER: an id is replaced by the name the page holds, in any letter case and with spaces round it; a digest still holding one is not printed', () => {
    const { heldNames, heldDigest } = Panel;
    const run = RUNS.find((r) => (r.before.digest.match(ID_HEAD) || []).length > 0);
    const members = new Map(run.saves.map((s) => [s.id, s.name]));
    const id = run.saves[0].id;
    const rows = [
      ['no name held', heldDigest(run.before.digest, heldNames(run.before.snapshot)), null],
      ['the members held', heldDigest(run.before.digest, heldNames(run.before.snapshot, members)), run.editor.digest],
      ['a cured digest', heldDigest(run.editor.digest, heldNames(run.editor.snapshot)), run.editor.digest],
      ['another case, spaces', heldDigest(`The War of  ${id.toUpperCase()} .`, heldNames(null, members)), `The War of  ${run.saves[0].name} .`],
      ['an id cut short at the end', heldDigest(`The War of ${run.saves[0].name}, where ${id.slice(0, 20)}`, heldNames(null, members)), null],
      ['an id the page holds no name for', heldDigest(`The War of ${FOREIGN}.`, heldNames(null, members)), null],
    ].map(([label, got, want]) => [label, got === want]);
    expect(rows).toEqual(rows.map(([label]) => [label, true]));
  });

  test('THE PREDICATE: the panel\'s held names refuse an id as a name, and look a name up by its id read the same way on both sides', () => {
    const { heldNames } = Panel;
    const [A, B] = ['5a4e0000-0000-4000-8000-0000000000aa', '5a4e0000-0000-4000-8000-0000000000bb'];
    const snapshot = { warNetwork: { sieges: [{ targetId: A, targetName: ` ${A.toUpperCase()} ` }, { targetId: B.toUpperCase(), targetName: 'Brindle' }],
      tradeWars: [{ buyerId: 'save-x', buyerName: 'save-y', winnerId: 'save-y', winnerName: 'Yarrow' }], dispositions: [], channels: [] } };
    const held = heldNames(snapshot);
    expect([held.get(A), held.get(B), held.get(` ${B} `.trim()), held.get('save-x'), held.get('save-y')]).toEqual([undefined, 'Brindle', 'Brindle', undefined, 'Yarrow']);
  });
});

describe('every print of the stored digest on a players\' road reads through the helper', () => {
  const ROOT = join(__dirname, '..', '..');
  /** @param {string} dir @returns {string[]} */
  const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
  /** A file that renders the stored digest: it reads the digest's field (its imports aside: the digest's module is
   *  also the owner's live map's) and is not its maker. */
  const printsDigest = (src) => {
    const body = src.replace(/^import\s[^;]*;/gm, '');
    return /realmArcSummary|realm_arc_summary/.test(body) && !/buildRealmArcSummary\(/.test(body);
  };
  /** The stored digest's field, read through any path (`d.realmArcSummary`, `d?.realm_arc_summary`). */
  const FIELD = String.raw`(?:[\w$]+\??\.)*(?:realmArcSummary|realm_arc_summary)\b`;
  /** The digest put on the page raw: a JSX child that is the field itself, or the field written as a fallback or a
   *  conditional's branch (`{digest || realmArcSummary}`, `{a ? realmArcSummary : b}`, `x ?? d.realmArcSummary`). */
  const rawPrint = (src) => /\{\s*[\w.?]*(realmArcSummary|realm_arc_summary)\s*\}/.test(src)
    || new RegExp(String.raw`(?:\|\||\?\?|&&|[?:])\s*${FIELD}|${FIELD}\s*(?:\|\||\?\?|&&|\?(?!\.))`).test(src);
  const scan = (files) => files.filter((f) => printsDigest(f.src)).map((f) => ({ file: f.file, helper: /heldDigest\(/.test(f.src), raw: rawPrint(f.src) }));

  test('THE SCAN: each rendering file that prints the stored digest names the helper and never prints the field raw', () => {
    const files = walk(join(ROOT, 'src')).filter((p) => /\.(jsx|tsx)$/.test(p)).map((p) => ({ file: relative(ROOT, p), src: readFileSync(p, 'utf8') }));
    const found = scan(files);
    expect(found.map((f) => f.file)).toEqual(expect.arrayContaining(['src/components/gallery/CampaignPlayerView.jsx', 'src/components/gallery/GalleryCampaigns.jsx']));
    expect(found.filter((f) => !f.helper || f.raw)).toEqual([]);
  });

  test('PLANTED: the scan names a new print of the digest that skips the helper', () => {
    const found = scan([{ file: 'planted.jsx', src: 'export default ({ d }) => <div>{d.realmArcSummary}</div>;' }]);
    expect(found).toEqual([{ file: 'planted.jsx', helper: false, raw: true }]);
  });

  test('PLANTED: the scan names a print of the digest written as a fallback or a conditional outside the helper', () => {
    const forms = ['{digest || realmArcSummary}', '{digest ?? d.realmArcSummary}', '{d?.realm_arc_summary || null}',
      '{ok ? realmArcSummary : null}', '{ok ? null : d.realmArcSummary}', '{ok && realmArcSummary}'];
    const found = scan(forms.map((form, k) => ({ file: `planted-${k}.jsx`,
      src: `export default ({ d, digest, ok, realmArcSummary }) => <div>{heldDigest(d.x, held)}${form}</div>;` })));
    expect(found.map((f) => [f.file, f.helper, f.raw])).toEqual(forms.map((_, k) => [`planted-${k}.jsx`, true, true]));
  });
});

describe('the id check costs no more than the row, and its answers are the rule\'s to the letter (SHARE 4)', () => {
  /** THE RULE AS SHARE 3 WROTE IT (61abc959d3, `CampaignStatePanel.jsx`), verbatim but for names: the reference. */
  const RULE = (() => {
    const ID_HEAD_R = /[0-9a-f]{8}-[0-9a-f]{4}/i;
    const ID_TOKENS_R = /(?<![0-9a-z-])[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?![0-9a-z-])/gi;
    const idKey = (id) => String(id).trim().toLowerCase();
    const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tokenRe = (key) => new RegExp(`(?<![\\p{L}\\p{N}_-])${escapeRe(key)}(?![\\p{L}\\p{N}_-])`, 'giu');
    function isIdText(text, known) {
      if (typeof text !== 'string') return false;
      if (ID_HEAD_R.test(text)) return true;
      for (const key of known || []) if (key && tokenRe(key).test(text)) return true;
      return false;
    }
    function heldNames(snapshot, memberNames) {
      const members = memberNames instanceof Map ? [...memberNames.entries()]
        : (memberNames && typeof memberNames === 'object' ? Object.entries(memberNames) : []);
      const net = snapshot?.warNetwork;
      const pairs = [];
      for (const s of listOf(net?.sieges)) {
        pairs.push([s?.targetId, s?.targetName]);
        listOf(s?.coalition).forEach((id, k) => pairs.push([id, listOf(s?.coalitionNames)[k]]));
      }
      for (const w of listOf(net?.tradeWars)) pairs.push([w?.buyerId, w?.buyerName], [w?.winnerId, w?.winnerName]);
      for (const d of listOf(net?.dispositions)) pairs.push([d?.id, d?.name]);
      for (const t of listOf(snapshot?.chronicle)) {
        listOf(t?.affectedSettlementIds).forEach((id, k) => pairs.push([id, listOf(t?.affectedSettlementNames)[k]]));
      }
      const known = new Set();
      for (const [id] of [...members, ...pairs]) if (id != null && idKey(id)) known.add(idKey(id));
      for (const c of listOf(net?.channels)) for (const id of [c?.from, c?.to]) if (id != null && idKey(id)) known.add(idKey(id));
      const held = Object.assign(new Map(), { known });
      for (const [id, name] of [...members, ...pairs]) {
        if (id == null || typeof name !== 'string') continue;
        const key = idKey(id);
        const text = name.trim();
        if (!key || !text || isIdText(text, known) || held.has(key)) continue;
        held.set(key, text);
      }
      return held;
    }
    function heldDigest(digest, held) {
      if (typeof digest !== 'string' || !digest.trim()) return null;
      const known = held?.known || new Set();
      const named = (token) => held?.get(idKey(token)) ?? token;
      let text = digest.replace(ID_TOKENS_R, named);
      for (const key of [...known].sort((a, b) => b.length - a.length)) if (key) text = text.replace(tokenRe(key), named);
      return isIdText(text, known) ? null : text;
    }
    return { isIdText, heldNames, heldDigest };
  })();

  /** Every string a stored row carries, its digest's included. */
  const stringsOf = (value, out = []) => {
    if (typeof value === 'string') out.push(value, value.trim());
    else if (Array.isArray(value)) value.forEach((v) => stringsOf(v, out));
    else if (value && typeof value === 'object') Object.values(value).forEach((v) => stringsOf(v, out));
    return out;
  };
  /** The ids, every shape a stored row can carry: well formed, short, dotted, with a colon or spaces, letters of other
   *  scripts and of folded classes, characters an expression reads as its own, astral letters, bare bounds. */
  const SHAPED = ['5a4e0000-0000-4000-8000-00000000c0de', '5A4E0000-0000-4000-8000-00000000C0DF', 'ab', 'x', 'a.b', 'v1.2',
    'save:12', 'new town', ' padded ', 'Ωμέγα', 'ſtadt', 'STRASSE', 'straße', 'İzmir', 'ı', 'ꭰꭱ', 'Ꭰ', 'ς-end', 'ιota', 'ͅ',
    '\u{10400}x', 'a+b', '(x)', '[y]', '$1', '\\d', '^', 'a|b', '.*', '-', '_', '--x', 'x-', 'ǅ', 'K', 'ﬅ', 'ΐ', 'snake_case',
    '12345', '١٢٣', 'Ⅻ', 'a b', 'tab\tid'];
  const variantsOf = (id) => [...new Set([id, id.trim(), id.toUpperCase(), id.toLowerCase(), id.replace(/s/g, 'ſ'),
    id.replace(/σ|ς/g, 'Σ'), id.replace(/ι/g, 'ͅ'), id.replace(/ﬅ/g, 'ﬆ'), id.replace(/ΐ/g, 'ΐ')])];
  const TEMPLATES = [(v) => v, (v) => ` ${v} `, (v) => `The War of ${v}.`, (v) => `x${v}`, (v) => `${v}x`, (v) => `${v}-y`,
    (v) => `(${v})`, (v) => `${v}${v}`, (v) => `${v} and ${v}`, (v) => `ͅ${v}ͅ`, (v) => `_${v}_`, (v) => `${v}́`];
  const textsOf = (ids) => ids.flatMap((id) => variantsOf(id).flatMap((v) => TEMPLATES.map((t) => t(v))));
  const plain = (key) => /^[\p{L}\p{N}_-]+$/u.test(key) && !/[ͅΙιι]/u.test(key);

  test('THE EQUALITY: the predicate, the held names and the digest give the rule\'s answers on the lane\'s rows and on ids of every shape', () => {
    const { isIdText, heldNames, heldDigest } = Panel;
    const faults = [];
    let asked = 0;
    const same = (label, got, want) => { asked += 1; if (JSON.stringify(got) !== JSON.stringify(want)) faults.push(label); };
    const heldOf = (h) => [[...h.entries()], [...h.known]];
    /** One row: its held names with and without the members, the digest, and the predicate on every text it carries. */
    const row = (label, snapshot, digest, members, extra = []) => {
      for (const m of [undefined, members]) {
        const want = RULE.heldNames(snapshot, m);
        const got = heldNames(snapshot, m);
        same(`${label} held`, heldOf(got), heldOf(want));
        same(`${label} digest`, heldDigest(digest, got), RULE.heldDigest(digest, want));
        for (const text of new Set([...stringsOf(snapshot), ...stringsOf(digest), ...extra])) {
          same(`${label} text`, isIdText(text, got.known), RULE.isIdText(text, want.known));
        }
      }
    };
    for (const run of RUNS) {
      const members = new Map(run.saves.map((s) => [s.id, s.name]));
      for (const arm of ['editor', 'before']) row(`${run.label} ${arm}`, run[arm].snapshot, run[arm].digest, members);
    }
    for (const r of SHAPES) row(r.shape, r.snapshot, r.digest, new Map(RUNS[0].saves.map((s) => [s.id, s.name])));
    for (const arm of ['editor', 'before']) row(`trade war ${arm}`, WAR.arms[arm].stored.snapshot, WAR.arms[arm].stored.digest, new Map(WAR.saves.map((s) => [s.id, s.name])));
    // Ids of every shape: each known alone, every plain one together, and all together; names that are ids and names
    // that are not; digests of the texts.
    const texts = textsOf(SHAPED);
    const sets = [SHAPED, SHAPED.filter((id) => plain(id.trim().toLowerCase())), ...SHAPED.map((id) => [id])];
    sets.forEach((ids, k) => {
      const pairs = ids.map((id, j) => ({ id, name: j % 3 === 0 ? ids[(j + 1) % ids.length] : (j % 3 === 1 ? ` Holdfast ${j} ` : `${id} Keep`) }));
      const snapshot = { warNetwork: { dispositions: pairs, channels: [{ from: ids[0], to: ids[ids.length - 1] }] } };
      const members = new Map(ids.map((id, j) => [id, j % 2 ? `Member ${j}` : id.toUpperCase()]));
      const own = k < 2 ? texts : textsOf(ids);
      const digest = own.slice(0, 120).join(' ');
      row(`shaped set ${k}`, snapshot, digest, members, own);
      for (let at = 0; at < own.length; at += 40) {
        const part = own.slice(at, at + 40).join(' · ');
        same(`shaped set ${k} digest ${at}`, heldDigest(part, heldNames(snapshot, members)), RULE.heldDigest(part, RULE.heldNames(snapshot, members)));
      }
    });
    expect(asked).toBeGreaterThan(20000);
    expect(faults.slice(0, 10)).toEqual([]);
  }, 300000);

  /** A row of n known ids, every list the panel prints filled and the digest naming each id: the editor's own shape
   *  (`well formed`), or one whole token of letters of another script (`other script`). */
  const rowOf = (n, shape) => {
    const idOf = shape === 'well formed' ? (k) => `b3c40000-0000-4000-8000-${String(k).padStart(12, '0')}` : (k) => `Ωπόλη${k.toString(36)}ꭰ`;
    const ids = Array.from({ length: n }, (_, k) => idOf(k));
    const nm = (k) => `Holdfast ${k}`;
    const q = Math.floor(n / 4);
    const snapshot = { chronicle: Array.from({ length: Math.ceil(n / 10) }, (_, t) => ({ tick: t, headlines: [{ headline: 'War' }],
      affectedSettlementIds: ids.slice(t * 10, t * 10 + 10), affectedSettlementNames: ids.slice(t * 10, t * 10 + 10).map((_, j) => nm(t * 10 + j)) })),
    warNetwork: {
      sieges: [...Array.from({ length: q }, (_, k) => ({ targetId: ids[k], targetName: nm(k), coalition: [ids[(k + 1) % n]], coalitionNames: [nm((k + 1) % n)] })),
        ...Array.from({ length: q }, (_, k) => ({ targetName: nm(k), coalitionNames: [nm(k + 2)] }))],
      tradeWars: Array.from({ length: q }, (_, k) => ({ buyerId: ids[k + q], buyerName: nm(k + q), winnerId: ids[k + 2 * q], winnerName: nm(k + 2 * q) })),
      dispositions: ids.map((id, k) => ({ id, name: nm(k) })),
      channels: ids.map((id, k) => ({ from: id, to: ids[(k + 1) % n] })) } };
    const digest = ids.map((id, k) => `The war of ${id} against ${ids[(k + 1) % n]} went on.`).join(' ');
    return { snapshot, digest, members: new Map(ids.map((id, k) => [id, nm(k)])), names: Array.from({ length: n }, (_, k) => nm(k)) };
  };
  /** The work one page's check does for a row: expressions built, expressions run, lookups made. */
  const workOf = (row) => {
    const { heldNames, heldDigest, isIdText } = Panel;
    const Real = globalThis.RegExp;
    const exec = Real.prototype.exec;
    const get = Map.prototype.get;
    let work = 0;
    globalThis.RegExp = new Proxy(Real, { construct(target, args) { work += 1; return Reflect.construct(target, args); } });
    Real.prototype.exec = function counted(...args) { work += 1; return exec.apply(this, args); };
    Map.prototype.get = function counted(key) { work += 1; return get.call(this, key); };
    try {
      const held = heldNames(row.snapshot, row.members);
      heldDigest(row.digest, held);
      for (const name of row.names) isIdText(name, held.known);
    } finally {
      globalThis.RegExp = Real; Real.prototype.exec = exec; Map.prototype.get = get;
    }
    return work;
  };

  test('THE WORK: doubling the row at most about doubles the check\'s work, on the editor\'s rows and on rows of other scripts', () => {
    const rows = [];
    for (const shape of ['well formed', 'other script']) {
      const [w1, w2, w4] = [150, 300, 600].map((n) => workOf(rowOf(n, shape)));
      rows.push([shape, w1 > 0, w2 / w1 <= 2.25, w4 / w2 <= 2.25]);
    }
    expect(rows).toEqual([['well formed', true, true, true], ['other script', true, true, true]]);
  }, 300000);

  test('THE FOLD: the cure\'s case-blind reading joins every letter the expression engine joins, and only the one class it names crosses a token\'s bounds', () => {
    const { foldOf } = Panel;
    const word = /^[\p{L}\p{N}_-]$/u;
    const all = [];
    for (let cp = 0; cp <= 0x10ffff; cp += 1) if (cp < 0xd800 || cp > 0xdfff) all.push(String.fromCodePoint(cp));
    const text = all.join('');
    const escape = (c) => c.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');
    const seen = new Set();
    const apart = [];
    const across = [];
    let classes = 0;
    for (const c of all) {
      if (seen.has(c) || (c.toUpperCase() === c && c.toLowerCase() === c)) continue;
      const members = [...new Set(text.match(new RegExp(escape(c), 'giu')))];
      members.forEach((m) => seen.add(m));
      if (members.length < 2) continue;
      classes += 1;
      if (new Set(members.map(foldOf)).size > 1) apart.push(members.map((m) => m.codePointAt(0).toString(16)));
      const w = members.map((m) => word.test(m));
      if (w.some(Boolean) && !w.every(Boolean)) across.push(members.map((m) => m.codePointAt(0).toString(16)).sort());
    }
    expect(classes).toBeGreaterThan(1000);
    expect(apart).toEqual([]);
    expect(across).toEqual([['345', '399', '3b9', '1fbe']]);
  }, 300000);
});

describe('a trade war, CONSTRUCTED as the pulse writes one and run through the maker, on both roads', () => {
  test('NOT VACUOUS: the snapshot holds the constructed trade war and the digest names it', () => {
    const wars = listOf(WAR.arms.editor.stored.snapshot?.warNetwork?.tradeWars).filter((w) => w.prizeId === WAR.prizeId);
    expect(wars.map((w) => [w.buyerName, w.winnerName])).toEqual([[WAR.buyer.name, WAR.winner.name]]);
    expect(WAR.arms.editor.stored.digest).toContain(WAR.winner.name);
    expect(WAR.withheld.some((w) => w.powers.length > 0 && w.houses.length > 0)).toBe(true);
  });

  test('GUARANTEE 1: no page names a thing a member\'s record hides, in any letter case', () => {
    const hits = [];
    for (const arm of ['editor', 'before']) for (const road of ['party', 'gallery']) {
      const page = WAR.arms[arm][road].html;
      WAR.withheld.forEach((w, k) => {
        for (const p of w.powers) if (new RegExp(esc(p), 'i').test(page)) hits.push(`${arm} ${road} member ${k}: power`);
        for (const h of w.houses) if (wholeWord(h, 'iu').test(page)) hits.push(`${arm} ${road} member ${k}: house`);
        for (const t of w.titles) if (wholeWord(t, 'iu').test(page)) hits.push(`${arm} ${road} member ${k}: title`);
      });
    }
    expect(hits).toEqual([]);
  });

  test('GUARANTEE 3: the buyer and the winner are printed by a held name or not at all; no save id on either road', () => {
    const want = `${WAR.winner.name} seized ${WAR.buyer.name}`;
    const ids = WAR.saves.map((s) => s.id);
    const rows = [];
    for (const arm of ['editor', 'before']) for (const road of ['party', 'gallery']) {
      const page = WAR.arms[arm][road];
      const n = idsPrinted(page.html, ids);
      rows.push([arm, road, page.html.includes(`title="${want}"`) || page.html.includes('title="A power seized a market"'), n.member + n.shaped]);
    }
    expect(rows).toEqual([['editor', 'party', true, 0], ['editor', 'gallery', true, 0], ['before', 'party', true, 0], ['before', 'gallery', true, 0]]);
    expect(WAR.arms.editor.party.html).toContain(`title="${want}"`);
    expect(WAR.arms.before.gallery.html).toContain(`title="${want}"`);
  });
});
