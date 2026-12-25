# Round 2, road: STATE

Lane `lane/r2-road-2026-12-25`. The list is road.md beside this file; how to work is ORDER.md. Another person can go on from here.

## For the lanes that wait

### The grounds that today's road and land allow (class 5; r1-ties, r2-after)
`src/domain/facts/groundsStanding.js` is the one reader. It imports nothing.
- `groundsStandingOf(settlement.config)`: the keys, in the record's order.
- `groundStands(config, key)`: one ground.
- `settingsStanding(config)`: the settings with every list of grounds read so; the same object where nothing falls away.
A crossroads, a harbour, a mill site on the river, river fish, sea fishing, a mountain pass and an oasis count only where the forge itself would offer them.
The record keeps the ground, so it comes back with the road. Whoever writes the record's own list back reads `config.nearbyResources` itself.
`nativeSemanticResourceKeys(config)` and `nativeResourceConditionRecords(config)` ask it already, and so does every working of a change (houseWorking.js).

### A need of a house's description (class 1; slips-place)
The question stands in `institutionDescShown.js`, through `src/domain/display/descForThePlace.js`. You lay rows in `src/data/institutionDescNeeds.js` and touch no code:
`row([stored lines, letter for letter], { needs: [...], excludes: [...] }, plain)`.
- The atoms are those of `factVocabulary.js` (`terrain: desert`, `river`, `route: isolated`, `institution: docks`, `tier: >= town` with its sign, `guild`, `walls`).
- `plain` is one sentence or a list, each a string or `{ text, needs, excludes }`; the first that fits is printed.
- Order of the answer: the stored line where it fits; else another line of the house's own pool that fits; else the plain line; else the stored line.
- What the draw declares already (`DESC_VARIANT_DECLARATIONS`, the sibling sets) is asked too. It needs a row only for a plain line, or where the pool's first line says the same and declares nothing.
- The draw never reads this table: no birth moves by it. A house of the maker's own making and words they wrote are never asked.

## The classes
1. The question stands; the first rows (the caravanserai) are laid. The other rows of land, road, water and size are next.
2. to 4. Next.
5. The reader stands and is asked at the print and in every working. What a change leaves in the export list is seen with it.
6. Next. r1-wealth is fetched first.

## How to run the proof
`npx vitest run --maxWorkers=3 tests/domain/facts/groundsStanding.test.js tests/domain/display/descForThePlace.test.js`

## Every new sentence, letter for letter
In `src/data/institutionDescNeeds.js`:
1. A walled yard where merchants, their animals, and their goods can spend the night in safety. Water, fodder, and a guard can be had for a fee.
2. A large walled compound for overland merchants: stabling for horses and mules, locked storage, a well, and sleeping quarters for fifty.

## For the owner to strike
- A ground the maker forced on a place whose road does not allow it (a crossroads where no roads cross) does not count either, until the road is there. The page that lists what does not go together still says so.
