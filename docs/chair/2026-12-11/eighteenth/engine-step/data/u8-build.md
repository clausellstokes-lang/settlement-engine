# ENGINE STEP 11: THE BUILD OF (A), MADE AND MEASURED, NOT ON THE LANE (written 12:13 UTC on 2026-12-13)

The chair signed (A) at 11:40 UTC (to go on the record as N-34). The build is made in the checkout and held as an inert
patch, `data/u8-build.patch.txt` (`git apply` it at `769e15082`; three files). By the signing's point 1 (b), NOTHING OF
IT IS PUSHED until the chair has read the moves outside the five. Three things are for the chair's word, below.

## WHAT IS BUILT

| File | Change |
|---|---|
| `src/generators/computeActiveChains.js` | `landGoodGate(rk, good, institutions)`: the three gates of a land's good (extraction, processing, the working houses) read once; `open` is the writer's question, `houses` each house that alone opens every gate. The export writer's land branch now asks `landGoodGate(...).open` in place of its three inline checks. `institutionalServiceRows`: the service map walked once, each service with the houses its row matches; `deriveInstitutionalServices` maps it. `exportWritingHouses(entry, institutions, nearbyResources)`: the houses of an entry by those two reads (a transit entry: none). No table changed. THE LINES FOR THE STAPLE'S JOIN: the two new functions inserted after `strikeExcludedGood` (from line 771); the land branch of `deriveExportsFromChains` (the old lines 821 to 840); `deriveInstitutionalServices` and the new walk under it (the old lines 1187 to 1234). |
| `src/domain/worldPulse/supplyKernel.js` | `countWritingHouses(settlement, goodId)`: the houses of every export entry naming the good, each once, but a house a counting chain already names; `buildProducers` adds it to `countProducingChains`. |
| `tests/joins/listEntryGoodsKeyed.test.js` | six cases: the land's good gate (the Alchemist shop, rate 6); the extraction gate (Mine and Smelter, 12); the service map's row (traders and embassy, 12); no double count, and the land alone writes no house's chain; one producer of a good across entries; THE WRITER AND THE KERNEL CANNOT PART (the kernel's count equals the houses each of which alone makes the writer write the entry, by execution). |

## THE PROOFS

| Step | Read |
|---|---|
| Red first, at `769e15082` | 5 of 36 red: the three gate kinds, the one-producer case, the parting test (31 green; the no-double-count case is green there too, as a guard is) |
| Green | 36 of 36 |
| PLANT 1: a copy of the gates' words in the kernel | red 2 (the service row; THE WRITER AND THE KERNEL CANNOT PART); taken out, sha256 `a827a4d2acdad383...` equal |
| PLANT 2: the kernel reads the first entry alone | red 1 (one producer across entries); taken out, sha256 equal |
| Field proof (`tools/field-proof.mjs`, the 720) | 0 towns moved, 0 fields: NO BIRTH MOVES; no golden taken again |
| The 26 files | 1,130 passed (the arm's 6), 9 failed: writerReach 4, observedShapeReaders 5, both md5 equal (`b0c6d910...`, `926ae756...`) |
| writerReach by the report door | 0 lines, exit 0; judged 12,858, LIT-NAME 10,729, DARK 1,419, reviewable 393: the pulse's corpus MOVES NO IDENTITY |
| The 42 other files naming either module, base beside build | the base's 7 reds the same; TWO NEW, ONE HOLDER: `tests/build/domainGeneratorsBoundary.test.js` (below) |
| Ratchet; strict; lint | 167; 1113; 0 errors (`computeActiveChains.js` stood at 801 code lines against its 800 at first; the addition was tightened, no ceiling raised) |

## FOR THE CHAIR'S WORD

(1) ONE PRODUCER A GOOD. The kernel makes one producer of a good per town, whichever entries name it, and reads its rate
once. The signed table was measured per entry. So the signed figures hold exactly under neither reading:

| Reading | "Alchemical reagents" | "Rare texts" | The other three | Outside the five |
|---|---|---|---|---|
| EVERY ENTRY naming the good, each house once (BUILT; `u8-rate-moves-every.md`) | 6 in all 25, as signed | 6 (7), 12 (4), 18 (1): the Great library's and the Sage's quarter's "Scholarly services (research access, rare texts)" names the same good | as signed | 518 producers |
| THE FIRST ENTRY alone, as the kernel reads the label (`u8-rate-moves-first.md`) | 6 in 19; 3 in 6 (r2r-city-15, -36, -45, -50, r2r-metropolis-40, r2s-politically_fractured-city-0: "Ritual components", the grove's, names the good first) | as signed | as signed | 475 producers |

(2) THE MOVES OUTSIDE THE FIVE, by entry (every entry; the files hold every row and the first-entry figures): "Scholarly
services (research access, rare texts)" 174 (3 to 6, 12, 18); "Alchemical trade (potions, reagents)" 150; "Fish oil" 44;
"Maritime trade access" 43; "Ritual components" 35 (every entry only: the house is another entry's); "Hunting trophies"
34; "Airship freight services (cargo, mooring)" 11; "Charcoal" 9; "Potions and elixirs" 8 (every entry only); "Camel wool"
6; "Raw sand" 2; "Glass blanks" 2. AMONG THE HOUSES COUNTED, THE CLASS OF POINT 3 SHOWS ALREADY: the Message network in
the scholarly service (`sage`, 29 producers, alone in 1); the Teleportation circle in "Maritime trade access" (8
producers; a port's word inside "teleportation"); Airship docking in "Fish oil" (1; `dock`); the Black market and the Stable master in "Camel
wool" (`market`, `stable`). These are named here and ruled on point 3's table.

(3) THE LAYERING RATCHET. `tests/build/domainGeneratorsBoundary.test.js` freezes the domain-to-generators imports at 4
files and 5 edges, and reds 2 ("introduces NO new domain-to-generators edge", "the cardinality guard"): the kernel's
import of `exportWritingHouses` is a sixth edge. The test's own words: invert the edge (move the shared leaf down a
layer, or inject the function) rather than widen the baseline. Either (a) the baseline is widened by that one edge,
signed, in a commit of its own; or (b) the gates' tables and the two reads move down to a domain leaf (for example
`src/domain/supply/exportGates.js`) that the writer and the kernel both import, which is a larger change to
`computeActiveChains.js` where the staple's unit 5 also works. Nothing of either is built.
