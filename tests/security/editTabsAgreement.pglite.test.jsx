/** @vitest-environment jsdom */
/**
 * THE AGREEMENT CASE OVER THREE LAYERS (EDIT TABS 4, unit J4b-2; the chair's word of 05:31 and 06:18 UTC on 2026-12-19).
 * WHAT IS GUARANTEED: for each state a maker can put a shared town in, the maker's own page (the kit's eye, the Sharing form's
 * switch, read from the kit's own functions), what the read sends on every road that applies (the listed read, the import
 * read, the players' read, the preview of each way), and what the readers' page takes from that read (through the page's own
 * door, `fetchPublicDossier` and `fetchPartyLinkDossier`, and drawn by `PublicDossierView`) say the same thing. The rows are
 * named by label (A1 and after); each holds WHAT agrees, never how a reader could see a withheld thing.
 */
import React from 'react';
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { render } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { isHideableHouse } from '../../src/domain/people/cardVeil.js';
import { closedCardAddresses, overridesAfterEye, switchDrawn, secretEyeState, overridesAfterSwitch, cardEyeState } from '../../src/components/editKit/editKitState.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';

vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { from: () => { throw new Error('rpc only'); }, rpc: () => { throw new Error('no read here'); } } }));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const OWNER = '00000000-0000-0000-0000-0000000a9e01';
const READER = '00000000-0000-0000-0000-0000000a9e02';
const T = '00000000-0000-0000-0000-0000000a9e0a';

const HALL = { faction: 'Town Council', category: 'government', power: 50, rawPower: 45, powerLabel: 'Dominant', isGoverning: true, desc: 'HALL WORDS' };
const RING = { faction: 'Salt Ring', category: 'guild', power: 30, rawPower: 28, powerLabel: 'Strong', desc: 'RING WORDS' };
const ARK = { faction: 'Ark Wardens', category: 'religious', power: 20, rawPower: 19, powerLabel: 'Significant', desc: 'ARK WORDS' };
const PEOPLE = [
  { id: 'ag1', name: 'Cy Moss', role: 'Ferrywarden', secret: 'SECRET OF CY' },
  { id: 'ag2', name: 'Ada Moss', role: 'Saltsmith', secret: 'SECRET OF ADA' },
  { id: 'ag3', name: 'Bo Moss', role: 'Millwright' },
];
const EVENTS = [{ name: 'The Flood', description: 'FLOOD WORDS' }, { name: 'Ash Fair', description: 'FAIR WORDS' }, { name: 'The Burning', description: 'BURN WORDS' }];
const TENSIONS = [{ name: 'Mill dues', description: 'DUES WORDS' }, { name: 'Bridge toll', description: 'TOLL WORDS' }, { name: 'Ale tax', description: 'ALE WORDS' }];
const DEN = { id: 'agh4', name: 'Gullet Den', category: 'criminal', catalogId: 'thieves_guild', description: 'DEN WORDS' };
const MARKET = { id: 'agh5', name: 'Nightjar Market', category: 'criminal', catalogId: 'black_market', description: 'MARKET WORDS' };
const HOUSES = [{ id: 'agh1', name: 'Wool Hall', category: 'economy' }, { id: 'agh2', name: 'Bakery', category: 'economy' }, { id: 'agh3', name: 'Chapel', category: 'religious' }, DEN, MARKET];
const TOWN = { name: 'Agree Ford', tier: 'town', npcs: PEOPLE, institutions: HOUSES,
  history: { historicalEvents: EVENTS, currentTensions: TENSIONS },
  powerStructure: { factions: [HALL, RING, ARK], governingName: 'Town Council',
    factionRelationships: [{ pair: ['Town Council', 'Salt Ring'], type: 'tense', direction: 'stable', ratio: 0.6, narrative: 'They quarrel.' }] } };
const card = (kind, c) => `card:${kind}:${kind === 'npc' ? galleryMemberKey(c) : CARD_KINDS[kind].idOf(c)}`;
const secretOf = (p) => `field:npc:${galleryMemberKey(p)}:secret`;
const CY = card('npc', PEOPLE[0]);

