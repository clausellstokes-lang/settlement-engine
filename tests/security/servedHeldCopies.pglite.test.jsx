/** @vitest-environment jsdom */
/**
 * tests/security/servedHeldCopies.pglite.test.jsx : A COPY HELD BEFORE THE HIDE IS SERVED AS THE TOWN IS (migration 217,
 * (12); SERVER-VEIL 16).
 *
 * THE GUARANTEE: what a visitor is served of a town whose maker hid a power carries no form minted from the hidden
 * name, on any road, in any leaf or key, AND THIS HOLDS ON EVERY COPY OF THE TOWN A ROAD SERVES, whenever that copy was
 * taken: a share's frozen copy and a narrated copy taken while the power was still public are served as a copy taken
 * after the hide would be. The cure is on the served copy only: the maker's row is what was written, no key moves, and
 * a town that hides no power is served as before.
 *
 * The arms run the real writers (the share's copy as the export takes it, the capture writer, the curate panel's own
 * model with every eye hidden) through the LOCAL PGlite chain as anon, on the gallery road and the party link's road,
 * and through the production door (fetchPublicDossier, fetchPartyLinkDossier).
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads, opensAny } from './servedRecordPglite.js';
import { stablePart } from '../../src/domain/worldPulse/stablePart.js';
import { slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { recordCaptureTransitionsIntoHistory, captureTransitionNewsEntries } from '../../src/domain/worldPulse/factionCapture.js';
import { curateModelFor, galleryPayloadFor, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { unseenPowers } from '../../src/domain/display/unseenCaptureIds.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget : never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

// the players' page reads through src/lib/gallery.js; its supabase client answers from the chain, as anon
const H = vi.hoisted(() => ({ rpc: null }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: { from: () => { throw new Error('rpc only'); }, rpc: (fn, args) => H.rpc(fn, args) },
}));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const snake = (s) => String(s).replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').toLowerCase();
const AT = '2026-01-01T00:00:00.000Z';

/** A town whose every kind of card names the powers. */
const TOWN = (powers) => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: {
    factions: [
      { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
      ...powers.map((p) => ({ faction: p, category: 'criminal', power: 20, desc: `${p} keeps its counsel.`, goals: ['reach'] })),
    ],
  },
  conflicts: powers.map((p) => ({ parties: [p, 'Town Council'], issue: 'the tolls', stakes: 'the bridge', description: `${p} quarrels.` })),
  institutions: [{ name: 'Salt Exchange', category: 'economic', description: 'Where salt is weighed.' },
    ...powers.map((p) => ({ name: `${p} Counting House`, category: 'economic', description: 'A house of ledgers.' }))],
  npcs: [{ id: 'npc_1', name: 'Mara Quell', role: 'Reeve', personality: 'wry', goal: 'keep the peace' }],
  history: { historicalEvents: [{ name: 'The Great Fire', type: 'disaster', yearsAgo: 5, description: 'The granary burned.' }],
    currentTensions: powers.map((p) => ({ name: `${p} and the Council`, description: 'A quiet rivalry.' })) },
});
const nameOf = (f) => f.faction || f.name;
const hide = (rec, names) => { for (const f of rec.powerStructure.factions) if (names.includes(nameOf(f))) f.hidden = true; return rec; };
let saves = 0;
/** The town with the powers captured at one tick by the real writers. */
function captured(rec, names, tick = 3) {
  saves += 1;
  const saveId = `00000000-0000-0000-0000-${String(916_100_000_000 + saves).padStart(12, '0')}`;
  const m = new Map([[saveId, clone(rec)]]);
  const ts = names.map((h) => ({ factionId: `${saveId}:${stablePart(h)}`, settlementId: saveId, name: h, from: 'influence', to: 'capture' }));
  recordCaptureTransitionsIntoHistory(m, ts, tick);
  return { rec: m.get(saveId), news: captureTransitionNewsEntries(ts, () => rec.name, tick, AT) };
}
/** THE CASE SET: each a town as it stood while every power was public (`before`), the names its maker then hid. */
function caseSet() {
  const out = [];
  out.push({ label: 'made', before: TOWN(['Thornwood Compact']), hidden: ['Thornwood Compact'], news: [] });
  out.push({ label: 'two', before: TOWN(['Thornwood Compact', 'Grey Lantern Society']), hidden: ['Thornwood Compact', 'Grey Lantern Society'], news: [] });
  const c = captured(TOWN(['Thornwood Compact']), ['Thornwood Compact']);
  out.push({ label: 'captured', before: c.rec, hidden: ['Thornwood Compact'], news: c.news });
  for (let i = 0; i < 2; i += 1) {
    const rec = clone(generateSettlementPipeline({ settType: ['town', 'city'][i] }, null, { seed: `veil-16-${i}`, customContent: {} }));
    const f = (rec.powerStructure?.factions || [])[1];
    if (f) out.push({ label: `born ${i}`, before: rec, hidden: [nameOf(f)], news: [] });
  }
  return out;
}
/** The copy a snapshot share holds (the export's own writer); `eyes`: every eye of the curate panel hidden on it. */
function frozen(copyOf, { eyes = false } = {}) {
  const snapshot = galleryPayloadFor(copyOf, { shareDm: false });
  const addresses = eyes ? curateModelFor(snapshot, []).sections.flatMap((s) => s.cards.flatMap((c) => [...(c.whole ? [c.whole.address] : []), ...c.eyes.map((e) => e.address)])) : [];
  return writeShareVeil({}, [...new Set(addresses)].map((address) => ({ address, hidden: true })), { mode: 'snapshot', at: AT, snapshot });
}
function leaves(v, out = []) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => leaves(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.push(k); leaves(x, out); }
  return out;
}
/** The forms of the hidden names that no public word of the town after the hide carries (a hit is the hidden name's alone). */
function formsOf(c) {
  const pub = JSON.stringify(galleryPayloadFor(hide(clone(c.before), c.hidden), { shareDm: false })).toLowerCase();
  return [...new Set(c.hidden.flatMap((h) => [h.toLowerCase(), slugifyEntity(h), snake(h), stablePart(h)]))]
    .filter((f) => f.length >= 4 && f !== 'unknown' && !pub.includes(f));
}
const hitsOf = (v, forms) => leaves(v).filter((s) => forms.some((f) => s.toLowerCase().includes(f)));

