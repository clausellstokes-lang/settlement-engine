# ACCEPT READ B: the draft PDF, read whole, in two towns (2026-12-04, after the final)

**What the chair asked for (18:22 UTC):** the draft PDF (`draft_brief`) read whole in two of my towns, W3-3 Uaxachuitz (city) and W4-1
Athenaarion (metropolis):
- every section, cover to history;
- each section against the others, and against the owner's page's figures for the same thing.

The bar and instrument are the same as the main read. Only stops are reported, numbered from 5.

**Tree:** `lane/close-2026-12-02` at 9ef2cdc3a.

**Method:**
- **The PDFs:** each town's PDF was rendered by `tools/pdf.render.jsx` (the rows of `plan.json`). I re-rendered both at 18:29 UTC
  (`date -u`), and the text came out byte-identical.
- **How I read:** in reading order (`pdftotext`). Tables were read in the layout text (`pdftotext -layout`).
- **The comparisons:** each figure against the owner's page for the same town, and against production's (master 813e14228) draft PDF for
  the same configuration.
- **Timing:** read 18:29–18:39 UTC.

## Stops

**STOP 5: the PDF says the town feeds itself, and that it cannot.** CONFIRMED; sent between 18:33 and 18:38 UTC.

W3-3, the draft PDF:
- Section 15 (Identity & Daily Life), FOOD BALANCE: "Production and need are in balance. The settlement feeds itself, with nothing
  spare against a bad year."
- Section 01 (Overview): "What the city consumes, it cannot fully produce." It stands beside "FOOD BALANCE Produced 6710 Needed 9582".
- Section 07 (Economics): "The city grows only part of what it eats; the rest comes in from the farms around it and from trade."

The owner's page prints "Production: 6,710 lbs/day + 2,872 imported · Need: 9,582" and never says "feeds itself".

The cause is the level branch of `src/pdf/sections/IdentityDailyLife.jsx:286`. It reads a balance struck after imports (its two sibling
branches say "grown and brought in") and words it as self-sufficiency.

| | Draft PDFs that print the sentence | Towns |
|---|---|---|
| The line | 6 of 10 | W3-1, W3-3, W3-4, W4-1, W4-4, W4-5 |
| Production | 9 of 10 | The same line, beside the same figures |

Each of the line's six towns imports 22–52% of its need; W4-1 imports 31,018 of 60,188 lbs/day. This is S1, not S2.

**STOP 6: "Watch to population" over a figure that is not one.** CONFIRMED; sent between 18:33 and 18:38 UTC.

W3-3, the draft PDF, section 10 (Defense & Security):
- The stat row: "Readiness Fortress · Safety Unsafe · Watch to population 0.4 · Food resilience 63".
- ARMED FORCES: "Professional city watch — Full-time keepers of order, about one for every hundred people in the city."

The 0.4 is safetyProfile's order-keeping strength over criminal strength. It is the same figure that section 01 words as "The criminals
outmatch those who keep order."

This was already ruled:
- `src/pdf/sections/Overview.jsx:570` (the owner's style law of 2026-11-07) says the figure is "not a watch-per-head count, so '0.2
  watch:pop' was machinery AND wrong".
- The Overview was cured. The Defense row was not: `src/pdf/sections/DefenseSecurity.jsx:87` still reads
  `{ label: 'Watch to population', value: smart(d.safetyRatio) }`.
- The owner's page does not print this label, and I found no test that pins it.

| | Draft PDFs with the row |
|---|---|
| The line | 10 of 10 (W4-1: "Watch to population 0.5") |
| Production | 10 of 10, plus the "0.4 watch:pop" Overview line that the line cured |

This is S1, not S2.

## Pairs already ruled, found again

| Ruling | Town | The PDF's lines |
|---|---|---|
| AR-6 | W3-3 | "Internal Security Adequate" over "Internal security: Unsafe. Arrest, trial and gaol all work here." |
| AR-6 | W4-1 | "Internal Security Adequate" over "Internal security: Moderate. …" |
| AR-11 | W3-3 | "has no crisis on its hands this season" beside section 09's "Several merchants have been found murdered this season, and people say the guard is doing nothing about it." |
| AR-11 | W4-1 | The same pair; there the murder line is section 02's WHAT IS URGENT. |
| AR-12 | W3-3 | Section 07's headline "Its people make their living from hardwood beams." beside an income list with no timber (Smuggling Network Revenue first, at 25%). |
| AR-12 | W4-1 | Section 07's headline "Most of what it sells is raw wool." beside "No one trade earns half of what Athenaarion makes" and Wool & Textile Trade at 5%. |
| AR-16 | W3-3 | Section 06's strip "Impaired 0 · Degraded 0 · Vulnerable 0", while section 05 marks 3 chains Impaired and 6 Vulnerable. |
| AR-16 | W4-1 | The same strip, against 4 chains Impaired and 9 Vulnerable. |
| AR-20 | W3-3 | Section 08: "It sends out bread and animal feed." Neither is in section 07's exports; both are only its EXPORT POTENTIAL. |

The AR-11 partner here is not a crisis hook. If the cure reads only hooks, it will not catch these two.

**How the chair ruled (messages of 18:35 and 18:37 UTC):**
- STOP 5 is AR-18 and STOP 6 is AR-22, both cured by PDF-CURE. W4-1 carries both, so each counts there as "again".
- AR-16 and AR-20 come from ACCEPT A's whole-PDF read. I had passed over both strips and the "sends out" line as not stops. Under the
  chair's list they are the ruled pairs found again.

## Sections read

| Section | W3-3 Uaxachuitz (45 pp.) | W4-1 Athenaarion (53 pp.) |
|---|---|---|
| Cover and contents | read whole | read whole |
| 01 Overview | read whole | read whole |
| 02 Tonight | read whole | read whole |
| 03 Current State | read whole | read whole |
| 04 Plot Hooks & Quests | read whole (1) | read whole (1) |
| 05 Services, with the supply-chain cards | read whole | read whole |
| 06 Institutions | read whole | read whole |
| 07 Economics & Trade | read whole | read whole |
| 08 Resources & Production | read whole | read whole |
| 09 Power Structure, with FOR THE DM ONLY | read whole | read whole |
| 10 Defense & Security | read whole | read whole |
| 11 Viability Assessment | read whole | read whole |
| 12 NPC Quick Reference | read whole (1) | read whole (1) |
| 13 Notable NPCs | read whole | read whole |
| 14 Relationships | read whole | read whole |
| 15 Identity & Daily Life | read whole | read whole |
| 17 History & Founding | read whole | read whole |

(1) The hook cards and the quick-reference columns interleave when the text is extracted. I checked every name and every count. I did
not check which number belongs to which card.

Neither draft prints a section 16. The contents page also skips from 15 to 17.

**Counts checked, and matching in both towns:** services by category, institutions by category, supply chains (cards and flows), powers
and their shares, quarrels, hooks by source, historical events, tensions, imports.
