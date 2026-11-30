// READER 124b: where on the owner's Systems/Power tab a power's bare name stands, born vs every power renamed (the DOM context).
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import OutputContainer from 'TREE/src/components/OutputContainer.jsx';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { createSettlementSlice } from 'TREE/src/store/settlementSlice.js';
import { generateSettlementPipeline } from 'TREE/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from 'TREE/src/domain/display/publicProse.js';
import { composePublicProse } from 'TREE/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { nameOf } from 'TREE/src/domain/rulingPower.js';
import { storeFor } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';
import { appendFileSync } from 'node:fs';
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = (t) => withPublicProse(t, composePublicProse(t));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo', 'Willow', 'Copper'];
const NEWNAME = (i) => `The ${ADJ[i % ADJ.length]} Compact`;
const stubSlice = () => ({ auth: { user: null, tier: 'free', loading: false }, config: { settType: 'town' }, institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {}, customContent: {}, importedNeighbour: null, campaigns: [], campaignsLoaded: true, isTierAllowed: () => true, canSave: () => true, maxSaves: () => 50, setPurchaseModalOpen: () => {} });
const fn = () => {};
async function powerTab(town, names) {
  mocks.store = storeFor(town, fn);
  const { container } = render(createElement(OutputContainer, { settlement: town }));
  const groupTabs = () => [...container.querySelectorAll('[aria-label="Dossier sections"] [role="tab"]')];
  const subTabs = () => [...container.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
  await waitFor(() => { if (!(groupTabs().length > 0)) throw new Error('no groups'); });
  const sys = groupTabs().find((t) => /Systems/.test(t.textContent || '')); fireEvent.click(sys);
  await waitFor(() => { if (!(subTabs().length > 0)) throw new Error('no subtabs'); });
  const pw = subTabs().find((t) => /^Power$/.test((t.textContent || '').trim())); fireEvent.click(pw);
  const id = (pw.id || '').replace(/^sf-tab-/, '');
  await waitFor(() => { const p = container.querySelector(`#sf-panel-${id}`); if (!p || (p.textContent || '').length <= 15) throw new Error('empty'); }, { timeout: 10000 });
  const panel = container.querySelector(`#sf-panel-${id}`);
  for (let pass = 0; pass < 4; pass++) { const ds = [...panel.querySelectorAll('[aria-expanded="false"]')].filter((e) => !e.hasAttribute('aria-haspopup')); if (!ds.length) break; for (const d of ds) fireEvent.click(d); await new Promise((r) => setTimeout(r, 30)); }
  const out = [];
  for (const el of panel.querySelectorAll('*')) {
    const t = (el.textContent || '').trim();
    if (!names.includes(t) || [...el.children].some((c) => (c.textContent || '').trim() === t)) continue;
    const chain = []; let e = el; for (let k = 0; k < 7 && e && e !== panel; k++) { chain.push(`${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).split(/\s+/).slice(0, 2).join('.') : ''}${e.getAttribute('data-testid') ? '[' + e.getAttribute('data-testid') + ']' : ''}${e.getAttribute('aria-label') ? '{' + e.getAttribute('aria-label') + '}' : ''}`); e = e.parentElement; }
    let ctx = ''; if (el.parentElement && el.parentElement.tagName === 'P') { ctx = (el.parentElement.textContent || '').slice(0, 300); let e2 = el.parentElement; const tids = []; for (let k = 0; k < 14 && e2; k++) { if (e2.getAttribute && e2.getAttribute('data-testid')) tids.push(e2.getAttribute('data-testid')); e2 = e2.parentElement; } ctx += ' || testids: ' + tids.join(' < '); }
    out.push([t, chain.join(' < '), ctx]);
  }
  cleanup();
  return out;
}
export async function run(plan, outFile) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    const olds = (born.powerStructure?.factions || []).map((f) => nameOf(f));
    const store = create(immer((...a) => ({ ...stubSlice(), ...createSettlementSlice(...a) })));
    store.setState((s) => { s.settlement = clone(born); s.savedSettlements = []; s.activeSaveId = null; s.phase = 'draft'; s.eventLog = []; s.systemState = {}; s.editedAt = null; });
    for (let i = 0; i < olds.length; i += 1) await store.getState().renameFaction(i, NEWNAME(i));
    const ren = clone(store.getState().settlement);
    const a = await powerTab(stamp(born), olds); const b = await powerTab(stamp(ren), olds.map((_, i) => NEWNAME(i)));
    appendFileSync(outFile, JSON.stringify({ seed: row.seed, olds, born: a, renamed: b }) + '\n');
  }
}
