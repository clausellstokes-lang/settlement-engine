/** @vitest-environment jsdom */
/**
 * tests/security/servedVeilAddresses.pglite.test.jsx : A MAKER'S HIDES ON A TOWN WHOSE MAKER HID A POWER (migration 217,
 * (10) and (11); SERVER-VEIL 15).
 *
 * THE GUARANTEE: what a visitor is served of a town whose maker hid a power carries no form minted from the hidden
 * name, on any road, in any leaf or key; the served copy carries no address of a card the served page does not draw;
 * a field the maker hid on a card is not served, whatever road the maker took to hide it. An address of a card the
 * served record does not hold leaves the served copy whole (the page the same without it); an address whose card the
 * page draws under another id takes that id and nothing else of it moves; every other served string is as it was;
 * the maker's own row is what was written. Each served card's id as the chain computes it is the id the page mints.
 *
 * The arms run the real writers (the generator at the dial, the capture writer, the curate panel's own model with
 * every eye hidden, from the DM's view and from the players' view) through the LOCAL PGlite chain as anon, on the
 * gallery road and the party link's road, and through the production door (fetchPublicDossier, fetchPartyLinkDossier).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { render, cleanup, waitFor } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, opensAny } from './servedRecordPglite.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { recordCaptureTransitionsIntoHistory, captureTransitionNewsEntries } from '../../src/domain/worldPulse/factionCapture.js';
import { CARD_KINDS, curateModelFor, galleryPayloadFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { unseenVeilAddresses, veilCardsOf, veilCardId } from '../../src/domain/display/unseenCaptureIds.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { loadPowerSays } from '../../src/lib/powerSays.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

// the players' page reads through src/lib/gallery.js; its supabase client answers from the chain, as anon
const H = vi.hoisted(() => ({ rpc: null, extra: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const KINDS = Object.keys(CARD_KINDS);
const snake = (s) => String(s).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase();

/** A town whose every kind of card names the hidden powers: a conflict, a tension, a house and its defence copy. */
const TOWN = (name, hidden, { publics = [], prose = '' } = {}) => ({
  name, tier: 'town', thesis: `${name} trades in salt and rope.${prose ? ` ${prose}` : ''}`,
  publicProse: { v: 1, blocks: [`${name} keeps its ledgers. ${prose}`] },
  powerStructure: {
    factions: [
      { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
      ...publics.map((p) => ({ faction: p, category: 'economic', power: 30, desc: `${p} trades.`, goals: ['coin'] })),
      ...hidden.map((h) => ({ faction: h, category: 'criminal', power: 20, desc: 'Its presence is not known.', goals: ['reach'], hidden: true })),
    ],
  },
  conflicts: [
    ...hidden.map((h) => ({ parties: [h, 'Town Council'], issue: 'the tolls', stakes: 'the bridge', description: 'A quiet war.' })),
    ...publics.map((p) => ({ parties: [p, 'Town Council'], issue: 'the market', stakes: 'the stalls', description: 'An open quarrel.' })),
  ],
  institutions: [
    { name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' },
    ...hidden.map((h) => ({ name: `${h} Counting House`, category: 'economic', description: 'A house of ledgers.' })),
  ],
  defenseProfile: { institutions: { walls: [{ name: 'Salt Exchange', description: 'Where salt is weighed.' }] } },
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
  relationships: [{ from: 'npc_1', to: 'npc_1', type: 'rival', description: 'She argues with herself.' }],
  neighbourNetwork: [{ neighbourName: 'Eastwick', relationshipType: 'trade' }],
  history: {
    historicalEvents: [{ name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: 'The granary burned.', lastingEffects: ['soot'] }],
    currentTensions: [
      { name: 'The Salt Tax', description: 'Merchants grumble.' },
      ...hidden.map((h) => ({ name: `${h} and the Council`, description: 'A quiet rivalry.' })),
    ],
  },
});
let saves = 0;
/** The town with each hidden power captured at one tick by the real writers. */
function captured(rec, hidden, tick = 3) {
  saves += 1;
  const saveId = `00000000-0000-0000-0000-${String(915_000_000_000 + saves).padStart(12, '0')}`;
  const m = new Map([[saveId, clone(rec)]]);
  const ts = hidden.map((h) => ({ factionId: `${saveId}:${stablePart(h)}`, settlementId: saveId, name: h, from: 'influence', to: 'capture' }));
  recordCaptureTransitionsIntoHistory(m, ts, tick);
  return { rec: m.get(saveId), news: captureTransitionNewsEntries(ts, () => rec.name, tick, '2026-01-01T00:00:00Z') };
}
/** A town born at the dial with one power hidden by its maker (the second power), captured where asked. */
function born(i, capture) {
  const rec = clone(generateSettlementPipeline({ settType: ['town', 'city'][i % 2] }, null, { seed: `veil-15-${i}`, customContent: {} }));
  const f = (rec.powerStructure?.factions || [])[1];
  if (!f) return null;
  f.hidden = true;
  const h = f.faction || f.name;
  return capture ? { ...captured(rec, [h]), hidden: [h] } : { rec, news: [], hidden: [h] };
}
/** THE MAKER'S WRITER: the curate panel's own model, every eye of every card hidden; road A from the DM's view (Reveal
 *  DM on), road B from the players' view. */
function everyEyeHidden(rec, road) {
  const model = curateModelFor(galleryPayloadFor(rec, { shareDm: road === 'A' }), []);
  const addresses = model.sections.flatMap((s) => s.cards.flatMap((c) => [...(c.whole ? [c.whole.address] : []), ...c.eyes.map((e) => e.address)]));
  return writeShareVeil({}, [...new Set(addresses)].map((address) => ({ address, hidden: true })));
}

/** THE CASE SET: towns born at the dial (half captured), the made towns (the hard names, a public power named like a
 *  hidden one), and the typed fence. */
const FENCE = '⟦entity:faction.zz|Zed⟧ Compact';
/** The hard names: each a word the product's own ids and words carry (their arm is (j)). */
const HARD = ['1', 'Hand', 'Capture', 'Event', 'Campaign', 'News'];
function caseSet() {
  const out = [];
  for (let i = 0; i < 6; i += 1) { const b = born(i, i % 2 === 0); if (b) out.push({ label: `born ${i}`, ...b }); }
  for (const [h, publics] of [['Thornwood Compact', []], ['Hand', ['Iron Hand Guild']], ['1', []], ['Capture', []], ['Event', []], ['Campaign', []], ['News', []]]) {
    out.push({ label: h, ...captured(TOWN('Saltford', [h], { publics }), [h]), hidden: [h] });
  }
  out.push({ label: 'two in one tick', ...captured(TOWN('Saltford', ['Thornwood Compact', 'Grey Lantern Society']), ['Thornwood Compact', 'Grey Lantern Society']), hidden: ['Thornwood Compact', 'Grey Lantern Society'] });
  out.push({ label: 'the typed fence', ...captured(TOWN('Saltford', [FENCE]), [FENCE]), hidden: [FENCE] });
  return out;
}

let served;
let db;
let CASES;
beforeAll(async () => {
  await loadVoices(); // the people's lines and the powers' are fetched by the first page drawn: here, so that the pages compared both have them
  await loadPowerSays();
  ({ db } = await chainDb());
  served = await servedRoads(db);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') {
      const rows = await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug]));
      return { data: H.extra ? rows.map((r) => ({ ...r, gallery_member_overrides: H.extra(r.gallery_member_overrides) })) : rows, error: null };
    }
    if (fn === 'get_unlisted_dossier') {
      const d = (await served.onLink(args.p_slug, () => served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug]))))[0]?.d ?? null;
      return { data: d && H.extra ? { ...d, gallery_member_overrides: H.extra(d.gallery_member_overrides) } : d, error: null };
    }
    return { data: null, error: null };
  };
  CASES = caseSet();
}, PGLITE_BOOT_TIMEOUT_MS);
afterEach(() => { cleanup(); H.extra = null; });

