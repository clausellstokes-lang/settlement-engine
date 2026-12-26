/** @vitest-environment jsdom */
/**
 * tests/security/capturedHiddenPowerIds.pglite.test.jsx : A CAPTURED HIDDEN POWER'S MINTED IDS NAME NO HIDDEN POWER
 * (SERVER-VEIL 13; migration 217, (10) and (11)).
 *
 * The guarantee: when a power the maker hid is captured, no string and no key served of the town carries the forms its
 * capture mints from the hidden name, on every road (the gallery dossier, the party link, the shared map's member, the
 * import); every reference to those ids still joins; a maker's hide of the capture's event card hides that card's depth
 * on the gallery page and the party link as a hide of any event card does; the maker's own row is unchanged; and nothing
 * else moves: on a record whose hidden power bears a short or common name, every other served string is byte for byte
 * what the chain serves without this cure. The rewrite parses an id whole and compares whole values; it never rewrites a
 * part of a string it has not parsed, and it renames no key.
 *
 * Pinned on the whole chain (the real writers of a capture: worldPulse/factionCapture.js), through the production door
 * (`lib/gallery.js :: fetchPublicDossier`, `fetchPartyLinkDossier`, the client answering from the chain as a visitor),
 * and the client twin (`display/unseenCaptureIds.js`) against the server's functions over one case set.
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, SERVED_OWNER, opensAny } from './servedRecordPglite.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { recordCaptureTransitionsIntoHistory, captureTransitionNewsEntries } from '../../src/domain/worldPulse/factionCapture.js';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { unseenCaptureId, unseenCaptureIds, unseenVeilAddresses } from '../../src/domain/display/unseenCaptureIds.js';
import { buildChronicleFeed } from '../../src/domain/dossier/chronicleFeed.js';
import { collectChronicle } from '../../src/components/OutputContainer.jsx';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const READER = '00000000-0000-0000-0000-0000000217b1';
const UNSEEN = 'an_unseen_interest';

// the players' page reads through src/lib/gallery.js; its supabase client answers from the chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
/** A town: a governing council, the public powers named, a hidden power, a person and a neighbour; its prose names each. */
const TOWN = (name, hidden, { publics = [], prose = '' } = {}) => ({
  name, tier: 'town', thesis: `${name} trades in salt and rope.${prose ? ` ${prose}` : ''}`,
  publicProse: { v: 1, blocks: [`${name} keeps its ledgers. ${prose}`] },
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.' },
    ...publics.map((p) => ({ faction: p, category: 'economic', power: 30, desc: `${p} trades.` })),
    ...hidden.map((h) => ({ faction: h, category: 'criminal', power: 20, desc: 'Its presence is not known.', hidden: true })),
  ] },
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry' }],
  neighbourNetwork: [{ neighbourName: 'Eastwick', relationshipType: 'trade' }],
  history: { historicalEvents: [{ name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: 'The granary burned.' }] },
});
let saves = 0;
/** The town with each hidden power captured at one tick by the real writers; the news lines of the capture. */
function captured(rec, hidden, tick = 3) {
  saves += 1;
  const saveId = `00000000-0000-0000-0000-${String(913_000_000_000 + saves).padStart(12, '0')}`;
  const m = new Map([[saveId, clone(rec)]]);
  const ts = hidden.map((h) => ({ factionId: `${saveId}:${stablePart(h)}`, settlementId: saveId, name: h, from: 'influence', to: 'capture' }));
  recordCaptureTransitionsIntoHistory(m, ts, tick);
  const news = captureTransitionNewsEntries(ts, () => rec.name, tick, '2026-01-01T00:00:00Z');
  return { rec: m.get(saveId), news, saveId };
}
/** A maker's hide of each event card named. */
const hideCards = (rec, names) => writeShareVeil({}, rec.history.historicalEvents.filter((e) => names.some((n) => e.name.startsWith(n)))
  .map((e) => ({ address: `card:event:${CARD_KINDS.event.idOf(e)}`, hidden: true })));

