# M7: THE DEPOSIT HOUSES AND THE LAND (720 births)

Tree: `08dfa07c49b8538d1d4b4b3a8e4262a4f58c0df5`. Tool: `tools/m7-deposits.mjs` over `tools/corpus-dump.mjs`'s file. A deposit house is a recipe marked `deposit: true`; a ground is NAMED where the record's native roster holds it in any state; a stand-in is a named ground whose `standsInFor` names one of the house's `wins`.

## By kind and house

| Kind | House | Houses |
|---|---|---|
| a:none | mine | 13 |
| a:none | mine_open_cast | 7 |
| a:none | salt_works | 48 |
| a:none | stone_quarry | 57 |
| b:spent | mine | 23 |
| b:spent | salt_works | 2 |
| b:spent | stone_quarry | 32 |
| c:usable | mine | 69 |
| c:usable | mine_open_cast | 13 |
| c:usable | salt_works | 44 |
| c:usable | stone_quarry | 52 |

## (a) No ground named, by house and tier (125 houses in 110 towns)

| House | thorp | hamlet | village | town | city | metropolis | All |
|---|---|---|---|---|---|---|---|
| mine | 0 | 0 | 2 | 5 | 1 | 5 | 13 |
| mine_open_cast | 0 | 7 | 0 | 0 | 0 | 0 | 7 |
| salt_works | 0 | 8 | 11 | 10 | 9 | 10 | 48 |
| stone_quarry | 0 | 5 | 5 | 5 | 11 | 31 | 57 |

The account's state and cause of (a): short|own 122; stopped| 3. The roster row's source: generated 94; none 31.

## Every other house short or stopped, by the class of its cause (houses)

| Class | Houses |
|---|---|
| short: no road | 221 |
| stopped (the record stops it) | 135 |
| short: ground spent | 36 |
| short: no ground (a living-land wins) | 9 |
