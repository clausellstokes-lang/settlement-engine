# ACCEPT READ A: the re-read at JOIN-1, and the city's PDF whole

Reader: ACCEPT READ A, for the fifteenth chair, on 2026-12-05 (all hours from `date -u`).
Tree: `lane/close-2026-12-02` at 240f365c617db3409f5f9410dc96c403e3d43db4 (JOIN-1), in a detached worktree with
`node_modules` shared with the read tree; `package.json` and `package-lock.json` are unchanged since 9ef2cdc3a.
Production: `master` 813e14228. The tools are the same as in [FINAL-ACCEPT-A.md](FINAL-ACCEPT-A.md), with imports
pointed at the JOIN-1 tree. The PDF exporter (`src/utils/generateSettlementPDF.js`) is unchanged since 9ef2cdc3a, so the
PDF props stand.

Renders, 00:57 to 01:00 UTC, every exit 0:
- the ten towns, each on three surfaces (owner's page, players' page, draft PDF);
- W3-3 Uaxachuitz's PDF and owner's page;
- production's PDF for W3-3.

The city's birth uses ACCEPT B's own plan row (`plan-city.json` holds its birth config whole). At 9ef2cdc3a it gave
ACCEPT B's fingerprint, f1fcb26986f58f14, and at JOIN-1 it gives the same.

**No draw moved.** A record diff against 9ef2cdc3a (`tools/recdiff.mjs`) finds differences only where the cures were
aimed:
- the mentor ties' description, tension and variant;
- Novoichi's one faction description;
- Caercombe's safety sentence and its two public-prose blocks.

The city's record is unchanged.

## One row per earlier stop

| Stop | Status at JOIN-1 | As printed now (town, surface, page) |
|---|---|---|
| 1 | CURED | the players' page's seat lines agree (quoted to the chair by message only) |
| 2 | CURED | Ribatkala PDF p.5: Resilience risks "Few powers: rule is concentrated", "Poverty leaves little buffer"; no "Single-export dependency"; EXPORTS "None significant" |
| 3 | CURED | Caercombe, owner's and players' Defense: "Crime exists but is well-managed. … organized crime has found no foothold." beside "Caercombe has a wall but no proper gate in it: … the wall slows trouble more than it stops it." |
| 4 | CURED | all ten PDFs: "Internal Security Weak" over "Safety: Moderate. Cases are heard here, …" (Novoichi p.20) |
| 5 | CURED in 2 of 3; NOT CURED in Yekebalik | Caercombe and Quirigtlan: "A long crisis would empty the reserves." Yekebalik PDF p.18: "Money is already short; a long crisis would empty the reserves." beside p.7 "Comfortable prosperity cushions shocks" and the cover's "Comfortable". Production prints "Chronic underfunding limits emergency response. …" |
| 6 | CURED | Amarpeth PDF p.5: Volatility prints only "RISKS • 3 quarrels between powers" |
| 7 | CURED | "Comfortable. Amarpeth, a town of 1,059." (also Kitatang, Lipotsy, Kashikund) |
| 8 | CURED | "Prosperous. Its top export is healing waters; it grows more food than it eats." In all nine towns that have one, the head's top export is the cover's. |
| 9 | CURED as ruled | Novoichi, owner's and players' Power: the card now reads "They govern through the Arcane Council, and what it orders is their order. …". "Seat held by: Arcane Orders holds the governing seat." still stands beside "The seat: Angela Smirnov, the wizard and Archmage of the Council": this is the council's-first-seat observation. |
| 10 | CURED | Novoichi PDF p.8: "05 Services 32 buyable across 8 categories"; "Fired brick (Abandoned: a failed venture.)" |
| 11 | CURED | Lipotsy, all three surfaces: "Care for the sick is short here, and people know better than to fall ill." (H4) beside "Medical Readiness: Clergy care" |
| 12 | CURED | all ten PDFs: "Total Categories / 24 6" |
| 13 | CURED | Novoichi p.21: "Viable: Novoichi gets through the year."; p.28: "What is grown here and brought in meets what people eat each day, with nothing spare against a bad year." |
| 14 | CURED | Novoichi p.16: "Export potential: pig iron and iron bars." |
| 15 | CHANGED BUT STILL WRONG | Novoichi p.17: "They are the ones who sit in the Arcane Council" is withheld, but "Mages govern, and their magic is their claim to rule." still stands over p.18's ruling three: the wizard, the granary keeper, the master butcher |
| 16 | CHANGED BUT STILL WRONG | Novoichi p.9: "Stone & Construction / NEED Raw Materials & Fuel / Stone quarry » Brickmaker (Abandoned: a failed venture.)" (no export, no outputs). p.13 still prints "A visitor at Novoichi may find a workshop ready to work and waiting on goods that no trade in the place makes." |
| 17 | named limit, not worse | Novoichi p.8: "Magical services 1 option" |
| 18 | CURED | Kitatang p.29: "Magical help is hard to come by here, however much it is wanted." beside p.21 "No arcane practitioners on the rolls." |
| 19 | CURED | 15 mentor ties in 7 towns are now written elder first, e.g. Kitatang p.26 "Tianhao Kimura vouched for Il Huang when nobody else would." None of the 30 ties now puts the younger person in the mentor's part (`tools/mentor-ages.mjs` and the record diff). |
| 20 | CURED | Palaiopetra p.24: "Lightly defended: town walls, held by the town watch." The clause stays only where Arcane Support is Present. |
| AR-25 | CURED | Palaiopetra p.29: "… bringing mountain timber in for the work at the docks."; no raw key on any of the 30 surfaces |

Every line that changed from 9ef2cdc3a was read, on all 30 surfaces (PDF, owner's page and players' page in ten towns;
the session cards are unchanged). No new S1 or S2 came from the cures.

## The city, W3-3 Uaxachuitz: the draft PDF read whole (45 pages)

The PDF was checked against itself, against the owner's page for the cited facts, and against production.

| Stop | Finding | Production |
|---|---|---|
| 21, PRE-EXISTING | p.6 "3 vulnerable supply chains", against six chains marked "Vulnerable" on pp.11–13. The count reads depleted or substitute chains (`deriveSystemState.js:337`). Also Lipotsy 3 against 8, Amarpeth 3 against 7, Palaiopetra 6 against 2 plus 6 impaired. | "3 vulnerable supply chains" over 7 |
| 22, new | p.27 "WHO ANSWERS TO WHOM": each criminal network's leader handles the other's assets, against The Black Circle's own card, "A rival criminal network … contests them with the established one". The owner's page prints the same tree. | no such tree |

Against production, the city is not worse:
- raw keys: none here (production prints one);
- overprinted cards at the foot of a page: 44 word pairs here, 66 in production;
- church words: fewer than production. The Houses of worship card is tagged "Church", "Every parish served" (p.13), and "Separate courts … for the church" (p.18).

## Not checked

- The players' pages beyond their changed lines and the stop lines.
- The owner's pages beyond their changed lines, the stop lines and the cited facts.
- The city's players' page, and production's owner's page for the city.
- The other nine of ACCEPT B's towns.
- Canon-only PDF variants.
- Any device. The PDF was read as text, plus page images where layout mattered.
- Any gate or test (red by design at this sha).
- JOIN-2's relationship lines, which wait for their sha.
