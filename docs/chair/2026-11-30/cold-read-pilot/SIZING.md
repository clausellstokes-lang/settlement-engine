# COLD-READ PILOT 2: the pilot's findings sized on the full corpora (06:14 UTC on 2026-11-30)

**Asked by the chair at 05:10 UTC:** size each finding on SAMENESS-MEASURE's corpora (C and V, 900 + 900, the same seeds) before any fix is built. Read only. Nothing in `src/` or `tests/` changed. The base is the line at b340f50a0, the pilot's base.

**THE RUN (CONFIRMED by execution).**
- **Corpora.** The line's own plans: `docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-{C,V}.json`, 900 rows each, `dp-<size>-<i>`, 150 per size. C passes only the size; V passes the full form with every dial random.
- **Births.** Born exactly as SAMENESS-MEASURE births them: `tools/birth.shared.mjs :: bornAsSameness`, `generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} })`, then the public prose stamped.
- **They are its births.** My C corpus's mean people per size is 1.3 / 3.6 / 8.0 / 24.9 / 60.9 / 83.9, equal to its published `C-records.json` figures (1.3 / 3.6 / 8 / 24.9 / 60.9 / 83.9).
- **Pages read, per town.**
  - The owner's page and the session screen (`tools/size.owner.render.jsx`).
  - The players' page through the product's own party-link read with the default veil (`tools/size.player.render.jsx`).
  - The causal grades on both records.
  - 1,800 + 1,800 renders from 05:18 to 06:09 UTC, 0 failures (3,604 of 3,604 tests).
- **Determinism.** Three re-births (C dp-village-0, V dp-town-7, V dp-metropolis-130) are byte-identical to the corpus lines on both pages. A second run of the analyser is byte-identical (`cmp`).
- **Outputs.** Every figure is in `sizing/SIZING-TABLES.txt`. Rerun with `sh tools/size-run.sh <out> 2` then `node tools/size-analyze.mjs <out> <repo>`. The probes are `tools/size-probe-d.mjs` and `tools/size-probe-e.mjs`.
- **One limit.** This walk reads the tab panels, not the chrome around them, so the players'-page "How this was simulated" band is not in these counts. The pilot saw it on 5 of 5 towns, and it is ruled design (§807(b), below).

## The five, in one table

| Finding | C | V | Source (file :: field) | Verdict |
|---|---:|---:|---|---|
| (a) Christian clergy, Christian buildings or English civic offices on the owner's page, any culture | 96.7% of all 1,800 (95–99% in every culture) | (pooled) | `faceHonorifics.js` (no culture key); `cultureOfficeTitles.js` faith rows left to "today's title" by ruling CT3/CT4; the institution catalogue; `faithReading.js`; `officeTitles.js` | the vocabulary ignores culture; the faith half is RULED, but the ruling's fallback is itself a living faith's vocabulary |
| (a) …of them, a clergy TITLE (Vicar, Abbot, Bishop…) | 40.6% | 34.3% | `faceHonorifics.js :: "the priest" / "the abbot" / "the senior abbot"` | same on the players' page |
| (b) a line that places the party (owner's page) | 31.4% | 36.0% | `historyData.js` (16.0% / 16.0%); `stressTypes.js` (7 of 15 crisis hooks); `safetyProfile.js`; `dossierStateProse/power.generated.js` | 0% on the players' page; 12.6% / 16.2% on the session screen |
| (c) DM-facing text on the players' page | 100% | 100% | `WarTab.jsx`; `OutputContainer.jsx` + `useLaunchTones.js`; `DefenseTab.jsx`, `MagicTab.jsx`, `ViabilityTab.jsx`, `copy/sectionHelp.js` | every players' page; no gate by audience |
| (d) a Foundations row graded differently on the two pages | 68.9% | 59.7% | `SubstrateTab.jsx` → `causalState.js` over two records | **social trust: DEFECT** · **crime and law: the surveyor principle**, with a residue |
| (e) a custom rite printed outside its own motif's season | 75.3% of 32,000 synthetic rites | — | `customFounding.js :: adaptCustomTradition` (a uniform week) vs `genesis.js :: buildWindow` (season-anchored) | DEFECT (a date the DM never gave); 1 of 5 surfaces print the rite |

## (a) CULTURE LEAKS: offices, clergy and buildings that do not follow the culture

**The headline.**
- On the owner's page, **96.7% of all 1,800 towns** print at least one Christian clergy title, Christian building or English civic office. The players' page: 68.4%.
- The scan excludes the generic word "church", which the Faith tab's own caption prints everywhere.
- The share is flat across the eleven cultures: 95–99% on the owner's page. Example pairs, owner / players' page: Arabic 97 / 65%, East Asian 96 / 75%, Mesoamerican 98 / 59%, South Asian 98 / 63%, Steppe 96 / 64%, Latin 96 / 75%.
- The vocabulary does not vary by culture at all.

**By family, owner's page, share of towns (C / V; players' page in brackets):**

