/** @vitest-environment jsdom */
/**
 * tests/security/servedStaleAddresses.pglite.test.jsx : THE SERVED COPY CARRIES NO ADDRESS OF A THING IT DOES NOT SERVE,
 * WHENEVER THE MAKER'S HIDES WERE WRITTEN (migration 217, (10); SERVER-VEIL 17, label STALE).
 *
 * THE GUARANTEE: on a town whose maker hid a power, every address of a card or of a card's field that a maker's hide
 * holds, on every road, names a card the served page draws, whether the hide was written on the town as it stands or
 * on the town as it stood before the maker changed it; an address that names no card the page draws leaves the served
 * copy with its whole entry, and the page is the same without it. The cure is on the served copy only: the maker's row
 * is what was written, no key moves, and a town that hides no power is served as before.
 *
 * The arms run the real writers (the generator at the dial, the curate panel's own model with every eye hidden, from
 * the DM's view and from the players' view) through the LOCAL PGlite chain as anon, on the gallery road and the party
 * link's road, and through the production door (fetchPublicDossier, fetchPartyLinkDossier).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { render, cleanup, waitFor } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, opensAny } from './servedRecordPglite.js';
import { CARD_KINDS, curateModelFor, galleryPayloadFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { unseenVeilAddresses, veilCardsOf } from '../../src/domain/display/unseenCaptureIds.js';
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
const CARD = /^card:([^:]+):([\s\S]+)$/;
const FIELD = /^field:([^:]+):([\s\S]+):([^:]+)$/;

/** A made town with every kind of card, one person and one event without an id of their own, and the powers named. */
const TOWN = (hidden) => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: {
    factions: [
      { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
      { faction: 'Rope Guild', category: 'economic', power: 30, desc: 'Ropes are its trade.', goals: ['coin'] },
      ...hidden.map((h) => ({ faction: h, category: 'criminal', power: 20, desc: 'Its presence is not known.', goals: ['reach'], hidden: true })),
    ],
  },
  conflicts: [{ parties: ['Rope Guild', 'Town Council'], issue: 'the market', stakes: 'the stalls', description: 'An open quarrel.' }],
  institutions: [
    { name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' },
    { name: 'Old Mill', category: 'economic', description: 'Where flour is ground.' },
  ],
  defenseProfile: { institutions: { walls: [{ name: 'Salt Exchange', description: 'Where salt is weighed.' }] } },
  npcs: [
    { id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' },
    { name: 'Tob Lark', role: 'Miller', personality: 'slow', goal: 'grind the flour' },
  ],
  relationships: [{ from: 'npc_1', to: 'npc_1', type: 'rival', description: 'She argues with herself.' }],
  history: {
    historicalEvents: [
      { name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: 'The granary burned.', lastingEffects: ['soot'] },
      { type: 'omen', yearsAgo: 2, description: 'A comet was seen.' },
    ],
    currentTensions: [{ name: 'The Salt Tax', description: 'Merchants grumble.' }],
  },
});
/** The maker's changes to the town after its hides were written: each renames or removes a card of a kind. */
const EDITS = {
  'a person renamed': (r) => { r.npcs[1].name = 'Tobin Lark'; },
  'a person removed': (r) => { r.npcs.splice(1, 1); },
  'a house renamed': (r) => { r.institutions[1].name = 'New Mill'; },
  'a house removed': (r) => { r.institutions.splice(1, 1); },
  'a public power renamed': (r) => { r.powerStructure.factions[1].faction = 'Cord Guild'; r.conflicts[0].parties[0] = 'Cord Guild'; },
  'a public power removed': (r) => { r.powerStructure.factions.splice(1, 1); r.conflicts = []; },
  'a named event removed': (r) => { r.history.historicalEvents.splice(0, 1); },
  'the event without a name removed': (r) => { r.history.historicalEvents.splice(1, 1); },
  'a tension removed': (r) => { r.history.currentTensions = []; },
  'a conflict removed': (r) => { r.conflicts = []; },
  'a relationship removed': (r) => { r.relationships = []; },
};
/** THE MAKER'S WRITER: the curate panel's own model, every eye of every card hidden; road A from the DM's view (Reveal
 *  DM on), road B from the players' view. */
function everyEyeHidden(rec, road) {
  const model = curateModelFor(galleryPayloadFor(rec, { shareDm: road === 'A' }), []);
  const addresses = model.sections.flatMap((s) => s.cards.flatMap((c) => [...(c.whole ? [c.whole.address] : []), ...c.eyes.map((e) => e.address)]));
  return writeShareVeil({}, [...new Set(addresses)].map((address) => ({ address, hidden: true })));
}
/** A town born at the dial, its second power hidden; its changes: the first person, house and event removed. */
function born(i) {
  const rec = clone(generateSettlementPipeline({ settType: ['town', 'city'][i % 2] }, null, { seed: `veil-17-${i}`, customContent: {} }));
  const f = (rec.powerStructure?.factions || [])[1];
  if (!f) return null;
  f.hidden = true;
  return {
    rec,
    edits: {
      'the first person removed': (r) => { r.npcs?.splice(0, 1); },
      'the first house removed': (r) => { r.institutions?.splice(0, 1); },
      'the first event removed': (r) => { r.history?.historicalEvents?.splice(0, 1); },
    },
  };
}
/** THE CASE SET: each the town as it stood when the maker wrote the hides (`before`), and the town after a change. */
function caseSet(hides) {
  const out = [];
  const town = TOWN(hides ? ['Thornwood Compact'] : []);
  for (const [label, edit] of Object.entries(EDITS)) { const after = clone(town); edit(after); out.push({ label, before: town, after }); }
  if (hides) {
    for (let i = 0; i < 2; i += 1) {
      const b = born(i);
      if (b) for (const [label, edit] of Object.entries(b.edits)) { const after = clone(b.rec); edit(after); out.push({ label: `born ${i}: ${label}`, before: b.rec, after }); }
    }
  }
  return out;
}
/** The cards the page draws of a record (and of a served frozen copy), by the page's own ids. */
function drawn(...records) {
  return new Set(records.flatMap((r) => KINDS.flatMap((k) => veilCardsOf(r, k).map((c) => `${k}:${CARD_KINDS[k].idOf(c)}`))));
}
/** The card or field addresses of a served row's hides that name no card the page draws. */
function strays(overrides, record) {
  const veil = overrides?.$veil;
  const ids = drawn(record, veil?.snapshot);
  return (veil?.deltas || []).map((d) => d.address).filter((a) => {
    const m = CARD.exec(a) || FIELD.exec(a);
    return m && KINDS.includes(m[1]) && !ids.has(`${m[1]}:${m[2]}`);
  });
}

let served;
let db;
let HIDES;
let PLAIN;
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
  HIDES = caseSet(true);
  PLAIN = caseSet(false);
}, PGLITE_BOOT_TIMEOUT_MS);
afterEach(() => { cleanup(); H.extra = null; });

