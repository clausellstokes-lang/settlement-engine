// READER 124b, second read: THE KIND's REACH (my stands-if 5; the chair's (3) of 20:40). Every power renamed by the store's own
// action, the record stamped as the save path stamps it. On the public road (toPublicSafe default -> projectShareVeil) and the
// DM-full share: every owner row's kind is served exactly where its row is (a row served carries its kind less the dm keys on the
// public road; a row not served leaves no copy of its kind anywhere in the served JSON). On every 3rd birth, each renamed power's
// CARD hidden in turn (the curate eye card:faction:<id>): does the hide remove the row, and so its kind? The renamed record is
// dumped for the SQL twin (r124b-sql2.mjs).
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil, CARD_KINDS } from 'TREE/src/domain/display/galleryVeil.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel', 'Lichen', 'Garnet', 'Quartz', 'Wicker', 'Fennel', 'Mallow', 'Tansy', 'Yarrow', 'Sorrel', 'Kestrel', 'Plover', 'Marten', 'Osprey', 'Bittern', 'Curlew', 'Dunlin', 'Gannet', 'Merlin', 'Ptarmigan', 'Shrike'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const noDm = (k) => Object.fromEntries(Object.entries(k).filter(([key]) => !/^dm/.test(key)));
const canon = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));
/** every object in a JSON tree that is shaped as a power's kind (it holds `families`), with its path */
function kindsIn(v, path = '$', out = []) {
  if (Array.isArray(v)) v.forEach((x, i) => kindsIn(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) { if (k === 'kind' && x && typeof x === 'object' && !Array.isArray(x) && 'families' in x) out.push([`${path}.kind`, x]); kindsIn(x, `${path}.${k}`, out); } }
  return out;
}
function audit(owner, served, { full }) {
  const rows = owner.powerStructure?.factions || [];
  const srows = served.powerStructure?.factions || [];
  const r = { rows: rows.length, kinds: 0, servedRows: 0, servedKinds: 0, kindMismatch: [], unservedRowsWithKind: [], kindsOffRow: [] };
  const allServedKinds = kindsIn(served);
  const onRows = new Set();
  rows.forEach((f) => {
    if (!f?.kind) return; r.kinds += 1;
    const s = srows.find((x) => nameOf(x) === nameOf(f));
    if (s) { r.servedRows += 1; if (s.kind) { r.servedKinds += 1; onRows.add(s.kind); } const want = full ? f.kind : noDm(f.kind); if (canon(s.kind ?? null) !== canon(want)) r.kindMismatch.push(nameOf(f)); }
    else { r.unservedRowsWithKind.push(nameOf(f)); const sig = canon(full ? f.kind : noDm(f.kind)); if (allServedKinds.some(([, k]) => canon(k) === sig)) r.kindsOffRow.push(nameOf(f)); }
  });
  for (const [p, k] of allServedKinds) if (!onRows.has(k) && !/^\$\.powerStructure\.factions\[\d+\]\.kind$/.test(p)) r.kindsOffRow.push(p);
  return r;
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  const DUMP = process.env.R124B_DUMP || null;
  for (const [ri, row] of plan.entries()) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
      store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
      const raw = clone(store.getState().settlement);
      const rec = withPublicProse(clone(raw), composePublicProse(raw));
      const pub = projectShareVeil(toPublicSafe(clone(rec), { full: false, memberOverrides: null }), null);
      const full = projectShareVeil(toPublicSafe(clone(rec), { full: true, memberOverrides: null }), null);
      line = { seed: row.seed, size: row.size, pub: audit(rec, pub, { full: false }), full: audit(rec, full, { full: true }), pubHoldsOld: olds.filter((o) => o && JSON.stringify(pub).includes(o)) };
      if (ri % 3 === 0) {
        const hides = [];
        (rec.powerStructure?.factions || []).forEach((f) => {
          if (!f?.kind) return;
          const id = CARD_KINDS.faction.idOf(f);
          const veil = writeShareVeil(null, [{ address: `card:faction:${id}`, hidden: true }]);
          const ph = projectShareVeil(toPublicSafe(clone(rec), { full: false, memberOverrides: veil }), veil);
          const fh = projectShareVeil(toPublicSafe(clone(rec), { full: true, memberOverrides: veil }), veil);
          const at = (s) => (s.powerStructure?.factions || []).find((x) => nameOf(x) === nameOf(f)) || null;
          hides.push({ n: nameOf(f), pubRow: !!at(ph), pubKind: !!at(ph)?.kind, fullRow: !!at(fh), fullKind: !!at(fh)?.kind, fullDm: Object.keys(at(fh)?.kind || {}).filter((k) => /^dm/.test(k)).length, pubAudit: audit(rec, ph, { full: false }).kindsOffRow.length, fullAudit: audit(rec, fh, { full: true }).kindsOffRow.length });
        });
        line.hides = hides;
      }
      if (DUMP) appendFileSync(DUMP, JSON.stringify({ seed: row.seed, olds, client: (pub.powerStructure?.factions || []).map((f) => ({ n: nameOf(f), kind: f?.kind ?? null })), rec }) + '\n');
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1200) }; }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
