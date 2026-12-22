# OUTLOOK: every stored line and the line the page prints

For the builder of sheet 10 (rows U09-r061 to r068, U09-c014 to c018). The stored words in a made settlement do not
change; the page and the print say them through ONE reader beside `viabilityIssueText` in
`src/domain/display/validationOnPage.js`, by the stored title (or, for a choice, by the stored type), which gives the
name, the line, the impact and the fixes. The page (`ViabilityTab.jsx`), its print twin (`ViabilityAssessment.jsx`),
the food fixes of `EconomicsTrade.jsx` and every export that prints these lists take it from there. An unknown title
prints as it is stored, in sentence case. Quotes and dots here are plain; on the page they are the site's curly ones and
the one dot sign.

`{n}` is the settlement's people with its comma; `{lbs}` and `{p}` are the figures of the stored line; `{town}` is the word for its size (hamlet, village, town, city).

| stored title | name printed | line printed | impact printed | fixes printed (the maker's page alone) |
|---|---|---|---|---|
| Uncovered Local Food Deficit | Food shortfall | The settlement is short of about {lbs} lbs of food a day, {p}% of its need, and has no dependable trade route. (its route cut: "..., and its trade route is cut.") | none | Grow more food, or lower the population / Find a patron, a road open in one season, or a dependable trade route / Keep stores to bridge a bad season, not to feed the settlement for good |
| Agricultural Surplus | Food to spare | The settlement grows {p}% more food than it needs. | it could sell the rest. | Add merchants to sell the surplus / Add a granary to keep it / Add a brewery or bakers |
| No Grain Storage Facility | No granary | {n} people live here, and there is no granary. | a bad harvest or a siege would soon bring hunger. | Add a granary |
| No Milling Facility | No mill | {n} people live here, and there is no mill. | a town of this size usually needs one. | Add a mill |
| Crisis Adding Mouths to Feed | Crisis adding mouths to feed | as stored | none | none |
| Crisis Cutting the Food Supply | Crisis cutting the food supply | as stored (the slanted line "The crisis is cutting into the food supply now." goes) | none | none |
| Crisis Thinning the Harvest | Crisis thinning the harvest | as stored | none | none |
| Isolated: Stockpile Dependency | Isolated: supplies run short | These 12 institutions live on what they have in store: A, B. (one: "This institution lives on what it has in store: A.") Where the stored line speaks of a poor road: These 12 institutions are supplied only now and then, over a poor road: A, B. (one: "This institution is supplied ...") | none | none |
| Siege: Supply Chain Disruption | Siege: supplies cut off | The siege has cut off these 12 institutions' supplies: A, B. (one: "The siege has cut off this institution's supplies: A.") The names are the ones `impairedListShown.js` keeps | none | none |
| No Trade Infrastructure | No market | {n} people live here, and there is no market. | so many cannot live without trade. | Add a market |
| Insufficient Craft Industries | Few crafts | {n} people live here, and there is no guild or workshop. (one: "..., and only one guild or workshop.") Then the stored sentence on trade, as it is. | there is not work enough for so many. (where trade carries the crafts: "its crafts live on what trade brings in.") | Add craft guilds, such as smiths, weavers and tanners (only the crafts the stored fix names; none named: "Add craft guilds") / Give it a better trade route or a stronger economy. Where trade carries the crafts: Add resources of its own for the crafts to work |
| Locally Sustained Isolation | Isolated, but able to live | The {town} lives on LIST. | none | none |
| Set on Arms Without Defences | Set on arms without defences | The {town} is set on arms, but it has no walls, garrison or barracks. | money spent on arms alone buys little safety. | Add walls or a garrison |
| Strong Faith Without Clergy | Strong faith without clergy | as stored | a strong faith with nowhere to gather can turn to unrest. | as stored |
| Strong Magic: Informal Practice | Strong magic without arcane houses | Magic runs strong here, but a {town} is too small for an arcane house. Magic is practised at home, or by people who travel. | it is hard to buy here. | Add a hedge wizard (or the one the stored fix names, with its article and no capital) |
| Strong Magic Without Arcane Houses | Strong magic without arcane houses | as stored | nobody here sells magic. | Add a hedge wizard, an alchemist or a wizard's tower |
| Banking Without Economic Focus | Banks without trade | as stored | its banks find little to do. | as stored |

LIST, for a place that lives without a trade route, in this order, joined by commas and one "and", each only where the
stored line names its path: local foodshed, "what it grows"; hinterland, "the country around it"; reserves, "its
stores"; seasonal access, "the tracks in a good season"; patronage, "the favour of a patron"; magical transit,
"carriage by magic". None named: "The {town} lives on what it has."

The label over every list of fixes is "Suggested fixes", with no arrow before a line; the label before an impact stays.
The small category word beside each name goes (U09-c018).

## Unusual by choice

The slanted second line goes from every one of them.

| stored type | name printed | line printed |
|---|---|---|
| isolation_violation | Isolated {town} | It has no dependable trade route, and its food, stores and patrons do not cover what it needs. |
| out_of_tier | the institution | Usually found in a {its own size}; here it stands in a {town}. |
| tier_violation | the institution | Usually found in a {the size the stored line names} or larger; here it stands in a {town}. |
| exclusivity_conflict | A and B (three: A, B and C) | A settlement usually has only one of the two. (three or more: "only one of these.") |
| exclusivity_violation | A, B | A settlement usually has only one of these governments. Both stand here by choice. (three or more: "All stand here by choice.") |
| exclusion_violation | the institution | It does not usually stand beside {the other}. It stands here by choice. |
| context_warning, no magic in the world | the institution | There is no magic in this world, so it stands here as a ruin, a fraud or a mystery. |
| context_warning, no magic practised | the institution | Nobody here practises magic, so it has no one to work it. |
| context_warning, magic rare | the institution | Magic is rare here, so it is a wonder, and people are likely to quarrel over it. |
| any other, with "The institution was explicitly authored or required by the player, so the generator preserves this as an intentional premise." | the institution | the stored reason, then "It stands here by choice." in place of that sentence |

"An" before a vowel. An unknown type prints its stored reason.

## Not printed to a reader or a maker, so left alone

The lines of severity "dependency" (food bought in, imports, the support gap, magic that carries the trade, a place given
to crime), "{house}: no water supply", "Trade Dependencies", the unfinished chains and every suggestion: only the
staff's panel prints them, as they are stored.
