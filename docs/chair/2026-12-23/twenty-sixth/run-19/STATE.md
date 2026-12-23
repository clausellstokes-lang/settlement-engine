# RUN 19: STATE (2026-12-23)

Lane: lane/run-19-2026-12-23, cut from lane/forge-stands-2026-12-23 at f86e58faee.

## REPORT

- In work. 39 files, 72 red cases read; the findings below stand first.

## FINDINGS

1. CURED ON THE PAGE. The price list did not know the label "Salt slabs" (a west African place's merchants, by d4c98b156a). Written by
   src/generators/demandProfile.js, west_african. Classed in src/domain/display/priceListNames.js as "Mineral salts" is.
2. NOT CURED (a forge writes it). r2r-village-3: the resource card files "medicinal herbs" as Partial, though the village has no apothecary,
   no alchemist and no healer: its Midwife alone carries the filing, by the tag "healing". A midwife prepares no herbs for sale.
   Written by src/generators/resourceGenerator.js, evaluateInstitutions (institutionSupportsChain counts any house with the chain's tag).
   The same is so of 3 of the first 110 r2r villages (3, 66, 109). The older note in tests/domain/facts/apothecaryWorksTheHerbs.test.js names the
   Healer's twin of it. Smallest cure: the healing tag alone supports no chain whose raw good is herbs; it moves forged letters, so it is the chair's.

## FOR THE CHAIR

1. tests/domain/dossier/backingBaseYardstick.test.js stays red. The bar: with the base the ledger stands no farther than without it, for every crisis.
   crisis:succession_void reads 41.50 with, 40.70 without, over the test's 18 towns (3 a size). Nothing was moved.
   Measured further on the same family, 40 a size (240 towns): with 39.4, without 41.1, so the base does stand closer; the 18 are too few to say it.
   By size with / without: thorp 35.90 / 47.12, hamlet 42.57 / 49.08, village 45.41 / 36.54, town 38.32 / 37.95, city 37.15 / 39.13,
   metropolis 37.72 / 37.07. The village is the size that goes against. A ruling is asked: a larger sample for the crises, or a look at the village.
2. tests/domain/crisisRenameCascade.test.js, one case, stays red. soak1k-26 is ruled by a "Lord of the Manor" beside a power named "Manor". The power
   renamed, the government keeps its own name, as GOVERNMENT ONE 8 rules (src/domain/seat/governmentNameAside.js). The site is right; the case's walk takes
   the government's name for a stale one. It already leaves out a power whose name stands inside another power's or a house's. Asked: may the walk
   leave the government's own name out too, with a line that asserts that name unchanged? That makes the case ask less, so it is not done here.
