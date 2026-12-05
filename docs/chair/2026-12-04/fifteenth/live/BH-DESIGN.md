# BH: what you can buy, hire and hold in this town (DESIGN, for the owner's ruling)

Seat: LIVE. Written 2026-12-05 06:4x UTC (`date -u`). MEASURE AND PROPOSE ONLY: no source file is
changed on this branch (`lane/hire-design-2026-12-05`, cut from `9d8a1b64`). Nothing is built
before the owner rules. Wordings are PROPOSALS on the owner's veto list.

Measured over 600 births at the defaults (100 per size, the cultures in turn) and 300 at dials
(magic off, religion/criminal/military/economy pushed, 50 per size). Seeds `hire-def-<size>-<n>`;
the counts below read "towns of 100 that would show the row". The scripts are the seat's scratch
and are not committed.

## The mechanism (accepted: at print)

Rows are DERIVED AT PRINT from the town's roster by ONE family table and ONE reader. Nothing is
stored, no birth draw moves, no golden record moves, and a town saved before this unit gains the
rows when it is opened. Same roster, same rows (one line per row, no variant). The family table is
also the one source PDF-CURE's MS-1 reads for "what this town offers"
(`src/domain/display/tradeListDisplay.js :: chainOutputsShown, tradeListsAsPrinted,
exportsAsPrinted`), so the sell rows and the trade lists cannot disagree.

Each row in the table names: its card name and line; the houses that bear it (by the catalogue's
own names, `src/data/institutionalCatalog.js :: INSTITUTION_FAMILIES`); the sizes; the conditions
by reader; and the EXISTING rows it yields to. A new row never prints under a house whose printed
menu already holds a row it yields to (an explicit list per row, not a fuzzy match).

## G. The rows (the proposal of record, the chair's short-row wording of 06:3x)

The card's pattern: a plain noun name, one terse line, the house not repeated in the line.

| # | name | line | bears it | t·c·m of 100 (default) |
|---|---|---|---|---|
| 1 | Mage hire | Contract a mage for a journey or a season. (PROPOSED neutral line, see G-2) | Mages' guild, Mages' district, Academy of magic | 3 · 41 · 100 |
| 2 | Priest hire | A priest to travel with a company. Others keep the rites. | Parish churches (2-5 / 10-30 / 50-100+), Cathedral, Great cathedral | 100 · 100 · 100 |
| 3 | Grove guide hire | A keeper of the grove to lead travellers through wild country. | Elder Grove Council | 15 · 26 · 57 |
| 4 | (rename, G-3) | Locks, ledgers, and quiet entries. For a fee or a share. | Thieves' guild chapter, Thieves' guild (powerful), Underground city | 0 · 23 · 83 |
| 5 | Private contracts | Discreet work on the guild's terms. Costly; nothing in writing. | Assassins' guild (metropolis only) | 0 · 0 · 66 |
| 6 | Pit-fighter hire | A trained fighter as guard or champion. | Colosseum/arena, Gladiatorial school, Fighting pits | 16 · 37 · 94 |
| 7 | Route guide hire | An experienced guide for a party or caravan. | Caravan masters' exchange | 0 · 72 · 0 |
| 8 | Performer hire | A singer or player for the road or a patron's hall. | Bardic college, Multiple theaters | 0 · 47 · 99 |
| 9 | Pilgrim escort | A brother or sister to travel with pilgrims. | Multiple monasteries, Major monasteries (5-10) | 0 · 61 · 98 |
| 10 | Artisan hire | A maker to brew and mend on the road. | Alchemist quarter, Enchanter's shop | 0 · 73 · 96 |
| 11 | Spell scrolls | Written spells, from minor charms to greater workings. | Scroll scribe | 6 · 62 · 92 |
| 12 | Magic items | Finished pieces, and work to order. | Enchanter's shop | 0 · 55 · 94 |
| 13 | Potions and elixirs | Sold from the shelf or brewed to order. | Alchemist shop, Alchemist quarter | 8 · 59 · 4 |
| 14 | Spellcasting | Spells cast for a fee. | Wizard's tower, Mages' guild | 12 · 76 · 0 |
| 15 | Magical identification | Learn what an item does. | Wizard's tower, Enchanter's shop | 9 · 70 · 94 |
| 16 | Illusion shows | Performances with illusion and conjured light. | Theaters, Multiple theaters | 4 · 46 · 99 |
| 17 | Property sales | Buy or lease a house or shop. | Town hall, City administration, Mayor and council, Town council | 100 · 36 · 32 |
| 18a | Land tenancy | Hold fields or a plot from the lord, for rent or service. | Lord's steward, Lord's reeve | thorp 4 · hamlet 10 · village 5 |
| 18b | Land claims | Claim unworked ground by clearing it. First to work it holds it. | Village headman, Village reeve, Village elder, Informal elder consensus, Household elder, Head-of-household consensus | thorp 55 · hamlet 43 · village 51 |
| 18c | Land sales | Buy or rent fields, pasture, or building plots. | the halls of row 17 | 100 · 36 · 32 |
| 19 | Building permits | Permission to build or extend. (PROPOSED: "or open a shop" dropped, G-3) | City administration, Mayor and council (city and up) | 0 · 36 · 32 |