let served;
let db;
let CASES;
beforeAll(async () => {
  ({ db } = await chainDb());
  served = await servedRoads(db);
  H.rpc = async (fn, args) => {
    if (fn === 'get_gallery_dossier') return { data: await served.anon(() => served.q('select * from public.get_gallery_dossier($1)', [args.dossier_slug])), error: null };
    if (fn === 'get_unlisted_dossier') return { data: (await served.onLink(args.p_slug, () => served.anon(() => served.q('select public.get_unlisted_dossier($1) as d', [args.p_slug]))))[0]?.d ?? null, error: null };
    return { data: null, error: null };
  };
  CASES = caseSet();
}, PGLITE_BOOT_TIMEOUT_MS);

/** The town written (its overrides, a narrated copy where given), read on both roads as anon and through the door. */
async function serve(rec, { news = [], overrides = null, narrated } = {}) {
  const r = await served.roads(rec, news, narrated === undefined ? {} : { narrated });
  const slug = r.gallery.public_slug;
  if (overrides) await served.q('update public.settlements set gallery_member_overrides = $2::jsonb where public_slug = $1', [slug, JSON.stringify(overrides)]);
  if (opensAny(overrides)) await served.press(slug); // 225 (Y-4 point 4): an opening reaches readers at the press; a hide acts at once
  const gallery = await served.anon(async () => (await served.q('select * from public.get_gallery_dossier($1)', [slug]))[0]);
  const link = await served.onLink(`${slug}-link`, () => served.anon(async () => (await served.q('select public.get_unlisted_dossier($1) as d', [`${slug}-link`]))[0].d));
  const pages = [await fetchPublicDossier(slug), await fetchPartyLinkDossier(`${slug}-link`)];
  return { slug, id: gallery.id, gallery, link, pages };
}

describe('(l) a share\'s frozen copy taken before the hide', () => {
  it('no leaf or key served carries a form of the hidden name, on either road or through the door; the controls carry none', async () => {
    let looked = 0;
    for (const c of CASES) {
      const forms = formsOf(c);
      expect(forms.length, `${c.label}: the case has forms of its own`).toBeGreaterThan(0);
      const after = hide(clone(c.before), c.hidden);
      // the controls: the same row live, and a copy frozen after the hide
      for (const ov of [writeShareVeil({}, [], { mode: 'live' }), frozen(after)]) {
        const s = await serve(after, { news: c.news, overrides: ov });
        expect(hitsOf([s.gallery, s.link, s.pages], forms), `${c.label}: a control`).toEqual([]);
      }
      for (const eyes of [false, true]) {
        const s = await serve(after, { news: c.news, overrides: frozen(c.before, { eyes }) });
        expect(s.gallery.gallery_member_overrides.$veil.snapshot, `${c.label}: the copy is served`).toBeTruthy();
        looked += leaves(s.gallery).length;
        expect(hitsOf([s.gallery, s.link, s.pages], forms), `${c.label}${eyes ? ', every eye hidden' : ''}`).toEqual([]);
      }
    }
    expect(looked).toBeGreaterThan(1000);
  }, 1_800_000);
});

