/**
 * READER LEDGER-LEAK 2: the reader's own library (births, plants, walks). Scratch tooling of
 * a reader: it is not product code and it changes no tree it measures.
 *
 * THE TOWNS ARE MY OWN, not the builder's 272 and not the first reader's: the product's own
 * generator and its own config sweep (`scripts/deep-profile-generations.mjs :: configForIndex`,
 * read out of the tree, not retyped), index i = 11 + 53k, seed `r2-<i>` (the builder and the
 * first reader both used i = 3 + 37k, seed `rd-<i>`). 53 is coprime to 6 tiers and 15 stresses.
 *
 * THE PLANTS go by the store's road, spelled here from `src/store/settlementSlice.js ::
 * applyUserEditAction` (an Immer producer per edit, the strict registry gate `isEditablePath`,
 * the resolver `settlementSliceHelpers.js :: _resolveEntity`, whose table is copied below
 * because that module needs Vite's `import.meta.env` and will not load in plain node; the
 * copy is checked against the tree's text by `resolverMatchesTree`).
 */
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { produce, setAutoFreeze } from 'immer';

setAutoFreeze(false); // the store's own middleware freezes; a probe re-reads and clones freely

export const CURE = process.env.CURE || '/home/user/cure';
export const MASTER = process.env.MASTER || '/home/user/master';
export const TOWNS = Number(process.env.TOWNS || 96);
export const OFFSET = Number(process.env.OFFSET || 11);
export const STRIDE = Number(process.env.STRIDE || 53);
export const PREFIX = process.env.PREFIX || 'r2';

export const load = (root, p) => import(pathToFileURL(`${root}/${p}`).href);

/** One tree's modules. */
export async function tree(root) {
  return {
    root,
    P: await load(root, 'src/domain/display/publicSafe.js'),
    V: await load(root, 'src/domain/display/galleryVeil.js'),
    U: await load(root, 'src/domain/userEdits.js'),
    G: await load(root, 'src/generators/generateSettlementPipeline.js'),
  };
}

/** The product's own config sweep, read out of the tree. */
export function configSweep(root) {
  const sweep = readFileSync(`${root}/scripts/deep-profile-generations.mjs`, 'utf8');
  const body = sweep.slice(sweep.indexOf('const TIERS'), sweep.indexOf('// ── numeric accumulator'));
  return new Function(`${body}; return configForIndex;`)();
}

export const indexOf = (k) => OFFSET + STRIDE * k;
export const seedOf = (k) => `${PREFIX}-${indexOf(k)}`;

/** Birth k by tree T (a fresh object each call: the generator is deterministic by seed). */
export function birth(T, configForIndex, k) {
  const i = indexOf(k);
  return T.G.generateSettlementPipeline({ ...configForIndex(i) }, null, { seed: seedOf(k), customContent: {} });
}