/** The town written with the maker's hides, read on the gallery road and the party link's road as anon. */
async function serve(rec, overrides) {
  const r = await served.roads(rec, []);
  const slug = r.gallery.public_slug;
  await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  if (opensAny(overrides)) await served.press(slug); // 225 (Y-4 point 4): an opening reaches readers at the press; a hide acts at once
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  return { slug, gallery, link };
}
const pages = async (slug) => [await fetchPublicDossier(slug), await fetchPartyLinkDossier(`${slug}-link`)];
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

describe('(o) every address a maker\'s hide holds names a card the served page draws, whenever the hide was written', () => {
  it('on both roads, from the DM\'s view and the players\', after each change of the town; the controls carry none', async () => {
    let stale = 0;
    for (const c of HIDES) {
      for (const road of ['A', 'B']) {
        // the control: the hides written on the town as it stands
        const ctl = await serve(c.after, everyEyeHidden(c.after, road));
        expect(strays(ctl.gallery.gallery_member_overrides, ctl.gallery.data), `${c.label} ${road}: the control`).toEqual([]);
        const ov = everyEyeHidden(c.before, road);
        stale += strays(ov, c.after).length;
        const s = await serve(c.after, ov);
        expect(strays(s.gallery.gallery_member_overrides, s.gallery.data), `${c.label} ${road}: the gallery road`).toEqual([]);
        expect(strays(s.link.gallery_member_overrides, s.link.dossier), `${c.label} ${road}: the party link`).toEqual([]);
      }
    }
    expect(stale, 'the case set holds hides written before the change').toBeGreaterThan(0);
  }, 1_800_000);
});

