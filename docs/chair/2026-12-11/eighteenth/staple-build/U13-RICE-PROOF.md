# STAPLE BUILD 13: THE TABLE NAMES NO GRAIN BUT THE ONE THE TOWN EATS FIRST (the proof)

The unit as the nineteenth chair ruled it (N-106 point 5 (b) and (c), N-107 point 4 (a)) and as STAPLE BUILD 12's RESUME
PLAN point 1 holds it. Base `fe0d2ea97266`. Every figure below was executed by this seat.

## THE COUNT, FIRST (the base, over the 1,245: the 720 of `censusPlan('r2')` and the golden 525)

- First grains: rice first 100, maize first 97, no tie at the top; 197 births where bread grain is not first.
- Rice-first births whose stored foodways line holds a phrase that names bread: FOUR. "bread from the home fields" 2
  (`r2r-village-4`, `r2r-city-42`); "porridge and bread of the local grain" 2 (the golden east_asian and south_asian
  riverside river civilized cities). No capitalised form at a sentence's head.
- Rice-first births that hold "the field grain": SIX (`r2r-thorp-56`, `r2r-thorp-57`, `r2r-hamlet-31`, `r2r-village-1`,
  `r2s-mass_migration-village-1`, and `r2r-village-39` at a sentence's head). It names no grain and stands (N-107 point 4
  (a)); these births print as today.
- Births where bread grain is not first whose Bakers print "Daily bread. The staple food of most people.": SIX, every
  one rice-first (`r2r-town-45`, `r2r-town-49`, `r2r-city-2`, `r2r-city-13`, `r2s-insurgency-metropolis-3`,
  `r2s-wartime-metropolis-3`). No maize-first birth prints it.

## THE PROOF (base beside cure, over the 1,245)

- `tools/u13-rice-lines.mjs` (per birth: the staple's mix and first grain, the stored line, the line every surface reads,
  the identity record's copy, every Bakers' line): the foodways line moves in exactly the four, the Bakers' line in
  exactly the six; no mix, tier or name moves. In each of the four the stored line, the line read and the identity
  record's copy are one sentence.
- `tools/u12-merge-moves.mjs` (the whole record's hash, every path to depth 3): 10 births move, 2 of them golden; the
  paths: `economicState.foodSecurity` 4, `culturalIdentity.foodways` 4, `availableServices.food` 6. The trace moves in
  none.
- `tools/u13-foodrecord.mjs`: in the four, the food security record with the line set aside is identical, base and cure.

## FOR THE OWNER: OLD BESIDE NEW (each the owner's to veto)

| Town (birth) | Old | New |
|---|---|---|
| Huaji, a village (`r2r-village-4`) | The table is bread from the home fields, with cheese and smoked meat from the grazing herds beside it. | The table is rice from the home fields, with cheese and smoked meat from the grazing herds beside it. |
| Mingjin, a city (`r2r-city-42`) | The table is bread from the home fields, with the day's catch beside it. | The table is rice from the home fields, with the day's catch beside it. |
| Hongcheng, a city (golden east_asian riverside) | The table is porridge and bread of the local grain and meat and milk from the herds, and the day's catch carries it through the lean months. | The table is rice and porridge of the local grain and meat and milk from the herds, and the day's catch carries it through the lean months. |
| Suryaganj, a city (golden south_asian riverside) | The table is porridge and bread of the local grain and meat and milk from the herds, and the day's catch carries it through the lean months. | The table is rice and porridge of the local grain and meat and milk from the herds, and the day's catch carries it through the lean months. |
| The Bakers' "Fresh bread", in Varanand and Kashithal (towns), Xinxian and Gangapur (cities), Yuling and Nanwan (metropolises) | Daily bread. The staple food of most people. Quality and price vary. | Daily bread. Quality and price vary. |

The culture's own sentence after each foodways line stands as it was.

## THE GOLDEN ROWS THAT MOVE, LISTED FOR THE JOIN'S ONE SIGNING (not taken again)

- `city|east_asian|riverside|river|civilized|golden-master-v3`
- `city|south_asian|riverside|river|civilized|golden-master-v3`

## THE GUARD

`tests/generators/stapleTableNamesItsGrain.test.js`, two cases: `r2r-city-42`'s table names rice and no bread, and its
identity record's copy is the same line; `r2r-town-45`'s Bakers print "Daily bread. Quality and price vary.". Red on the
base, both cases, each for its own reason. Green with the cure. ONE PLANT: the rice twin switched off in
`src/domain/foodways.js` reds the first case; taken out, the file's sha256 equal (`0937e49f9a2e...`, the file as pushed).
