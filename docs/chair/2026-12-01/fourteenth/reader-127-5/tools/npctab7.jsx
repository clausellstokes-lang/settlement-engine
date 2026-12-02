// READER 127-5 CONFIRMATION (127-41): per envoy (the product's draw, graduated hosted at home as envoyDiplomacy.js does), RENDERED:
// her own town's NPCs tab, owner (the record) and players (the shared page's projection, as harness3 builds it), each with the
// campaign in the store; and the realm's register (HeraldWanderers) for the same campaign. Her card's printed word on that page
// (the tree's own door on that page's card) against the word her unaffiliated row prints, and the register's word.
import { cleanup, render } from '@testing-library/react';
import { createElement } from 'react';
import { appendFileSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { NPCsTab } from 'TREE/src/components/new/tabs/NPCsTab.jsx';
import HeraldWanderers from 'TREE/src/components/map/HeraldWanderers.jsx';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { envoyCandidate } from 'TREE/src/domain/worldPulse/envoyCasting.js';
import { graduateNpc } from 'TREE/src/domain/worldPulse/npcLedger.js';
import { officeAsHeld } from 'TREE/src/data/officeHolderForms.js';
import { toPublicSafe } from 'TREE/src/domain/display/publicSafe.js';
import { projectShareVeil } from 'TREE/src/domain/display/galleryVeil.js';
import { storeFor } from 'TREE/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';
const wordsAfterFormer = (s) => [...String(s).matchAll(/former ([^)]+)\)/g)].map((m) => m[1].trim());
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
      const saves = [{ id: 's1', name: t.name, settlement: t }];
      res.name = npc.name; res.stored = npc.role;
      const pub = projectShareVeil(toPublicSafe(t, { full: false, memberOverrides: null }), null);
      for (const [view, S, props] of [['owner', t, {}], ['players', pub, { playerView: true }]]) {
        const card = (S.npcs || []).find((n) => n && n.name === npc.name);
        const cardWord = card ? officeAsHeld(card) : null;
        mocks.store = { ...storeFor(S, () => {}), campaigns: [campaign], savedSettlements: saves };
        const { container } = render(createElement(NPCsTab, { npcs: S.npcs, settlement: S, saveId: 's1', pinnedIds: new Set(), onTogglePin: () => {}, ...props }));
        const rowsEl = [...container.querySelectorAll('[data-testid="unaffiliate-row"]')].map((e) => e.textContent).filter((x) => x.includes(npc.name));
        const rowWords = rowsEl.flatMap(wordsAfterFormer);
        const txt = container.textContent || '';
        res[view] = { cardOnPage: !!card, cardWord, tabShowsCardWord: !!cardWord && txt.includes(cardWord), rowWords, oneWord: rowWords.length > 0 && rowWords.every((w) => w === cardWord) };
        cleanup();
      }
      mocks.store = { ...storeFor(t, () => {}), campaigns: [campaign], savedSettlements: saves };
      const h = render(createElement(HeraldWanderers, { campaign, saves }));
      const htxt = h.container.textContent || '';
      const i = htxt.indexOf(npc.name);
      const seg = i >= 0 ? htxt.slice(i, i + 400) : ''; const m = seg.match(/former (Elder Priestess|Elder Priest|the chief priestess|the chief priest|the priestess|the priest|the bishop)/); res.register = { named: i >= 0, word: m ? m[1] : null, anyFormOnScreen: /Priestess|priestess/.test(htxt) };
      cleanup();
    } catch (e) { res.error = String(e?.stack || e).slice(0, 600); }
    appendFileSync(out, `${JSON.stringify(res)}\n`);
  }
}