describe('(p) an entry left out addresses nothing on the served page', () => {
  it('the page, its record and its rendered output, is the same with and without the entries left out, through the production door', async () => {
    let tried = 0;
    for (const c of HIDES.filter((x) => !x.label.startsWith('born 1'))) {
      const ov = everyEyeHidden(c.before, 'A');
      const s = await serve(c.after, ov);
      const kept = new Set(s.gallery.gallery_member_overrides.$veil.deltas.map((d) => d.address));
      const out = ov.$veil.deltas.filter((d) => !kept.has(d.address));
      if (!out.length) continue;
      tried += out.length;
      const without = await pages(s.slug);
      H.extra = (o) => ({ ...o, $veil: { ...o.$veil, deltas: [...o.$veil.deltas, ...out] } });
      const withIt = await pages(s.slug);
      H.extra = null;
      expect(withIt.map((d) => d.settlement), `${c.label}: the page's record`).toEqual(without.map((d) => d.settlement));
      expect(await htmls(withIt), `${c.label}: the rendered page`).toEqual(await htmls(without));
    }
    expect(tried).toBeGreaterThan(0);
  }, 1_800_000);
});

describe('(q) a town that hides no power is served as before; the maker\'s row is what was written', () => {
  it('its hides are served as the maker wrote them, on both roads; as the maker, the row holds what was written', async () => {
    for (const c of [...PLAIN, ...HIDES.slice(0, 3)]) {
      const ov = everyEyeHidden(c.before, 'A');
      const s = await serve(c.after, ov);
      const row = (await served.q('select data, gallery_member_overrides as o from public.settlements where public_slug = $1', [s.slug]))[0];
      expect(row.o, `${c.label}: the maker's overrides`).toEqual(ov);
      expect(row.data, `${c.label}: the maker's town`).toEqual(c.after);
      if (PLAIN.includes(c)) {
        // RE-AIMED (253, the second chair's named change of 2026-12-22): a hide is served only where its card is served
        for (const [road, o, rec] of [['the gallery road', s.gallery.gallery_member_overrides, s.gallery.data], ['the party link', s.link.gallery_member_overrides, s.link.dossier]]) {
          const ids = drawn(rec, o.$veil.snapshot);
          const cardOf = (a) => /^card:([^:]+):([\s\S]+)$/.exec(a) || /^field:([^:]+):([\s\S]+):([^:]+)$/.exec(a);
          const kept = ov.$veil.deltas.filter((d) => { const m = cardOf(d.address); return !m || !KINDS.includes(m[1]) || ids.has(`${m[1]}:${m[2]}`); });
          expect(kept.length, `${c.label}: ${road} serves hides`).toBeGreaterThan(0);
          expect(o.$veil.deltas, `${c.label}: ${road}`).toEqual(kept);
        }
      }
    }
  }, 1_800_000);
});

/** A person's key entries (the per-person form a whole-person hide is stored in), marked and unmarked, before a change. */
const KEYED = (marked) => (marked
  ? writeShareVeil({}, [{ address: 'card:npc:npc.tob_lark', hidden: true }, { address: 'card:npc:npc_1', hidden: true }])
  : { 'npc.tob_lark': { revealDm: false }, npc_1: { revealDm: false } });
