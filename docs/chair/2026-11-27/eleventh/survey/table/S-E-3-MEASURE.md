# S-E-3: EVERY PRINTED SIDE TRUE ON THE FINAL RECORD (measure only; SURVEY-TABLE, 2026-11-28, tip 436129b01)

The chair's ruling of 19:55 UTC (reader SURVEY-1's finding 6 and the reader's PROPERTY): measure (ii) on all 1,800.

**METHOD.**
- **The pages.** The census's own renderer, copied as `tools/se3.census.jsx.txt` and run by `tools/se3-run.mjs.txt` over
  `tools/se3-plan.json`. Each of the 1,800 births of C and V is re-born on 436129b01, stamped, and rendered through the real
  OutputContainer. The ledger notes from the birth, the stamp and the owner render are all kept, with each note's text,
  exactly as the page clash census does.
- **What is checked.** Every PRINTED note, meaning one with a fixed fragment of its text on the page, has its declared atoms
  (`poolDeclares` plus `atoms`) answered on the FINAL record. The answer comes from `deskFactsOf(record)` through
  `declarationAdmits`, with the note's own `crisisScoped`, as the kernel reads them.
- **One exclusion.** Atoms that need a context (an NPC, a pair) cannot be answered from the record alone. They are left out,
  and the 1,725 notes that carry one are counted.

**RESULT.**
- 1,800 pages; 3,455,938 printed notes.
- **55 notes refused on the final record**, all 55 confirmed printed, on **50 pages (C 3, V 47)**.
- Every one was drawn AT BIRTH.
- **`safetyProfile:SAFETY_LINE_SIBLINGS`: 0.** The reader's 13 (`no prosperity: ≤ comfortable`, drawn at birth while the rung
  is unknown) are cured by S-D U1 (7cf78d72f). Those lines now declare the Economic Survival band's atoms, which the final
  record answers the same way.

| notes | pages | pool (as noted) | refused atom(s) | example |
|---|---|---|---|---|
| 16 | 16 | `institutionDescVariants:metropolis\|Economy\|Customs house` | `no institution: docks` | V dp-metropolis-101: "Levies charged on all trade in and out by road…" (S-E-2's 16 V pages: FINAL's floor cure) |
| 12 | 12 | `institutionDescVariants:metropolis\|Economy\|Charcoal burner` | `no terrain: forest` | V dp-metropolis-103: "…whenever wood can be had…" |
| 8 | 8 | `institutionDescVariants:city\|Economy\|Charcoal burner` | `no terrain: forest` | V dp-city-101 |
| 4 | 4 | `institutionDescVariants:town\|Economy\|Charcoal burner` | `no terrain: forest` | V dp-town-141 |
| 1 + 1 | 1 + 1 | `…:hamlet\|…\|Charcoal burner`, `…:village\|…\|Charcoal burner` | `no terrain: forest` | V dp-hamlet-12, V dp-village-121 |
| 8 | 4 | `stressTypes:STRESS_TYPE_SIBLINGS` | `institution: temple` | C dp-hamlet-58: "The contested religious authority has left a gap in the institutions that depended on it…" |
| 2 | 2 | `historyData:HISTORICAL_EVENTS_DATA.plotHooks:guild_conflict` | `guild` | C dp-hamlet-26: "Someone is sabotaging both guilds…" (S-E-4's town) |
| 1 | 1 | `historyData:HISTORY_DESC_SIBLINGS` | `guild` | V dp-hamlet-84 |
| 1 + 1 | 1 + 1 | `npcData:NPC_FACTION_LOYALTY` | `no route: isolated`; `population: ≥ middling` | V dp-metropolis-127, V dp-town-107 |

Every row is in `S-E-3-REFUSED.tsv` (page, pool, line, where drawn, refused atoms, printed, text).

**READING (for the chair's ruling of the cure; nothing built).**
- **The house descriptions are 42 of the 55** (16 Customs house, 26 Charcoal burner). A birth draw's declaration is refused
  by the final record: the record lost the docks or the forest after the description was drawn. They are FINAL's (S-A-1 and
  S-E-2: a reader's description re-answered on the floor). The owner's page here still prints the birth's description.
- **The guild hook and the guild history line, 3 of the 55,** are the census's own `guild` row (3 pages).
- **Left:** the stress line (8 notes on 4 C/V pages) and two NPC loyalty hooks.
- **A census row at its measure, which may only fall,** would bank 55 notes on 50 pages.
