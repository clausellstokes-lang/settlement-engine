// READER 127-5 ADDENDUM (b): THE NPCs TAB RENDERED with the campaign in the store: her card (the roster) and the Unaffiliates
// section (the world ledger, the envoy hosted at home as envoyDiplomacy.js graduates her), owner's view and players' view.
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { appendFileSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { NPCsTab } from 'TREE/src/components/new/tabs/NPCsTab.jsx';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { envoyCandidate } from 'TREE/src/domain/worldPulse/envoyCasting.js';
import { graduateNpc } from 'TREE/src/domain/worldPulse/npcLedger.js';
import { storeFor } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';
export async function run(rows, out) {
  await loadGenerationLawPayloads();
  for (const row of rows) {
    const t = JSON.parse(gunzipSync(readFileSync(row.file)).toString());
    const res = { id: row.id };
    try {
      const ws0 = { tick: 3, simulationRules: { npcConsequencesEnabled: true } };
      const c = envoyCandidate(ws0, 's1', t); const npc = c?.npc;
      if (!npc) { appendFileSync(out, `${JSON.stringify({ ...res, envoy: null })}\n`); continue; }
      const g = graduateNpc({ worldState: ws0, settlementSeed: String(t._seed ?? row.id), settlementId: 's1', rosterIdentity: c.identity, tick: 3, hostSettlementId: 's1' });
      const campaign = { id: 'c1', settlementIds: ['s1'], worldState: g.worldState };
      res.name = npc.name;
      for (const [view, props] of [['owner', {}], ['players', { playerView: true }]]) {
        mocks.store = { ...storeFor(t, () => {}), campaigns: [campaign], savedSettlements: [{ id: 's1', name: t.name, settlement: t }] };
        const { container } = render(createElement(NPCsTab, { npcs: t.npcs, settlement: t, saveId: 's1', pinnedIds: new Set(), onTogglePin: () => {}, ...props }));
        const rowsEl = [...container.querySelectorAll('[data-testid="unaffiliate-row"]')].map((e) => e.textContent);
        const txt = container.textContent || '';
        res[view] = { unaffiliate: rowsEl.filter((x) => x.includes(npc.name)).map((x) => x.slice(0, 120)), herCardForm: /Elder Priestess/.test(txt.replace(/\(former Elder Priest\)/g, '')), formerBase: /\(former Elder Priest\)/.test(txt), formerForm: /\(former Elder Priestess\)/.test(txt) };
        cleanup();
      }
    } catch (e) { res.error = String(e?.stack || e).slice(0, 600); }
    appendFileSync(out, `${JSON.stringify(res)}\n`);
  }
}