/** The town written with the maker's hides, read on the gallery road and the party link's road as anon. */
async function serve(rec, { eventLog = [], overrides = null } = {}) {
  const r = await served.roads(rec, eventLog);
  const slug = r.gallery.public_slug;
  if (overrides) await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  if (opensAny(overrides)) await served.press(slug); // 225 (Y-4 point 4): an opening reaches readers at the press; a hide acts at once
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  return { slug, id: gallery.id, gallery, link };
}
/** Every string and every key of a value. */
function leaves(v, out = { strings: [], keys: [] }) {
  if (typeof v === 'string') out.strings.push(v);
  else if (Array.isArray(v)) v.forEach((x) => leaves(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.keys.push(k); leaves(x, out); }
  return out;
}
/** The forms an id mints from a hidden name (an entity's slug, a power's snake form, a capture's stable part). */
const formsOf = (h) => [...new Set([slugifyEntity(h), snake(h), stablePart(h)])].filter((f) => f.length >= 4 && f !== 'unknown');
/** The forms of the case's hidden names that no public word of the case carries (so a hit is the hidden name's alone). */
function distinctForms(c) {
  const pub = JSON.stringify(galleryPayloadFor(c.rec, { shareDm: false })).toLowerCase();
  return c.hidden.flatMap(formsOf).filter((f) => !pub.includes(f));
}
/** The fields served of each card the curate panel offers eyes for (its kind's first home), each a key of the card. */
function depthServed(settlement) {
  /** @type {string[]} */
  const n = [];
  for (const kind of KINDS) {
    const k = CARD_KINDS[kind];
    const home = k.lists[0].reduceRight((/** @type {unknown} */ inner, seg) => ({ [seg]: inner }), k.lists[0].reduce((/** @type {any} */ v, seg) => v?.[seg], settlement));
    for (const card of veilCardsOf(home, kind)) {
      for (const [field, keys] of Object.entries(k.fields)) {
        if (kind === 'faction' && field === 'capture') continue;
        for (const key of keys) if (!k.floor.includes(key) && card[key] != null && !(Array.isArray(card[key]) && !card[key].length) && card[key] !== '') n.push(`${kind}:${veilCardId(kind, card)}:${key}`);
      }
    }
  }
  return n;
}
const pages = async (slug) => [(await fetchPublicDossier(slug)).settlement, (await fetchPartyLinkDossier(`${slug}-link`)).settlement];

// read once the page has opened, and without the numbers React gives its parts in the order they are drawn (`_r_5_`): they differ between two draws of one page
const html = async (d) => {
  const { container, unmount } = render(<PublicDossierView dossier={d} showHeader={false} />);
  await waitFor(() => { if (container.querySelector('[aria-busy=true]') || !container.querySelector('[role="tabpanel"]')?.textContent) throw new Error('the page is opening'); }, { timeout: 20_000 });
  const out = container.innerHTML.replace(/_r_[0-9a-z]+_/g, '_r_');
  unmount();
  expect(out.length, 'the page, not its opening').toBeGreaterThan(8000);
  return out;
};
const htmls = async (ds) => { const out = []; for (const d of ds) out.push(await html(d)); return out; };

describe('(f) the measure as an arm: no form minted from a hidden name on any road', () => {
  it('every leaf and key served on the gallery road and the party link carries none, whichever road the maker took', async () => {
    const hits = [];
    let looked = 0;
    for (const c of CASES.filter((x) => !HARD.includes(x.label))) {
      const forms = distinctForms(c);
      if (!forms.length) continue;
      for (const road of ['A', 'B']) {
        const s = await serve(c.rec, { eventLog: c.news, overrides: everyEyeHidden(c.rec, road) });
        const { strings, keys } = leaves({ gallery: s.gallery, link: s.link });
        looked += strings.length;
        for (const v of [...strings, ...keys]) for (const f of forms) if (v.toLowerCase().includes(f)) hits.push(`${c.label} (${road}): ${v}`);
      }
    }
    expect(looked).toBeGreaterThan(1000);
    expect(hits).toEqual([]);
  }, 1_800_000);
});

describe('(g) the hide holds through the production door, whichever road the maker took', () => {
  it('no field the maker hid is served on any card; unhidden, the same cards show their depth', async () => {
    for (const c of CASES.filter((x) => x.label.startsWith('born') || ['Thornwood Compact', 'Hand', 'the typed fence'].includes(x.label))) {
      const open = await serve(c.rec, { eventLog: c.news });
      for (const [i, page] of (await pages(open.slug)).entries()) expect(depthServed(page).length, `${c.label}, ${['gallery', 'link'][i]}: the control shows depth`).toBeGreaterThan(0);
      for (const road of ['A', 'B']) {
        const s = await serve(c.rec, { eventLog: c.news, overrides: everyEyeHidden(c.rec, road) });
        for (const [i, page] of (await pages(s.slug)).entries()) expect(depthServed(page), `${c.label}, road ${road}, ${['gallery', 'link'][i]}: depth served`).toEqual([]);
      }
    }
  }, 1_800_000);
});

/** The entries of the maker's hides that the chain leaves out of the served copy (each tried alone). */
async function entriesLeftOut(rec, overrides) {
  const pub = (await served.q('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(rec)]))[0].r;
  const out = [];
  for (const d of overrides.$veil.deltas) {
    const one = { ...overrides, $veil: { ...overrides.$veil, deltas: [d] } };
    const r = (await served.q('select public._gallery_unseen_veil_addresses($1::jsonb, $2::jsonb, $3::jsonb) as r', [JSON.stringify(one), JSON.stringify(rec), JSON.stringify(pub)]))[0].r;
    if (!r.$veil.deltas.length) out.push(d);
  }
  return out;
}

describe('(h) an entry left out addresses nothing on the served page', () => {
  it('the page, its record and its rendered output, is the same with and without the entries left out', async () => {
    let tried = 0;
    for (const c of CASES.filter((x) => ['Hand', 'Thornwood Compact', 'two in one tick', 'the typed fence', 'born 0', 'born 1'].includes(x.label))) {
      const overrides = everyEyeHidden(c.rec, 'A');
      const out = await entriesLeftOut(c.rec, overrides);
      if (!out.length) continue;
      tried += out.length;
      const s = await serve(c.rec, { eventLog: c.news, overrides });
      const without = await pages(s.slug);
      const htmlWithout = await htmls([await fetchPublicDossier(s.slug), await fetchPartyLinkDossier(`${s.slug}-link`)]);
      H.extra = (ov) => ({ ...ov, $veil: { ...ov.$veil, deltas: [...ov.$veil.deltas, ...out] } });
      const withIt = await pages(s.slug);
      const htmlWith = await htmls([await fetchPublicDossier(s.slug), await fetchPartyLinkDossier(`${s.slug}-link`)]);
      H.extra = null;
      expect(withIt, `${c.label}: the page's record`).toEqual(without);
      expect(htmlWith, `${c.label}: the rendered page`).toEqual(htmlWithout);
    }
    expect(tried).toBeGreaterThan(0);
  }, 1_800_000);
});

describe('(i) as the maker', () => {
  it('the row\'s data and overrides are what was written', async () => {
    const c = CASES.find((x) => x.label === 'Hand');
    const overrides = everyEyeHidden(c.rec, 'A');
    const { id } = await serve(c.rec, { eventLog: c.news, overrides });
    const row = (await served.q('select data, gallery_member_overrides from public.settlements where id = $1', [id]))[0];
    expect(JSON.stringify(row.data)).toBe(JSON.stringify((await served.q('select $1::jsonb as r', [JSON.stringify(c.rec)]))[0].r));
    expect(JSON.stringify(row.gallery_member_overrides)).toBe(JSON.stringify((await served.q('select $1::jsonb as r', [JSON.stringify(overrides)]))[0].r));
  }, 600_000);
});

/** The chain as it serves without (10)'s hides: the function read as the identity, in a transaction undone. */
async function serveWithoutCure(rec, opts) {
  await db.exec('begin');
  try {
    await db.exec(`create or replace function public._gallery_unseen_veil_addresses(overrides jsonb, record jsonb, served jsonb) returns jsonb language sql immutable as $$ select overrides $$;`);
    return await serve(rec, opts);
  } finally { await db.exec('rollback'); }
}

describe('(j) the hard names: nothing else moves', () => {
  it('every served string but a rewritten address or an entry left out is what the chain serves without the cure; no key moves', async () => {
    for (const c of CASES.filter((x) => HARD.includes(x.label))) {
      for (const road of ['A', 'B']) {
        const opts = { eventLog: c.news, overrides: everyEyeHidden(c.rec, road) };
        const [base, cured] = [await serveWithoutCure(c.rec, opts), await serve(c.rec, opts)];
        // RE-AIMED (254, the second chair's named change of 2026-12-22): the page's veil reads the record as it was served, and folds an old place's council after it, by
        // which a quarrel with that council is told by another name (was: the ids of the page as it is drawn)
        const pageIds = new Set([cured.gallery.data, cured.link.dossier].flatMap((p) => KINDS.flatMap((k) => veilCardsOf(p, k).map((card) => `${k}:${veilCardId(k, card)}`))));
        for (const [name, b, x] of [['gallery', base.gallery, cured.gallery], ['link', base.link, cured.link]]) {
          const strip = (v) => JSON.parse(JSON.stringify(v, (k, y) => (['public_slug', 'slug', 'published_at', 'updated_at', 'created_at'].includes(k) || (k === 'id' && typeof y === 'string' && /^[0-9a-f-]{36}$/.test(y)) ? '·' : y)));
          // RE-AIMED (253, the second chair's named change of 2026-12-22): a hide is served only where its card is served, with this cure
          // or without it, so the cured hides are read beside the maker's own (was: beside the hides served without the cure)
          const [bd, xd] = [opts.overrides.$veil.deltas, x.gallery_member_overrides.$veil.deltas].map((ds) => ds.map((d) => Object.fromEntries(Object.entries(d).sort())));
          const rest = (v) => strip({ ...v, gallery_member_overrides: { ...v.gallery_member_overrides, $veil: { ...v.gallery_member_overrides.$veil, deltas: null } } });
          expect(JSON.stringify(rest(x)), `${c.label} ${road} ${name}: all but the hides`).toBe(JSON.stringify(rest(b)));
          // the cured hides are the maker's in order, each the same, or its address moved to a card the page draws (the same
          // kind and field, from an id the page does not draw), or left out (an id the page does not draw)
          const parse = (a) => (a.startsWith('card:') ? /^card:([^:]+):([\s\S]+)$/.exec(a) : /^field:([^:]+):([\s\S]+):([^:]+)$/.exec(a));
          const undrawn = (d) => { const m = typeof d.address === 'string' && parse(d.address); return !!m && !pageIds.has(`${m[1]}:${m[2]}`); };
          const moved = (d, e) => {
            if (!undrawn(d) || typeof e.address !== 'string' || JSON.stringify({ ...e, address: d.address }) !== JSON.stringify(d)) return false;
            const [m, n] = [parse(d.address), parse(e.address)];
            return !!n && n[1] === m[1] && n[3] === m[3] && pageIds.has(`${n[1]}:${n[2]}`);
          };
          const memo = new Map();
          const fits = (i, j) => {
            if (i === bd.length) return j === xd.length;
            const key = i * 100_000 + j;
            if (!memo.has(key)) {
              memo.set(key, (j < xd.length && (JSON.stringify(bd[i]) === JSON.stringify(xd[j]) || moved(bd[i], xd[j])) && fits(i + 1, j + 1))
                || (undrawn(bd[i]) && fits(i + 1, j)));
            }
            return memo.get(key);
          };
          expect(fits(0, 0), `${c.label} ${road} ${name}: the hides, each the same, moved to a card drawn, or left out`).toBe(true);
        }
      }
    }
  }, 1_800_000);
});

describe('(k) each served card\'s id as the chain computes it is the id the page mints', () => {
  it('over the case set, on both roads, every card the page draws; every address served names a card the page draws', async () => {
    for (const c of CASES) {
      for (const road of ['A', 'B']) {
        const s = await serve(c.rec, { eventLog: c.news, overrides: everyEyeHidden(c.rec, road) });
        for (const [i, page] of (await pages(s.slug)).entries()) {
          const cards = KINDS.flatMap((k) => veilCardsOf(page, k).map((card) => [k, card]));
          const chain = (await served.q('select coalesce(jsonb_agg(public._gallery_veil_card_id(x ->> 0, x -> 1) order by o), \'[]\') as r from jsonb_array_elements($1::jsonb) with ordinality as t(x, o)', [JSON.stringify(cards)]))[0].r;
          expect(chain, `${c.label} ${road} ${['gallery', 'link'][i]}`).toEqual(cards.map(([k, card]) => veilCardId(k, card)));
          // the cards the page draws before its veil removes a house hidden whole: the record served, as the page reads it
          const record = i === 0 ? s.gallery.data : s.link.dossier;
          const ids = new Set(KINDS.flatMap((k) => veilCardsOf(record, k).map((card) => `${k}:${veilCardId(k, card)}`)));
          const deltas = (i === 0 ? s.gallery.gallery_member_overrides : s.link.gallery_member_overrides).$veil.deltas;
          for (const d of deltas) {
            const m = /^card:([^:]+):([\s\S]+)$/.exec(d.address) || /^field:([^:]+):([\s\S]+):([^:]+)$/.exec(d.address);
            if (m) expect(ids.has(`${m[1]}:${m[2]}`), `${c.label} ${road} ${['gallery', 'link'][i]}: ${d.address}`).toBe(true);
          }
        }
      }
    }
  }, 1_800_000);
});

describe('the twin: the client module answers as the chain over one case set', () => {
  const sql = async (text, args) => (await served.q(text, args))[0].r;
  const ODD = [{}, { id: '' }, { id: 0 }, { id: 7 }, { id: 1.5 }, { id: true }, { id: ['a', null, ['b', 2]] }, { id: { a: 1 } }, { refId: 'r.1' }, { name: 5 },
    { name: '' }, { name: 'İron KKey' }, { name: 'Café Ruse' }, { name: '__x__' }, { name: 'a'.repeat(90) }, { name: ['x', 'y'] }, { faction: '', name: 'Q' },
    { faction: '!!!' }, { label: 'L' }, { title: 0, type: 'T' }, { parties: ['A', null, 3, { o: 1 }], issue: 'i' }, { parties: 'P' }, { from: 'f', npc2Name: 'g', type: 7 },
    { name: { o: 1 } }, { name: FENCE }];
  it('a card\'s id, of every kind', async () => {
    const cards = KINDS.flatMap((k) => ODD.map((card) => [k, card]));
    const chain = await sql('select coalesce(jsonb_agg(public._gallery_veil_card_id(x ->> 0, x -> 1) order by o), \'[]\') as r from jsonb_array_elements($1::jsonb) with ordinality as t(x, o)', [JSON.stringify(cards)]);
    expect(chain).toEqual(cards.map(([k, card]) => veilCardId(k, card)));
  });
  it('a record\'s cards, and a maker\'s hides, on both roads', async () => {
    for (const c of CASES) {
      const pairs = KINDS.flatMap((k) => veilCardsOf(c.rec, k).map((card) => `${k}:${veilCardId(k, card)}`)).sort();
      const chain = await sql('select coalesce(jsonb_agg(kind || \':\' || coalesce(public._gallery_veil_card_id(kind, card), \'null\')), \'[]\') as r from public._gallery_veil_cards($1::jsonb)', [JSON.stringify(c.rec)]);
      expect(chain.sort(), c.label).toEqual(pairs);
      const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(c.rec)]);
      for (const road of ['A', 'B']) {
        const ov = everyEyeHidden(c.rec, road);
        expect(await sql('select public._gallery_unseen_veil_addresses($1::jsonb, $2::jsonb, $3::jsonb) as r', [JSON.stringify(ov), JSON.stringify(c.rec), JSON.stringify(pub)]), `${c.label} ${road}`)
          .toEqual(unseenVeilAddresses(ov, c.rec, pub));
      }
    }
  }, 600_000);
});
