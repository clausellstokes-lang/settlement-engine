// READER 124b 2 (the seat that resumes READER 124b), the R4 SAMPLE at the code of 3095329bd. Per plan row:
//  MAIN ARM: the born town's owner page and shared page; EVERY power renamed, one at a time, through THE STORE's OWN ACTION
//   `renameFaction(index, name)` (createSettlementSlice under zustand + immer), to ORDER-FLIPPING digit-free word names (the power
//   whose born name sorts first gets the name that sorts last); the renamed town's owner page and shared page; the line diffs.
//  THE COUP ARM (rows with `coup: true`): C1 = the world pulse's coup on the born town (the strongest non-governing power);
//   C1RR = C1, every power renamed (flip names A), then again (flip names B); the pages of C1 against C1RR; a second coup on each.
//  FINGERPRINTS, so one tree's run can be laid against another's (the key order: 2b3267b21 against the tip): every view of every
//   page as a 10-hex sha1; the renamed record raw and with its keys sorted; the served and DM-full records with keys sorted.
//  THE KEY (born position): the roster's order after each act, as the index each row held at birth.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex');
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const served = (t) => projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null);
const dmFull = (t) => toPublicSafe(t, { full: true, memberOverrides: null });
const FLIP = ['Alder', 'Birch', 'Cedar', 'Damson', 'Elm', 'Fir', 'Gorse', 'Hawthorn', 'Ivy', 'Juniper', 'Larch', 'Maple', 'Nettle', 'Oak', 'Pine', 'Quince', 'Rowan', 'Spruce', 'Teasel', 'Yew'];
const FLIP_B = ['Amber', 'Bronze', 'Copper', 'Dun', 'Ebony', 'Flint', 'Garnet', 'Hazel', 'Iron', 'Jet', 'Khaki', 'Lead', 'Mica', 'Nickel', 'Onyx', 'Pearl', 'Quartz', 'Rust', 'Slate', 'Tin'];
// rank the current names by code point (the order a `<` tie-break reads); the power with the FIRST current name gets the LAST new name
const flipNames = (names, WORDS, noun) => { const order = names.map((n, i) => [String(n ?? ''), i]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1])); const out = new Array(names.length); order.forEach(([, i], r) => { const k = names.length - 1 - r; out[i] = `The ${WORDS[k % WORDS.length]}${k >= WORDS.length ? ' Second' : ''} ${noun}`; }); return out; };
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
async function renameAll(rec, names) {
  const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
  store.setState((s) => { s.settlement = clone(rec); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
  const unchanged = [];
  for (let i = 0; i < names.length; i += 1) { const r = await store.getState().renameFaction(i, names[i]); if (!r?.changed) unchanged.push(i); }
  return { rec: clone(store.getState().settlement), unchanged };
}
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f !== g && f?.isGoverning !== true).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  if (co.error) return { error: String(co.error) };
  const ng = governingFactionOf(co.settlement);
  return { rec: co.settlement, kept: nameOf(ng) === nameOf(g), seatIndex: (co.settlement.powerStructure?.factions || []).indexOf(ng), label: co.settlement.powerStructure?.government ?? null, seatKind: ng && 'kind' in ng ? Object.keys(ng.kind).sort() : null, winnerIndex: (rec.powerStructure?.factions || []).indexOf(rival) };
}
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
const fp = (views) => Object.fromEntries(Object.keys(views).sort().map((k) => [k, sha((views[k] || []).join('\n')).slice(0, 10)]));
const names = (rec) => (rec.powerStructure?.factions || []).map((f) => nameOf(f));
const recFp = (rec) => ({ raw: sha(rec).slice(0, 12), canon: sha(sorted(rec)).slice(0, 12), served: sha(sorted(served(rec))).slice(0, 12), dm: sha(sorted(dmFull(rec))).slice(0, 12) });
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line; const t0 = Date.now();
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line = { seed: row.seed, size: row.size, bornSha: sha(born) };
      const olds = names(born); const NN = flipNames(olds, FLIP, 'Compact');
      const B = await ownerPage(stamp(born)); const SB = await sharePage(stamp(born));
      const R = await renameAll(born, NN);
      line.olds = olds; line.news = NN; line.unchanged = R.unchanged;
      line.inPlace = JSON.stringify(names(R.rec)) === JSON.stringify(NN);
      line.kinds = (R.rec.powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
      line.rec = recFp(R.rec);
      line.servedHoldsOld = olds.filter((o) => o && JSON.stringify(served(R.rec)).includes(o));
      const O = await ownerPage(stamp(R.rec)); const S = await sharePage(stamp(R.rec));
      line.owner = diffViews(B.views, O.views); line.share = diffViews(SB.views, S.views);
      line.pv = { B: fp(B.views), SB: fp(SB.views), O: fp(O.views), S: fp(S.views) };
      line.lines = { B: Object.values(B.views).reduce((a, v) => a + (v?.length || 0), 0), SB: Object.values(SB.views).reduce((a, v) => a + (v?.length || 0), 0) };
      if (row.coup) {
        const c1 = coup(born);
        if (!c1 || c1.error) line.coup = { none: c1 ? c1.error : 'no rival' };
        else {
          const co = { kept: c1.kept, label: c1.label, seatKind: c1.seatKind, seatIndex: c1.seatIndex, winnerIndex: c1.winnerIndex };
          const cold = names(c1.rec);
          // the key: the index each born row holds after the coup (by its name; a re-formed seat's row is the governing one)
          co.orderAfterCoup = cold.map((n) => olds.indexOf(n));
          const NA = flipNames(cold, FLIP, 'Compact'); const A = await renameAll(c1.rec, NA); const NB = flipNames(cold, FLIP_B, 'Accord'); const RR = await renameAll(A.rec, NB);
          co.olds = cold; co.news = NB; co.namesA = NA; co.unchanged = [A.unchanged, RR.unchanged];
          co.inPlace = JSON.stringify(names(RR.rec)) === JSON.stringify(NB);
          co.seatKindRR = (() => { const g = governingFactionOf(RR.rec); return g && 'kind' in g ? Object.keys(g.kind).sort() : null; })();
          co.kindsRR = (RR.rec.powerStructure?.factions || []).map((f) => (f && 'kind' in f ? f.kind : null));
          co.rec = recFp(RR.rec); co.recC1 = recFp(c1.rec);
          const P1o = await ownerPage(stamp(c1.rec)); const P1s = await sharePage(stamp(c1.rec));
          const P2o = await ownerPage(stamp(RR.rec)); const P2s = await sharePage(stamp(RR.rec));
          co.owner = diffViews(P1o.views, P2o.views); co.share = diffViews(P1s.views, P2s.views);
          co.pv = { P1o: fp(P1o.views), P1s: fp(P1s.views), P2o: fp(P2o.views), P2s: fp(P2s.views) };
          const ARR = JSON.stringify(RR.rec); co.namesAleft = NA.filter((n) => ARR.includes(n));
          const c2 = coup(c1.rec); const c2r = coup(RR.rec);
          if (c2 && c2r && !c2.error && !c2r.error) co.c2 = { born: { kept: c2.kept, label: c2.label, seatIndex: c2.seatIndex, winner: c2.winnerIndex }, renamed: { kept: c2r.kept, label: c2r.label, seatIndex: c2r.seatIndex, winner: c2r.winnerIndex } };
          else co.c2 = { born: c2 ? (c2.error || 'ok') : 'no rival', renamed: c2r ? (c2r.error || 'ok') : 'no rival' };
          line.coup = co;
        }
      }
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 1500) }; }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