let w;
async function boot() {
  const { db } = await chainDb({ through: 225 });
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  for (const id of [OWNER, READER]) {
    await q('insert into auth.users(id) values ($1) on conflict do nothing', [id]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [id]);
  }
  await q(`update public.profiles set tier = 'premium' where id = any($1)`, [[OWNER, READER]]);
  const as = async (role, uid, fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  const owner = (sql, args) => as('authenticated', OWNER, () => q(sql, args));
  const reader = (sql, args) => as('authenticated', READER, () => q(sql, args));
  const anon = (sql, args) => as('anon', '', () => q(sql, args));
  return { q, owner, reader, anon };
}

const row = async () => (await w.q('select * from public.settlements where id = $1', [T]))[0];
const slugs = async () => (await w.q('select public_slug, unlisted_slug from public.settlements where id = $1', [T]))[0];
const press = () => w.owner('select public.update_shared_page($1)', [T]);
const writeHides = (ov) => w.owner('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [T, JSON.stringify(ov)]);
const setSwitch = (hideAll) => w.owner('update public.settlements set gallery_share_dm = $2 where id = $1', [T, !hideAll]);
const closeOnly = (addresses) => writeShareVeil({}, addresses.map((address) => ({ address, hidden: true })));

/** THE READ, on every road; each road's record handed as the page's door takes it. A town is shared one way at a time: the
 * listed way's reads, then the private link's, then the listed way again, as the server's own case of F2-B reads them. */
async function reads({ listed = true, players = true, preview = true } = {}) {
  const out = {};
  if (listed) {
    out.listed = (await w.anon('select to_jsonb(d) as d from public.get_gallery_dossier($1) d', [(await slugs()).public_slug]))[0]?.d ?? null;
    out.import = (await w.reader('select to_jsonb(d) as d from public.import_gallery_dossier($1) d', [(await slugs()).public_slug]))[0]?.d ?? null;
    if (preview) out.previewGallery = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'gallery']))[0].v;
  }
  if (preview) out.previewLink = (await w.owner('select public.preview_shared_page($1, $2) as v', [T, 'link']))[0].v;
  if (players) {
    if (listed) await w.owner('select public.share_settlement_unlisted($1)', [T]);
    out.players = (await w.anon('select public.get_unlisted_dossier($1) as d', [(await slugs()).unlisted_slug]))[0]?.d ?? null;
    if (listed) await w.owner('select public.publish_settlement($1)', [T]);
  }
  for (const [road, r] of Object.entries(out)) expect(r, `${road}: the read answers`).toBeTruthy();
  return out;
}
/** The record a read sends (the players' read and the private preview hand it as `dossier`). */
const dataOf = (road, r) => ((road === 'players' || road === 'previewLink') ? r.dossier : r.data);
/** THE READERS' PAGE: the page's own door on the read, then the page drawn; the import read has no readers' page. */
async function pages(all) {
  const out = {};
  for (const [road, r] of Object.entries(all)) {
    if (road === 'import') continue;
    const d = (road === 'players' || road === 'previewLink')
      ? await fetchPartyLinkDossier(null, { answer: r }) : await fetchPublicDossier(null, { answer: r });
    const { container, unmount } = render(<PublicDossierView dossier={d} showHeader={false} />);
    out[road] = { record: d, text: container.textContent };
    unmount();
  }
  return out;
}
const npcsOf = (data) => data.npcs || [];
const sends = (v, words) => words.filter((x) => JSON.stringify(v ?? null).includes(x));