/** Every string and every key, with its path. */
function leaves(v, path = '', out = { strings: new Map(), keys: [] }) {
  if (typeof v === 'string') out.strings.set(path, v);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.keys.push(k); leaves(x, path ? `${path}.${k}` : k, out); }
  return out;
}

let served;
let db;
beforeAll(async () => {
  ({ db } = await chainDb());
  served = await servedRoads(db);
  await served.q('insert into auth.users(id) values ($1) on conflict do nothing', [READER]);
  await served.q('insert into public.profiles(id) values ($1) on conflict do nothing', [READER]);
  await served.q("update public.profiles set tier = 'premium' where id = $1", [READER]);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await served.onLink(args.p_slug, () => served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug]))))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
}, PGLITE_BOOT_TIMEOUT_MS);
afterEach(cleanup);

/** The town served on every road (overrides written, then read again), and the import as a signed-in reader. */
async function serve(rec, { eventLog = [], overrides = null } = {}) {
  const r = await served.roads(rec, eventLog);
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_importable = true, gallery_member_overrides = coalesce($2::jsonb, gallery_member_overrides) where public_slug = $1',
    [slug, overrides ? JSON.stringify(overrides) : null]);
  if (opensAny(overrides)) await served.press(slug); // 225 (Y-4 point 4): an opening reaches readers at the press; a hide acts at once
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  const map = await served.anon(async () => (await served.q('select public.get_gallery_map($1) as out', [`${slug}-map`]))[0].out);
  await db.exec('set role authenticated'); await db.exec(`set test.uid = '${READER}'`);
  let imported;
  try { imported = (await served.q('select * from public.import_gallery_dossier($1)', [slug]))[0]; } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  return { slug, id: gallery.id, roads: { gallery, link, member: (map?.members || [])[0] || null, import: imported } };
}
/** The same, on the chain as it serves without (10): its four functions read as the identity, in a transaction undone. */
async function serveWithoutCure(rec, opts) {
  await db.exec('begin');
  try {
    await db.exec(`create or replace function public._gallery_unseen_capture_ids(value jsonb, hidden_names text[], before jsonb default null) returns jsonb language sql immutable as $$ select value $$;
      create or replace function public._gallery_unseen_veil_addresses(overrides jsonb, record jsonb, served jsonb) returns jsonb language sql immutable as $$ select overrides $$;`);
    // 225 (E1 card by card, the chair's ruling of 08:29 UTC): the base also stands without the cut of closed cards' addresses
    if ((await served.q("select to_regprocedure('public._closed_addresses_cut(jsonb, text[], jsonb)') is not null as on"))[0].on) {
      await db.exec('create or replace function public._closed_addresses_cut(ov jsonb, closed text[], served jsonb) returns jsonb language sql immutable as $$ select ov $$;');
    }
    return await serve(rec, opts);
  } finally { await db.exec('rollback'); }
}

const NAMED = ['Thornwood Compact', 'Grey Lantern Society'];