| Family | C | V | Spread across cultures (pooled) |
|---|---:|---:|---|
| clergy titles (Vicar, Abbot, Abbess, Bishop, Prior, Friar, Monk, Nun…) | 40.6% [40.6%] | 34.3% [34.3%] | 25.9% (Celtic) to 48.8% (Latin) |
| Christian buildings (parish, cathedral, monastery, friary, abbey, chapel…) | 87.1% [48.3%] | 82.4% [43.7%] | 82.0% (Arabic) to 90.7% (Mesoamerican) |
| English civic offices (Alderman, Reeve, Mayor, Bailiff…) | 33.3% [33.3%] | 29.8% [29.8%] | 26.1% (Mesoamerican) to 35.0% (Arabic) |

**Selected words in the cultures where they are most foreign:**
- **"Vicar"**: in East Asian towns, C 9 of 73, V 11 of 86.
- **"Abbot"**: in Arabic towns, C 12 of 100, V 7 of 83; in Mesoamerican towns, C 18 of 86, V 6 of 75.
- **"Alderman"**: in Arabic towns, C 2 of 100, V 3 of 83.
- **"parish"**: in South Asian towns, **C 70 of 86, V 51 of 75**.

**Three examples each, quoted from the owner's page:**
1. Clergy:
   - C dp-village-106 (East Asian, village) `Systems/Institutions`: "Connection: Vicar Zong Liang".
   - C dp-city-0 (Arabic, city): "Connection: Lord Abbot Ziyad al-Hassan".
   - C dp-city-1 (Mesoamerican, city): "Connection: Lord Abbot Maize Tec".
2. Buildings and faith lines:
   - C dp-city-65 (South Asian, city) `World/Faith`: "A cathedral and parish churches keep the faith in the city. A small voice in the city’s affairs belongs to the Religious Authorities. Most folk attend the rites through the year."
   - C dp-hamlet-111 (South Asian, hamlet): "The hamlet has no church of its own; its people walk to the next village’s parish church for the rites."
   - C dp-town-110 (Steppe, town) `Systems/Services`: "Monastery or friary".
3. Civic:
   - C dp-town-129 (Arabic, town) `Systems/Power`: "The seatReem ibn Rashid, the senior guild master and Alderman" and "Connection: Alderman Reem ibn Rashid, the senior guild master".

**Sources (file and field), CONFIRMED by reading and by the record attribution.**
1. **Clergy titles: `src/data/faceHonorifics.js`.**
   - The honorific pool is keyed by the face's title only, with no culture key: `"the priest": ["Pastor", { male: "Father", female: "Mother" }, "Vicar", "Reverend"]`, `"the abbot"`, `"the senior abbot": [{ male: "Lord Abbot", … }]`.
   - It is resolved at render from the card's `institution.title`, so it is in no record field (the attribution finds none).
   - Its header gives the owner's word of 2026-11-07 ("the NPC of a village church is Pastor Robert Thomas").
2. **The faith rows: a RULING.** `src/data/cultureOfficeTitles.js` (CT3/CT4) leaves "every culture's `faith` row … to today's title", because of the law "No living or revived faith's sacred or prophetic title, anywhere".
   - So clergy titles not following culture is DECIDED, not an oversight (rule 10).
   - **But the ruling's fallback is itself a living faith's vocabulary**: Vicar, Abbot, Bishop and parish are Christian. The law is kept for every faith but one.
   - That is the owner's to weigh, not a repair.