describe('(m) a narrated copy taken before the hide', () => {
  it('no leaf or key served carries a form of the hidden name, on either road or through the door; the control carries none', async () => {
    for (const c of CASES) {
      const forms = formsOf(c);
      const after = hide(clone(c.before), c.hidden);
      const ctl = await serve(after, { news: c.news, narrated: clone(after) });
      expect(hitsOf([ctl.gallery, ctl.link, ctl.pages], forms), `${c.label}: the control`).toEqual([]);
      const s = await serve(after, { news: c.news, narrated: clone(c.before) });
      expect(hitsOf([s.gallery, s.link, s.pages], forms), c.label).toEqual([]);
    }
  }, 1_800_000);
});

describe('(n) the served copy only; a town that hides nothing is served as before', () => {
  it('as the maker, the row is what was written; with no power hidden the held copies are served as the chain serves them unstamped', async () => {
    const c = CASES.find((x) => x.label === 'captured');
    const after = hide(clone(c.before), c.hidden);
    const ov = frozen(c.before, { eyes: true });
    const { id } = await serve(after, { news: c.news, overrides: ov, narrated: clone(c.before) });
    const row = (await served.q('select data, ai_data, gallery_member_overrides from public.settlements where id = $1', [id]))[0];
    const asWritten = async (v) => JSON.stringify((await served.q('select $1::jsonb as r', [JSON.stringify(v)]))[0].r);
    expect(JSON.stringify(row.data)).toBe(await asWritten(after));
    expect(JSON.stringify(row.ai_data)).toBe(await asWritten({ aiSettlement: c.before }));
    expect(JSON.stringify(row.gallery_member_overrides)).toBe(await asWritten(ov));
    // nothing hidden: the frozen copy as 204 serves it, the narrated copy as the sanitizer serves it
    const open = await serve(c.before, { news: c.news, overrides: ov, narrated: clone(c.before) });
    const want = (await served.q('select public._gallery_public_member_overrides($1::jsonb, false) as r', [JSON.stringify(ov)]))[0].r;
    // 217 (17): a field the maker hid leaves the served copy on every road, a town that hides no power included
    const veiled = async (v, stored, isFrozen) => (await served.q('select public._gallery_veil_fields($1::jsonb, $2::jsonb, $3::jsonb, $4) as r', [JSON.stringify(v), JSON.stringify(stored), JSON.stringify(ov), isFrozen]))[0].r;
    // 250: and its shares are dealt over the rows it carries
    const dealt = async (v) => (await served.q('select public._served_shares($1::jsonb) as r', [JSON.stringify(v)]))[0].r;
    expect(open.gallery.gallery_member_overrides.$veil.snapshot).toEqual(await dealt(await veiled(want.$veil.snapshot, null, true)));
    const pub = (await served.q('select public._gallery_sanitize_public_json($1::jsonb) as r', [JSON.stringify(c.before)]))[0].r;
    expect(open.link.dossier).toEqual(await dealt(await veiled((await served.q('select public._gallery_apply_member_overrides($1::jsonb, $1::jsonb, $2::jsonb, false, false, false) as r', [JSON.stringify(pub), JSON.stringify(ov)]))[0].r, clone(c.before), false)));
  }, 600_000);
});

describe('THE TWIN: the stamp of a held copy, chain against client', () => {
  it('each copy and town give the same copy on both sides', async () => {
    const copies = [
      TOWN(['Thornwood Compact', 'Grey Lantern Society']),
      { powerStructure: { factions: [{ name: '  Old Shape  ' }, { faction: '', name: 'Named Late' }, { faction: 7 }, { faction: 'Thornwood Compact', hidden: true }, 'odd', null] } },
      { powerStructure: { factions: 'none' } },
      { powerStructure: null },
      {},
      [],
      'text',
    ];
    const stamp = (names) => ({ powerStructure: { factions: [{ faction: 'Town Council' }, ...names.map((n) => ({ faction: n, hidden: true }))] } });
    const records = [stamp([]), stamp(['Thornwood Compact']), stamp(['Old Shape', 'Named Late', '7']), stamp(['thornwood compact']),
      stamp(['Grey Lantern Society', 'Nobody']), { powerStructure: { factions: [{ name: ' Old Shape ', hidden: true }, { faction: 7, hidden: true }] } }, {}];
    let n = 0;
    for (const copy of copies) {
      for (const rec of records) {
        const chain = (await served.q('select public._gallery_unseen_powers($1::jsonb, $2::jsonb) as r', [JSON.stringify(copy), JSON.stringify(rec)]))[0].r;
        expect(chain, JSON.stringify([copy, rec])).toEqual(unseenPowers(copy, rec));
        n += 1;
      }
    }
    expect(n).toBe(49);
  }, 600_000);
});
