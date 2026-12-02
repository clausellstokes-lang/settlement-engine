// READER 127-5 ADDENDUM (c): the Relationships tab, owner's and players' pages, for every R1 woman linked to another town's office
// holder by the product's own builder; then the PLANT: the link's stored sentence edited by the DM (it must print as typed).
import { cleanup, render, fireEvent } from '@testing-library/react';
import { createElement } from 'react';
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { buildInterSettlementNPCs } from 'TREE/src/domain/relationships/neighbourBackLink.js';
import { RelationshipsTab } from 'TREE/src/components/new/tabs/RelationshipsTab.jsx';
import { storeFor, linesOf } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';
const fn = () => {};
const EDIT = 'The two keep a quiet ledger of favours, and the DM has written this line by hand.';
export async function run(plan, out) {
  await loadGenerationLawPayloads();
  for (const row of plan) {
    const line = { id: row.id };
    try {
      for (const plant of [false, true]) {
        const A = JSON.parse(gunzipSync(readFileSync(row.file)).toString('utf8'));
        const B = JSON.parse(gunzipSync(readFileSync(row.partnerFile)).toString('utf8'));
        const her = (A.npcs || []).find((n) => n.id === row.herId); const him = (B.npcs || []).find((n) => n.id === row.partnerId);
        const { forA, forB } = buildInterSettlementNPCs({ ...A, npcs: [her] }, { ...B, npcs: [him] }, 'trade_partner', 'link-r5');
        if (plant) forA.forEach((e) => { e.description = EDIT; });
        A.interSettlementRelationships = [...(A.interSettlementRelationships || []), ...forA];
        B.interSettlementRelationships = [...(B.interSettlementRelationships || []), ...forB];
        const saves = [{ id: 's1', name: A.name, settlement: A }, { id: 's2', name: B.name, settlement: B }];
        const tag = plant ? 'plant' : 'born';
        line[`${tag}Stored`] = forA.map((e) => `${e.npcRole} | ${e.partnerRole} | ${e.description}`);
        mocks.store = { ...storeFor(A, fn), savedSettlements: saves, campaigns: [] };
        let r = render(createElement(RelationshipsTab, { settlement: A, saveId: 's1' })); for (const b of r.container.querySelectorAll('[aria-expanded="false"]')) fireEvent.click(b);
        line[`${tag}Owner`] = linesOf(r.container).filter((l) => l.includes(him.name) || l === EDIT || l.includes('DM has written')); cleanup();
        mocks.store = { ...storeFor(A, fn), savedSettlements: [], campaigns: [] };
        r = render(createElement(RelationshipsTab, { settlement: A, playerView: true }));
        line[`${tag}Players`] = linesOf(r.container).filter((l) => l.includes(him.name) || l === EDIT || l.includes('DM has written')); cleanup();
        line.partner = { name: him.name, title: him.title, role: him.role };
      }
    } catch (e) { line.error = String(e?.stack || e).slice(0, 600); }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
  }
}
