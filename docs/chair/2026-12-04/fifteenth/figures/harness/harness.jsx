/**
 * FIGURES item 1 scratch harness: every players' tab at rest, stamped and unstamped, every fold opened; the page's entries
 * (text nodes and reader attributes, in reading order) written per (seed, state, tab). Same file runs on the base and the tip.
 */
import React, { act } from 'react';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import OverviewTab from '../../src/components/new/tabs/OverviewTab.jsx';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import ServicesTab from '../../src/components/new/tabs/ServicesTab.jsx';
import EconomicsTab from '../../src/components/new/tabs/EconomicsTab.jsx';
import ResourcesTab from '../../src/components/new/tabs/ResourcesTab.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import DefenseTab from '../../src/components/new/tabs/DefenseTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import ViabilityTab from '../../src/components/new/tabs/ViabilityTab.jsx';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import RelationshipsTab from '../../src/components/new/tabs/RelationshipsTab.jsx';
import DailyLifeTab from '../../src/components/new/tabs/DailyLifeTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import WarTab from '../../src/components/new/tabs/WarTab.jsx';
import FaithTab from '../../src/components/new/tabs/FaithTab.jsx';
import { FACE_STRESSES, editedAsTheOwnerEdits } from '../helpers/dmEditedRecords.js';

// The players' view (the page at rest). The owner's opted-in full share renders as the product renders it:
// PublicDossierView passes `playerView={!shareDm}`, so that page is the DM's view of a public dossier (FIGURES 9).
const PLAYER = { publicDossier: true, playerView: true };
const DM_SHARE = { publicDossier: true, playerView: false };
const OWNER_PLAYER = { publicDossier: false, playerView: true }; // FIGURES 10: the owner's dossier with the player view on
let READER = PLAYER;
export const TABS = {
  overview: (s) => <OverviewTab settlement={s} narrativeNote={null} {...READER} />,
  substrate: (s) => <SubstrateTab settlement={s} reader />,
  plot_hooks: (s) => <PlotHooksTab settlement={s} {...READER} />,
  institutions: (s) => <InstitutionsTab settlement={s} canAuthor={false} {...READER} />,
  services: (s) => <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} {...READER} />,
  economics: (s) => <EconomicsTab settlement={s} narrativeNote={null} saveId={null} {...READER} />,
  resources: (s) => <ResourcesTab settlement={s} narrativeNote={null} {...READER} />,
  power: (s) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} {...READER} />,
  defense: (s) => <DefenseTab settlement={s} narrativeNote={null} {...READER} />,
  magic: (s) => <MagicTab settlement={s} {...READER} />,
  viability: (s) => <ViabilityTab settlement={s} narrativeNote={null} {...READER} />,
  npcs: (s) => <NPCsTab npcs={s.npcs} settlement={s} narrativeNote={null} saveId={null} {...READER} />,
  relationships: (s) => <RelationshipsTab settlement={s} narrativeNote={null} saveId={null} {...READER} />,
  daily_life: (s) => <DailyLifeTab settlement={s} aiSettlement={s} {...READER} />,
  traditions: (s) => <TraditionsTab settlement={s} saveId={null} {...READER} />,
  history: (s) => <HistoryTab settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...READER} />,
  rumors: (s) => <RumorsTab settlement={s} saveId={null} {...READER} />,
  war: (s) => <WarTab settlement={s} saveId={null} {...READER} />,
  faith: (s) => <FaithTab settlement={s} saveId={null} {...READER} />,
};
export const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];

async function openEverything(container) {
  const opened = new Set();
  for (let round = 0; round < 12; round++) {
    const closed = [...container.querySelectorAll('[aria-expanded="false"]')].filter((el) => !opened.has(el));
    if (closed.length === 0) break;
    for (const el of closed) { opened.add(el); await act(async () => { fireEvent.click(el); }); }
  }
  for (const d of container.querySelectorAll('details')) d.open = true;
}
function entriesOf(container) {
  const out = [];
  const w = container.ownerDocument.createTreeWalker(container, 4);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const t = (n.nodeValue || '').replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
  for (const el of container.querySelectorAll('[title], [aria-label], [alt]')) for (const a of ['title', 'aria-label', 'alt']) { const v = el.getAttribute(a); if (v) out.push(`@${a}=${v}`); }
  return out;
}
async function pageOf(rec, tab) {
  let view;
  try {
    await act(async () => { view = render(<VoicesAudience value={{ audience: 'reader', settlement: rec, customTraditions: [] }}>{TABS[tab](rec)}</VoicesAudience>); });
    await openEverything(view.container);
    const e = entriesOf(view.container);
    cleanup();
    return e;
  } catch (err) { cleanup(); return [`!THREW ${String(err?.message ?? err).slice(0, 200)}`]; }
}
const sha = (x) => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 16);

export async function runShard({ shard, of, perTier, outDir, tree, edited = process.env.FIGCMP_EDITED === '1' }) {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  mkdirSync(outDir, { recursive: true });
  const lines = [];
  let k = 0;
  for (const tier of TIERS) for (let i = 0; i < perTier; i++, k++) {
    if (k % of !== shard) continue;
    const seed = `figcmp-${tier}-${i}`;
    // FIGCMP_EDITED=1 (FIGURES 9): each birth under the i-th stress of the faces table, and the same record as its owner edits it
    const stressed = edited ? { selectedStresses: [FACE_STRESSES[i % FACE_STRESSES.length]], selectedStressesRandom: false } : {};
    const born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...stressed }), null, { seed, customContent: {} });
    for (const [rec, s] of edited ? [['birth', born], ['edited', editedAsTheOwnerEdits(born, seed)]] : [['birth', born]]) {
      const birth = sha(s);
      const row = (data, dm = false) => ({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data, gallery_share_dm: dm });
      const roads = [['unstamped', row(s), PLAYER], ['stamped', row(withPublicProse(structuredClone(s), composePublicProse(s))), PLAYER]];
      if (edited) roads.push(['full', row(s, true), DM_SHARE]); // the owner's opted-in full share, in the view its page renders
      if (process.env.FIGCMP_PLAYER === '1') roads.push(['player', null, OWNER_PLAYER]); // FIGURES 10: the owner's own record in the player view
      for (const [state, r, view] of roads) {
        const page = r ? atRestDossier(r).settlement : s;
        READER = view;
        for (const tab of Object.keys(TABS)) {
          const entries = await pageOf(page, tab);
          lines.push(JSON.stringify({ seed: edited ? `${seed}:${rec}` : seed, state, tab, birth, h: sha(entries), entries }));
        }
        READER = PLAYER;
      }
    }
  }
  writeFileSync(`${outDir}/${tree}-shard-${shard}.ndjson.gz`, gzipSync(lines.join('\n')));
  return lines.length;
}
