# ACCEPT READ A, fifteenth chair: 11 stops in 10 towns on 9ef2cdc3a (written 18:15 UTC, 2026-12-04)

**The tree read:** `lane/close-2026-12-02` at `9ef2cdc3a6aed8da40f7a829ccfc0c6bb493cd8b`, checked at 17:34:35 UTC.
**Production, for (S2):** `master` at `813e14228b4279187b633cdcd9a5db2d14409b80`, in a detached worktree outside the repository.
**The towns:** ten, born by the product's own pipeline. Each was read on the owner's page (every group, tab and disclosure), the session card, the players' page (party link, default veil) and the PDF (`draft_brief`; `canon_dossier` prints the same text at draft). Each town was also born and rendered on production's tree with the same configuration and seed. The towns differ there by design, so the comparison is of page quality, not of towns.
**CONFIRMED** below means the town was re-rendered and the lines were there again, with the same birth fingerprint.

## 1. The configurations

**Window 1: the product's own defaults.** These are traced, not assumed:
- `/create` renders `src/components/GenerateWizard.jsx`. With no mode chosen and no settlement, it shows `WizardEmptyState`, which shows the instant hero, `src/components/HomeHero.jsx`, to every visitor.
- Untouched, the hero's station is `ANON_FORGE_SIZE = 'town'` (`src/config/tierFacts.js :: ANON_SIZES`). "Roll" calls `updateConfig({ settType: 'town' })` and then `generateSettlement`.
- The config is `src/store/configSlice.js :: DEFAULT_CONFIG`: random culture, trade route and threat; every priority at 50; magic on; random resources and stresses; the `grounded` content profile.
- `src/store/settlementGenerateAction.js :: generateSettlementAction` adds the four empty constraint bags and `_randomizePriorities: true` (the store ships `randomSliderMode: true`). It births through `birthConfig` and `src/workers/generationRequest.js :: runSettlementOp`, which calls `generateSettlementPipeline(fullConfig, null, { seed, ...contentRuntime })`.
- Production is identical on all of this: `DEFAULT_CONFIG` is byte-identical, and the hero default and the riders are the same.

**Window 2: the smallest places.** These are the two lowest tiers the product offers (`SIZE_LADDER` / `TIER_ORDER`): two thorps and three hamlets, with every other control at its default (the same config and riders).

**Reproducing a town:** `plan.json` holds every row's full config and seed. The seeds were minted with the product's `src/kernel/prng.js :: generateSeed`. To re-make one, run `tools/run.sh <tree root> <tools dir> <out dir> owner|player|pdf plan.json <row id>`.

| row | town | tier · pop | culture · terrain · crisis |
|---|---|---|---|
| w1-town-1 | Novoichi | town 757 | Slavic · Hills · none (Arcane Council) |
| w1-town-2 | Amarpeth | town 1,059 | South Asian · Forest · none |
| w1-town-3 | Kitatang | town 1,402 | East Asian · Forest · none |
| w1-town-4 | Lipotsy | town 1,893 | Slavic · Mountain · none |
| w1-town-5 | Palaiopetra | town 815 | Greek · Plains · Under Occupation |
| w2-thorp-1 | Ribatkala | thorp 6 | Arabic · Plains · none |
| w2-thorp-2 | Caercombe | thorp 17 | Celtic · Desert/Arid · none |
| w2-hamlet-1 | Yekebalik | hamlet 82 | Steppe · Hills · Mass Migration |
| w2-hamlet-2 | Kashikund | hamlet 93 | South Asian · Mountain · none |
| w2-hamlet-3 | Quirigtlan | hamlet 58 | Mesoamerican · Plains · none |

## 2. The stops (each was sent to the chair when found, in its own message)

**STOP-1 (S1, CONFIRMED). Plan row w1-town-2, the players' page.** It touches what the veil hides, so it went to the chair by message only. Its lines and mechanism are not written here.

**STOP-2 (S1, CONFIRMED). w2-thorp-1 Ribatkala, the PDF.**
- p.5, Current State, Resilience risks: "Single-export dependency".
- p.9: "EXPORTS None significant". The owner's page also says "No significant exports."
- Why: the record's only export is "Transit trade". The page drops transit by rule (`economicsCrisisMarks.js :: exportsEmptyLineShown`), but `deriveSystemState.js` counts it as the one export.

