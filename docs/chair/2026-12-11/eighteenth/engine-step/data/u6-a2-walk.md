# ENGINE STEP 7, unit 2 (a2): THE WALKS OF N-12

Written 05:29 UTC on 2026-12-13, by reading at the tree of (a2) whole: (ii), (iii) and (i).

## (ii) EVERY CALL OF THE CANONICALISER UNDER `region/` AND `worldPulse/`

The canonicaliser: `region/goodsCatalog.js :: normalizeGood, normalizeGoodsList, goodsIntersect, exactGoodId, summarizeGoods`
(the catalogue's own file left out). CAN: the call can be handed a value carrying a good's own id (`supply.<key>`, a string
or an object), so it reads through the door (`supply/listEntryGoods.js`). CANNOT: it is handed a label, a resource key or a
chain's own word, never a keyed reader's id.

| Site (at the tip before (a2)) | Handed | Mark | At (a2) |
|---|---|---|---|
| `region/deriveRegionalState.js` :248 (`resourceDepletionState`) | a native resource's label | CANNOT | stays (N-7) |
| `region/deriveRegionalState.js` :290, :291 (exports, imports) | a trade list's entries | CAN (a list read keyed hands on own ids) | `catalogueGoodsOfList` (i) |
| `region/deriveRegionalState.js` :292 (local production) | local production labels, native resource keys | CANNOT | stays (N-7) |
| `region/discoverDependencyCandidates.js` :322, :352 (`goodsIntersect`) | the regional node's goods, keyed objects | CAN | `catalogueGoodsIntersect` (i), which reads an own-id object first (ii) |
| `worldPulse/supplyKernel.js` :101, :161, :380 (producers, consuming links) | a trade list's entries | CAN | `catalogueGoodsOfEntry` (i) |
| `worldPulse/supplyKernel.js` :124, :125 (`resolveConsumingInstitution`) | an active chain's resource words | CANNOT (it compares them to a handed-on id; see the note) | stays |
| `worldPulse/supplyKernel.js` :356, :358 (`countProducingChains`) | a chain's outputs and resource | CANNOT (it compares them to a handed-on id; see the note) | stays |
| `worldPulse/supplyKernel.js` :726, :758 (contraband and resistance category) | a link's input, a handed-on id | CAN | `catalogueEntryOfId` (i) |
| `worldPulse/beliefScarcity.js` :68 (`goodClassOf`) | a caravan's good, a handed-on id | CAN | `catalogueEntryOfId` (ii) |
| `worldPulse/routeNetworkFlows.js` :450, :506 | a shipment's input, a handed-on id | CAN | `keyedGoodId` (i) |
| `worldPulse/routeNetworkConsumersInterdiction.js` :87 (`arteryGoodId`) | a satellite's link input, a handed-on id | CAN | `keyedGoodId` (ii) |
| `worldPulse/magicSubstitutionReagents.js` :174 (`reagentGoodId`) | the staple's label, a rung's consumed labels | CANNOT | stays; its list callers (`reagentExportsOf`, the declared imports) read `catalogueGoodsOfEntry` (i) |
| `worldPulse/magicSubstitutionReagents.js` :291 | a shipment's input, a handed-on id | CAN | `keyedGoodId` (i) |
| `worldPulse/tierResourceDynamics.js` :439 (`exactGoodId`) | a trade list's entry, by the exact alias alone | CANNOT (a list holds labels) | unit 3b's (N-7) |
| `worldPulse/institutionLifecycle.js` :514 (`exactGoodId`) | a chain's outputs | CANNOT | unit 3b's (N-7) |
| `worldPulse/beliefAxisSubjects.js` :238 | trade lists and local production | CAN (lists) | lists `catalogueGoodsOfList` (i); local production stays |
| `worldPulse/tradeSalience.js`, `tradeWar.js`, `supplyCompleteness.js`: `goodId` | channel goods (objects), handed-on ids, list entries | CAN | ONE `goodId`, the door's `keyedGoodId` (ii) |

NOTE, NAMED AND NOT BUILT: `supplyKernel`'s chain reads (:124, :125, :356, :358) read a chain's own words by the
canonicaliser and compare them to a link's keyed input. A good with no catalogue id (`supply.candles`) never equals a chain
word read that way, so no chain resolves its consuming institution and none counts as producing it (the production rate's
floor). That reader reads chains, not trade lists; it is named here for the chair, beside unit 3b.