3. **Buildings.**
   - The institution catalogue's names: record fields `institutions[].name`, `economicState.compound.inst.names[]`, `availableServices.healing[].institution`, e.g. "Monastery or friary" (`generators/services/serviceCategoryTables.js`, `steps/assembleInstitutions.js`).
   - The faith line: `src/domain/dossier/faithReading.js` ("…walk to the next village’s parish church…").
   - `src/data/institutionServices.js` ("Every parish served.").
4. **Civic offices.**
   - `src/data/officeTitles.js` (today's table: "Elected Reeve", "Town Mayor", "Lord Burgomaster"). Record fields: `npcs[].memberships[].power`, `publicProse.blocks.power:governance.text`, `relationships[].npc2Role`.
   - "Alderman" also comes from `npcs[].role` and `relationships[].npc1Role`.

**Cross-culture (a2): the product's own per-culture rows do NOT leak.**
- I scanned every word of another culture's rows in `CULTURE_OFFICE_TITLES` printed where the town's own rows lack it. That found 5 words in C 5.4% of towns.
- Every hit is one of three things:
  1. A personal name: "Regina Lange" (Germanic), "Rajani Wali" (South Asian).
  2. The criminal side's "Underworld Queen" (`namingData.js`; "the criminal side varies by SIZE and not by culture until the owner rules").
  3. A culture-specific word that sits in the culture-NEUTRAL base tables: "Lord Burgomaster" (`officeTitles.js`, and `faceHonorifics.js :: "the mayor": ["Burgomaster"]`) printed in Celtic, Greek and Latin towns (V 2.7%); "King" (`faceHonorifics.js :: "the monarch"`) printed in Arabic, Slavic and Steppe towns ("Connection: King Ahmed al-Ghazali", C 0.4%, V 0.6%).
- So the whole leak class lives in the base tables: `faceHonorifics.js`, `officeTitles.js`, the catalogue and the faith line. None of it is in the culture table.

## (b) LINES THAT PLACE THE PARTY

**Share of towns printing one:**

| Surface | C | V |
|---|---:|---:|
| owner's page | **31.4%** | **36.0%** |
| session screen | 12.6% | 16.2% |
| players' page | 0.0% | 0.0% |

The players' page shows none because the default veil hides the hooks. The DM-facing caption "What the players see first" / "…test first" (32.6% / 31.9%) is not counted: it addresses the DM and places no one.

**By family and source (owner's page and session screen):**

| Family | C | V | Source |
|---|---:|---:|---|
| "…the agents' handler is someone the [town] trusts, and the players have already met them" | **16.0%** | **16.0%** | `src/data/historyData.js` (the infiltration-fear history hook) |
| "…every one of them is a thread the party can pull." (61 towns), "A guild merchant hired the party…" (36), "Someone approached the party seeking legitimate authority…" (6) | 1.8% | 8.9% | `src/data/dossierStateProse/power.generated.js`; `src/generators/safetyProfile.js` (×2) |
| "The players arrive as this decision is being forced." | 2.6% | 1.7% | `src/data/stressTypes.js` (under_siege) |
| "…approached the players for support…" | 3.1% | 2.3% | `stressTypes.js` (succession_void) |
| "The players can't avoid taking a side." | 3.1% | 2.8% | `stressTypes.js` (politically_fractured) |
| "The players know something that could help identify them…" | 3.1% | 2.9% | `stressTypes.js` (recently_betrayed) |
| "The players can intervene in how this plays out." | 1.2% | 3.8% | `stressTypes.js` (famine and its twin) |
| "The players can notice if they pay attention." | 1.8% | 2.1% | `stressTypes.js` (infiltrated) |
| "…someone the players will recognise." | 1.3% | 1.0% | `stressTypes.js` (occupied); `src/domain/crisis/crisisHooks.js` (the collaborator role's fill) |

**Three examples:**
- C dp-city-1 (Mesoamerican, city) `Summary/Crisis`: "Something is slightly wrong: a decision that doesn't make sense, a face seen in too many places, a piece of information that reached the wrong hands. The players can notice if they pay attention."
- C dp-town-142 (town) `Systems/Power`: "Some officials of the Guild Council at Bjorney have an understanding with the Thieves' Guild, and each owes it something different; every one of them is a thread the party can pull."
- V dp-town-102 `Summary/Plot Hooks`: "A guild merchant hired the party, then asked for something the guild forbids; the pay is good, and someone else in the guild already knows."

**A precedent.** `crisisHooks.js` already records a ruling against this phrasing: "'the players can push on' was machinery (the DM decides what the players push on)".
- 7 of the 15 crisis types in `stressTypes.js` still carry such a line.
- One history hook carries one, and it alone reaches 16% of towns.
- So does one generated Power-tab sentence and two safety-profile hooks.

## (c) DM-FACING TEXT ON THE PLAYERS' PAGE (party link, default veil)

**Every players' page (C 100%, V 100%) prints all four of these families:**

| Family | C | V | Source |
|---|---:|---:|---|
| The War tab's instructions: "From here you raise <town>'s troops, send them out, call them home, and read what they report back." | 100% | 100% | `src/components/new/tabs/WarTab.jsx` (the teaser body) |
| "Available at launch" | 100% | 100% | `src/components/OutputContainer.jsx` via `src/components/dossier/useLaunchTones.js`, which computes teasers for every surface (it reads `playerView` only for ground truth) |
| "first survey": "Safety, viability and defense, read side by side. As judged at the first survey · Food Security is re-judged as your campaign goes on." · "Each bar shows how ready the settlement is for that threat, as judged at the first survey; …" · "Reliance on magic, as judged at the first survey" · "Judged at the first survey; not re-run since." | 100% | 100% | `DefenseTab.jsx`, `MagicTab.jsx`, `ViabilityTab.jsx`, `src/copy/sectionHelp.js` |
| "your campaign" (in the same captions) | 100% | 100% | `DefenseTab.jsx`, `copy/sectionHelp.js` |

**Not counted as defects:**
- **"How this was simulated"** on the shared page is RULED: `PublicSimulationBand.jsx`, §807(b), "the READ-ONLY shared dossier KEEPS 'How this was simulated' … a shared world shows its machinery proudly". It is not in this walk; the pilot saw it on 5 of 5 towns.
- **"the DM" named:** 0% on the players' page.
- **Two regexes were noise and are withdrawn.** The "tool chrome" pattern (42% / 58%) caught "import and export duties" and "It takes a premium from buyer and seller both". The "machine words" pattern caught "property surveys".
- **Discovery list.** The 25 commonest players'-page lines that mention the DM, the campaign or the tool are in the tables. Beyond the four families above, it is ordinary words ("Export Potential", "Survey expeditions").

## (d) OWNER-VS-PLAYERS FOUNDATIONS GRADES

**The size.** A Foundations row prints a different grade on the players' page in **C 68.9%, V 59.7%** of towns.

| Row | C | V | Owner → players (towns) |
|---|---:|---:|---|
| Criminal opportunity | 40.0% | 41.7% | Elevated → Contained (731); Acute → Elevated (4) |
| Social trust | 49.2% | 28.1% | Adequate → Strained (583); Strained → Critical (112); Critical → Collapsed (1) |
| Law & order | 8.8% | 6.6% | Adequate → Surplus (76); Strained → Adequate (27); Critical → Strained (20); Collapsed → Critical (15) |
| Strength of the powers | 0.0% | 0.2% | Strained → Adequate (2) |

**Examples:**
- C dp-town-102 (Steppe, town): owner "Social trustAdequate" / players "Social trustStrained"; owner "Law & orderStrained" / players "Law & orderAdequate".
- C dp-city-98 (South Asian, city): "Social trustStrained" → "Social trustCritical"; "Law & orderCritical" → "Law & orderStrained".
- Pilot B (village): "Social trustAdequate" → "Social trustStrained".

**Why (read in the code, then run on every town's two records).**
- `SubstrateTab.jsx` prints `deriveCausalState(settlement)` over the record its page hands it. On the players' page, that is the record after `toPublicSafe` (an allowlist) and the default veil.
- The tab's header claims "a pure read of already-public settlement facts with no leak surface". The figures above show it reads more than that.

**Social trust: DEFECT, CONFIRMED.**
- `causalState.js :: deriveSocialTrust` takes −4 when no NPC profile ranks "dominant": "No one here stands out as a leader people look to."
- The rank comes from the card's `structuralRank`. `publicSafe.js :: NPC_PUBLIC_KEYS` keeps only `id, name, role, title, category, personality, physical, presentation, influence`, so `structuralRank` (and `power`, `importance`) never reaches the players' record.
- **The players' record takes that −4 in 100.0% of C and 100.0% of V towns. The owner's never does.** The printed grade moves wherever the −4 crosses a band edge (49.2% / 28.1%).
- But the leader is not hidden. The same players' page prints "The seatLi Li, the beekeeper and Elder", "Holds the seat of the Elder Council." and "Standing first of Elder Council, the stronger power here" (pilot B).
- The surveyor knows who leads. The grade is computed from a stripped engine field, not from what is hidden.

**Criminal opportunity and law & order: THE SURVEYOR PRINCIPLE WORKING, CONFIRMED, with a residue (PLAUSIBLE).**
- `deriveCriminalOpportunity` adds `blackMarketCapture × 0.4`. `deriveLawOrder` subtracts `blackMarketCapture × 0.3` ("Criminal / corruption signals erode the rule of law").
- The default veil deletes that share on purpose: `galleryVeil.js :: GROUPING_REMOVERS['block:power.criminalUnderside']`, "the black-market capture share".
- The owner's record carries a non-zero capture in C 54.0% and V 62.6% of towns. In exactly those towns both scores differ between the two records (law_order: C 54.0%, V 62.6%).
- That is the owner's principle (point 126: "a shared page speaks as the surveyor, who knows only what is not hidden").
- **The residue.** The players' page still shows crime the deriver does not read. Pilot D's players' page prints "CriminalShadow Economy (untaxed) Untaxed trade, fencing and theft bring money in here, but it goes to the criminals who run them and the treasury sees none of it." beside "Criminal opportunityContained".
- Whether the surveyor's grade should read what the surveyor can see is a design question for the owner, not a repair.

## (e) CUSTOM RITES

**Surfaces (CONFIRMED by reading every reader of `customContent.traditions`, and by the pilot's print).**

| Surface | Prints the rite? | Source |
|---|---|---|
| Owner's Traditions tab | **yes** | `src/components/new/tabs/TraditionsTab.jsx`: `publicDossier ? null : shownTraditionsOf(settlement, customTraditions)` |
| Owner's dossier search | **yes** | `DossierSearchBar.jsx` / `DossierSearchResults.jsx` → `domain/dossier/dossierSearch.js :: traditionsOf` |
| PDF, draft and canon | **no** | `src/pdf/sections/Traditions.jsx`: `descriptionSetOf(settlement, 'owner', [])`, an empty list, explicitly |
| Session screen | **no** | `src/components/session/SessionMode.jsx` reads no traditions |
| Players' page | **no, by ruling** | `TraditionsTab.jsx` skips the merge when `publicDossier`; `domain/traditions/shownTraditions.js :: drawnSetOf`: "the DM's custom traditions are the owner's library and are not shipped" |

The owner's decision of 04:34 UTC (a lapsed plan's frozen card PDF DOES print the DM's rites) is not built yet. On this read the live PDFs omit them too.

**The timing, restated wrongly (CONFIRMED by execution).**
- **A generated rite's week is anchored to its motif's season.** `domain/traditions/genesis.js :: buildWindow`: "the element's season anchors it", `SEASON_START0[el.season]` plus a seeded offset of 0–12 weeks.
- **A DM's custom rite is not.** `domain/traditions/customFounding.js :: adaptCustomTradition` draws its week uniformly over the year from its id, `createPRNG(`${id}::custom:window`).randInt(0, 51) + 1`. The authoring form has no date field.
- **The page prints that week as fact:** `shownTraditions.js :: calendarLineOf` → `genesis.js :: describeTraditionWindow`, e.g. "Kept in Seedtime, the first week."
- **Measured** over 32,000 synthetic rites (16 motifs × 2,000 ids, `tools/size-probe-e.mjs`): **75.3% print outside their own motif's season**, from 73.2% (first-landing) to 78.6% (greening).
- **The pilot's rite** (motif `hearth`, whose season in the product is winter; the DM's own words "through the shortest night", midsummer) printed "Kept in Seedtime, the first week". That is wrong against both.

## What this sizing did not do

- The chrome outside the tab panels was not walked. "How this was simulated" is ruled.
- No PDFs were rendered for the corpora: the pilot's PDFs drew the same strings.
- No custom content in the corpora: they carry none. (e) is sized by its mechanism.
- Culture is judged against the product's own promise ("a local design grammar for … worship"), not against history.
- Nothing was fixed.