**STOP-3 (S1, CONFIRMED). w2-thorp-2 Caercombe, the owner's and players' Defense tab.**
- "...organized crime has found no foothold. The walls keep most trouble outside."
- "Caercombe has a wall but no proper gate in it: people come and go by gaps everyone knows, and the wall slows trouble more than it stops it."
- Why: `safetyProfile.js`, Safe band, `wallNote` fires for any wall. The Very-safe band was already cured for palisades (COHERENCE-AGREE-3 F5).
- New on the release.

**STOP-4 (S1 by the letter, CONFIRMED, PRE-EXISTING). Every PDF, Threat Assessment.**
- Example: "Internal Security … Weak" over "Internal security: Safe. No court and no gaol; …" (w2-thorp-2).
- Why: `threatAssessment.js :: intA` prints the Safety label under the internal-security band.
- The grade and the line differ in 10 of 10 towns. Production does the same in 10 of 10. The chair rules whether this stops.

**STOP-5 (S1, also worse than production, CONFIRMED). The PDF, chapter 10.**
- p.14: "The thorp is well off, but little of its wealth is set aside for its defence…"
- p.15: "Economic Survival Weak / Money is already short; a long crisis would empty the reserves."
- This prints for Prosperous Caercombe and Quirigtlan, and for Comfortable Yekebalik.
- Why: `threatAssessment.js`, rung `late` with no force.
- Production's line in this slot ("Chronic underfunding limits emergency response…") did not contradict.

**STOP-6 (S1, CONFIRMED). w1-town-2 Amarpeth, the PDF.**
- p.5: Volatility driver "Crime well-suppressed".
- p.19: "Amarpeth is run by criminals in all but name…". The cover also says "the ruling seat is partly in criminal hands".
- Why: `deriveSystemState.js` sets that driver on black-market capture in (0, 5].
- New on the release.

**STOP-7 (S1, CONFIRMED). The PDF, in 4 of 10 towns (w1-town-2, w1-town-3, w1-town-4, w2-hamlet-2).**
- p.3: "…has no crisis on its hands this season."
- p.4 and p.6: "Survival Crisis" (High).
- Why: `pdf/lib/headlines.js` reads only the active stresses; `foodBalance.js` files its hook under the category 'Survival Crisis'.
- This is the pilot's B1, and it was never ruled. New against production: production's src lacks this headline.

**STOP-8 (S1, CONFIRMED). The PDF, chapter 07, on one page.**
- "Its income rests on healing waters" over "INCOME SOURCES Harvest 89% · Iron & Metalwork 11%" (w2-hamlet-3).
- Also in w1-town-1, w1-town-4 and w2-hamlet-2. w1-town-2 has the 'local' variant.
- Why: `ECONOMICS_HEADLINES` 'official' and 'local' state the top export as the income.
- Partly pre-existing: production said "anchored on <top export>".

**STOP-9 (S1, CONFIRMED). w1-town-1 Novoichi, the owner's and players' Power tab.**
- "Seat held by: Arcane Orders holds the governing seat." / "Ruler: Arcane Orders … Holds the seat of the Arcane Council."
- Arcane Orders' own card: "Magical practitioners outside the seat hold no office of their own…".
- Why: `claimStanding.js :: ARCANE_ADVISORY_UNDER_ARCANE_SEAT` is a ruled twin for practitioners who do not hold the seat. Its premise fails in this town.

**STOP-10 (S1, CONFIRMED). w1-town-1 Novoichi, the PDF.**
- p.8: "34 buyable across 8 categories", listing Fired brick and Roof tiles.
- p.11: "Brickmaker / Abandoned: a failed venture." (and both services are marked abandoned there).
- Why: `pdf/sections/Services.jsx` ignores the venture mark. The page is consistent.

**STOP-11 (S1, CONFIRMED). w1-town-4 Lipotsy, the owner's page, players' page and PDF.**
- "A visitor who falls sick here will find no healer to call on."
- "Medical Readiness: Clergy care / Clerical care. Basic wound and disease management."
- Why: `outsiderImpressions.js` H8 carries `excludes: ['sick care']`, which did not fire.
- New on the release.