describe('(a) a captured hidden power on every road, by the real writers', () => {
  it('no string and no key served carries a form its capture mints from the hidden name; the ids read as an unseen interest\'s', async () => {
    for (const h of NAMED) {
      const { rec, news, saveId } = captured(TOWN('Saltford', [h]), [h]);
      const minted = [`${saveId}:${stablePart(h)}`, stablePart(h), slugifyEntity(h)];
      const { roads } = await serve(rec, { eventLog: [...news, { id: 'wizard_news.2.quay_dredged', narrativeSummary: 'The quay was dredged.' }], overrides: hideCards(rec, ['The Capture']) });
      // RE-AIMED (the chair's named change (2)(b) of 2026-12-21): on the players' link the anchor is an event card the maker leaves
      // open and the link still serves (227 sends no card the maker closes, so the capture's card no longer travels there)
      const openCard = rec.history.historicalEvents.find((e) => e.name === 'The Great Fire').description.toLowerCase(); // its depth
      for (const [road, v] of Object.entries(roads)) {
        const text = JSON.stringify(v).toLowerCase();
        // RE-AIMED (C1, the chair's named re-aim (3) of 2026-12-21): the Gallery's anchor moves to the open card's depth too (C1
        // withholds the capture card's own news line, which carried the old anchor there)
        for (const form of minted) expectAbsentWithAnchor(text, form, road === 'link' || road === 'gallery' ? openCard : UNSEEN, `${h} on ${road}: ${form}`);
      }
      // ADDED (the same re-aim): the closed capture card's own news line is not served on the Gallery
      // RE-AIMED (CHRONICLE 1, D (the owner's word of 2026-12-23): no shared page serves a chronicle): the Gallery serves no line; the closed card's own
      // line is read for on the shared map's member, which serves the log
      expect(roads.gallery.chronicle).toEqual([]);
      expectAbsentWithAnchor(roads.member.chronicle.map((e) => e.id), `wizard_news.3.faction_capture.${saveId}:${UNSEEN}`, 'wizard_news.2.quay_dredged', `${h}: the closed capture card's news line`);
      // every reference still joins: the history line's id and the news line's id name the same new faction id
      // RE-AIMED (the chair's named change (3)(a) of 2026-12-21): read on the same captured town served with its capture card left
      // open (227 sends no card the maker closes); the check itself unchanged
      const open = (await serve(rec, { eventLog: news })).roads;
      const hist = open.gallery.data.history.historicalEvents.find((e) => e.campaignEventId);
      expect(hist.campaignEventId).toBe(`campaign.faction_capture.${saveId}:${UNSEEN}.3`);
      expect(open.gallery.chronicle).toEqual([]);
      expect(open.member.chronicle.map((e) => e.id)).toContain(`wizard_news.3.faction_capture.${saveId}:${UNSEEN}`);
    }
  }, 600_000);
});

describe('(b) through the production door: a maker\'s hide of the capture\'s card', () => {
  it('strips its depth on the gallery page and on the party link exactly as a hide of an ordinary card does', async () => {
    const h = NAMED[0];
    const { rec } = captured(TOWN('Saltford', [h]), [h]);
    const shown = await serve(rec);
    const hid = await serve(rec, { overrides: hideCards(rec, ['The Capture', 'The Great Fire']) });
    const cardsOf = async (slug) => [(await fetchPublicDossier(slug)).settlement, (await fetchPartyLinkDossier(`${slug}-link`)).settlement]
      .map((s) => s.history.historicalEvents);
    for (const [i, road] of ['gallery', 'party link'].entries()) {
      const [open, veiled] = [(await cardsOf(shown.slug))[i], (await cardsOf(hid.slug))[i]];
      const capture = (list) => list.find((e) => e.name.startsWith('The Capture'));
      const fire = (list) => list.find((e) => e.name === 'The Great Fire');
      expect(capture(open).description, `${road}: the card shows its depth unhidden`).toBeTruthy();
      expect(fire(open).description).toBeTruthy();
      for (const field of ['description', 'lastingEffects']) {
        if (field in fire(open)) expectAbsentWithAnchor(Object.keys(fire(veiled)), field, 'name', `${road}: the ordinary card's hide, ${field}`);
        expect(field in capture(open), `${road}: the capture card carries ${field} unhidden`).toBe(true);
        expectAbsentWithAnchor(Object.keys(capture(veiled)), field, 'name', `${road}: the capture card's hide, as the ordinary card's: ${field}`);
      }
      expect(capture(veiled).name, `${road}: the card itself stays`).toBe('The Capture of an unseen interest');
    }
  }, 600_000);
});