/** Every road: the person by name alone, after the others, A to Z among those sent by name alone; no id of theirs. */
function nameAloneEverywhere(all, p) {
  for (const [road, r] of Object.entries(all)) {
    const list = npcsOf(dataOf(road, r));
    const it = list.find((n) => n.name === p.name);
    expect(it, `${road}: the person by name`).toBeTruthy();
    expect(Object.keys(it), `${road}: by name alone`).toEqual(['name']);
    const alone = list.filter((n) => Object.keys(n).length === 1 && n.name);
    expect(list.slice(list.length - alone.length), `${road}: after the others`).toEqual(alone);
    expect(alone.map((n) => n.name), `${road}: A to Z`).toEqual([...alone.map((n) => n.name)].sort());
    expect(sends(dataOf(road, r), [p.id, galleryMemberKey(p), p.role]), `${road}: nothing else of the card`).toEqual([]);
  }
}

describe('THE AGREEMENT OVER THREE LAYERS: the maker\'s page, the read and the readers\' page say the same thing', () => {
  beforeAll(async () => {
    w = await boot();
    await w.q(`insert into public.settlements(id, user_id, name, tier, data, gallery_importable) values ($1, $2, 'Agree Ford', 'town', $3::jsonb, true)`,
      [T, OWNER, JSON.stringify(TOWN)]);
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await press();
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('A1: a person\'s card closed and updated reads closed to the maker, is sent by name alone, and is drawn by name alone', async () => {
    await writeHides(closeOnly([CY]));
    await press();
    expect(closedCardAddresses((await row()).gallery_member_overrides).has(CY), '(E)').toBe(true);
    const all = await reads();
    nameAloneEverywhere(all, PEOPLE[0]);
    for (const [road, p] of Object.entries(await pages(all))) {
      expect(sends(p.record, [PEOPLE[0].id, PEOPLE[0].role, PEOPLE[0].secret]), `${road} (P)`).toEqual([]);
      expect(p.text.includes(PEOPLE[0].role), `${road} (P) drawn`).toBe(false);
    }
  }, 120_000);

  it('A2: the eye opened reads open to the maker; readers keep the name alone until the update, then the card', async () => {
    await writeHides(overridesAfterEye((await row()).gallery_member_overrides, CY));
    expect(closedCardAddresses((await row()).gallery_member_overrides).has(CY), '(E)').toBe(false);
    nameAloneEverywhere(await reads({ preview: false }), PEOPLE[0]);
    await press();
    const all = await reads({ preview: false });
    for (const [road, r] of Object.entries(all)) expect(npcsOf(dataOf(road, r)).find((n) => n.name === PEOPLE[0].name)?.role, `${road} (R)`).toBe(PEOPLE[0].role);
    for (const [road, p] of Object.entries(await pages(all))) expect(sends(p.record, [PEOPLE[0].role]), `${road} (P)`).toEqual([PEOPLE[0].role]);
  }, 120_000);

  it('A3: a card that is sent, closed with no update, is sent and drawn by name alone at once', async () => {
    await writeHides(closeOnly([CY]));
    expect(closedCardAddresses((await row()).gallery_member_overrides).has(CY), '(E)').toBe(true);
    const all = await reads({ preview: false });
    nameAloneEverywhere(all, PEOPLE[0]);
    for (const [road, p] of Object.entries(await pages(all))) expect(sends(p.record, [PEOPLE[0].role]), `${road} (P)`).toEqual([]);
  }, 120_000);

  it('A4: one power of three closed and updated: no share, no ratio, no standing word on any road; the powers A to Z; the closed one by name', async () => {
    await writeHides(closeOnly([card('faction', RING)]));
    await press();
    expect(closedCardAddresses((await row()).gallery_member_overrides).has(card('faction', RING)), '(E)').toBe(true);
    const all = await reads();
    for (const [road, r] of Object.entries(all)) {
      const ps = dataOf(road, r).powerStructure;
      expect(JSON.stringify(ps), `${road} (R)`).not.toMatch(/"(power|rawPower|powerLabel|ratio)":/);
      expect(ps.factions.map((f) => f.faction), `${road} (R) A to Z`).toEqual(['Ark Wardens', 'Salt Ring', 'Town Council']);
      expect(Object.keys(ps.factions[1]).filter((k) => k !== 'faction' && k !== 'id'), `${road} (R) by name`).toEqual([]);
    }
    for (const [road, p] of Object.entries(await pages(all))) {
      expect(JSON.stringify(p.record.data?.powerStructure ?? p.record.powerStructure ?? null), `${road} (P)`).not.toMatch(/"(power|rawPower|powerLabel|ratio)":/);
      expect(sends(p.record, ['RING WORDS']), `${road} (P) the closed one by name`).toEqual([]);
    }
  }, 120_000);

  it('A5: no power closed, with nothing closed and with one person closed: the powers\' part the same to the byte; the figures drawn', async () => {
    const seen = [];
    for (const closed of [[], [CY]]) {
      await writeHides(closeOnly(closed));
      await press();
      const all = await reads();
      seen.push(Object.fromEntries(Object.entries(all).map(([road, r]) => [road, JSON.stringify(dataOf(road, r).powerStructure)])));
      for (const [road, p] of Object.entries(await pages(all))) expect(JSON.stringify(p.record), `${road} (P)`).toMatch(/"power":50/);
    }
    expect(seen[1], '(R) to the byte').toEqual(seen[0]);
    expect(seen[0].listed, '(R) the figures sent').toMatch(/"power":50/);
  }, 180_000);

  it('A6: a house the share may hide whole, closed and updated, is sent and drawn nowhere', async () => {
    expect(isHideableHouse(DEN), 'the house may be hidden whole').toBe(true);
    await writeHides(closeOnly([card('institution', DEN)]));
    await press();
    expect(closedCardAddresses((await row()).gallery_member_overrides).has(card('institution', DEN)), '(E)').toBe(true);
    const all = await reads();
    for (const [road, r] of Object.entries(all)) expect(sends(dataOf(road, r), [DEN.name, DEN.description, DEN.id]), `${road} (R)`).toEqual([]);
    for (const [road, p] of Object.entries(await pages(all))) {
      expect(sends(p.record, [DEN.name, DEN.description]), `${road} (P)`).toEqual([]);
      expect(p.text.includes(DEN.name), `${road} (P) drawn`).toBe(false);
    }
  }, 120_000);

  it('A7 to A10: "Hide all secrets" at its start sends none; No with one eye open sends that one on the listed way after the update and none before; a private link sends none', async () => {
    const SECRETS = PEOPLE.filter((p) => p.secret).map((p) => p.secret);
    // A7: the switch at its start (Yes), the way Public, updated
    await writeHides(writeShareVeil({}, []));
    await setSwitch(true);
    await press();
    let r = await row();
    expect(switchDrawn({ save: r, overrides: r.gallery_member_overrides, record: TOWN, way: 'public' }), 'A7 (E)').toBe(true);
    let all = await reads();
    for (const [road, x] of Object.entries(all)) expect(sends(dataOf(road, x), SECRETS), `A7 ${road} (R)`).toEqual([]);
    for (const [road, p] of Object.entries(await pages(all))) expect(sends(p.record, SECRETS), `A7 ${road} (P)`).toEqual([]);
    // A9: No pressed by hand, one secret's eye open (the other's written hidden), before the update: as A7
    await setSwitch(false);
    r = await row();
    const one = writeShareVeil(overridesAfterSwitch(r.gallery_member_overrides, false), [{ address: secretOf(PEOPLE[0]), hidden: false }, { address: secretOf(PEOPLE[1]), hidden: true }]);
    await writeHides(one);
    all = await reads({ preview: false });
    for (const [road, x] of Object.entries(all)) expect(sends(dataOf(road, x), SECRETS), `A9 ${road} (R)`).toEqual([]);
    for (const [road, p] of Object.entries(await pages(all))) expect(sends(p.record, SECRETS), `A9 ${road} (P)`).toEqual([]);
    // A8: updated: the listed read and the Public preview send that secret and no other
    await press();
    r = await row();
    expect(switchDrawn({ save: r, overrides: r.gallery_member_overrides, record: TOWN, way: 'public' }), 'A8 (E)').toBe(false);
    all = await reads({ players: false });
    for (const road of ['listed', 'previewGallery']) expect(sends(dataOf(road, all[road]), SECRETS), `A8 ${road} (R)`).toEqual([PEOPLE[0].secret]);
    const p8 = await pages({ listed: all.listed, previewGallery: all.previewGallery });
    for (const [road, p] of Object.entries(p8)) expect(sends(p.record, SECRETS), `A8 ${road} (P)`).toEqual([PEOPLE[0].secret]);
    // A10: the same state, the way changed to Private link, updated
    await w.owner('select public.share_settlement_unlisted($1)', [T]);
    await press();
    r = await row();
    expect(switchDrawn({ save: r, overrides: r.gallery_member_overrides, record: TOWN, way: 'private' }), 'A10 (E) drawn Yes').toBe(true);
    expect(secretEyeState({ overrides: r.gallery_member_overrides, address: secretOf(PEOPLE[0]), hideAll: false, way: 'private' }), 'A10 (E) the open eye').toEqual({ closed: true, inert: true, why: 'private' });
    all = await reads({ listed: false });
    for (const [road, x] of Object.entries(all)) expect(sends(dataOf(road, x), SECRETS), `A10 ${road} (R)`).toEqual([]);
    for (const [road, p] of Object.entries(await pages(all))) expect(sends(p.record, SECRETS), `A10 ${road} (P)`).toEqual([]);
    await w.owner('select public.publish_settlement($1)', [T]);
    await setSwitch(true);
  }, 240_000);

  it('A11: what a share holds back to start with is not sent by the server, on any road, exactly as what the page holds back is not drawn', async () => {
    // (EDIT TABS 8, unit (A11); the table's held row, the chair's word of 16:27 UTC; with the server's unit (B), merge 19)
    await writeHides(writeShareVeil({}, []));
    await press();
    const r = await row();
    for (const h of [DEN, MARKET]) {
      expect(cardEyeState({ overrides: r.gallery_member_overrides, record: TOWN, address: card('institution', h) }), `${h.name} (E)`).toEqual({ closed: true, inert: true, why: 'default' });
    }
    const all = await reads();
    for (const [road, x] of Object.entries(all)) {
      for (const h of [DEN, MARKET]) expect(sends(dataOf(road, x), [h.name, h.description, h.id]), `${road} (R) ${h.id}`).toEqual([]);
      expect(sends(dataOf(road, x), ['Wool Hall']), `${road} (R) positive control: an open house`).toEqual(['Wool Hall']);
    }
    for (const [road, p] of Object.entries(await pages(all))) {
      for (const h of [DEN, MARKET]) {
        expect(sends(p.record, [h.name, h.description]), `${road} (P) ${h.id}`).toEqual([]);
        expect(p.text.includes(h.name), `${road} (P) drawn`).toBe(false);
      }
    }
  }, 180_000);

  it('A12: a copy from before the new rules, never pressed on the new site, is served and drawn as before', async () => {
    await writeHides(closeOnly([card('faction', RING)]));
    await press();
    await w.q('alter table public.settlements disable trigger trg_dossier_edits_guard');
    try { await w.q("update public.settlements set shared_copy = (shared_copy - 'pressed') || '{\"before_225\": true}'::jsonb where id = $1", [T]); } finally { await w.q('alter table public.settlements enable trigger trg_dossier_edits_guard'); }
    const all = await reads({ preview: false });
    for (const [road, r] of Object.entries(all)) {
      if (road !== 'import') expect(r.pressed, `${road} (R) a copy from before`).toBe(false);
      expect(dataOf(road, r).powerStructure.factions.map((f) => [f.faction, f.power ?? null]), `${road} (R) as before`).toEqual([['Town Council', 50], ['Salt Ring', null], ['Ark Wardens', 20]]);
    }
    for (const [road, p] of Object.entries(await pages(all))) {
      const drawn = (p.record.settlement || {}).powerStructure?.factions || [];
      expect(drawn.map((f) => [f.faction, typeof f.power === 'number']), `${road} (P) as before`).toEqual([['Town Council', true], ['Salt Ring', false], ['Ark Wardens', true]]);
    }
    await press();
  }, 120_000);
});
