# TOWN WEIGHT 1, (W0): what the simulator does today to power and income

Measured on `lane/town-weight-2026-12-18` at `6a69553748aaf114db7a1b3745195acfa27b1fc9` (AMEND 1's tip), 19:20 to
19:31 UTC on 2026-12-18. Reading only: no file under `src/` changes.

Commands: `node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w0-measure.mjs <out.json>` (about 15 seconds),
then `node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w0-summary.cjs <out.json>`. Six towns, fixed seeds
`town-weight-w0-0` to `-5`: hamlet/forest/road, village/hills/road, village/plains/river, town/plains/road,
city/coastal/port, metropolis/riverside/road. Each town forged twice and equal both times.

## Table one: how each share is made today

| Figure | File and function | What an institution does in it |
|---|---|---|
| Power figures, before shares | `src/generators/power/rulingStructure.js :: generatePowerStructure` | each base power's raw figure is a fixed base (government 30 to 35, merchants 25, military 23, religion 22, nobles 22, crafts 17, crime 12, arcane 14) times the matching PRIORITY SLIDER as moved by `src/generators/priorityHelpers.js :: getInstFlags`. An institution enters ONLY AS A PRESENCE FLAG: a market, a church, a garrison, a military house, a criminal house, a noble house, a royal seat, a magic source (`getInstitutionNames`). One market or five, a village's market or a metropolis's: the same flag |
| Who governs | `rulingStructure.js`, `governanceLabelMap` | a NAMED ROW: the first institution whose name holds a governance key ("town council", "lord's steward", "village reeve") names the government. A forced one replaces it |
| Crisis powers | `power/stressFactions.js :: applyStressEventFactions` | none: a crisis adds its own power (under siege a "War Council") |
| Shares to 100 | `power/normalizeAndAnnotateFactions.js` (rounded), then `power/renormalizeFactionPower.js` (largest remainder) after the neighbour's powers | none |
| Income lines | `src/generators/economy/economicState.js :: generateEconomicState`, stage "incomeBuild" | a NAMED ROW: each line is pushed with a FIXED percentage when an institution whose name holds its key stands ("banking district" 22, "daily market" 35, "guild" 18, a courthouse 10, ...), then shared to 100 (`shareIncomeRows`). The percentage never reads the institution's size |
| Trade dependencies | `economicState.js`, from `src/data/economicData.js :: TRADE_DEPENDENCY_NEEDS` | a NAMED ROW: an institution on that list whose good the town lacks gets a line, "vulnerable", or "critical" under siege or isolation. NO power share and NO income line reads it |
| Prosperity | `economy/prosperity.js` | through the same flags and the economy slider; no size |

## Table two: what each change does today (one change, same seed)

| Change | Cases | Powers moved | Income moved | Prosperity |
|---|---|---|---|---|
| forced 1 size too big | 40 | 7 (a market, church or governance key switched a flag or the government) | 17, each a new line at its fixed share | 0 |
| forced 2 sizes too big | 32 | 3 | 11 | 0 |
| forced 3 sizes too big | 24 | 2 | 5 | 0 |
| forced too small (city, metropolis, town) | 18 | 5 (a governance key: "Lord's steward" makes a "Feudal Stewardship") | 3 | 0 |
| siege, against no crisis | 6 | 6 of 6: a War Council of 12 to 37 added; merchants and crafts fall to 5; military and religion rise | 5 of 6: every line STAYS; a shadow or black market line of 11 to 33 is added | 6 of 6 fall to "Struggling" |
| road closed (`isolated`) | 6 | 6 of 6, but the roster itself is forged again (2 to 22 institutions out) | market taxes vanish; rents and fees remain | 5 of 6 fall |
| a traded good not supplied | 6 | 0 | 0 | 0; only the dependency line ("vulnerable", "critical") |

Plainly: TODAY SIZE WEIGHS NOTHING. A metropolis's banking district in a village adds the same 22 a village bank would;
the village's powers do not move. A siege holds the roster (0 institutions in or out in all six towns) and no
institution stops: its lines stay. A missing good writes a line and moves no figure.

## Institutions marked as needing a traded good

65 of the catalogue's 282 names (`TRADE_DEPENDENCY_NEEDS`). A FINDING AGAINST Z-9 point 8: markets and taverns ARE
marked (Periodic, Weekly, Daily and District markets, Market square, Multiple market squares, Alehouse, Ale house,
Taverns (5-20), Inns and taverns (district), Money changers, Caravan masters' exchange, International trade center),
needing grain or "trade access". The inns, the fairs and the houses of games are not.

## Proposed: institutions that live on people passing through and carry no mark

| Reason | Catalogue names |
|---|---|
| lodging and feeding travellers | Wayside inn; Travelers' inn; Inn (multiple); Coaching inn; Caravanserai; Waystation |
| serving carriers and their beasts | Caravaneer's post; Pack animal trader; Stable yard; Stable master; Stable district; Carriers' hiring hall; Carriers' guild; Post relay station; Barge and river transport company |
| a crossing that takes tolls | River ferry; Toll bridge |
| trade that comes for the day | Annual fair; Major annual fairs; Auction house |
| visitors who come to spend | Gambling den; Gambling halls; Gambling district; Brothel; Brothel (red light district); Traveling performers; Fighting pits; Colosseum/arena |

Left out and named: the two slave market rows (ids `slave_market`, `slave_market_district`), which live on traders
too, for the chair to rule; the black markets, which live on smuggling and are criminal houses.

## What an institution of the town's own size that is not working does today

Nothing. Under siege every income line stays and only the shares around it move; a dependency's line says "Operating
at minimal capacity or shut down" and no figure follows it. The owner's "all institutions" is not true of any
institution today.
