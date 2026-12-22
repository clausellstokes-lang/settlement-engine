/**
 * lookPatternGuard.js: THE PATTERN'S GUARD, built once for every proving twin of the dossier's look (LOOK LEDGER 2, the
 * eighteenth chair's E-34 over LOOK FACE CHECK 1's conditions). A module of the look's tests: it imports no twin and no
 * live tab; a twin's guard hands it the pages it renders. Its own proof is lookPatternGuard.test.jsx.
 *
 * (a) THE TABLE OF STATES, as code: every state in which a person who is not the owner can meet a tab, by the reader's
 *     own name for it, each built by the product's own roads (lib/gallery.js :: fetchPublicDossier for the Gallery's
 *     town page, fetchPartyLinkDossier for a players' link, atRestDossier for a campaign's member page) over a row whose
 *     `data` is the saved town, then the host's own step (OutputContainer: the cards' role titles followed on a players'
 *     face) and the props the host hands every tab (publicDossier, playerView) with the voices' audience it sets. The
 *     owner's page is in the table as the one state that is not a players'. A server's own answer is not read: the row
 *     is the saved town whole, the widest answer a server could give, and the client's projection is what a page shows.
 *     A guard that renders these states declares the stub in its own file (vitest hoists only a test file's mocks):
 *       vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
 * (b) ORDER: every figure a page prints, in the page's order, on first paint and with every fold open, compared between
 *     the live page and the twin's; and each list of rows a twin prints held in the live tab's order. A re-setting that a
 *     form of the look asks for is a NAMED line the calling guard passes in, with the ruling it rests on.
 * (c) EVERY ATTRIBUTE: on a page that is not the owner's, no attribute of the twin's markup carries a thing that the live
 *     page for the same town in the same state does not carry, less the twin's own constants (which the guard names).
 * (d) THE TRACKED READS: in a state, the twin reads no field of the record that the live tab does not read there.
 */