describe('(c) as the maker', () => {
  it('the row\'s data and overrides are what was written', async () => {
    const h = NAMED[1];
    const { rec, news } = captured(TOWN('Saltford', [h]), [h]);
    const overrides = hideCards(rec, ['The Capture']);
    const { id } = await serve(rec, { eventLog: news, overrides });
    // the maker reads their own row as the app does (the hosted project's table privilege; the row's own policy decides)
    await served.q('grant select on public.settlements to authenticated');
    await db.exec('set role authenticated'); await db.exec(`set test.uid = '${SERVED_OWNER}'`);
    let row;
    try { row = (await served.q('select data, gallery_member_overrides from public.settlements where id = $1', [id]))[0]; } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
    expect(row.data).toEqual(rec);
    expect(row.gallery_member_overrides).toEqual(overrides);
  }, 600_000);
});

describe('(d) two hidden powers captured in one tick', () => {
  // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle; the feed is made of the lines the shared map serves, and the page
  // has its History and no "Chronicle"
  it('the served chronicle feeds, and the public dossier\'s History tab renders with no error and with no "Chronicle" beside it', async () => {
    const hidden = NAMED;
    const { rec, news, saveId } = captured(TOWN('Saltford', hidden), hidden);
    const { slug, roads } = await serve(rec, { eventLog: news });
    const errors = [];
    const spies = ['error', 'warn'].map((k) => vi.spyOn(console, k).mockImplementation((...a) => { errors.push(a.map(String).join(' ')); }));
    try {
      const dossier = await fetchPublicDossier(slug);
      const ids = dossier.settlement.history.historicalEvents.map((e) => e.campaignEventId).filter(Boolean);
      expect(ids).toEqual([`campaign.faction_capture.${saveId}:${UNSEEN}.3`, `campaign.faction_capture.${saveId}:${UNSEEN}.3`]);
      expect(dossier.chronicle).toEqual([]);
      expect(roads.member.chronicle.length, 'the lines stand on the one read that serves them').toBeGreaterThan(0);
      expect(buildChronicleFeed({ worldLog: roads.member.chronicle })).toBeTruthy();
      expect(collectChronicle({ campaignState: { eventLog: roads.member.chronicle } }, dossier.settlement)).toBeTruthy();
      render(<PublicDossierView dossier={dossier} showHeader={false} />);
      fireEvent.click(await screen.findByText('World'));
      fireEvent.click((await screen.findAllByText('History'))[0]);
      expect((await screen.findAllByText(/The Capture of an unseen interest/, {}, { timeout: 20_000 })).length, 'the History tab prints both captures').toBeGreaterThan(0);
      expect(screen.queryByText('Chronicle')).toBeNull(); // anchored: the page and its World are read above
    } finally { for (const s of spies) s.mockRestore(); }
    expect(errors).toEqual([]);
  }, 600_000);
});

describe('(e) the hard names: nothing else moves', () => {
  const HARD = [
    { h: '1', publics: [], prose: 'Gate 1 opens at dawn.' },
    { h: 'Hand', publics: ['Iron Hand Guild'], prose: 'The Iron Hand Guild lends a hand.' },
    ...['Capture', 'Event', 'Campaign', 'News'].map((h) => ({ h, publics: [], prose: `The ${h} board stands by the well.` })),
  ];
  it('every other served string is what the chain serves without the cure, the format tag untouched, no key minted', async () => {
    for (const { h, publics, prose } of HARD) {
      const { rec, news, saveId } = captured(TOWN('Saltford', [h], { publics, prose }), [h]);
      const opts = { eventLog: news, overrides: hideCards(rec, ['The Capture']) };
      const [base, cured] = [(await serveWithoutCure(rec, opts)).roads, (await serve(rec, opts)).roads];
      for (const road of ['gallery', 'link', 'member', 'import']) {
        // a row's own identity and times differ between two writes of one record: blanked by name (a minted id is never a uuid)
        const strip = (v) => JSON.parse(JSON.stringify(v ?? null, (k, x) => ((['public_slug', 'slug', 'published_at', 'updated_at', 'created_at'].includes(k)
          || (typeof x === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(x))) ? '·' : x)));
        const [b, c] = [leaves(strip(base[road])), leaves(strip(cured[road]))];
        expect(c.keys, `${h} on ${road}: the same keys`).toEqual(b.keys);
        const moved = [...c.strings].filter(([p, s]) => b.strings.get(p) !== s);
        for (const [p, s] of moved) {
          const was = b.strings.get(p);
          const isId = was === s.replace(`:${UNSEEN}`, `:${stablePart(h)}`) && /^(campaign|wizard_news)\./.test(was) && was.includes(`${saveId}:${stablePart(h)}`);
          const isAddress = /\.address$/.test(p) && was.startsWith('card:event:event.');
          expect(isId || isAddress, `${h} on ${road}: ${p} moved from ${was} to ${s}`).toBe(true);
        }
        const prose0 = (v) => v?.data?.publicProse?.v ?? v?.dossier?.publicProse?.v ?? v?.settlement?.publicProse?.v;
        expect(prose0(cured[road]), `${h} on ${road}: the format tag`).toBe(prose0(base[road]));
        for (const k of c.keys) expect(k.includes(`${saveId}:${stablePart(h)}`) || k.startsWith('event.the-capture-of'), `${h} on ${road}: key ${k}`).toBe(false);
      }
    }
  }, 900_000);
});

