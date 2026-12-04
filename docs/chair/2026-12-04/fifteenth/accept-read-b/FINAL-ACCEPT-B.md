# ACCEPT READ B, FINAL: 4 STOPS in 10 towns on 9ef2cdc3a (18:12 UTC on 2026-12-04, `date -u`)

**Seat:** ACCEPT READ B, an independent reader for the fifteenth chair. It built nothing and changed no source or test.
**Tree read:** `lane/close-2026-12-02` at 9ef2cdc3a6aed8da40f7a829ccfc0c6bb493cd8b (checked). **Production:** `master` at
813e14228b4279187b633cdcd9a5db2d14409b80, in a worktree outside the repository.
**The bar:** CUT-1, nothing else. S1 is a page that contradicts itself (the players' page against itself, the PDF against the page, a
setting broken); S2 is a page worse than production's. Everything else is queued.

**The ten towns** (`plan.json` holds each full configuration and its seed):
- **Window 3:** a city, culture **Mesoamerican**, chosen as the furthest from the default's English and Christian-European
  vocabulary in every domain the culture control promises (civic life, worship, exchange, defence). It is also the culture whose
  worship and titles leaked in the pilot's city D, so it tests 127's cure directly. Magic is **off** (`magicExists: false`,
  `priorityMagic: 0`, the magic control's own patch); every other control is at its default.
- **Window 4:** a **metropolis** (the top tier), every control at its default. The births drew Greek, Slavic, Arabic, Arabic and
  Steppe.

The births follow the store's default Random slider mode, so priorities are rolled per seed (see `tools/README.md`).

## The table

| Town (plan row) | Tier, pop. | Owner's lines read / printed | Stops | Queued finds |
|---|---|---|---|---|
| Quirigpan (W3-1) | city 5,400 | ~660 / 1,708 | 1 (STOP 1) | 9 |
| Kulubatl (W3-2) | city 2,223 | ~600 / 1,287 | 1 (STOP 4) | 8 |
| Uaxachuitz (W3-3) | city 4,791 | ~540 / 2,195 | 0 | 8 |
| Becanha (W3-4) | city 9,394 | ~600 / 2,698 | 2 (STOPS 2, 3) | 9 |
| Uaymhuacan (W3-5) | city 3,193 | ~520 / 2,017 | 1 (STOP 2) | 8 |
| Athenaarion (W4-1) | metropolis 30,094 | ~610 / 2,905 | 0 | 6 |
| Stredno (W4-2) | metropolis 38,031 | ~610 / 2,973 | 0 | 6 |
| Bab-al-serai (W4-3) | metropolis 20,467 | ~620 / 3,292 | 0 | 6 |
| Al-mahal (W4-4) | metropolis 30,184 | ~620 / 3,102 | 0 | 7 |
| Temürabad (W4-5) | metropolis 26,012 | ~620 / 3,228 | 0 | 6 |

"Read" counts the following, each read line by line:
- the Summary group whole (Overview, Foundations, Plot Hooks, and Crisis where there is one);
- the first 20 lines of every other tab;
- the first 20 entries of the people and relationship lists;
- every line the machine flagged.

The session card (96–106 lines) was read whole in every town. STOP 2 is one stop in two towns.

## The stops (each CONFIRMED by a re-render: byte-identical; each sent to the chair at once)

**STOP 1. S1: the players' page against itself. W3-1 Quirigpan.** Surface: the players' page (party link, default veil).
- Summary › Foundations: "Criminal opportunity — Contained".
- Systems › Defense › Criminal Architecture & Public Order: "Unsafe" / "Crime here is common, and nobody pretends otherwise. The garrison
  cannot keep up with it, or has stopped trying." The landing also prints "Safety — Unsafe".

The grade is re-derived at view from the veiled record, while the public-order text is the stored one. This is the pilot's SIZING (d)
"residue", left there as an owner's design question; it was never ruled. The chair's V-BAR (2): "no grade contradicting the page".
Production prints the same pair for this configuration, and for W3-3. The owner's page is coherent ("Elevated").

**STOP 2. S1: a chosen culture broken (another culture's worship printed as the town's own). W3-4 Becanha, W3-5 Uaymhuacan.**
- Owner's page World › Faith, and the draft PDF (W3-4): "The church in Becanha hunts heresy openly: anyone suspected of working magic
  against the faith is denounced from the pulpit and handed to the authorities."
- The draft PDF's section heading (W3-4, W3-5): "The church and the town's other powers"
  (`src/pdf/primitives/StateProse.jsx`, key `faith.templeGround`).

Both are display text, which ruling 127-2 Q1 put in scope now ("church" is not generic English). Neither is in TABLE-127 or in arm B's
allowances (`tests/components/cultureTrueGrid.shared.mjs`). The pool `DS-FTH-4` in `src/data/dossierStateProse/warFaith.generated.js` holds
8 such variants of 182 (church, pulpit, crusaders). This is the same class as the 'overview-cathedral' omission, which the chair named
under 127c.

**STOP 3. S1: two statements that cannot both stand. W3-4 Becanha.** Owner's page.
- The landing's headline (repeated on the History tab and the players' page): "There is a wariness in how people here speak of doctrine.
  The Heresy Trials made it dangerous to be too certain out loud, and the habit of caution has outlived the danger that taught it".
