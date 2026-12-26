# slips-economy (with r1-wealth and r2-trade): what was found ahead of its end

Read: 85853c1828 and f3468513d8 on this lane, 753005a9ab, 57c77d148d and d9884cd4e5 of r2-trade, 79a6cf45ce of r1-wealth; by two readers, each point seen in a run. The rest holds: no maker's word was lost on a page, incomes and shares answer alike on every copy, and nothing false was met when an import or an institution was taken off.

1. MUST; the lane brings it in. src/domain/display/chainUnderCrisis.js :: runsOn, kindAsNamed, servicesOnCard.
   When: a city on the coast or a river, besieged by birth or by a change. Economy: "Storage and logistics: Running. Via: Docks and wharves, Warehouse district. Outputs: Cargo handling, Goods storage". Institutions: "Stopped by the siege. Landings on the coast or the river ...", with "Cargo loading and unloading (stopped), Cargo storage (stopped), Vessel mooring (stopped)".
   Why: "Goods storage" alone matches a service by its name, and the one match clears the card. The joined copy says "Stopped by the siege.", so a true line is lost.
   Cure: a card loses its mark only where every output it lists is a service that goes on. An output that matches no service is judged by the institutions of the card that make it; where some of them are stopped the card says "Curtailed".
2. MUST; the lane brings it in. src/domain/display/townPrinted.js :: typedIn, with sceneTradesShown.js :: sceneTradesSaid.
   When: the maker writes the arrival scene and keeps one sentence of the forge in it, then takes the import of iron off. The page prints it as typed; the export prints "The forges are cold, and nobody is hammering." in the middle of the maker's words. The book asks the same two functions.
   Cure: typedIn also takes the lines the record lays as its maker's (makersWords), so every door leaves them alone; saleNamed goes through the same door.
3. MUST; older than the lane, in the function of point 1 :: rowsNamed.
   When: a town, then a siege. Economy: "Leatherworking and cordwaining: Stopped by the siege. Via: Cobbler's guild, Tanner". Services: "Leather production ... Tanner. Price: usual" and "Standard boots ... Cobbler's guild. Price: usual", with no mark.
   Cure: with point 1: where no output matches a service, ask what the card's own institutions sell, as servicesOnCard does for magic already, and mark the card by that.
4. MUST. src/domain/dossier/dossierSearch.js :: saidToday stops before the page's last step.
   When: the apothecary and the wizard's tower of a town taken out. A card says "... in a trade that sends honey out of the place", and the search still finds the person under the good that is gone, and not under honey.
   Cure: the search asks the last step of the page too (one function of townPrinted.js, handed the record).
5. Nothing to do: both side lanes are in since d008a1a012 or before, and with 79a6cf45ce the arrival scene is dealt again where the only smith is taken out.
6. The reader's face: one line. The second reader cures it on this lane after its end line; nothing to do for its builder.

Left for after the opening: on r1-wealth, taking out a mill or the docks may deal the whole arrival scene again, sentences that still hold among them; "Adventuring and escort" bears no word under a siege.

STOPPED 2026-12-26: none of these points had been met by its builder at d008a1a012, the newest head seen; "TRADE END:" had not come. Not read at all: what the lane did after f3468513d8. The cure of point 6 is made and is not on GitHub; it is known to the first chair. Its own case is green, the wider tests beside it were stopped before they gave an answer.
