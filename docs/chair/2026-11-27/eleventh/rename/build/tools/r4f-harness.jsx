// R4 FINAL (RENAME-BUILD 3, point 124b): on each birth, EVERY power renamed through THE STORE's OWN ACTION
// (`store/settlementRenameHelpers.js :: renameFactionImpl` over an immer store, as the slice drives it), to digit-free word
// names (READER 124b: a digit in a power's name silences two Power-tab desk blocks), then the OWNER page and the SHARED page
// rendered (every tab walked) and compared against the BORN town's.
// THE COUP ARM (the chair's condition of 20:41 UTC on 2026-11-29), on every COUP_EVERY-th birth: the world pulse's coup on the
// born town (coup-only) against the same coup, then the re-formed seat renamed twice through the store (coup + rename + rename):
// pages compared, and a SECOND coup on each, whose re-formed seat must be the same.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from 'TREE/src/domain/factionRename.js';
import { renameFactionImpl } from 'TREE/src/store/settlementRenameHelpers.js';
import { governingFactionOf, nameOf, transferRulingPower } from 'TREE/src/domain/rulingPower.js';
import { seatCircumstancesOf } from 'TREE/src/domain/seat/seatCircumstances.js';
import { powerSentenceName, powerNameWithArticle } from 'TREE/src/data/people/powerSentenceName.js';
import { produce } from 'immer';
import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const sha = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex');
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Hazel', 'Tawny', 'Slate', 'Amber', 'Briar', 'Cinder', 'Dusk', 'Fallow', 'Gilt', 'Heron'];
const NOUN = ['Compact', 'Accord', 'Concord', 'Covenant'];
const wordName = (i) => `The ${ADJ[i % ADJ.length]} ${NOUN[Math.floor(i / ADJ.length) % NOUN.length]}`;
const COUP_EVERY = Number(process.env.COUP_EVERY || 6);
function diffViews(a, b) { const d = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const A = new Set(a[k] || []); const B = new Set(b[k] || []); const gone = [...A].filter((l) => !B.has(l)); const came = [...B].filter((l) => !A.has(l)); if (gone.length || came.length) d[k] = { gone, came }; } return d; }
const forms = (n) => { try { return [...new Set([powerSentenceName(n), powerNameWithArticle(n, true), powerNameWithArticle(n, false)].filter((x) => typeof x === 'string' && x))]; } catch { return []; } };
/** the born lines that hold any old name (for the analyser's check of a line two entities share) */
const namedLines = (views, olds) => { const out = {}; for (const [k, v] of Object.entries(views)) { const hit = (v || []).filter((l) => olds.some((o) => o && l.includes(String(o).replace(/^the\s+/i, '')))); if (hit.length) out[k] = hit; } return out; };
function storeOf(rec) {
  let state = { settlement: clone(rec), phase: 'draft', savedSettlements: [], activeSaveId: null };
  return { get: () => state, set: (fn) => { state = produce(state, fn); } };
}
async function renameEvery(rec, offset = 0) {
  const st = storeOf(rec); const n = (rec.powerStructure?.factions || []).length; const names = [];
  for (let i = 0; i < n; i++) {
    const r = resolveFactionForRename(st.get().settlement, i);
    if (!r) { names.push([null, null, 'unresolved', [], []]); continue; }
    const to = wordName(i + offset);
    const res = await renameFactionImpl(st.get, st.set, i, to);
    names.push([r.currentName, to, res.changed ? 1 : 0, forms(r.currentName), forms(to)]);
  }
  return { rec: st.get().settlement, names };
}
async function renameSeat(rec, to) {
  const st = storeOf(rec); const g = governingFactionOf(rec); const i = (rec.powerStructure?.factions || []).indexOf(g);
  const r = resolveFactionForRename(st.get().settlement, i); await renameFactionImpl(st.get, st.set, i, to);
  return { rec: st.get().settlement, from: r?.currentName ?? null };
}
/** the world pulse's coup (applyWorldPulse's options) by the strongest open power */
function coup(rec) {
  const g = governingFactionOf(rec);
  const rival = (rec.powerStructure?.factions || []).filter((f) => f && f !== g && f.isGoverning !== true && !f.hidden).sort((a, b) => Number(b.power) - Number(a.power))[0];
  if (!g || !rival) return null;
  const handed = clone(rec);
  const co = transferRulingPower(handed, nameOf(rival), { cause: 'coup', tick: null, losers: [], seatCircumstances: () => seatCircumstancesOf(handed) });
  return co.error ? null : { rec: co.settlement, from: nameOf(g), to: nameOf(governingFactionOf(co.settlement)), rival: nameOf(rival) };
}
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  let k = 0;
  for (const row of plan) {
    const t0 = Date.now(); let line = { seed: row.seed, size: row.size };
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      line.bornSha = sha(born);
      if (process.env.COUP_ONLY) { if (k++ % COUP_EVERY !== 0) { line.skipped = 1; throw null; } k--; }
      const B = process.env.COUP_ONLY ? null : await ownerPage(stamp(born)); const SB = process.env.COUP_ONLY ? null : await sharePage(stamp(born));
      if (!process.env.COUP_ONLY) {
      const R = await renameEvery(born);
      line.names = R.names;
      line.kinds = (R.rec.powerStructure?.factions || []).map((f) => f?.kind ?? null);
      const O = await ownerPage(stamp(R.rec)); const SO = await sharePage(stamp(R.rec));
      line.owner = diffViews(B.views, O.views); line.share = diffViews(SB.views, SO.views);
      const olds = R.names.flatMap((n) => [n[0], ...(n[3] || [])]);
      line.bornNamed = { owner: namedLines(B.views, olds), share: namedLines(SB.views, olds) };
      }
      if (k++ % COUP_EVERY === 0) {
        const c = coup(born);
        if (c && c.to !== c.from) {
          const r1 = await renameSeat(c.rec, 'The Quiet Lantern'); const r2 = await renameSeat(r1.rec, 'The Grey Lantern');
          const CO = await ownerPage(stamp(c.rec)); const CS = await sharePage(stamp(c.rec));
          const RO = await ownerPage(stamp(r2.rec)); const RS = await sharePage(stamp(r2.rec));
          const c2a = coup(c.rec); const c2b = coup(r2.rec);
          line.coupArm = { from: c.from, to: c.to, names: [[c.to, 'The Grey Lantern', 1, forms(c.to), forms('The Grey Lantern')], [null, 'The Quiet Lantern', 1, [], forms('The Quiet Lantern')]],
            owner: diffViews(CO.views, RO.views), share: diffViews(CS.views, RS.views),
            second: { coupOnly: c2a ? [c2a.from, c2a.to] : null, renamed: c2b ? [c2b.from, c2b.to] : null } };
        } else line.coupArm = { none: c ? 'kept' : 'no coup' };
      }
    } catch (e) { if (e !== null) line.error = String(e?.stack || e).slice(0, 1500); }
    line.ms = Date.now() - t0;
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    console.log(row.seed, line.ms);
  }
}