Sizes below a town show no hire or buy row: no bearing house exists there. Fighter: no new row
(the existing "Mercenary hire" at the Free company hall, Mercenary quarter and Garrison serves).
Paladin: no house in the data, left out. Sorcerer, warlock: no house.

### G-1. Where the rows print (surfaces)

- Owner's page, Services tab: rows are grouped by CATEGORY, and each row prints its house on its
  own line beneath it (`src/components/new/serviceComponents.jsx :: ServiceItem`, the provider
  line, through `src/components/primitives/InstitutionLink.jsx` and the label seam).
- Players' page: the same tab and the same row component (`PartyLinkView` → `PublicDossierView`
  → `OutputContainer` with the player view).
- PDF, Institutions chapter: rows print under each house's card
  (`src/pdf/sections/Institutions.jsx :: servicesByDisplayName`).
- PDF, Services chapter: a FLAT list of NAME-ONLY pills grouped by category, no house and no line
  (`src/pdf/sections/Services.jsx`, the pill block and `svcLabel`). Here a row is its name alone,
  so the name must stand on its own and must not collide with another house's row of the same
  name. Every proposed name stands alone except row 4 (G-3).

So no line needs the house or the place: the earlier `{house}`/`{place}` wording falls away.

### G-2. Row 1's line at three houses

"The guild can spare one." is untrue at a Mages' district and an Academy of magic. PROPOSED, one
line for all three: "Contract a mage for a journey or a season." (42 characters.)

### G-3. Clashes with rows that already print (every bearing house's menu read in full,
`src/data/institutionServices.js :: INSTITUTION_SERVICES`)

