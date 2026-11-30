// READER 124b: does any RENAMED page still print a power's BORN name (or its display forms)? R4's canon cannot see it (old and new
// names map to one token). Owner page and shared page, every power renamed through the store; every line holding an old form as a
// whole word, with the same line's presence on the born page.
import { ownerPage, sharePage } from './rename-harness.jsx';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { powerSentenceName, powerNameAfterArticle, powerNameWithArticle } from 'TREE/src/data/people/powerSentenceName.js';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper', 'Juniper', 'Heron', 'Marrow', 'Linden', 'Tallow', 'Thistle', 'Bracken', 'Hazel'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]}${i >= ADJ.length ? ' Second' : ''} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    let line;
    try {
      const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
      const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
      store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
      for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
      const ren = clone(store.getState().settlement);
      const houses = new Set([...(ren.institutions || []).map((x) => x?.name).filter(Boolean)]);
      const forms = olds.map((o) => [...new Set([o, powerSentenceName(o), powerNameAfterArticle(o), powerNameWithArticle(o)].filter((x) => typeof x === 'string' && x.length > 3))]);
      const res = { seed: row.seed, size: row.size, olds, hits: [] };
      for (const [side, page] of [['owner', ownerPage], ['share', sharePage]]) {
        const P = await page(stamp(ren));
        for (const [view, lines] of Object.entries(P.views)) for (const l of lines || []) {
          olds.forEach((o, i) => { for (const f of forms[i]) { const re = new RegExp(`(^|[^\\p{L}\\p{N}])${esc(f)}($|[^\\p{L}\\p{N}])`, 'u'); if (re.test(l)) { const inHouse = [...houses].some((h) => h.includes(f) && l.includes(h)); res.hits.push([side, view, i, f, inHouse, l.slice(0, 220)]); break; } } });
        }
      }
      line = res;
    } catch (e) { line = { seed: row.seed, error: String(e?.stack || e).slice(0, 800) }; }
    appendFileSync(out, JSON.stringify(line) + '\n');
  }
}
