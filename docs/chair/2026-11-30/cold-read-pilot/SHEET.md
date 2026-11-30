# COLD-READ PILOT: the scoring sheet, filled (5 towns × 3 lenses), 05:02 UTC on 2026-11-30

**Seat:** COLD-READ PILOT, seated by the twelfth chair (session_01ACmDYYKmPYRrgSezWjBisz). Read only: nothing in `src/` or `tests/` was changed. **Base:** `lane/cold-read-pilot-2026-11-30` at b340f50a0 (the line, `lane/join-2026-11-14`). **Bars scored:** the chair's `GOOD-ENOUGH-BARS-PROPOSED.md` (revised 03:34, sameness revised 03:40, measured 04:21 and 04:31). Contradictions and repeats, quoted in full: [FINDINGS.md](FINDINGS.md). What the sheet itself got wrong: [SHEET-CRITIQUE.md](SHEET-CRITIQUE.md).

## How the towns were born and read (reproducible)

- **Birth: the product's own, not the pilot's.** `tools/birth.shared.mjs :: birthOf` is `scripts/census/sameness-census.render.census.jsx :: birthOf` copied verbatim (the plan-row branch: `birthConfig(config)` with the store's content runtime at rest, a vanilla content environment, as a DM's standalone forge reads it), then the public prose stamped as `src/lib/saves.js` stamps a saved row. The config is the wizard's `DEFAULT_CONFIG` with the row's choices over it. Plan and seeds: `tools/plan.json`.
- **The four printed surfaces**, rendered from one birth per seed (a sha256 fingerprint of the born record matched across all three render processes for all five towns):
  - **Owner's page:** `OutputContainer`, every group, sub-tab and disclosure, walked with the census's own line walk (`tools/walk.shared.mjs`), each line stamped with its **taps** from the landing (Summary › Overview). Store: the census's `storeFor` plus the DM's custom traditions and the forge's `systemState`.
  - **Session card:** `SessionMode` (it prints the one Tonight sheet over `printRecordOf(town, owner)`, then its State, Faith, NPC and Hooks panels). It opens one tap from the dossier.
  - **Players' page:** the product's own party-link read, `fetchPublicDossier` → `sanitizeDossier(row, { partyLink: true })` (the projection, then the DEFAULT veil, since a link-only share has no veil marker), then `PartyLinkView`, walked the same way, for a signed-out reader.
  - **PDF:** real bytes from `@react-pdf/renderer` with `generateSettlementPDF`'s own props composition, fonts from disk as `tests/pdf/fullPdf.render.test.jsx` does, then `pdftotext -layout`. Two exports: `draft_brief` (draft, the ExportSheet's default for a fresh town) and `canon_dossier` (canon, faith unlocked).
- **Run:** `sh tools/run.sh <out> all` (45 s for five towns), `node tools/analyze.mjs <out>`, `node tools/sample.mjs <out>`. Outputs are in the scratchpad, not committed (about 9 MB a run; they regenerate byte for byte from the plan).
- **Limits of this read (stated, not hidden):** jsdom, not a browser, so no time in seconds (bar 1 is scored in taps) and inline chips print run together ("Security hardlinersCivil libertarians…": an artefact of the walk, not counted). Small towns (A, B) were read line by line on every surface. C was read in full on the Summary group, Crisis, NPC wants and secrets, and the session card. D and E were read on the Summary group, the Crisis tab and the session card, with the rest by the mechanical pass and targeted reads. The mock store's own chrome ("Your free account is at its save limit…") is not scored. Bars 6 (phone) and 8 (edits) were not scored: a cold read cannot reach them (see the critique).

## The five towns