- World › Faith (and the PDF): "The church in Becanha hunts heresy openly: … denounced from the pulpit and handed to the authorities."

The danger is past, and it is present. A reading: one could hold that the trials and the magic hunt are different dangers. I judge that a
table reads them as one. Sources: `generators/narrativeText.js` (the religious "wariness" row, colour, no excludes) and `DS-FTH-4`
(`heresySuppression: hunted`). No pin decides it.

**STOP 4. S1: the PDF against itself. W3-2 Kulubatl.** Surface: the draft PDF (the DM's default export).
- 01 Overview: "Comfortable. Kulubatl, a city of 2,223, has no crisis on its hands this season."
- 02 Tonight › Hooks, and Plot Hooks › Outlook: "Survival Crisis" / "The settlement grows less food than it eats, and a merchant has
  offered…" / "Survival Crisis   High".

The hook's category comes from `generators/economy/foodBalance.js`. This is the pilot's finding B1 (CONFIRMED on 2026-11-30); I found no
ruling. Production prints neither line for this configuration.

## Named residues: not stops (the ruling named)

- **"church" in stored prose, parish, ecclesiastical, parishioner, "Every parish served"**: in all ten towns (owner's page, players'
  page, PDF). Examples:
  - "Church institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical." (Mesoamerican W3-1, W3-5)
  - "The church is demanding veto power over council appointments." (Arabic W4-3: the landing and the session card's "What is urgent")

  These are TABLE-127 rows C3, B5–B8 and the governance narrative, sent to **127c** by ruling 127-2 Q1/Q2. The grid's allowances name most
  of them by source.
- **"Lord Burgomaster" as the seat's title** in 2 of the 5 Mesoamerican cities (W3-2, W3-4; "Moon Chi, the innkeeper and Lord
  Burgomaster"): TABLE-127 E1, **127b / U12**, ruling 127-1 item 2.
- **The Overview desk's cathedral**: "A cathedral dominates the skyline", "The metropolis keeps a cathedral, a bishop's church…", in 4
  of 5 metropolises (Greek, Slavic, Arabic, Arabic, Steppe). This is the allowance 'overview-cathedral' (127c). Beside it, the session card
  calls the same building "the grand temple" (127's B3 at display).
- **Abbot, monastery, monk, Almoner, Mayor, Bailiff; "Temple Tithes"**: KEEP by ruling 127-2 (A4, A10, A14, D4, D7, F1; Q3 and 127-6).
- **"The priest has summoned someone before the church court. The village is divided…"** in a city (W3-5): the style audit of
  2026-11-07 (item 10, "baked nouns"); banked "after-release" in `tests/lint/presumedThings.register.json`. Production prints it too.
- **Druid councils with magic off** (W3-1): `institutionalCatalog.js`, "FAITH IS NOT MAGIC (TE-CH-6)", licensed `none`.
- **A dominance claim beside "the weakest power here"** (W3-2, the Merchant Bloc, label "Significant"): COHERENCE-POWERS-8
  (`claimStanding.js`) refuses such a claim only beside a Minor or Suppressed label.
- **"There's no money in crime here. Nobody's rich enough."** in a wealthy metropolis (W4-5): a voice line, printed with its own DM truth
  ("In truth, a criminal house works the place…"), point 126b.

## The queue (by class: towns affected, one example)

1. **Culture words in no 127 row** (worship-adjacent; for the owner's veto list):
   - "druids" (Elder Grove Council) in 4 towns, 2 of them Mesoamerican (W3-1, W3-4), e.g. "A council of senior druids who govern their
     circle's relationship with the settlement";
   - "sacramental services" in the Temple Tithes line, 5 of 10 (corrected at 18:2x UTC from "10 of 10").
2. **Culture foodways and livestock in the Mesoamerican cities**, 5 of 5 (corrected from "3 of 5"): ale, beer and wine (all 5),
   horseshoes and hooves, "Camel Herds" (W3-5). Not worship or titles.
3. **The players' card gives a woman the man's form** (a players' card carries no gender; FINAL-READER-127 F2 names the class as older
   than 127), 7 of 10. E.g. W4-4: the owner's page has "Connection: Queen Fatima al-Umayyad", the players' page "Connection: King Fatima
   al-Umayyad"; Landlady→Landlord, Merchant Princess→Prince.

   Measured for the chair's Q1 (18:29 UTC):
   - **Production** prints none of these forms on either page, in 0 of 10 towns.
   - **The pair of pages** says both for one person; neither page alone does.
   - **The cause:** the honorific door is `src/domain/people/cardDoor.js :: cardHonorificOf`. Its sex comes from
     `src/data/holderTitleForms.js :: honorificSexOf`, which returns `card.gender` for a face outside `HOLDER_TITLE_FORMS`. The players'
     card has no gender, so `src/data/faceHonorifics.js :: honorificOfTitle` takes the man's half.
   - **The pin:** every swapped face is on 127-15 (3)'s named, shrink-only list, `tests/components/cultureTrueGrid.sex.test.js ::
     NAMED_GENDERED_FACES`.
4. **Genre and system assumptions:**
   - "Multiple adventurers' guilds" in 8 of 10 (3 of the 5 magic-off cities);
   - "Job board for torchbearers and porters, hired by the session" in 3;
   - "Fortunes told by Deception" / "done by Deception" (a capitalised skill name) in 3.
5. **Past tense in the present-tense Tensions panel** (the pilot's A7), 5 of 10. E.g. W4-5: "The ruler of the time was aging or ill,
   and potential heirs jockeyed for position".
6. **Plausibility nits** (each 1 town):
   - W3-1: "weak defences" given as the legitimacy cause beside "Defensible";
   - W3-1: "The timber carts stopped coming a month ago" beside "Viable … only while timber keeps arriving";
   - W3-1: "The grain is bought in, not grown here" beside fields and harvest fairs;
   - W3-3: the Thieves' Guild quarrelling over "precedence at public gatherings";
   - W3-4: "Who it touches: no one yet named" beside a recruit named in a secret;
   - W3-5: "nobody has been sure who really rules" beside "Approved · Ordered";
   - W4-2: a debt "more than the settlement collects in two years of taxes";
   - W4-4: the same rivalry cause for two pairs;
   - W3-5: a black market listed with no service row.
7. **Magic-adjacent lines with magic off**, 4 of 5 (corrected at 18:29 UTC from "3 of 5"; W3-2, W3-3, W3-4, W3-5):
   - W3-5: "A healing they performed was successful in a way they cannot explain" (a cleric's secret; TE-CH-6, FAITH IS NOT MAGIC);
   - "suspected of working magic" faith lines (suspicion only);
   - W3-2: "Needs: Alchemist shop". W3-3: exports "Herbal remedies, Potions and elixirs" (the machine missed it, because the walk joins
     chips with no space). Both fall under "ALCHEMY IS A TRADE (TE-CH-5 / ODQ §541): licensed `none`".
   - Latent, and CONFIRMED at the composer: `warFaithStateProse.js :: heresyPoolKey` reads only the heresy flag, with no magic gate. On
     Becanha's own magic-off record, varying only the draw seed:
     - 173 of 400 draws at its band print a charm or a spell worked ("A charm worked in the open at Becanha is reported before
       nightfall…");
     - at the "preached" band, 4 of the 5 variants presume it.

     No such line is drawn in my ten towns.
8. **DM-facing text on the players' page**: 1 town (W3-4). Production prints the same, in worse words. The detail by message.
9. **Players' page typographic residue**: 2 classes, the detail by message.
10. **Sameness** (the named limit): owner's-page sentences of 6+ words in 2+ / 3+ / all 5 towns of a window:
    - W3: 589 / 246 / 60;
    - W4: 957 / 483 / 153.

    Mostly captions, catalogue lines and the person hooks ("They lent their savings to a friend who has since left…": 5 of 5 in both
    windows).
11. **Name-pool oddities** in the Mesoamerican cities: "Underworld Queen Holpop", a furrier; "Rain Goddess Kin".

## (S2): the line against production, same configurations

**No S2 found.** The machine compared every view's line count and every section label, and checked raw keys, cut text and console errors
on both trees, then I read the differences.
- **No section is empty, absent or halved on the line.**
- **The line adds a Faith tab** in all ten towns.
- **Raw keys and console errors:** the line prints 0 raw keys. Production's PDFs print raw keys in 9 of 10 towns ("…lacks access to
  hot_springs_mineral", "camel_herds", "alpine_pasture"). There are 0 console errors on either tree.
- **What production prints that the line does not** is either restructured or noise:
  - the Power tab's older "The Factions" layout;
  - "Shadow Economy: 0% capture";
  - "Export Potential";
  - the Resources gaps list ("Mine exists but lacks access to gemstones" ×4).
- **On the players' page, the line is better than production on what it keeps hidden** (the detail by message).

## Veil matters

Two were sent to the chair by message. By the start message's rule, no step of either is written here.

## What I did NOT read

- **Owner's pages, whole:** I read about 520–660 of 1,287–3,292 lines per town, as counted in the table.
- **Players' pages:** read through the machine's diff and targeted searches, not line by line.
- **PDFs:**
  - The canon dossier: by machine only.
  - The draft PDF: by machine, plus its first 40 lines and every flagged line.
  - After the final, at the chair's request, the draft PDFs of W3-3 and W4-1 were read whole. See `PDF-READ-B.md`: STOPS 5 and 6.
- **Lists beyond their first screen:** Services, Economics flows, history events and Institutions. The houses got only the
  "Short of" check against the resources.
- **Production's pages:** compared by machine and by targeted reading.
- **Out of reach:** a browser, a phone, hosted data, AI narration and the edit doors.
- **The instrument's own artefact:** the owner's chrome line "Your free account is at its save limit…" comes from the census store, not
  from a DM's. It is not a finding.
