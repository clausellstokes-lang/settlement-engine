# Import cures: the state of the lane

Lane: lane/import-cures-2026-12-25, cut from lane/import-cut-2026-12-24 at d221dec7.
The work: eight cures of what a second reader found in "an import taken off is felt".

## What stands
1. Services that cannot be done without a ware (src/data/serviceInputs.js :: SERVICE_NEEDS; src/domain/supply/servicePrices.js :: linesOf,
   partEquipped, goesOnWithout; settlePrices.js :: goesOnHere; supplyMarks.js :: supplyMarksOf; display/crisisStoppedRow.js :: supplyOfRow).
   Each service has its own need where its kind holds both sorts. With none of the ware here it costs three times the usual and names the ware.
   An institution of which something still goes on is "Short of ...". One of which nothing goes on is "Stopped for lack of ...", and the page of
   Services then shows that mark on each of its entries and no price. The line of supply it works keeps its true state either way, so no income,
   no crime and no garrison moves by the softer mark.
   goodsAccount.js holds beside each ware what whoever is not first gets of it (`given`): people warm their houses before a smith gets charcoal.
2. The sentence of consequence on a chain's card (display/chainNeedShown.js, goodsTownInputs.js :: bringsWareOf): by wares and not by words, and
   none at a stopped institution.
3. Two lines that name one ware (goodsTownInputs.js :: struckLines, waresBroughtBy; townEdit/houseWorking.js hands the imports the record holds).
4. A person's wish to buy at a fair price is said over at print (display/priceLines.js :: wantOnPrices, npcInteriorityRead.js :: npcGoalShownOf).
5. The income sentences on bought fish and timber (economy/incomeLineSiblings.js :: trueIncomeDesc).
6. The words, below.
7. The shares of income do not follow the order of the removals (townEdit/houseGoods.js): the good just taken off was still counted among the
   goods that pass, so the shares were worked on one good too many, and which one it was followed the order.
8. Hooks that speak of a ware's carts being late stand as they are.

## Decided on the way (each can be struck)
- Needs its ware: money changing, coin, bullion, loans, deposits, safekeeping of funds, investment, letters of credit (precious metals; the letters
  paper too); a loan of grain (grain); insurance, permits and licences that are written, way-bills, forged papers, a written answer (paper);
  horses for hire, relay, parcels and dispatch (horses and fodder); a stable's board (fodder); beasts for sale (livestock); work in wood,
  stone, reeds, iron, cloth, leather, clay and glass (its own material, and fire at a forge); teleportation (reagents); a poured bath and a
  baker's oven (fuel); salting (salt, and meat or fish).
- Goes on without it: mooring, storing, loading; training and healing a customer's beast; grooming a horse; weighing and testing a customer's
  coin or metal; a strongbox; bringing investors together; reading a document; searching an archive of maps; advice on a road; fulling, tanning
  and grinding what the customer brings; mending clothes and splicing rope; restringing a bow; looking over a roof; a guild's mark of quality;
  a ship's clearance; a ruling of the faith; a market's stalls and tolls; an appraisal.
- Where a poor road or a besieged harbour still brings a little, a service whose price does not count its ware is dearer by what is missing.
- Two lines of the imports that both name a ware in the ordinary words are read as two names of it as well: while one stays, the ware comes.
- A culture's own word that names two goods is read as the first it is wanted for when it is taken off.
- "Paper materials" is paper.
- Of what is made from a ware in one step, only flour, cut stone and sawn timber are taken for the ware itself: tools do not serve a smith who
  asks for iron. A smith who can take the ore is served by the ore.
- The income sentence on timber leaves only where timber itself was taken off: some small places are born with it while their short list of
  imports has no room for the timber, and no birth in calm times may move.

## New sentences for a reader
1. "Exports are what a settlement makes beyond its own needs; imports are what it lacks and brings in." (the Compendium, Economy, Exports and imports;
   it stood as "what it lacks and must bring in")
2. "An import you take off no longer comes, and an export you take off is no longer sold." (the Compendium, Economy, Goods and services, the end)
3. "Take off an import, and what is made from it costs three times as much or is not sold, unless it can be had another way." (the Guide, on
   changing institutions, trade goods, resources and crises)

## What is next
The type gates, the wider tests of the goods, a reading of the diff by somebody who has not seen it.

## What is red, and why
Red at the start commit too, by the same names: tests/lint/priceLines.walker.test.js (a sentence of the Compendium on prices) and
tests/lint/presumedThings.walker.test.js.

## How to run the proof again
npx vitest run tests/domain/townEdit/importCures.test.js tests/domain/townEdit/importTakenOff.test.js tests/domain/supply tests/data/goodsTable.test.js