| | Seed | Configuration chosen | Born as (from the page's own header) |
|---|---|---|---|
| **A** | `crp-1130-a-thorp` | thorp; Norse; **no magic**; safe heartland; grounded themes | **Nordset**, thorp, 21 people, 251 years, Elder Council, 1 named person |
| **B** | `crp-1130-b-village` | village; East Asian; **low magic (20)**; active frontier; grounded; **one custom tradition, "The Long Hearth"** | **Anxian**, village, 138, Elder Council, 5 people |
| **C** | `crp-1130-c-town` | town; Arabic; magic 50; **crisis chosen: plague onset**; **grim** themes | **Karakmandi**, town, 781, Guild Council, "Disease Outbreak", 20 people |
| **D** | `crp-1130-d-city` | city; Mesoamerican; **high magic (90)**; embattled region; **heroic** themes | **Copantitlan**, city, 5,092, Merchant Guild Council, "Under Siege" (drawn, not chosen), 60 people |
| **E** | `crp-1130-e-metropolis` | metropolis; Slavic; magic 55; **crisis chosen: succession void**; safe heartland; grounded | **Chernograd**, metropolis, 16,198, Grand Guild Consortium, "Succession Void", 74 people |

Lens key. **(a) Sandbox:** prepares little and needs the answer fast. **(b) Planned campaign:** drops the town into a campaign of their own and needs it not to fight that campaign. **(c) Intrigue or role-play:** needs named people who want incompatible things.

## Bar 1: findability (taps from the owner's landing, Summary › Overview; **S** = on the session card, one tap away)

A **0** is an answer printed on the landing. "label" means only a grade is printed there (e.g. "Food SecurityPressured"); the concrete answer is at the tap count after the slash. All CONFIRMED by the walk's tap stamps; the line each answer cites is in FINDINGS §F.

| Question | A Nordset | B Anxian | C Karakmandi | D Copantitlan | E Chernograd |
|---|---|---|---|---|---|
| Who runs it | 0 (body) / 1 (person) · S | 0 / 1 · S | 0 / 1 · S | 0 / 1 · S | 0 / 1 · S |
| What is scarce | 0 label / **2** (stone, timber) · S food | 0 label / 1 (stone) · S food | 0 (timber) | 0 (food) | **1** (iron, via a hook) / 2 |
| What is dangerous | 0 (agent rumours) / 2 | 0 label ("Undefended") / **2+** (the dragon, an NPC want only) | 0 (outbreak) | 0 (siege, "monsters on the roads") | 0 (rising crime) |
| Who is at odds | 0, **no names** (grazing dispute, sides unnamed) | 0 (named pair) | 0 (powers named, with a cause) | 0 (powers named, with a cause) | 0 (powers named, with a cause) |
| What is happening now | 0 | 0 | 0 | 0 | 0 (but past-tense history in the same panel: FINDINGS B6) |
| Someone worth meeting | 1 · S | 0 (Notable connection) · S | 0 · S | 0 · S | 0 · S |
| What is for sale | 0 ("no stall… no market day") / 2 goods | 0 label / 2 | 0 partial / 2 | 0 partial / 2 | 0 (bank, warehouse, exchange) |
| What the place believes | **2** (Faith tab) | **2** · S Faith | 1 · 2 | **2** · S Faith | 0 (bells, cathedral) · S Faith |
| **≤ 1 tap, concrete** | **5 of 8** | **6 of 8** | **8 of 8** | **7 of 8** | **8 of 8** |

**By lens.** (a) **Sandbox:** the session card alone answers urgent, people, scarcity and danger in every town, and faith in B–E. It never answers "what is for sale" or names who runs the place beyond "Holds the seat". Sandbox score (session card + landing, ≤ 1 tap): A 6, B 7, C 8, D 7, E 8 of 8. (b) **Planned campaign:** needs the concrete answer, not the label. "What is for sale" is 2 taps in A–D (Services); belief is 2 taps in A, B, D. Score: A 5, B 6, C 7, D 6, E 8. (c) **Intrigue:** needs named opponents and their wants. These are on the landing for B–E (the "Notable connection" and the power-vs-power rows) and 1 tap away on the session card's secrets. A has no second named person at all. Score: A 4, B 8, C 8, D 8, E 8. **Against the bar ("each within about 30 s or one tap")**: C and E pass on all eight; A fails three, B two, D one. Belief is the commonest miss (3 of 5 towns).

## Bar 3: specific and neutral (10 lines, sampled deterministically: `tools/sample.mjs`, evenly spaced over each town's owner-page prose)

The ten lines per town are listed in FINDINGS §E with each verdict. "Specific" means the line names or rests on this town's own fact (a person, house, good, size or state); a line whose only own fact is a name slot is marked as such.

| | A | B | C | D | E |
|---|---|---|---|---|---|
| Specific to the town (of 10) | **4** | **6** (1 by name slot only) | **6** (1 by name slot only) | **6** (3 by name slot only) | **6** (3 by name slot only) |
| Assume a genre or tone (of 10) | 0 | 0 | 0 | 0 | **1** ("Multiple guilds post contracts of different types and risk levels.") |
| Bookkeeping in the sample (of 10) | 2 | 0 | 1 | 0 | 0 |
| **Bar (8 of 10 specific, 0 of 10 genre)** | fail | fail | fail | fail | fail |
| Bookkeeping phrases on the **players'** page | **7** | **8** | **8** | **8** | **8** |

The players' page counts: the War tab's "From here you raise <town>'s troops, send them out, call them home, and read what they report back." (DM instructions, on the players' page); "Available at launch" ×2; "How this was simulated"; and "first survey" 3–4 times ("As judged at the first survey · Food Security is re-judged as your campaign goes on."). All CONFIRMED by grep of the players' page text (FINDINGS A5). The bar says zero.

**By lens.** The sample does not change by lens, but the cost does. A sandbox DM reads the generic lines as filler and moves on. A planned-campaign DM is hurt most by the genre-loaded lines: "adventurers' guilds" in C, D and E, the dragon in B, and "the players" lines (bar 5). An intrigue table is hurt most by name-slot lines that read alike across towns (§ Sameness).

## Bar 4: contradictions (every one found; quoted in FINDINGS §B)

| | On the **players'** page (a player could notice) | On the **owner's** page and PDF only | Against the town's own settings |
|---|---|---|---|
| A | 4 CONFIRMED (A's Foundations match across pages): the role "Overseer" (owner) vs "Foreman" (players); "spends freely on itself" beside "There is less to eat"; an "Occupation" legacy dated to the founding year of a one-family thorp; "Thorpe" vs "thorp" | 1 CONFIRMED ("has no crisis on its hands this season" vs the "Survival Crisis" hook); 2 PLAUSIBLE (the camp "Short of timber" that "smells of fresh sawdust"; an infiltration plot in a 21-person thorp) | 1 PLAUSIBLE ("Ritual components" exported from a no-magic world); faith vocabulary (see bar 7) |
| B | 1 CONFIRMED: **"Social trust" Adequate (owner) vs Strained (players)** | 1 PLAUSIBLE (the dragon's tribute vs "Nothing much has changed here lately") | **1 CONFIRMED against the DM's own rite**: "through the shortest night" placed "Kept in Seedtime, the first week"; 1 PLAUSIBLE ("Magical CapabilityCritical" for a DM's chosen low magic) |
| C | 1 CONFIRMED: **"Criminal opportunity" Elevated (owner) vs Contained (players)** | none found in the parts read | culture: "Father Abbot", "friary" ×7, "Alderman" ×7, "A parishioner confessed something to them" in an Arabic-inspired town |
| D | 2 CONFIRMED: **"Social trust" Strained vs Critical; "Criminal opportunity" Elevated vs Contained** | 2 PLAUSIBLE ("Not viable" with nine months of grain; "The threat is being exaggerated…" under a live siege) | culture: "Lord Abbot", "Parish churches and monasteries keep the faith in the city" (Mesoamerican) |
| E | 1 CONFIRMED (tense): the present "Tensions & Conflicts" panel prints "The ruler of the time was aging or ill, and potential heirs jockeyed for position" beside "Chernograd's last strong leader died recently" | none found in the parts read | none (Slavic: cathedral, bishop and boyar fit) |

**Bar (two consecutive rounds with no new find):** not met. This first round found new contradictions in every town. **By lens:** the cross-page Foundations split matters most to a DM who shows the players' page at the table (sandbox and intrigue). The founding-year occupation and the tense mix-ups matter most to the planned-campaign DM who reads History as canon.

## Bar 5: material, not plot (tensions with a person, a want and an obstacle; linked; usable three ways)

| | Tensions with person + want + obstacle | Two linked? | As hook / background / ignored | Plot assumptions (lines that place the party) |
|---|---|---|---|---|
| A | 1 (Sigyn Eriksson: wants the camp through the season without borrowing; the woodland is depleted; secret: cutting beyond the bounds). The town's two tensions (grazing, infiltration) name nobody. | Only if the DM assembles it (the secret, the depleted woodland and the "Sacred wood" export are three tabs apart) | Sigyn: hook. Grazing: background. Infiltration: ignorable, and it should be at 21 people | **2**: "the players have already met them" (×2 surfaces) |
| B | 4 (Li Li's debts: Juan Deng, Cheol Xiao, Wen Chen; and Jiro Li vs Wen Chen for "A post opens at midsummer") | **Yes, printed**: every debt runs to the Elder, Li Li ("Li Li is about to call it in.") | Debt web: hook or background. The dragon: neither, since nothing else on the page knows it | 0 |
| C | 5+ (the outbreak's lever holder, the case-count falsifier, the quarantine-route seller, the guild-vs-church quarrel) | **Yes**: the secrets name the outbreak, and the wants name the Guild Council vs the Religious Authorities | Hook, background or ignored, each works. But none of the 20 personal plot hooks names the outbreak | 1: "the agents' handler … and the players have already met them" |
| D | 4+ (Snake Zaz defends; Tlacochcalco Xiu "Wants to decide whether to negotiate terms or hold out for relief"; Acamapichtli Chi's hidden failed sortie; Dzizib Hau hunting the traitor) | **Yes** (the siege decision) | Hook or background. The siege cannot be ignored, and the DM chose an embattled region | **1**: "The players arrive as this decision is being forced." |
| E | 3 (Vaclav Lazić instigates; Sergei Vuković holds the document that would settle the succession; the bishop's want against the Consortium) | Partly: the instigator's own want is unrelated ("do Stepan Lebedev the next favour quickly") | Hook or background | **1**: "The would-be successors have each approached the players for support" |

**Against the bar (≥ 3 tensions with person, want and obstacle, ≥ 2 linked, nothing assumes the party):** B, C and D pass on material; A fails (one tension). **D and E fail "nothing assumes the party", and so do A and C** (their history hooks say "the players have already met them"). Only B passes the bar whole. **By lens:** (a) a sandbox DM uses B–E's session card as-is; (b) a planned-campaign DM must strike the four "players" lines; (c) an intrigue table is best served by B and C, where wants collide by name.

## Bar 7: settings respected (zero lines that break the configuration)

| Setting | Result | Evidence |
|---|---|---|
| **No magic (A)** | Respected on the page ("Magic does not function in this world"). 1 PLAUSIBLE break: the exports print "Raw woolLivestockSacred woodRitual components" (also in the PDF: "• Ritual components") | FINDINGS C1 |
| **Magic levels (B 20, C 50, D 90, E 55)** | Respected in the large: D's "Reliance on magic: Integral", B's "Reliance on magic: None". But the DM's chosen low magic grades as a failure: "Magical CapabilityCritical" (B) | C2 |
| **Themes (grounded A, B, E; grim C; heroic D)** | **Respected: 0 lines** of the governed vocabulary (trafficking, slavery, torture, hard drugs) on any of the 25 surfaces, heroic D included | scan in `tools/` method, C3 |
| **Culture (Norse, East Asian, Arabic, Mesoamerican, Slavic)** | **Broken for worship and civic titles in 4 of 5.** Names and built form follow the culture; the church and its titles are English-Christian everywhere: "Vicar" and "A parish church keeps the faith in the village" (East Asian B); "Father Abbot", "friary", "Alderman", "A parishioner confessed something to them" (Arabic C); "Lord Abbot", "Parish churches and monasteries keep the faith in the city" (Mesoamerican D); "parish church" (Norse A). The culture setting's own promise reads "a local design grammar for built form, civic life, foodways, exchange, worship, and defense". | C4 |
| **Custom rite (B, "The Long Hearth")** | **On 1 of 5 surfaces.** It prints on the owner's Traditions tab and nowhere else: absent from the session card, both PDFs and the players' page (`grep -c "Long Hearth"`: 0, 0, 0). Where it does print, its calendar contradicts its words (bar 4). | C5 |
| **Chosen crises (C plague, E succession)** | Respected: both lead the landing and the session card | — |
| **Regional threat (A heartland, B frontier, D embattled)** | Respected ("People at Nordset seldom see a beast"; "Frontier habits show here"; "monsters on the roads") | — |

**Against the bar (zero):** fails on culture (4 towns) and on the custom rite (B). Themes, crises and threat pass.

## Sameness as a reader feels it (5 towns of 5 different configurations; full list in FINDINGS §D)

Across five towns, **288 owner-page sentences print verbatim in 2+ towns, 65 in 3+ and 29 in all 5.** The 29 in all five are almost all captions ("Who holds power and how firmly."), which the bar excludes. The ones that **pulled me out**, by family:
- **Plot hooks** (the worst, and slotless): "They have seen the same unmarked cart pass their door three nights running, and have not wondered why." (B, D, E); "They have been slowly acquiring a controlling interest in a competitor through intermediaries." (C, D, E); "Their landlord has doubled the rent and will lower it only if they report on the family next door." (C, D, E); "Their son has been seen at night with people who do not work, and comes home with coin." (C, D, E); "Resistance fighters kept records that would expose people still in power" (B, D, E); "…the agents' handler is someone the [thorp/town] trusts, and the players have already met them" (A, C).
- **Relationship lines** (name-slotted but read the same): "# has refused # a small favour for the first time in years." and "A post opens at midsummer, and only # or # can fill it." (B, C, D, E each, and both are the landing's "Notable connection" or "Tensions" line in some of them); "# and # trained together and have competed ever since. The settlement keeps score, and so do they." (B, C, D, E).
- **NPC secret:** "Has been reading #'s correspondence through an intermediary. Nothing damaging yet. But they keep looking" (B, C, D, E); "Has been cutting [trees/stone] beyond the [camp's/quarry's] bounds" (A, B).
- **NPC voice:** "Offers a seat, a meal and the gossip of the road before you have taken your coat off." (the innkeepers of B, C, E); within D, "How they deal Asks good questions about your journey." twice.
- **Headline:** "A settlement shaped by the accumulated weight of …: no single defining moment, but enough of them that the character formed anyway" (D, E), a list of event names presented as a quote.
- **Within one town (bar 2(a)):** E's Relationships tab gives the same flavour line to two different pairs ("The alliance is three years old and has won every vote it needed.", "Both agreed, and neither is comfortable.", and two more). D gives one "How they deal" line to two people. CONFIRMED.

**Against bar 2(b)** (no signature line twice in a 10-town window of one configuration): unscorable as built. Five towns of five configurations are not a window of one. Yet even across different configurations, slotless hooks repeat in 3 of 5. This agrees with SAMENESS-MEASURE 2: plot hooks are the family to fix.

## One-line verdict per bar

1 findability **mostly met** (C, E all eight; belief the commonest miss) · 3 specific/neutral **not met** (4–6 of 10 against 8; 7–8 bookkeeping phrases on every players' page against 0) · 4 contradictions **not met** (new finds in every town, with a systematic owner-vs-players split in three) · 5 material **met in B, C, D**, but party-placing lines in A, C, D, E · 7 settings **themes, crises and threat met; culture and custom rite not met** · sameness **slotless plot hooks repeat across towns, as measured**. CONFIRMED vs PLAUSIBLE is marked per finding in FINDINGS.md.
