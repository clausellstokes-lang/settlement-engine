# AR-21 — every head of `src/pdf/lib/headlines.js`: its claim, its input, the reader of the body under it

Read at the five cures' tip (AR-23, 4723032c3a). Each row is one claim a head can print. "Same input" means the head and
the section print from the same slice field, so they agree by construction; the standing test
(`tests/pdf/headlinesStanding.walker.test.js`, 616 births) still holds the claim to the section. Counts are of the 616.

| head (chapter) | variant / clause | claim | input the head reads | reader of the body under it | arm | denials |
|---|---|---|---|---|---|---|
| overviewHeadline (01) | lead | the prosperity label | `o.prosperity` | Overview's prosperity (same input) | — | 0 by construction |
| | place | name, tier, population | `identity` | the cover / identity strip (same input) | — | 0 |
| | OVERVIEW_HEADLINES traveller / local / official / newcomer + CRISIS_SEEN noun and seen-clause | a crisis is in force, and what is seen | `o.stress[].label` → CRISIS_SEEN | Overview crisis cards (`o.stress`) | crisis named ⇔ card | 0 |
| | calm clause (AR-11) | no crisis this season | — (withheld) | Plot Hooks list; Tonight "What is urgent" | never | 0 |
| | tail | "It may not survive as it stands." | `o.viability === false` (economicViability.viable) | chapter 11 VERDICT (`vm.viability.summary` token) | ⇒ NOT VIABLE | 0 |
| powerHeadline (09) | "X (gov) governs" / "X holds the seat, but more weight lies with Y" / "Gov rule" | who holds the seat | `factions.find(isGoverning) || factions[0]` | Power faction cards (isGoverning) | named ⇒ the seat's card | 0 |
| | "but more weight lies with Y" | Y outweighs the seat | faction `power` | faction cards | ⇒ Y.power > seat | 0 |
| | ", with Y pressing close behind" | Y near, not over, the seat | `power ≥ 0.7 × seat` (its own threshold) | faction cards | ⇒ Y.power ≤ seat | 0 |
| | ", with N other powers competing" | a count | `factions.length − 1` | faction cards | count | 0 |
| economicsHeadline (07) | lead | the prosperity label | `eco.prosperity` | Prosperity tile (same input) | — | 0 |
| | ECONOMICS_HEADLINES ×4 (AR-12) | the top export | `exportsShown[0]` | TRADE FLOWS EXPORTS (`tradeListsAsPrinted`) | = EXPORTS[0], no share | 0 |
| | food: "grows less/more food than it eats", "imports make up {nearly all/most/about half/some} of the gap", "nothing comes in" | the food balance and the share imports close | `eco.foodBalance` (raw ratio, its own four cut points) | FOOD SECURITY row (`foodBlockShown`: the tab's food row, a rounded %) | agrees with the row | **1** |
| defenseHeadline (10) | lead | readiness label | `def.readiness.label` | Readiness tile (same input) | — | 0 |
| | "a/an W, …" / "no walls; …" | the enclosure | `institutions.walls[0]` | ARMED FORCES & FORTIFICATIONS, fortifications group (`deriveArmedForces`) | named ∈ / none | 0 |
| | "held by the F" / "the F is all that stands guard" / "and no one trained to hold it" / "no walls and no organized force" | the force, and that it is the only one | first of garrison, watch, militia, mercenary, charter in `institutions` | standing / contracted / charter groups | named ∈, "all" = only one, "none" = none | **20** |
| | " It leans on magic to hold." (AR-23) | the defence leans on magic | `magicDependency` + Arcane Support row | SUPPORTING CAPABILITIES Arcane Support | ⇒ Present | 0 |
| servicesHeadline (06 Institutions) | "N institutions: a, b and c." (≤ 8) / "N institutions; the largest groups are …" | count, the houses, the two largest groups | `services.detailed` | Institutions chapter (same list) | count | 0 |
| resourcesHeadline (08) | "Export potential: X and Y" (AR-20) | goods with export potential | `exportPotential` (first two rows) | EXPORT POTENTIAL list | ∈ list; never "sends out" | 0 |
| | "The nearby X is/are used up" / "N nearby resources are used up: …" | the used-up grounds | `nearbyDepleted` | the depleted list (same input) | count | 0 |
| viabilityHeadline (11) | "Not viable. <first critical issue>. N more problems…" / "Not viable: it cannot last as it stands." | the band and the first issue | verdict token; `criticalIssues` | VERDICT; critical issues (same list) | band | 0 |
| | "Viable, but it cannot feed itself: {share} of the food it lacks comes in by {channel}." / "…nothing comes in…; it lives on its stores." | strained, the share and the channel | token + `metrics.foodBalance` | VERDICT line | band | 0 |
| | "Viable, as long as the N trade route(s) it depends on stay(s) open." | dependent, on N routes | token + `metrics.dependencyCount` | VERDICT line; Trade tile | band; ⇒ the town has trade routes | **6** |
| | "Viable: <verdict's first clause>." / "Viable." (AR-19) | self-sufficient, in the verdict's words | the verdict line | VERDICT line | band | 0 |
| historyHeadline (17) | "Founded A years ago, with N events on record and M tensions still unresolved." | age and two counts | `history.age/events/tensions` | Historical events · N, Live tensions · N (same lists) | counts | 0 |
| npcsHeadline (13) | NPCS_HEADLINES official / newcomer; "One person worth knowing: X." | count; who comes first | `npcs.all`, `npcs.sorted[0]` | Notable NPCs (`sorted`) | count; first named | 0 |
| hooksHeadline (04) | "N hooks to pull, all of them belonging to G." / "…; most of them belong to G (n)." / "…; the largest group belongs to G (n)." | count; the largest group | `hooks.all` by `plotHookSourcePage` | Plot Hooks groups (`plotHookPrintGroups`, text-only cards) | counts | 0 |
| relationshipsHeadline (14) | "Ties to N neighbouring places." (the call passes neighbours only, so "ties among its own people" never prints) | a count | `neighbours` | NEIGHBOURS list (same input) | count | 0 |
| overviewTone / powerTone / economicsTone / defenseTone / viabilityTone | (colour, no words) | — | — | — | not held | — |

## THE THREE RED ARMS (unruled; nothing cured)

1. **economics · food share words (1 PDF).** `hl-1204-city-arabic-4` Wadifort: "imports make up most of the gap" beside the
   FOOD SECURITY row's 90% covered: the head bands the raw ratio (89.6%), the row prints it rounded. The head keeps its own
   cut points over a second reading of the figure.
2. **defense · the force (20 PDFs).** "no walls; the F is all that stands guard" where the printed groups hold more than one
   force (e.g. Silberthal: "the barracks is all" beside barracks, town watch, adventurers' charter hall; Dagbø: "the village
   watch is all" beside citizen militia and village watch). VETO-LIST #1324 named the barracks form (5 of 5) at the close.
3. **viability · the dependent line in an isolated town (6 PDFs).** "Viable, as long as the N trade routes it depends on
   stay open." where the town's Trade tile says isolated (e.g. Skaldhammer, Dobroka, Hupu, Erdenkhurel). VETO-LIST #1324
   named this ("false in at least the 6 isolated towns").