const KEY_EDITS = { 'unchanged (the control)': () => {}, ...Object.fromEntries(Object.entries(EDITS).filter(([k]) => k.startsWith('a person'))) };
/** The keys of a served row's overrides (every key but the reserved one) that name no person the page draws. */
function strayKeys(overrides, record) {
  const ids = drawn(record, overrides?.$veil?.snapshot);
  return Object.keys(overrides || {}).filter((k) => k !== '$veil' && !ids.has(`npc:${k}`));
}

describe('(r) a key is an address: an entry whose key names no person the served page draws leaves the served copy', () => {
  it('on both roads, marked and unmarked, after each change; the control keeps its keys; the page the same; the maker\'s row as written', async () => {
    let left = 0;
    for (const marked of [true, false]) {
      for (const [label, edit] of Object.entries(KEY_EDITS)) {
        const town = TOWN(['Thornwood Compact']);
        const after = clone(town); edit(after);
        const ov = KEYED(marked);
        const s = await serve(after, ov);
        for (const [road, o, rec] of [['gallery', s.gallery.gallery_member_overrides, s.gallery.data], ['link', s.link.gallery_member_overrides, s.link.dossier]]) {
          expect(strayKeys(o, rec), `${label} ${marked ? 'marked' : 'unmarked'} ${road}`).toEqual([]);
          // RE-AIMED (E1 card by card, the chair's ruling by message, D.3): a closed person's own id is not sent, so its key leaves
          if (label.startsWith('unchanged')) expect(Object.keys(o).filter((k) => k !== '$veil').sort(), `${label} ${road}: the control keeps its keys`).toEqual(['npc.tob_lark']);
        }
        const row = (await served.q('select gallery_member_overrides as o from public.settlements where public_slug = $1', [s.slug]))[0];
        expect(row.o, `${label}: the maker's overrides`).toEqual(ov);
        const out = Object.keys(ov).filter((k) => k !== '$veil' && !(k in s.gallery.gallery_member_overrides));
        if (!out.length) continue;
        left += out.length;
        const without = await pages(s.slug);
        H.extra = (o) => ({ ...o, ...Object.fromEntries(out.map((k) => [k, ov[k]])) });
        const withIt = await pages(s.slug);
        H.extra = null;
        expect(withIt.map((d) => d.settlement), `${label}: the page's record`).toEqual(without.map((d) => d.settlement));
      }
    }
    expect(left, 'the case set holds a key left out').toBeGreaterThan(0);
  }, 1_800_000);
});

describe('the twin: the client module answers as the chain over the case set', () => {
  it('a maker\'s hides written before each change, on both roads, a town that hides a power and one that hides none', async () => {
    const sql = async (text, args) => (await served.q(text, args))[0].r;
    for (const c of [...HIDES, ...PLAIN]) {
      const pub = await sql('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(c.after)]);
      for (const road of ['A', 'B']) {
        const ov = everyEyeHidden(c.before, road);
        expect(await sql('select public._gallery_unseen_veil_addresses($1::jsonb, $2::jsonb, $3::jsonb) as r', [JSON.stringify(ov), JSON.stringify(c.after), JSON.stringify(pub)]), `${c.label} ${road}`)
          .toEqual(unseenVeilAddresses(ov, c.after, pub));
      }
      for (const marked of [true, false]) {
        const ov = KEYED(marked);
        expect(await sql('select public._gallery_unseen_veil_addresses($1::jsonb, $2::jsonb, $3::jsonb) as r', [JSON.stringify(ov), JSON.stringify(c.after), JSON.stringify(pub)]), `${c.label} keys ${marked}`)
          .toEqual(unseenVeilAddresses(ov, c.after, pub));
      }
    }
  }, 600_000);
});