| new row | existing row, house (birth chance) | finding |
|---|---|---|
| 4 Specialist hire | "Specialist hire: Skilled trades and specialist workers for contract periods." Hireling hall (0.8) | SAME NAME, other meaning; prints as two identical pills in the PDF's flat list. RENAME PROPOSED: "Burglar hire". |
| 4 | "Burglary: Targeted theft of specific items." Thieves' guild (powerful) (0.9) | near: yields there. Prints at the chapter and the Underground city. |
| 5 Private contracts | "Assassination contracts: Discreet elimination of targets." Assassins' guild (1.0, on) | DUPLICATE. The guild already prints its hire in every metropolis that holds it. PROPOSED: drop row 5; the owner's "assassins guild as well" is already met by that row. |
| 6 Pit-fighter hire | "Gladiator hire: Rent trained gladiators." Gladiatorial school (0.9) | near: yields there; prints at the arena and the pits. |
| 13 Potions and elixirs | "Potion brewing" Alchemist shop (1.0, on); "Potion production" Alchemist quarter (0.9) | DUPLICATE at both houses. PROPOSED: drop row 13. |
| 14 Spellcasting | "Spell services: Contracted magical services" Mages' guild (1.0, on) | near: yields there; prints at the Wizard's tower only ("Spell consultation" there is advice, not casting). |
| 15 Magical identification | "Arcane identification" Wizard's tower (1.0, on); "Item identification" Enchanter's shop (0.9) | DUPLICATE at both. PROPOSED: drop row 15. |
| 18b Land claims | "Administrative oversight: ... Allocate strips and common access." Village reeve (1.0, on) | CONTRADICTS: a reeve's village hands out its strips. Yields there: 18b prints in 33 of 100 villages, not 51. |
| 19 Building permits | "Trade licensing: permits for ... new businesses" Mayor and council (0.9); "Permit applications: construction, business, and trade permits" Town hall (1.0) | "open a shop" duplicates trade licensing: line PROPOSED as "Permission to build or extend."; the Town hall already serves a town. |
| 1 Mage hire / 10 Artisan hire / 7 / 8 | "Spell services" (Mages' guild), "Experimental commissions: Hire alchemists" (quarter, 0.5), "Route planning" (exchange), "Performance" (Bardic college) | NEAR BY WORD, DIFFERENT GOOD (a hire who travels against work done at the house). PROPOSED: they print. The chair rules. |

If the three drops stand: 18 rows (9 hire, 4 buy, 5 own).

### G-4. Lengths against the card

Existing lines: longest 112 characters ("Combat instruction", Veteran's Lodge), 90th percentile 77,
median 58 (990 rows, 296 menus). New lines: longest 64 ("Land claims"), shortest 22
("Spellcasting"). Names: existing longest 33; new longest 22 ("Magical identification").

## A–B. The catalogue and the births

Every bearing house above is in `INSTITUTION_FAMILIES`. The redundancy gate is the house's own
scale name (a house that is itself many: a guild, a district, several parishes); a single house
or a village's single priest does not bear a hire (G1 "two houses" was wrong: a village parish
and its resident priest are one parish). Dial set, same order (t·c·m of 50): rows 1 26/40 at
city/metro; 2 50/50/50; 4 13/47; 5 36 metro; 6 3/23/46; 7 40 city; 8 23/50; 9 34/48; 10 36/48;
11 3/25/40; 12 24/39; 16 27/50.

Magic off (60 dial towns): rows 1, 11, 12, 14, 15 bear in 0; the Alchemist houses (row 10: 14,
row 13: 16) and theatres (row 16: 14) survive, so the magic condition is needed and is applied.

Spread at print (hire menus, defaults): distinct menus per 100 towns: village 3, town 30, city 60,
metropolis 8 (53 identical: every metropolis holds every bearing house). The metropolises reading
alike is the owner's choice to make (one line per row this release).

## C. Conditions, each by its existing reader (withheld of 100, defaults)

- Rows 1, 11–16: magic on (`src/domain/facts/magic.js :: magicOf`).
- Row 1: not where the faith hunts magic (`src/domain/facts/heresyStance.js :: heresyStanceOf`,
  "hunted"): 0.
- Row 2: not where the faith is contested. NAMED LIMIT: the data holds no settlement-level reader
  for "the town's own faith is hunted or suppressed"; the nearest is the `religious_conversion`
  stress (`src/data/stressTypes.js`), withholding 1 metropolis. Proposed as the condition; nothing
  invented.
- Fighter (existing Garrison "Mercenary hire"): only while the watch is at strength
  (`src/domain/facts/orderForce.js :: orderForceOf`, pay cut or volunteers): 1 town.
- Every row: not from a house the page marks abandoned
  (`src/domain/display/crisisStoppedRow.js :: rowMarkText`): 0 at birth (it answers after play).
- Row 17: not under siege (`src/domain/facts/siegeMotion.js :: siegeMotionOf`): town 3, city 1,
  metropolis 1.
- Rows 17, 18a, 18c, 19: not while the seat is vacant or the town occupied
  (`src/domain/seat/seatCircumstances.js :: seatCircumstancesOf`, "mandate" and "occupation").
  MEASURED: "mandate" is BROAD (contested legitimacy, legitimacy crisis, a vacant governing row,
  `succession_void`, `politically_fractured`) and answers in thorp 36, hamlet 67, village 84,
  town 22, city 3, metropolis 13. Under it 18a would be withheld in 6 of 10 hamlets and 4 of 5
  villages that hold a steward. The NARROW read (vacant governing row or `succession_void`)
  answers thorp 3, town 3, city 2, metropolis 4, else 0. PROPOSED: the narrow read plus
  "occupation"; it needs one exported read beside `seatCircumstancesOf` (no new fact).
- Row 18b: not under siege or occupied (same readers): thorp 5, hamlet 1, village 4.
- Land short or hemmed in: the data holds NO page reader for it. The map's population ceiling
  (`src/domain/worldPulse/demographicsKernel.js :: densityCeilingOf`) needs the world and prints
  nowhere on the page; the walls (`src/domain/defense/defenseFacts.js :: wallsDimensionOf`) stand
  in thorp 17, hamlet 7, village 4, and walls do not make the ground outside them short; the
  terrain (`src/domain/facts/terrain.js :: terrainClassOf`) has seven kinds and no island. No
  condition is invented.

## D. Classes with no house

Paladin (none). Ranger above a city: the Caravan masters' exchange is in 72 cities and 0
metropolises (a data gap, told as fact). Artificer at a metropolis: the Alchemist quarter is
there in 4, the Enchanter's shop in 94 (row 10 bears through the shop).

## OWN (property, land, permits)

WHO SPEAKS FOR A SMALL PLACE (`INSTITUTION_FAMILIES`, Government shelf; each sits in the
catalogue's one-government group, so a place holds one of them):

| house | thorp | hamlet | village |
|---|---|---|---|
| Household elder | 20 | – | – |
| Head-of-household consensus | 20 | – | – |
| Informal elder consensus | 15 | 19 | 7 |
| Lord's reeve ("a steward appointed by a distant lord") | 4 | – | – |
| Village headman | – | 24 | 8 |
| Lord's steward | – | 10 | 5 |
| Village reeve ("elected from the peasantry", collects the lord's dues) | – | – | 18 |
| Village elder | – | – | 18 |
| none | 41 | 47 | 44 |

STEWARD AND HEADMAN TOGETHER: 0 of 600. The catalogue puts every one of these houses in one
exclusive government group, so a place has a lord's man OR a voice of its own, never both: 18a
alone where the lord's house stands, 18b alone where a local voice does. The data cannot tell
ground the lord does not hold inside a steward's place, and nothing is invented for it.

The lord's man is 18a at every size the record names him: Lord's reeve (thorp), Lord's steward
(hamlet, village). The same catalogue family at a town is "Lord's appointee" (7 towns, all with a
Town hall) and above it "Noble governor" (city 15, metropolis 11). QUESTION for the ruling:
whether 18a follows the family upward and 18c yields to it there.

CITIES WITHOUT A HALL (64 of 100): their government is a Town crier 23, Merchant oligarchy 17,
Guild consortium 17, Noble governor 15, Royal seat 5, City-state government 3, Democratic
assembly 2. PROPOSED: rows 17, 18c and 19 also at the City-state government (it already licenses
trade); nothing at the others (no row of theirs grants land or building).

18a never prints "buy"; 18b prints no price and no seller. Not in this unit: a record of who owns
what. The row is an offer for the game master to run.

## The veil (guarantee)

No row prints on the players' page from a house the shared page does not show, and the players'
page carries no row the share hides. Tested on the players' page with the default share rules and
with every house shown.

## House names on the page

The rows print under the house's label (`src/domain/display/institutionDisplayName.js ::
institutionHouseLabel`). The stored names are the same in every culture; the label is setting
neutral for the parish houses ("Houses of worship") and the great cathedral ("Grand temple").
"Cathedral" prints "Cathedral" in every culture: the seam's map holds no entry for it. One map
entry in the label seam cures it for every row under it; it is outside BH and is told here.

## I. Build plan (one commit each, each leavable)

Cut from PDF-CURE's tip after MS-1 lands. Each commit: a test red first, a mutant actually run,
then the measure.

1. The family table and the one reader (`townOffersOf`), with the yields-to lists; MS-1's three
   functions read it. Red: a town that holds a Scroll scribe offers no scrolls. Mutant: drop the
   scale gate.
2. BUY rows (11, 12, 14, 16, and 13 and 15 if kept). Measure: HEADLINES' harness, 245 to 0 with
   MS-1.
3. HIRE and OWN rows (1–4, 6–10; 17, 18a, 18b, 18c, 19).
4. The conditions, each by its reader above.
5. The players' page and the veil; the PDF's two chapters and the search results read the same
   merged list.

## J. Sizes (ESTIMATE, measured at build)

The table about 3 KB and the reader about 4 KB of source; both load with the Services tab's lazy
chunk and the PDF chunk (about 2–3 KB gzip together). No new dependency.

## Files the build expects to touch (PDF-CURE stays off them)

- NEW `src/data/townOffers.js` (the family table), NEW `src/domain/display/townOffers.js` (the reader)
- `src/domain/display/tradeListDisplay.js` (MS-1's functions read the reader, after MS-1 lands)
- `src/components/new/tabs/ServicesTab.jsx`, `src/components/dossier/DossierSearchResults.jsx`
- `src/pdf/sections/Services.jsx`, `src/pdf/sections/Institutions.jsx`, `src/pdf/lib/viewModelBodySlices.js`
- `src/domain/display/galleryVeil.js` (only if the players' page needs the rows through the share's projection)
- `src/domain/seat/seatCircumstances.js` (only if the narrow seat read is ruled)
- tests under `tests/domain/display/`, `tests/ui/`, `tests/pdf/`; `scripts/mutation-coverage-manifest.json`