import { recordWithRoleTitlesFollowed, galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { CARD_KINDS, writeShareVeil, veilGroupingsOf } from '../../src/domain/display/galleryVeil.js';
import { createHash } from 'node:crypto';

// ── THE STUB: the product's roads read their rows through it, never the network ─────────────────────────────────────
const ROWS = { gallery: null, unlisted: null };
/** The supabase module as the roads see it in a guard: each read answers the row the table set, and nothing else. */
export function supabaseStub() {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: () => builder(),
      rpc: (name) => Promise.resolve(name === 'get_gallery_dossier' ? { data: ROWS.gallery ? [ROWS.gallery] : [], error: null }
        : name === 'get_unlisted_dossier' ? { data: ROWS.unlisted, error: null } : { data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
}

const SAVED = new WeakMap();
/** The town as a save writes it (its public prose composed), made once a town. */
const saved = (s) => { if (!SAVED.has(s)) SAVED.set(s, withPublicProse(s, composePublicProse(s))); return SAVED.get(s); };
const OWNER = Object.freeze({ publicDossier: false, playerView: false });
const PLAYERS = Object.freeze({ publicDossier: true, playerView: true });
const DM_CONTENT = Object.freeze({ publicDossier: true, playerView: false });
const houses = (T) => (Array.isArray(T?.institutions) ? T.institutions.filter((i) => i && typeof i === 'object') : []);
const houseId = (h) => CARD_KINDS.institution.idOf(h);
/** Every hook class the veil knows (galleryVeil :: DEFAULT_VEIL_RULES, 'plot-hooks'). */
const HOOK_CLASSES = Object.keys(CARD_KINDS).filter((k) => CARD_KINDS[k].fields?.hooks).map((k) => `class:${k}:hooks`);

/**
 * THE TABLE OF STATES (LOOK FACE CHECK 1, "The table of states"), each by the reader's name. `faces` are the faces it is
 * met on; `rows(T)` gives, per face, the row the road reads (`road`: gallery, link or campaign) or, for the owner, the
 * record itself. Every players' state but the narrated copy is built from the saved town as a save writes it ("stamped":
 * the public prose composed); "unstamped" is a save from before that.
 */
export const FACE_STATES = Object.freeze([
  { name: 'the owner\'s page', players: false, props: OWNER,
    rows: (T) => [{ face: 'the owner\'s own dossier', owner: T }] },
  { name: 'players at rest, stamped', players: true, props: PLAYERS,
    rows: (T) => [{ face: 'link', road: 'link', data: saved(T), overrides: null },
      { face: 'campaign', road: 'campaign', data: saved(T) },
      { face: 'gallery', road: 'gallery', data: saved(T), overrides: writeShareVeil({}, []) }] },
  { name: 'players at rest, unstamped', players: true, props: PLAYERS,
    rows: (T) => [{ face: 'link', road: 'link', data: T, overrides: null },
      { face: 'campaign', road: 'campaign', data: T },
      { face: 'an older gallery share', road: 'gallery', data: T, overrides: writeShareVeil({}, []) }] },
  { name: 'the veil reveals a hidden house (its card; its card and fields)', players: true, props: PLAYERS,
    rows: (T) => {
      const all = houses(saved(T));
      const card = all.map((h) => ({ address: `card:institution:${houseId(h)}`, hidden: false }));
      const fields = all.flatMap((h) => ['description', 'function', 'services', 'people'].map((f) => ({ address: `field:institution:${houseId(h)}:${f}`, hidden: false })));
      return ['link', 'gallery'].flatMap((road) => [
        { face: `${road}, its card`, road, data: saved(T), overrides: writeShareVeil({}, card) },
        { face: `${road}, its card and fields`, road, data: saved(T), overrides: writeShareVeil({}, [...card, ...fields]) }]);
    } },
  { name: 'the veil reveals a class (secrets, corruption, hooks)', players: true, props: PLAYERS,
    rows: (T) => ['link', 'gallery'].map((road) => ({ face: road, road, data: saved(T),
      overrides: writeShareVeil({}, ['class:npc:secret', 'class:npc:corruption', ...HOOK_CLASSES].map((address) => ({ address, hidden: false }))) })) },
  { name: 'the veil hides a house\'s description', players: true, props: PLAYERS,
    rows: (T) => ['link', 'gallery'].map((road) => ({ face: road, road, data: saved(T),
      overrides: writeShareVeil({}, houses(saved(T)).map((h) => ({ address: `field:institution:${houseId(h)}:description`, hidden: true }))) })) },
  { name: 'a share with no veil mark', players: true, props: PLAYERS,
    rows: (T) => [{ face: 'gallery', road: 'gallery', data: saved(T), overrides: null }] },
  { name: 'every person revealed to one member', players: true, props: PLAYERS,
    rows: (T) => [{ face: 'gallery', road: 'gallery', data: saved(T),
      overrides: writeShareVeil(Object.fromEntries((saved(T).npcs || []).filter(Boolean).map((n) => [galleryMemberKey(n), { revealDm: true }])), []) }] },
  { name: 'Reveal DM content, marked and unmarked', players: true, props: DM_CONTENT,
    rows: (T) => [{ face: 'gallery, marked', road: 'gallery', data: saved(T), overrides: writeShareVeil({}, []), shareDm: true },
      { face: 'gallery, unmarked', road: 'gallery', data: saved(T), overrides: null, shareDm: true }] },
  { name: 'the narrated copy in the record\'s place', players: true, props: DM_CONTENT, narrated: true,
    rows: (T, narrated) => [{ face: 'gallery with DM content', road: 'gallery', data: narrated, overrides: writeShareVeil({}, []), shareDm: true }] },
]);
/** The reader's tenth row, the hand-built state, is a TOWN, not a face: a guard runs its hand-built towns (P2) through
 * every state above, as it runs its fixture towns. */
export const HAND_BUILT_STATE = 'the hand-built state of the first finding (E-27 point 2): a guard\'s own hand-built towns, through every state';

let roadsCache = null;
async function roads() {
  if (!roadsCache) {
    const g = await import('../../src/lib/gallery.js');
    roadsCache = { fetchPublicDossier: g.fetchPublicDossier, fetchPartyLinkDossier: g.fetchPartyLinkDossier, atRestDossier: g.atRestDossier };
  }
  return roadsCache;
}

/**
 * THE NARRATED COPY: the product's own template narrative (generators/aiLayer.js :: runTemplateNarrative), which needs no
 * network; a narrated share's row carries that copy as its data. Its two pauses are a progress display's, so the clock
 * is the test's own while it runs. `vi` is the calling file's (this module imports no test runner).
 */
export async function narratedCopyOf(T, vi) {
  const { runTemplateNarrative } = await import('../../src/generators/aiLayer.js');
  vi.useFakeTimers();
  try {
    const p = runTemplateNarrative(saved(T));
    await vi.runAllTimersAsync();
    return await p;
  } finally { vi.useRealTimers(); }
}

/** One row through its road, as the face reads it: the record a tab is handed is the dossier's settlement. */
async function throughRoad(r) {
  const { fetchPublicDossier, fetchPartyLinkDossier, atRestDossier } = await roads();
  if (r.road === 'campaign') return atRestDossier({ name: r.data?.name, tier: 'free', data: r.data }).settlement;
  const row = { id: 'look-pattern', name: r.data?.name, tier: 'free', public_slug: 'look-pattern', data: r.data,
    gallery_member_overrides: r.overrides ?? null, gallery_share_dm: r.shareDm === true, published_at: null };
  ROWS.gallery = null; ROWS.unlisted = null;
  let d;
  if (r.road === 'link') {
    ROWS.unlisted = { id: row.id, name: row.name, tier: row.tier, slug: row.public_slug, dossier: r.data, gallery_member_overrides: row.gallery_member_overrides };
    d = await fetchPartyLinkDossier('look-pattern');
  } else {
    ROWS.gallery = row;
    d = await fetchPublicDossier('look-pattern');
    if (d && d.shareDm !== (r.shareDm === true)) throw new Error(`the gallery road answered shareDm ${d.shareDm} for ${r.face}`);
  }
  ROWS.gallery = null; ROWS.unlisted = null;
  if (!d?.settlement) throw new Error(`the ${r.road} road answered no page for ${r.face}: declare supabaseStub() in the guard's own file`);
  return d.settlement;
}

/**
 * Every page of the table for one town: [{ state, face, record, projected, props, voices, players }]. The record is
 * what the host hands the tab (its own step taken on a players' face), `projected` what the road answered before that
 * step; `voices` is the audience OutputContainer sets.
 * @param {object} T the saved town, as the owner holds it
 * @param {{ vi: any, states?: string[] }} opts `vi` from the calling file (for the narrated copy); `states` narrows by name
 */
export async function pagesOf(T, { vi, states = null } = {}) {
  const out = [];
  let narrated = null;
  for (const st of FACE_STATES) {
    if (states && !states.includes(st.name)) continue;
    if (st.narrated && !narrated) narrated = await narratedCopyOf(T, vi);
    for (const r of st.rows(T, narrated)) {
      const rec0 = r.owner ?? await throughRoad(r);
      const record = st.props.playerView ? recordWithRoleTitlesFollowed(rec0) : rec0;
      const voices = !st.props.playerView && !st.props.publicDossier ? 'owner' : 'reader';
      out.push({ state: st.name, face: r.face, record, projected: rec0, props: { ...st.props }, voices, players: st.players });
    }
  }
  return out;
}

/**
 * THE SHARE WHOSE MAKER GIVES THE SECRETS (RUN 2, 2026-12-22): the Gallery's page with "Reveal DM content" on and the veil's class of
 * secrets opened by its maker, through the same road. Since SERVER-VEIL 18 (E-69 point 2 (d)) no face of the table carries the
 * owner's matter to a reader at rest, so a guard that must see a reader's page with such matter takes this one. Not a row of the table.
 */
export async function pageWithSecretsGiven(T) {
  const st = FACE_STATES.find((s) => s.props === DM_CONTENT && !s.narrated);
  const record = await throughRoad({ face: 'gallery, its secrets given', road: 'gallery', data: saved(T), shareDm: true,
    overrides: writeShareVeil({}, [{ address: 'class:npc:secret', hidden: false }]) });
  return { state: st.name, face: 'gallery, its secrets given', record, projected: record, props: { ...st.props }, voices: 'reader', players: true };
}

/**
 * THE PAGE'S INPUT, as a fingerprint: two pages whose records, props and voices answer the same fingerprint are the same
 * page, so a guard renders it once and holds it for each state that hands it (`sameInput`). The fingerprint keeps what
 * JSON drops (a key set to undefined, a Map or Set by its entries, a function by its name) and the veil's own marks on
 * the record (galleryVeil :: veilGroupingsOf), the one thing a tab reads by the record's identity.
 */
export function inputOf(page) {
  const seenObjs = new WeakSet();
  const walk = (v) => {
    if (v === undefined) return { $u: 1 };
    if (typeof v === 'function') return { $f: v.name };
    if (v === null || typeof v !== 'object') return v;
    if (seenObjs.has(v)) return { $cycle: 1 };
    seenObjs.add(v);
    if (v instanceof Map) return { $map: [...v].map(([k, x]) => [walk(k), walk(x)]) };
    if (v instanceof Set) return { $set: [...v].map(walk) };
    if (Array.isArray(v)) return v.map(walk);
    const o = {};
    for (const k of Object.keys(v)) o[k] = walk(v[k]);
    return o;
  };
  const h = createHash('sha256');
  h.update(JSON.stringify([walk(page.record), page.props, page.voices, walk(veilGroupingsOf(page.record) ?? null)]));
  return h.digest('hex');
}

// ── (b) ORDER ────────────────────────────────────────────────────────────────────────────────────────────────────────
/** (a1)'s rule, as the guards hold it: is this element seen on first paint? */
export function seen(el, root) {
  for (let a = el; a && a !== root; a = a.parentElement) {
    if (a.getAttribute('role') === 'tooltip' || a.hasAttribute('hidden') || a.style?.display === 'none') return false;
    const d = a.parentElement;
    if (d && d.tagName === 'DETAILS' && !d.open && a.tagName !== 'SUMMARY') return false;
  }
  return true;
}
/** Every figure the page prints, in the page's order: each run of digits (with its inner separators) in its text. */
export function figuresOf(container, visibleOnly) {
  let text = '';
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) if (!visibleOnly || seen(n.parentElement, container)) text += ` ${n.nodeValue}`;
  return text.match(/\d(?:[\d,.]*\d)?/g) || [];
}
/**
 * The figures' order: the twin's list equals the live list after the guard's NAMED lines (each { what, ruling,
 * apply(liveFigures, ctx) -> figures }). Answers faults, the first place the two part named.
 */
export function figureOrderFaults(live, twin, named = [], ctx = {}) {
  let want = [...live];
  for (const n of named) want = n.apply(want, ctx);
  if (want.length === twin.length && want.every((f, i) => f === twin[i])) return [];
  let i = 0;
  while (i < want.length && i < twin.length && want[i] === twin[i]) i++;
  return [`figures part at ${i}: live ${JSON.stringify(want.slice(i, i + 4))}, twin ${JSON.stringify(twin.slice(i, i + 4))} (live ${want.length}, twin ${twin.length})`];
}
/** A list of rows the twin prints, held in the live tab's order: the same rows, one for one, in the same order. */
export function rowOrderFaults(list, live, twin) {
  if (live.length === twin.length && live.every((x, i) => x === twin[i])) return [];
  return [`${list}: live ${JSON.stringify(live)}, twin ${JSON.stringify(twin)}`];
}

// ── (c) EVERY ATTRIBUTE ──────────────────────────────────────────────────────────────────────────────────────────────
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
/** Every attribute of every element in the container (the container's own excluded), name and value. */
export function attributesOf(container) {
  const out = [];
  for (const el of container.querySelectorAll('*')) for (const a of el.attributes) out.push({ name: a.name, value: a.value, tag: el.tagName });
  return out;
}
/**
 * What the live page carries, to read a twin's attribute against: its text with every fold open, and every value of
 * every attribute it carries (a style's declarations each by itself).
 */
export function carriedBy(container) {
  const values = new Set();
  for (const { name, value } of attributesOf(container)) {
    values.add(norm(value));
    if (name === 'style') for (const d of value.split(';')) { const v = d.slice(d.indexOf(':') + 1); if (v.trim()) values.add(norm(v)); }
  }
  return { text: norm(container.textContent), values };
}
/**
 * (c): each attribute of the twin's markup that is not the twin's own constant (`constant(name, value, tag)` true) is
 * carried by the live page: its value is one of the live page's attribute values, or words the live page prints. A
 * style's declarations are read each by itself.
 */
export function attributeFaults(liveCarried, twinContainer, constant) {
  const faults = [];
  const ok = (v) => !norm(v) || liveCarried.values.has(norm(v)) || liveCarried.text.includes(norm(v));
  for (const { name, value, tag } of attributesOf(twinContainer)) {
    if (constant(name, value, tag)) continue;
    if (name === 'style') {
      for (const d of value.split(';')) { const v = d.slice(d.indexOf(':') + 1); if (v.trim() && !ok(v) && !constant('style', norm(d), tag)) faults.push(`${tag.toLowerCase()} style "${norm(d)}"`); }
      continue;
    }
    if (!ok(value)) faults.push(`${tag.toLowerCase()} ${name}="${value}"`);
  }
  return faults;
}

// ── (d) THE TRACKED READS ────────────────────────────────────────────────────────────────────────────────────────────
/** Names a reader's machinery asks of any object, never a field the record keeps (React's element check, a thenable's). */
const NOT_A_FIELD = new Set(['$$typeof', 'then', 'toJSON', 'asymmetricMatch', 'nodeType', '_owner', '_store']);
/**
 * The record behind a proxy that writes down every field a reader takes from it, at any depth: a field is its path, an
 * array's members read as `[]`; a field read and found absent is a read all the same. What the record answers is
 * unchanged. The proxy stands over a blank of the same kind and forwards every question to the record, so a frozen part
 * is followed below as any other (a proxy over the frozen part itself could not hand back a wrapped child). Two limits,
 * named: a reader that looks a record up by its identity (a WeakMap keyed by the record) does not find it through the
 * proxy, so a tab that reads the veil's marks (today DefenseTab only) cannot be tracked; and a part read through
 * structuredClone cannot be cloned.
 */
export function trackReads(record) {
  const fields = new Set();
  const made = new WeakMap(); // one proxy per object and path, so a reader that reads a field twice is handed the same
  const wrap = (obj, path) => {
    if (obj === null || typeof obj !== 'object') return obj;
    let at = made.get(obj);
    if (!at) { at = new Map(); made.set(obj, at); }
    if (at.has(path)) return at.get(path);
    const blank = Array.isArray(obj) ? [] : Object.create(Object.getPrototypeOf(obj));
    const proxy = new Proxy(blank, {
      get(_t, k) {
        const v = Reflect.get(obj, k, obj);
        if (typeof k !== 'string' || NOT_A_FIELD.has(k)) return v;
        // a method the record inherits (an array's map, an object's hasOwnProperty) and an array's length are not fields
        if ((!Object.prototype.hasOwnProperty.call(obj, k) && k in obj) || (Array.isArray(obj) && k === 'length')) return v;
        const p = Array.isArray(obj) && /^\d+$/.test(k) ? `${path}[]` : `${path}.${k}`;
        fields.add(p);
        return wrap(v, p);
      },
      has: (_t, k) => Reflect.has(obj, k),
      ownKeys: (_t) => { const keys = Reflect.ownKeys(obj); return Array.isArray(obj) && !keys.includes('length') ? [...keys, 'length'] : keys; },
      getOwnPropertyDescriptor: (_t, k) => {
        if (Array.isArray(obj) && k === 'length') return Reflect.getOwnPropertyDescriptor(blank, k);
        const d = Reflect.getOwnPropertyDescriptor(obj, k);
        return d ? { ...d, configurable: true } : undefined;
      },
      getPrototypeOf: () => Object.getPrototypeOf(obj),
    });
    at.set(path, proxy);
    return proxy;
  };
  return { record: wrap(record, ''), fields };
}
/**
 * (d): every field the twin read that the live tab did not read in the same state. Reading an array's members is reading
 * that array (a field the live tab read): `.x[]` passes where the live tab read `.x`; a member's own field (`.x[].y`)
 * is a field of its own.
 */
export function readFaults(liveFields, twinFields) {
  const read = (f) => liveFields.has(f) || (f.endsWith('[]') && read(f.slice(0, -2)));
  return [...twinFields].filter((f) => !read(f)).sort().map((f) => `read ${f}`);
}