One further veil-sensitive find (plan row w1-town-4, the players' page) is not an S1 or S2 by the letter. It went to the chair by message only.

**S2 overall.** No view, chapter or session section is missing or empty on the release that production fills. No raw key, placeholder, error text or crash appears on any surface. Blank PDF pages: the release has 4 in 3 towns, production 6 in 4 towns. The only point where production's page reads better is STOP-5.

## 3. The queue (not stops; each class with its count and one example)
- **Bookkeeping or DM-facing text on the players' page: 10/10.** Example: War "From here you raise X's troops…", "Available at launch", "first survey".
- **"Healing (N)" heading over burial and rites: 10/10.** Example: Ribatkala "Healing (2): Burial, Weekly rite" beside "No healer is kept here". The ruled label is RS-14; the taxonomy puts burial and rites under healing.
- **Culture-foreign civic or worship words: 6 towns.** Example: Kitatang (East Asian) governed by "Town Mayor"; "Alderman" in Greek Palaiopetra and Slavic Lipotsy; "church" in Amarpeth; "parish priest" in Kashikund; a "Church" tag on Ribatkala's PDF. This is Point 127's class.
- **Council of one: 4 towns.** Example: "Elder Council ↳1 member" beside "The oldest heads … decide things together".
- **History hooks printed in the present: about 6 towns.** Example: Caercombe "A creditor's agent is in town…" beside "came through the debt crisis and set itself to rights". This is the pilot's B7.
- **Tier spelled against the ruled "Thorpe": 2.** Example: "Ribatkalathorp·", session "THORP" (ODQ §934.63 F14).
- **Grammar: 8.** Examples: "1 Key Figures" (3 towns), "1 imports via road" (5 PDFs).
- **Players' page drops an honorific's gender: 1.** Example: owner "Landlady", players "Landlord".
- **Duplicate list items: 4.** Examples: "Honey" with "Honey and beeswax"; "Potions and elixirs" twice.
- **Income 100% harvest beside exports: 2.** Example: Caercombe's water rights.
- **PDF event type "Exile Return" where the page prints "Occupation Legacy": 2.** Production does the same.
- **Founding fragment "How survived: though the founding was harder…": 3.** Production does the same.
- **Disasters grade blended against a plague-only line: 3.** Production does the same.
- **Genre: adventurers' charter halls: 2.** Example: "The region's principal adventuring hub" in a town of 815.
- **Small implausibilities: about 6.** Examples: "Crowded tables, all night" for 6 people; "Central trade hub" for a 6-person thorp with no market; terraces on plains; flood quarrels in a desert; "each generation" in a 31-year-old hamlet; "no news to speak of" beside a live quarrel.
- **Sameness, a known limit and not a stop.** Window 1 has 307 owner sentences in 2 or more of its 5 towns (50 in all 5). Window 2 has 99 (37 in all 5). Within one town, 4–13 sentences print twice, mostly the Overview's ruled echoes.
- **Respected:** dark themes 0 on every surface; no party-placing line; populations and ages agree on every surface; every printed count checked against its list agrees, outside the stops.

## 4. What I did not read
- The hamlets' PDFs line by line. I read their chapter heads, identity blocks and threat blocks, and the machine compared every count.
- In window 1, every tab past its first screen. I did read whole the Summary groups, session cards, crisis tab, Power tabs and every machine-flagged line.
- The players' pages line by line. I read them through the owner-versus-players diff, their Summary groups and every flagged line.
- The PDF's `timeline_packet` and `campaign_state` variants, which are canon-only.
- No device or browser.

## 5. The instrument (`tools/`, `tools-prod/`)
These are the pilot's tools (`lane/cold-read-pilot-2026-11-30`) brought up to this tree:
- Absolute imports, from scratch outside the repository.
- The lane's real config and riders. The pilot births had flat priorities.
- The exporter's current PDF props: `voiceQuotes` and `customTraditions`.
- Production copies for its own read paths: `PublicDossierView` for a party link, plain `normalizeSettlement` for the PDF, and no public-prose stamp.
- `analyze.mjs` rewritten: identity across surfaces, owner versus players, counts against lists, settings presence, defect patterns on both trees, queue classes.

The owner's page renders as premium in draft (the census's `storeFor`). Chrome lines that depend on store functions the census store lacks are instrument artifacts and were not read as defects.