// ── settlementSliceHelpers.js :: ENTITY_ARRAY_PATH_BY_KIND and _resolveEntity, verbatim ──
export const ENTITY_ARRAY_PATH_BY_KIND = Object.freeze({
  npc: ['npcs'],
  institution: ['institutions'],
  faction: ['powerStructure', 'factions'],
  conflict: ['powerStructure', 'conflicts'],
  hook: ['hooks'],
  plotHook: ['plotHooks'],
  condition: ['activeConditions'],
  supplyChain: ['supplyChains'],
  historicalEvent: ['history', 'historicalEvents'],
  currentTension: ['history', 'currentTensions'],
  crisis: ['stress'],
});
export function resolveEntity(settlement, kind, entityIndex) {
  if (kind === 'settlement') return settlement;
  const segs = ENTITY_ARRAY_PATH_BY_KIND[kind];
  if (!segs) return null;
  let ref = settlement;
  for (const seg of segs) {
    if (ref == null || typeof ref !== 'object') return null;
    ref = ref[seg];
  }
  if (kind === 'crisis' && ref && typeof ref === 'object' && !Array.isArray(ref)) return entityIndex === 0 ? ref : null;
  if (!Array.isArray(ref)) return null;
  return ref[entityIndex] || null;
}
/** Is my copy of the table the tree's own (by its text)? */
export function resolverMatchesTree(root) {
  const text = readFileSync(`${root}/src/store/settlementSliceHelpers.js`, 'utf8');
  const start = text.indexOf('const ENTITY_ARRAY_PATH_BY_KIND');
  const table = text.slice(start, text.indexOf('});', start));
  return Object.entries(ENTITY_ARRAY_PATH_BY_KIND).every(([kind, segs]) => new RegExp(`\\b${kind}:\\s*\\[${segs.map(s => `'${s}'`).join(',\\s*')}\\]`).test(table))
    && (table.match(/^\s+\w+:\s*\[/gm) || []).length === Object.keys(ENTITY_ARRAY_PATH_BY_KIND).length;
}
/** How many entities of a kind the store can address. */
export function entityCount(settlement, kind) {
  if (kind === 'settlement') return 1;
  let ref = settlement;
  for (const seg of ENTITY_ARRAY_PATH_BY_KIND[kind] || ['∅']) ref = ref == null ? ref : ref[seg];
  if (kind === 'crisis' && ref && typeof ref === 'object' && !Array.isArray(ref)) return 1;
  return Array.isArray(ref) ? ref.length : 0;
}

export const at = (o, p) => p.split('.').reduce((r, k) => (r == null || typeof r !== 'object' ? undefined : r[k]), o);
export const put = (o, p, v) => { const ks = p.split('.'); let r = o; for (const k of ks.slice(0, -1)) { if (r[k] == null || typeof r[k] !== 'object') r[k] = {}; r = r[k]; } r[ks.at(-1)] = v; };
export const json = (v) => JSON.parse(JSON.stringify(v));
export const canon = (v) => JSON.stringify(v, (k, x) => ((x && typeof x === 'object' && !Array.isArray(x)) ? Object.fromEntries(Object.keys(x).sort().map(key => [key, x[key]])) : x));
export const sha = (v) => createHash('sha256').update(typeof v === 'string' ? v : canon(v)).digest('hex').slice(0, 16);

/** Every string leaf with its path (arrays as `[]`, or indexed when `indexed`). */
export function leaves(v, { indexed = false } = {}, p = '', out = []) {
  if (typeof v === 'string') out.push([p, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, { indexed }, `${p}[${indexed ? i : ''}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, { indexed }, p ? `${p}.${k}` : k, out);
  return out;
}

// ── THE MARKS: ⟦O…⟧ is a generated word a DM typed over (an ORIGINAL); ⟦T…⟧ is what he typed ──
export const O_RE = /⟦O[^⟧]*⟧/g;
export const T_RE = /⟦T[^⟧]*⟧/g;
const markDeep = (v, tag) => (typeof v === 'string' ? `${v} ⟦O${tag}⟧`
  : (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, markDeep(x, `${tag}.${k}`)])) : v);
const typedOf = (v, tag) => ((v && typeof v === 'object' && !Array.isArray(v))
  ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeof x === 'string' ? `typed ${k} ⟦T${tag}.${k}⟧` : x]))
  : `typed words ⟦T${tag}⟧`);

/**
 * Every (kind, index, path) the store's registry offers on this record.
 * @returns {Array<{ kind: string, index: number, path: string }>}
 */
export function editAddresses(T, settlement) {
  const out = [];
  for (const kind of Object.keys(T.U.EDITABLE_FIELDS)) {
    const n = entityCount(settlement, kind);
    for (let index = 0; index < n; index += 1) {
      if (!resolveEntity(settlement, kind, index)) continue;
      for (const path of T.U.EDITABLE_FIELDS[kind]) out.push({ kind, index, path });
    }
  }
  return out;
}

/**
 * THE PLANT. `route`:
 *   'immer'  the store's road: each edit its own Immer producer over the held record (the two
 *            homes of a by-reference copy part at the first edit); then a save (JSON).
 *   'saved'  saved first (JSON parts every by-reference copy), reopened, edited in place, saved.
 *   'shared' the born object edited in place (by-reference copies are edited WITH their entity).
 * `mark` true: the generated words are marked IN PLACE on the born object first, so every
 * by-reference copy carries the mark; a mark left in a served document is an original a reader
 * can read. `mark` false: nothing is marked (a copy birth wrote BY VALUE can only be found so).
 * `only` filters the addresses typed over.
 * @returns {{ rec: any, plants: Array<{ kind: string, index: number, path: string, original: unknown, typed: unknown }> }}
 */
export function plant(T, born, { route = 'immer', mark = true, only = null, editedAt = '2026-11-30T10:00:00.000Z', tag = '' } = {}) {
  let held = born;
  const addresses = editAddresses(T, held).filter(a => !only || only(a));
  const originals = new Map();
  addresses.forEach((a, n) => {
    const e = resolveEntity(held, a.kind, a.index);
    const v = at(e, a.path);
    originals.set(n, v === undefined ? undefined : json(v));
    if (mark && v != null && v !== '') put(e, a.path, markDeep(v, `${tag}${n}`));
  });
  if (route === 'saved') held = json(held);
  const plants = [];
  addresses.forEach((a, n) => {
    if (!T.U.isEditablePath(a.kind, a.path)) return;
    const typed = typedOf(originals.get(n), `${tag}${n}`);
    const edit = (state) => { const e = resolveEntity(state, a.kind, a.index); if (e) T.U.applyUserEdit(e, a.path, typed, { editedAt }); };
    if (route === 'immer') held = produce(held, edit); else edit(held);
    plants.push({ ...a, original: originals.get(n), typed });
  });
  return { rec: json(held), plants };
}

/** Ledger entries and marks of one served document. */
export function ledgerFacts(doc) {
  const text = JSON.stringify(doc) || '';
  const c = { entries: 0, bare: 0, originalValue: 0, editedAt: 0, value: 0, marksO: (text.match(O_RE) || []).length, marksOInLedger: 0, typedInLedger: 0, authoredNoLedger: 0 };
  (function walk(v) {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v || typeof v !== 'object') return;
    if (v._userEdits !== undefined) {
      const led = JSON.stringify(v._userEdits) || '';
      c.marksOInLedger += (led.match(O_RE) || []).length;
      c.typedInLedger += (led.match(T_RE) || []).length;
      if (v._userEdits && typeof v._userEdits === 'object' && !Array.isArray(v._userEdits)) {
        for (const r of Object.values(v._userEdits)) {
          c.entries += 1;
          if (r && typeof r === 'object' && !Array.isArray(r) && Object.keys(r).length === 0) c.bare += 1;
          if (r && typeof r === 'object') for (const k of ['originalValue', 'editedAt', 'value']) if (k in r) c[k] += 1;
        }
      } else c.entries += 1; // a ledger that is not a record: counted, never bare
    } else if (v._authored !== undefined) c.authoredNoLedger += 1;
    for (const [k, x] of Object.entries(v)) if (k !== '_userEdits') walk(x);
  })(doc);
  c.marksOOutside = c.marksO - c.marksOInLedger;
  return c;
}
export const addInto = (into, c) => { for (const k of Object.keys(c)) into[k] = (into[k] || 0) + c[k]; return into; };

/** Where the O-marks sit (generalized paths), for the notes. */
export function markHomes(doc, into = {}) {
  for (const [p, s] of leaves(doc)) { const n = (s.match(O_RE) || []).length; if (n) into[p] = (into[p] || 0) + n; }
  return into;
}

/** A share's overrides: the veil marker with a delta list (the product's own writer). */
export const overridesOf = (T, deltas = [], mode = undefined, base = {}) => T.V.writeShareVeil(base, deltas, mode);

/**
 * THE READER's PAGE, as `src/lib/gallery.js :: sanitizeDossier` builds it from an RPC row
 * (that module needs the Supabase client and will not load in node; this is its one
 * expression, checked against the tree's text by `readerPageMatchesTree`).
 */
export function readerPage(T, row) {
  const overrides = (row.gallery_member_overrides && typeof row.gallery_member_overrides === 'object' && !Array.isArray(row.gallery_member_overrides)) ? row.gallery_member_overrides : null;
  const share = T.V.readShareMode(overrides);
  const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : row.data;
  return T.V.projectShareVeil(T.P.toPublicSafe(source, { full: row.gallery_share_dm === true, memberOverrides: overrides }), row.gallery_member_overrides);
}
export function readerPageMatchesTree(root) {
  const text = readFileSync(`${root}/src/lib/gallery.js`, 'utf8').replace(/\s+/g, ' ');
  return text.includes("const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : row.data;")
    && /settlement: projectShareVeil\(toPublicSafe\(source, \{ full: row\.gallery_share_dm === true, memberOverrides: overrides, \}\), row\.gallery_member_overrides\),/.test(text);
}

/** Count of a key name anywhere in a document. */
export function keyCount(doc, name) {
  let n = 0;
  (function walk(v) { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === name) n += 1; walk(x); } })(doc);
  return n;
}

export const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
