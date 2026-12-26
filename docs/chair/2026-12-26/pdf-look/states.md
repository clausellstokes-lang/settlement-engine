# The states of the document

Read from the code, before anything was built; nothing was run. HEAD: the export as it is on the joined copy. S/ = src/pdf/sections/, P/ = src/pdf/primitives/, L/ = src/pdf/lib/.

=== 1. MUST FIX FIRST ===

1.1 STATE THAT LEAKS BETWEEN TWO EXPORTS. It is real, not theoretical: the worker is a keep-alive singleton (src/utils/generateSettlementPDF.js:122-133, reason in src/utils/pdfRender.worker.js docblock). The main-thread fallback also keeps its modules (generateSettlementPDF.js:215-243). Neither Map below is ever cleared.
- P/PageChrome.jsx:104 `STOOD` (movedOn 105-109, Again 110-112): list name + row index -> page number. The keys carry no settlement id:
  - `houses-${group}` S/Institutions.jsx:186
  - `ties-${kind}` S/Relationships.jsx:231
  - `people-${group}` S/NotableNPCs.jsx:86
  - `hooks-${source}` S/PlotHooks.jsx:102
  Effect: a group name or "continued" printed or missing wrongly when row k-1 holds an old page. Within one in-order pass k-1 is rewritten just before k. The exposure is two renders in flight at once (the worker's onmessage is async and allows overlap) and layout passes that visit a row without its predecessor.
- L/personPage.js:2 `PERSON_PAGE`: npc.id -> page. Written S/NotableNPCs.jsx:85, read S/NPCQuickRef.jsx:35. NPCQuickRef prints before NotableNPCs, so it always reads an earlier pass's value. A second export of the same settlement in another variant or paper size can show the first one's page. A person missing from NotableNPCs keeps an old number.
- Not leaking: `pageOf` (SettlementPDF.jsx:175, made per render); L/crisisMarksOnPage.js:18 WeakMap keyed by record; `NOTED` and `UNBUYABLE_VENTURE_MARKS` (constants).
- Already so today, same class: src/domain/display/townPrinted.js:51 `held`, reset per export by `keepAsTyped` (SettlementPDF.jsx:138). Safe one after another, not for two overlapping renders.

1.2 PICTURES ARE READ BY A PATH THAT ONLY NODE CAN OPEN (they lie in public/print/ now; the names below are older)
- SettlementPDF.jsx:230, 235, 244, 254: art-v/title-{summary,systems,world,notes}.jpg
- S/Cover.jsx:208 `COVER_ART`: art-v/cover-town.jpg
- P/PageChrome.jsx:31 `LEAF`: vellum/ + {hair|flesh}-{1|2}.jpg (36)
- HEAD's Cover comment records that react-pdf warns and draws nothing when an <Image> string cannot be read, so a miss is silent. The brand seal is an inline data URI for that reason (src/pdf/assets/brandSeal.js).

1.3 FORBIDDEN IMPORT. S/EconomicsTrade.jsx:444 imports isTransit, isNecessity, isTerrainCritical and terrainCriticalsOf from src/components/new/tabs/economicsView.js. tests/architecture/layerBoundaries.test.js ("src/pdf imports NOTHING from src/components or src/store", exact zero, no allowlist) will be red. That test's own cure: move the pure part to src/domain/display. economicsView.js itself imports only domain/ and design/ modules.

1.4 PROPS THAT DO NOT REACH THE DOCUMENT
- `sheetSize` (SettlementPDF.jsx:103) and `extraPages` (57) are not in the props built by generateSettlementPDF.js (list from about line 378). They reach only the draft's test harness.
- "Plain paper" exists nowhere. It would need to switch off Leaf (P/PageChrome.jsx:32), the PartTitle art (64) and the Cover image (S/Cover.jsx:187). palette.card (= PAPER '#F5EBD3', theme.js:35) is also the ground of every page (theme.js sheet.page / sheet.coverPage; PageChrome 62), so plain paper still prints cream unless that changes too.
- LETTER is half done. sheet.page always uses A4 margins; the `letter` margin entry is unused. Fixed A4 widths: S/HistoryFounding.jsx:230 W=487; S/Overview.jsx:284 width=487 (Letter with A4 margins gives 504). Cover and PartTitle do compute W/H by size.

1.5 PAGES FED BY HAND. S/DraftPages.jsx MagicPage and TraditionsPage print only from `extraPages` (SettlementPDF.jsx:187, 193, 242, 249). They read page.standing, .uses, .reliance[0], .lines, .notes with no guard (13-19). "Magic" does not exist in today's export; a real data source is needed. TraditionsPage is a second design for a chapter the real S/Traditions.jsx still prints in the old look.

=== 2. CONTENT LOST OR CHANGED (HEAD vs draft) ===

COVER (S/Cover.jsx)
Dropped:
- "Founder edition" (HEAD:196; isFounder && !isAnonymous). isFounder is still passed (SettlementPDF.jsx:228) but unread.
- "Narrated" on the cover (HEAD:201).
- "Free preview. Forge your own at settlementforge.com" (HEAD:312; isAnonymous). No caller in src passes isAnonymous: true today: src/components/SingleDossierSuccessPage.jsx:207 passes false, the other callers omit it. It is reachable by prop and pinned by a test.
- Dominant race from the line under the name (HEAD:144; `subtitle` 144 is now dead).
- Ordinary-years sentence prosperityInCrisisLed (HEAD:257, crisis only).
- Owner's safety line safetyQualifierLed (HEAD:264).
- Writable form field cover.campaign (HEAD:339) -> an empty ruled row (182).
- "N more inside." when there are more than 2 crises (HEAD:121) and the plural "Active crises" (HEAD:91).
- humanize() fallback for a custom crisis name (HEAD:102). Draft 181 prints crisisNamePrinted(...) raw, so a custom key can print raw.
- a short dash for a missing population (the draft drops the piece).
- The settlement's own counterseal (HEAD:331) moved to the title sheets (P/PageChrome.jsx:66).
Added: trade access and age (175-176).
Two crises: two Ledger rows with the same React key "Active crisis" (Ledger key = label, P/Dense.jsx:90).
Overflow (estimate): facts start at 56.5 percent of the sheet and the seal is fixed at bottom 34, leaving about 286 pt on A4 and 265 pt on Letter. No crisis needs about 204 pt; two crises with 2-3 line summaries about 300 pt, more with a two-line name. The text would run into the seal.
Dead code: StatCell, CrisisRow, COVER_FOOT, subtitle, and the EditableText, safetyQualifierLed, prosperityInCrisisLed, HouseCountersealSeal, pageGeo and pt imports.

EVERY PAGE (P/PageChrome.jsx): the head chip "Narrated" / "Settlement dossier" is gone (HEAD:50-54); narrativeMode is accepted at 114 and ignored. An AI edition is now marked only by the PDF subject (SettlementPDF.jsx:226), chapter notes (P/Dense.jsx:76), the Overview thesis kicker (S/Overview.jsx:70) and the Guidance chapter.

CONTENTS (S/TableOfContents.jsx): chapter numbers, entry.note, the word "page" and the narrated chip dropped.

TONIGHT (S/TonightAtTheTable.jsx:139): writable form field tonight.scratch and its GoldRule dropped (HEAD:140-141; 6/6/4/2 lines by number of crises). Now a bare heading "Notes for tonight" followed by RuledRest's own "Notes". A print shows both heads, one under the other. With under 116 pt left RuledRest draws nothing (PageChrome 90-91), so the heading can stand alone.
=> Both writable fields of the document are gone; no section now gives a TextInput. The NotesField import (18) is dead. tests/pdf/pdfFieldManifest.walker.test.js pins the exact set of field names.

OVERVIEW (S/Overview.jsx)
- "Each tension is described in chapter N, History." (HEAD:157) -> "(middle dot) Described in History", printed only inside the line of sides (165). A tension without parties loses the pointer.
- Empty facts drop out instead of a short dash (FactGrid 310). Severity, prosperity and safety tones gone.
- Conflict: stakes now stand on the issue's line, before the description (180-181).
- Bug: the outer condition 189 is wider than its two halves (190, 203). With only o.character present and History printed, an empty black rule prints.

INSTITUTIONS (S/Institutions.jsx)
Dropped: custom house mark (HEAD:176-211, source 'custom': "*", ground, edge); group count and "N hampered / degraded / vulnerable" (HEAD:99; dead CategoryHeader 107-137); chainDepth (HEAD:193); notableUnits "Notable:" (HEAD:304); pressures, up to 4 (HEAD:315).
Kept and moved: statusReason now after connection/backs (203); "Hooks" head -> "Hook:" lines (215).
A custom house is now indistinguishable, while services (S/Services.jsx:127), resources and custom chains keep "*". I found no line in the PDF that explains "*".

NPCs (S/NotableNPCs.jsx)
- "Personality" line dropped (HEAD:207). It is the only home of a personality stored as one string (L/viewModel.js personalityStr; temperament and flaw are then null).
- Faction label with its link beside the name dropped (HEAD:153-157, 279, 336-340). The power now shows only as group name and in powerLine.
- Heads "The most influential / Others with influence / Everyone else" dropped; people are grouped by first power (59-60).
- SILENT LOSS: line 59 joins settlement.npcs to vm.npcs.sorted by id and filters misses with no fallback. Duplicate ids collapse in `byId` (57) but keep two identical React keys (67).
- CLIPPING RISK: every person is wrap={false} (84). HEAD:133-139 set the full card to `wrap` because a long AI blurb plus several secrets exceeds a page and react-pdf then cuts off the tail. tests/pdf/notableNpcsByteRender.test.js holds that case.
- "Some" people now also print house mark, blurb, facts and ties. "Rest" (brief) also print house, powers, wants, dealing, secrets.
- The list of ties becomes one joined line (94).
- Dead: FullCard 100-213, and OtherNamesGrid, OtherNameRow, CompactGrid, CompactCard.

NPC QUICK REFERENCE (S/NPCQuickRef.jsx): place order -> A to Z (68); two columns -> one register; faction EntityRef link dropped (`links` 27 unused); race and gender both print under the head "Sex", 40 pt wide (24-25, 34); columns At and Page added. "At" uses institutionHouseLabel (28), not houseNameShownIn as NotableNPCs does (53), so the two chapters can name one house differently. Column heads do not repeat on a second sheet. Dead: half, left, right.

HISTORY (S/HistoryFounding.jsx): "Founding (N years ago)" -> "Founded" (233); order now tensions, founding, prose, events (HEAD: founding first); state prose prints without its own headings (123); editable names for founding fields and lasting effects gone (plain text, same words); severity only if a title or type exists (156-157); severity colours gone. Year labels (240) can overlap for clustered events.

ECONOMICS (S/EconomicsTrade.jsx): income bars and the red for criminal income dropped (HEAD:150-154). Exports prose now under both columns (180). MARK COLLISION: "*" on Imports = land gives too little (178), while renderedTradeLabel prints "*" for custom goods (84).

SMALLER
- S/PowerStructure.jsx: state prose moved below the governance paragraph (90). bandOf (115-117) prints " (strong)" with no name when the governing name is missing (HEAD printed nothing). Modifier colours gone. Legitimacy ruler added (61).
- S/Relationships.jsx: nothing dropped; titles and a count added. An unnamed kind leaves a blank margin.
- S/ResourcesProduction.jsx: red of "Depleted" gone. S/Services.jsx: red of criminal services gone; key={s.name} (136) collides for two equal names.
- S/SystemStateSnapshot.jsx: foundations with an empty word drop out (FactColumns filter, P/Dense.jsx:347).
- S/PlotHooks.jsx: same text; roomOfFirstRow (82) unused, so a heading can part from a tall first row.
- S/DefenseSecurity.jsx, IdentityDailyLife, SupplyChainFlow, TownRumors, ViabilityAssessment: no content dropped.
- P/Dense.jsx: StatStrip ignores `large` and `tone`; Ledger 85 drops a value of 0; Ruler 326 draws 0 for a missing score. P/CardVoice.jsx: byline on the quote's line; roots and bond joined.

=== 3. SECTIONS: WHEN THEY PRINT / LOOK ===
Variants (src/pdf/variants.js): draft_brief (DB), canon_dossier (CD, default), timeline_packet (TP), campaign_state (CS). ALL are audience 'owner'. No players' variant exists; a "player's variant without secrets" would be new work. The only audience switch I saw in a section is Tonight's (`audience`, S/TonightAtTheTable.jsx:38); buildViewModel is called with dmView: true (SettlementPDF.jsx:143).

Section | variants and condition | look in draft
- Cover | all | new
- TableOfContents | all | new. Estimate: about 22 chapters need about 758 pt; A4 body is 738, Letter 688, so it can run to a second sheet
- Part titles | one per tab with at least 1 chapter (202) | new
- Overview | DB CD CS | mixed. OLD: Active crises 95-127 (crisis; red Pills, red "(angle mark)"), thesis 69-73 (AI), warnings and "What the facts leave out" 220-230 (coloured bullets)
- Tonight | DB CD CS | mostly old structure recoloured: Eyebrow labels in red and black, 0.4 pt lines 78, 123
- CrisisSections | inside Tonight, only with a crisis; 2 crises in 2 columns, 3+ in 3 | UNTOUCHED, old
- SystemStateSnapshot | all | new
- PlotHooks | DB CD CS | new. "No plot hooks recorded." kept
- Institutions | DB CD | new. "No institutions recorded." kept (87). A crisis adds ordinaryLine (82) and row marks
- Services | DB CD | grid new; absences still coloured Tags (100). "No services recorded." kept (85). Empty kinds are not printed, they appear in absences
- EconomicsTrade | DB CD | mixed. OLD: neighbours' trade 193 (linked settlements), food account 213, StatusCards 225 (only if flag pdfVisualChains is off), custom chains 247, shadow economy 273, issues with "(bullet)" 282. A siege stops trade: Imports column empty (178)
- ResourcesProduction | DB CD | mixed. New: ResourceRow. OLD: Tags 54, Pills 110, 0.3 pt lines 224
- PowerStructure | DB CD CS | new, except RuleAndSuccession 134-166 (played or occupied town: HairRule + ruled heading = double rule, Tags)
- WhoRunsThisTown | in Power, self-gating on vm.dm | UNTOUCHED (Callout tone bad :45)
- DefenseSecurity | DB CD CS | new, except crisis Callout 112-129 and vulnerabilities BulletList 286
- ViabilityAssessment | DB CD | OLD except the "Reliance on magic" heading 73: toned labels, HairRules, "(angle mark)" "(bullet)" "x", 0.3 pt lines. Magic legality only with a live world (87); Crisis effects only with a crisis (183)
- NPCQuickRef, NotableNPCs | DB CD | new. "No NPCs recorded." kept in both
- Relationships | DB CD CS, only if relationshipsHold (47) | NPC ties new. OLD: neighbours 73-106, emergent conditions 109, cross-settlement contacts 141, conflicts 180, "(bullet)" 332, coloured RelPill. These need a campaign or linked neighbours; not in the tried settlement
- IdentityDailyLife | DB CD | Culture new, rest old (HairRule 84, slate AI passage labels 95). AI passages 90
- Traditions | mirror present: CD CS if canon; DM's own rites: every variant, any phase (163) | UNTOUCHED, old
- HistoryFounding | DB CD | new; Callout "Summary" 109 and severity Pill 180 remain. The axis needs an age (214)
- TownRumors | DB CD, rumours present (172) | new
- FaithWar | CD CS, canon + live world + faithUnlocked | UNTOUCHED, most old look of all: boxed Stats with ground, border and radius 61 (prints as a pale patch on vellum), 7 HairRules, Tags 324-330, "(bullet)" 342 and 420, toned words, typed capitals 167, 182, 286, 396
- Timeline | CD TP CS if canon | UNTOUCHED: card with 2 pt red left bar and flat ground 59-60 (opaque patch on vellum), "(bullet)" 80. Canon without events prints "No events recorded." 32
- AIAppendix "Guidance" | DB CD if narrated | UNTOUCHED: P/Section.jsx heading, slate accents, 01/02 numbers 87 and 160, "(bullet)" 53

States:
- Draft: no Timeline, FaithWar or lit Traditions, so no Notes tab unless narrated.
- TP: Summary holds Foundations only; no Systems part.
- NARRATED WITH AN EMPTY APPENDIX: SettlementPDF.jsx:198 and 256 gate on `narrated` only, while AIAppendix returns null (35). The draft then prints a "Notes" title sheet, a Contents row and a file tab leading to nothing. HEAD had the Contents row but no title sheet.
- AIAppendix is the only user of Section.jsx left (HEAD's old Contents was the other). I did not re-check whether Section.jsx sets the `chapter-<key>` anchor and calls onPage; without both, the Guidance link and page number are dead.
- Thorpe or hamlet: SupplyChainFlow prints a flat list without need groups (S/SupplyChainFlow.jsx:109, 125).
- isFounder comes from src/components/SettlementDetail.jsx:446 and generate/ExportDraftButton.jsx:81. SettlementCard.jsx:193 does not pass it (as today).

=== 4. PRIMITIVES ===
New: PageChrome, Dense (ChapterBand, ChapterHeadline, StatStrip, Ledger, Ruler, RegisterHead, FactColumns, WordColumns, LabelBlock), Heading (rule above levels 1-3, `color` ignored there), PowerSays, CardVoice/CardRoots.
Half: Callout (titled one is ruled; the kicker keeps its tone), Pill (`large` ignored, toned word stays), StateProse (margin only), HouseCountersealSeal (`ink` added).
Old: Dense BulletList (coloured "(bullet)" 175), GoldRule 275, HairRule 289, Tag 297; Section.jsx (accent bar 25, number); BarMeter.jsx (no caller left; dead import in EconomicsTrade); Visuals.jsx (StackedBar with coloured dots, ChainRow, ScoreCard, StatusCard; only StatusCard is called, flag off); StatTile.jsx (no caller seen); Editable.jsx field boxes 120-124, 175-180 (no caller asks for a field now).
Unchanged, no look of their own: PrintText, ProseText, EntityRef (links print red through palette.gold).
theme.js: gold and bad are the same red, good and cool the same ink, so tone="good" and tone="cool" no longer differ, nor bad and gold. type.label is capitals and red, so every untouched old label becomes a red capital label. palette.ai stays slate (38). swatch keeps old tints '#F0E8D8', '#FAF3E8' (210, 213).

=== 5. OTHER VALUES THAT CAN BE MISSING ===
- S/Overview.jsx Opened 285: first letter by slice(0,1) (a quotation mark, or half of a surrogate pair); splits on spaces only, so line breaks are not handled; the text is cut before PrintText's townPrinted, so a phrase running over the cut is not corrected.
- S/Overview.jsx levelOf 303: matches by printed label; any reworded label loses its ruler.
- S/HistoryFounding.jsx:118: Ledger `after` takes the raw founding value; an object would reach Text.
- S/DefenseSecurity.jsx:171: missing row.score -> ruler at 0. Line 275: neither status nor score -> three blanks.
- S/FaithWar.jsx:168 posture.label may be undefined (prints an empty box); deity.effects.length 337, doc.terms.map 294 and b.divergence.length 459 are unguarded (as today).
- PageChrome name fallback 'Settlement' (119) differs from Cover's UNTITLED_SETTLEMENT (Cover 140).
- SettlementPDF.jsx:181-182 numbers services before institutions, but PARTS (200) and the render order (236-237) print institutions first. `no` is now only a truthy flag (historyNo).
- SettlementPDF.jsx:210 onPage keeps the LAST page told; HEAD kept the smallest.
- PartTitle height 118 + 23 per chapter: a nameless-kind overflow is not handled, but 8 rows (Systems, World) fit.

=== 6. TESTS THAT PIN WHAT CHANGED (seen in their text or titles, not run) ===
Certain from the text: tests/pdf/restoredSubsections.test.js:448-450 (Founder edition, Free preview); tests/architecture/layerBoundaries.test.js.
Likely: tests/pdf/ pdfFieldManifest.walker (exact field set), coverFootApart, headingsKeepTheirRow, notableNpcsByteRender, printedDossierCures (order of people; quick reference), printedPeopleHeld, npcNoLookVoiceTell, pageChromeFixedLeading, printPaletteContract, pdfCureInstitutionsStrip.
restoredSubsections calls Cover(...) as a plain function, so a hook in a section it calls that way would throw. ChapterBand and PageChrome now use useContext (P/Dense.jsx:58, PageChrome.jsx:115).
Draft harness to remove: tests/pdf/zz-draw.test.js, zz-real.test.js (the first can import a missing ../../src/pdf/draft/Book.jsx).

=== 7. NOT READ OR NOT CHECKED ===
- Read in full or nearly so: SettlementPDF.jsx, variants.js, all sections, all primitives. HEAD versions were compared by diff, not each read whole.
- Read in part: theme.js, L/viewModel.js, generateSettlementPDF.js, economicsView.js (imports only), the tests (titles and matched lines).
- Not read: L/viewModelBodySlices.js, L/headlines.js, L/crisisPrint.js, the domain/display leaves, src/utils/generateCampaignPDF.js, the Foundry export. Whether the campaign book shares PageChrome, theme.js or these sections was NOT checked and matters: it would inherit the new palette and frame.
- the print of the draft was not opened; 44 of its 46 pictures were not looked at.