describe('the twin: the client module answers as the chain over one case set', () => {
  const NAMES = ['Thornwood Compact', 'Grey Lantern Society', '1', 'Hand', 'Capture', 'Event', 'Campaign', 'News', 'İron KKey', 'Café Ruse', '__x__', '', '   ', 'a'.repeat(90)];
  const sql = async (text, args) => (await served.q(text, args))[0].r;
  it('the stable part, of every name', async () => {
    for (const n of NAMES) expect(await sql('select public._gallery_stable_part($1) as r', [n]), JSON.stringify(n)).toBe(stablePart(n));
  });
  it('one id, parsed whole', async () => {
    const parts = ['hand', 'capture', '1', 'thornwood_compact'];
    const IDS = ['campaign.faction_capture.s1:hand.3', 'campaign.faction_capture.s1:handy.3', 'campaign.faction_capture.s:x:capture.12', 'wizard_news.3.faction_capture.s1:capture',
      'wizard_news.3.faction_capture.s1:1', 'wizard_news.1.faction_capture.1:2', 'campaign.faction_capture.hand.3', 'campaign.faction_capture.s1:hand', 'x.campaign.faction_capture.s1:hand.3',
      'wizard_news..faction_capture.s1:hand', 'campaign.faction_capture.s1:thornwood_compact.3\n', 'wizard_news.3.faction_capture.a.b:hand', 'campaign.faction_capture.s1:Hand.3'];
    for (const id of IDS) expect(await sql('select public._gallery_unseen_capture_id($1, $2) as r', [id, parts]), id).toBe(unseenCaptureId(id, parts));
  });
  it('a value\'s ids, and a maker\'s hides', async () => {
    for (const h of ['Hand', 'Capture', '1', 'Thornwood Compact']) {
      const { rec, news } = captured(TOWN('Saltford', [h, 'Grey Ledger']), [h, 'Grey Ledger']);
      const value = { history: rec.history, chronicle: news, other: { ref: news[0].id, part: `${news[0].id} x`, [news[0].id]: 1 } };
      expect(await sql('select public._gallery_unseen_capture_ids($1::jsonb, $2) as r', [JSON.stringify(value), [h, 'Grey Ledger']]), h).toEqual(unseenCaptureIds(value, [h, 'Grey Ledger']));
      const ov = { ...hideCards(rec, ['The Capture', 'The Great Fire']), $veil: { ...hideCards(rec, ['The Capture', 'The Great Fire']).$veil } };
      const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]);
      expect(await sql('select public._gallery_unseen_veil_addresses($1::jsonb, $2::jsonb, $3::jsonb) as r', [JSON.stringify(ov), JSON.stringify(rec), JSON.stringify(pub)]), h)
        .toEqual(unseenVeilAddresses(ov, rec, pub));
    }
  });
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
