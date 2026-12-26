# Round 2: Met again, and wider: for lane/r1-ties-2026-12-25

Each class: the rule that failed, where, its members, how it was seen, the cure that was proposed, and the chair's word. How to work: ORDER.md beside this file.

## 1. The road's own ground and the road's houses stay as they were when the road goes (should)

- Rule: A birth refuses certain resources and houses on certain routes. A change of route or land that keeps the resources never asks those refusals, so a crossroads still pays its toll in a cut-off town, and the houses that live by travellers stay in good times and unmarked.
- Where: src/domain/townEdit/placeSettings.js:131 :: writePlace with the resources kept leaves crossroads_position in nearbyResources, although src/data/resourceData.js:168-180 gives it requires ['crossroads'] and forbidden ['isolated','port','river'] (the birth asks requires in src/generators/steps/resolveResources.js:202). So the chain crossroads_trade stays 'running', its houses Coaching inn and Customs house stay busy, and the innkeeper's want of growth stays valid. The houses' own refusal, forbiddenTradeRoutes, is asked at birth in src/generators/steps/assembleInstitutions.js:294 and, on a change, by nothing that marks a house.
- Members:
  - the road cut, economics: 'Crossroads toll', 'Running', 'From: Crossroads', in a town whose route is isolated
  - institutionalCatalog.js:377 Coaching inn (refused on isolated and port)
  - institutionalCatalog.js:511 Customs house
  - institutionalCatalog.js:398-400 Caravaneer's post
  - institutionalCatalog.js:408-409 Carriers' hiring hall, Carriers' guild
  - institutionalCatalog.js:502 Toll bridge
  - institutionalCatalog.js:592 and :600 Listening post, Chroniclers' exchange
  - institutionalCatalog.js:317 Annual fair, 'Merchants from across the region, and luxuries to be had'
  - institutionalCatalog.js:452, 461, 470, 478 River ferry, River boatyard, Shipyard, Barge and river transport company, when the water route goes
  - institutionalCatalog.js:486, 494 Docks and harbour master's office, when the route becomes road or isolated
  - resourceData.js: other resources whose forbidden list holds the new route (grazing_land on port or isolated) are kept in the same way
- Seen (how two pages stood beside each other):
  - "Make the most of the good times at the coaching inn, and put something by." (npcs), beside "Traders seldom reach {settlement}, and people there seldom miss them: the town has more than enough to get through a hard year." (viability)
- Seen after: the road cut.
- Cure proposed: In writePlace, when route or land changes, set aside every resource whose own requires, forbidden or requiresTerrain refuses the new place (remembered, so that it returns with the old route), as the birth does. Then mark a standing house whose forbiddenTradeRoutes or tradeRouteRequired refuses the new route as having lost its custom, and let the want of growth read that mark.
- THE CHAIR'S WORD: The ground and the toll chain are r2-road's: it writes one reader of the grounds that today's road and land allow. Yours is the want: no good times, no new hands and no growth at a house whose own road or water is gone (forbiddenTradeRoutes and tradeRouteRequired asked of today's route). No new mark on the house.
