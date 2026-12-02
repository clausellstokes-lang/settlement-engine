// READER 127-5 ADDENDUM (ledger6 = ledger5 + the home town's unaffiliated rows and the herald's rows, the envoy hosted at home as
// envoyDiplomacy.js graduates her; her card's print beside them). (H5 and 127-35 (3)): the envoy road into the npc ledger. Per town: the product's envoy draw (`envoyCandidate`), and
// if it picks a person whose printed role differs from the stored (127's faces, the office), her graduation as the envoy road
// does it (`graduateNpc({ rosterIdentity: candidate.identity })`, envoyDiplomacy.js:466), then the ledger's projection onto a page
// (`projectNpcPool`): the STORED identity role and the PROJECTED role. And the circulation road's identity (npcCirculation.js:672).
import { readFileSync, appendFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { loadGenerationLawPayloads } from 'TREE/src/domain/density/densityCreateBoundary.js';
import { envoyCandidate } from 'TREE/src/domain/worldPulse/envoyCasting.js';
import { graduateNpc } from 'TREE/src/domain/worldPulse/npcLedger.js';
import { projectNpcPool } from 'TREE/src/domain/worldPulse/npcLedgerProjection.js';
import { unaffiliateRows, wandererRows } from 'TREE/src/components/map/heraldWanderers.js';
import { officeAsHeld } from 'TREE/src/data/officeHolderForms.js';
export async function run(rows, out) {
  await loadGenerationLawPayloads();
  for (const row of rows) {
    const t = JSON.parse(gunzipSync(readFileSync(row.file)).toString());
    const ws0 = { tick: 3, simulationRules: { npcConsequencesEnabled: true } };
    let line = { id: row.id };
    try {
      const c = envoyCandidate(ws0, 's1', t);
      const npc = c?.npc; line.envoy = npc ? { id: npc.id, name: npc.name, gender: npc.gender, title: npc.title, stored: npc.role, identityRole: c.identity?.role } : null;
      if (npc) {
        const g = graduateNpc({ worldState: ws0, settlementSeed: String(t._seed ?? row.id), settlementId: 's1', rosterIdentity: c.identity, tick: 3, hostSettlementId: 's1' });
        const campaign = { id: 'c1', settlementIds: ['s1'], worldState: g.worldState }; const saves = [{ id: 's1', name: t.name, settlement: t }];
        const un = unaffiliateRows({ campaign, settlementId: 's1', saves, seesSecrets: true }); const wa = wandererRows({ campaign, saves, seesSecrets: true });
        line.cardPrints = officeAsHeld(npc); line.stillOnRoster = (t.npcs || []).some((n) => n.id === npc.id);
        line.unaffiliateRows = [...un.roaming, ...un.settled].map((r) => `${r.name} (${r.title})`); line.wandererRows = [...wa.roaming, ...wa.settled].map((r) => `${r.name} (${r.title})`);
        const facets = (w) => { const out = []; (function walk(o) { if (!o || typeof o !== 'object') return; if (o.identityFacets && typeof o.identityFacets === 'object') out.push(o.identityFacets.role); Object.values(o).forEach(walk); })(w); return out; };
        line.ledgerStored = facets(g.worldState);
        const pool = projectNpcPool({ worldState: g.worldState, tick: 3, includeCovert: true });
        line.projected = (Array.isArray(pool) ? pool : Object.values(pool || {})).flat().map((p) => p?.role).filter(Boolean);
        const gc = graduateNpc({ worldState: ws0, settlementSeed: String(t._seed ?? row.id), settlementId: 's1', rosterIdentity: { rosterId: npc.id, name: npc.name, role: npc.role }, tick: 3 });
        line.circulationStored = facets(gc.worldState);
      }
    } catch (e) { line.error = String(e?.stack || e).slice(0, 500); }
    appendFileSync(out, JSON.stringify(line) + '\n');
  }
}
