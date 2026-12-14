# THE MACHINERY'S WORDS INSIDE A TOWN'S CONTENT, MEASURED (PLAIN MEASURE 2, unit 2)

Tree `02e895319483` (this lane's tip at seating). Written 00:35 UTC on 2026-12-14. NOTHING HERE IS REWRITTEN: the town's
own voice is measured, not touched (N-90 point 1 (d), N-91 point 2 (j)). Nothing of the product or its tests changed.

## WHAT WAS READ

- THE TOWNS: the golden master's 525 configurations (`tests/helpers/goldenMasterCorpus.js`, each with its own seed),
  each BORN as the app births a town (`birthConfig` after `loadGenerationLawPayloads`). All 525 generated; none failed.
- AS PRINTED: per town, the 21 content tabs of the Summary, Systems and World groups, each rendered as
  `OutputContainer`'s `renderTab` hands it its props, on the owner's own page with a premium account, inside the
  dossier's voices audience; every collapsed toggle opened (two rounds); each block's text one line; every `title`
  (a tooltip) a line of its own. Then the Foundry export's journal pages (premium, faith unlocked), line by line.
- 835,981 lines (each printed line once per town and place): 7,238 a control's glyph alone (set apart); 88,606 the
  app's own words, equal to a census row of the app's surfaces (set apart, the census's matter); 740,137 THE TOWN'S
  CONTENT, classed here by 36 rule-sorts.
- THE TOOL, one command from the repository's root (about ten minutes; four shards):
  `TW_TREE=<short sha> node docs/chair/2026-12-13/nineteenth/plain-surface/town-words.mjs`. It runs
  `town-words.measure.jsx` (a measure, not a test: its name is one the suite's include does not match) through
  `town-words.config.mjs`, then classes by `town-words-sorts.mjs`. Writes `town-words-counts.md` (every sort, by
  place; the mixed surfaces split), `town-words.tsv` (each sort's 60 texts met in most towns) and
  `census-mixed-split.tsv`. Its 100 MB of lines stay outside the repository.

## THE HEAD FINDING: WHAT IS NOT THERE

Over all 525 towns as printed, NOT ONE LINE of the town's content carries a raw key (lower_snake, camelCase,
UPPER_SNAKE), a raw id, an underscore, a leak (`undefined`, `null`, `NaN`, `[object Object]`), an unfilled template,
a figure with three or more places, a signed modifier, a space before a stop, an "a" before a vowel, or "1 houses".
Each of those rules was planted with a line it must meet and fired on it, and stayed quiet on a plain line. The
machinery's own names (simulation, generator, seed, engine, pipeline) meet 74 lines by rule, and every one is plain
English by hand ("Survival rates variable", "the seed of banking", a house's "threshold"): NONE.

What the town's content does carry is the FORM'S MARK: labels, dots, brackets, arrows and slashes where a person
would write a sentence or a word.

## THE TWENTY SORTS A READER MEETS MOST

Ranked by towns, then by lines. An example is the line as read; a space between a glyph, a word and a count (for
"↓ Subordinate (1)", read "↓Subordinate(1)") stands where the page sets its parts apart by a gap. "Lines" counts each printed line once per town and place. Where the rule also meets
plain English, the hand reading says so in the sort's row. The place in the source is the line that composes the
printed shape (located by a search agent, five of them read again by this seat). The cure is ONE LINE, the cheapest
shape, FOR THE CHAIR'S RULING: nothing is proposed in words.

| # | sort | towns | lines | three examples, as printed (where) | the place that prints it | the cheapest cure's shape |
|---|---|---|---|---|---|---|
| 1 | A LABEL AND A COLON where a sentence belongs | 525 | 94,006 | "Military status: Infiltrated" (export, Defense); "Medical role: absent" (Magic tab); "Secret: Let a sick flock graze on the common pasture..." (a person's card) | `src/foundry/journalPages.js:77` (`kv`, every export field); `src/domain/display/dossierViewModel.js:599` (the magic roles); `src/components/new/npcComponents.jsx:598` (the card's Secret) | the export's fields stay a list (an export is a reference); on the page, the magic roles become one sentence or one row of a table with no colon |
| 2 | AN APP LABEL RUN INTO THE TOWN'S LINE with no stop | 525 | 82,105 | "How they deal Gives a room and a meal, and keeps an eye on who you sit with" (a card); "Magical stability Adequate" (Substrate tab); "Risk moderate" (Magic tab) | `npcComponents.jsx:591`; `src/components/new/tabs/SubstrateTab.jsx:243`; `src/components/new/tabs/MagicTab.jsx:66` | on screen these are a label and its value side by side (a grid): the shape stands as a LABEL and a STATE unless the chair rules the card's field shape gone. The rule also meets some plain English that opens with a census label ("Kept in Seedtime, the first week."; not measured) |
| 3 | A LINE THAT STARTS IN LOWER CASE (a key humanized, or a fragment) | 525 | 42,596 | "instigator: an outside hand, unnamed"; "collaborates: no power gains" (Crisis tab); "the miller" (export, a person's page) | `src/components/new/tabs/CrisisTab.jsx:138` (`roleLabel: reason`; the role words `src/domain/crisis/crisisCast.js:104`) | the crisis's role rows read as one sentence each ("No power gains by collaborating."); the tooltips that repeat a trait ("self-serving", 11,434 lines) are dropped |
| 4 | A MIDDLE DOT joining a name and a state | 525 | 42,433 | "Houses of worship · first of Religious Authorities" (a card); "Religious Authorities loses · its own people feel the crisis first" (Crisis tab); "Merchant Guilds · a little stronger than its own members make it" (Power tab) | `npcComponents.jsx:460`; `CrisisTab.jsx:163`; `src/components/new/tabs/WhoRunsThisTownPanel.jsx:112` | the dot becomes a comma or "and" where the two halves are one sentence (the crisis's and the power's); between a house and a power on a card it stands as a separator |
| 5 | A COUNT IN BRACKETS after a name | 525 | 10,979 | "Merchant Guilds (2)" (People tab's group head); "Lodging (1)" (Services tab); "↔ Dependent (3)" (Power tab) | `npcComponents.jsx:113`; `src/components/new/tabs/ServicesTab.jsx:365`; `src/components/new/tabs/power/PowerStrata.jsx:438` | a section head's count is the app's LABEL: it stands, or the count goes where it repeats what the list shows |
| 6 | A UNIT CUT SHORT | 525 | 9,205 | "13y ago" (History tab); "Disaster - 13y ago · still relevant today" (History's tooltip); "Economic - 99y ago" (History's tooltip) | `src/components/new/tabs/HistoryTab.jsx:147` and `:226` | "13 years ago" in both places (one template each) |
| 7 | A BRACKETED CAUSE OR CONDITION after an entry's name | 525 | 8,763 | "Secrets (GM only)" (export, every town); "Vulnerable (decisions shaped from outside)" (Power tab); "Grain milling (a day away)" (Services tab) | `journalPages.js:233`; `src/generators/power/governanceNarrative.js:336`; the service names in `src/data/institutionServices.js:1775` (printed by `src/components/new/serviceComponents.jsx:89`) | the export's head names whose page it is once, without brackets; the stability word gains its cause as a clause; the catalog's bracketed names are the town's catalog (about 800 distinct): one display map at `serviceComponents.jsx:57` or the catalog's names themselves |
| 8 | THE APP SPEAKS TO THE READER (you, your, yours) | 525 | 8,737 | "The faith’s god and the name of its house of worship are yours to set." (Faith tab, 501 towns); "How they deal Sends you on your way." (a card) | `src/domain/dossier/faithReading.js:368`, printed by `src/components/settlement/FaithSection.jsx:336` | BY HAND: only the faith's line is the app's voice (501 towns, one line): GONE or the Guide. Every other hit is a person's manner toward the party, the town's voice, not this rule's matter |
| 9 | A SLASH BETWEEN TWO WORDS | 525 | 8,386 | "Weavers/Textile workers" (Services tab and its tooltip "View Weavers/Textile workers profile"); "Military/Guard" (People, Power, export); "Gold/silver ore → jewelry" (Services tab) | the catalog names `src/data/institutionalCatalog.js:765`, `src/data/factionLabelSiblings.js:31`, `src/data/resourceChains.js:111` | the catalog's names (337 distinct) given one word or "and": a catalog edit, which moves goldens and births (FOR THE OWNER'S SIGNING if built) |
| 10 | TWO OR MORE LABELLED FIELDS IN ONE LINE | 525 | 6,355 | "Flaw: cowardly Temperament: intuitive"; "Flaw: petty Temperament: level-headed"; "Flaw: domineering Temperament: generous" (a card) | `npcComponents.jsx:486` (the trait chips, `src/domain/dossier/entityLinks.js:213`) | on screen two chips; as read, a form. One phrase ("Cowardly, and intuitive") or the chips stand as LABELs |
| 11 | A LINE THAT IS ONLY A FIGURE | 525 | 6,080 | "1", "2", "3" (export, the people's quick table, the Power column); "100" (Power tab, a power's weight) | `journalPages.js:211`; `PowerStrata.jsx:355` | a table's cell is a figure: it stands; the Power tab's bare weight gains its word or goes |
| 12 | AN ARROW STANDING FOR A WORD | 525 | 3,759 | "Grain → bread, Grapes → aged wine, Livestock → leather goods, +2 more" (an institution's card, every town); "Stone→cut stone→stone blocks→buildings→monuments" (Resources tab); "Camel herds → camel leather" (Services tab) | `src/domain/display/institutionProfile.js:167` (printed by `src/components/primitives/InstitutionCard.jsx:163`); `src/components/new/tabs/ResourcesTab.jsx:58` | "Grain into bread" or "bread from grain": one template at `institutionProfile.js:167`; the chain's row a sentence |
| 13 | THE DM OR THE PLAYERS NAMED in a town's line | 525 | 2,414 | "Secrets (GM only)" (export, every town); "What the players see first" (Crisis tab); "DM In truth, the accounts hide the criminal house's money passing through." (Institutions tab) | `journalPages.js:233`; `CrisisTab.jsx:176` (`src/domain/crisis/crisisPage.js:40`); `src/components/primitives/CardVoice.jsx:88` | these are the app's section heads for a DM's page (a LABEL): they stand; "GM" against "DM" elsewhere is a one-word-for-one-thing row (unit 4). By hand, "a singer or player", "hires players" (about 150 lines) are plain English |
| 14 | A WORD DOUBLED by a chip beside a head | 525 | 2,359 | "Services Services offered" (an institution's card, every town); "General trade Trade dependent" (Services tab); "The Occupation Occupation Legacy catastrophic" (History tab) | `InstitutionCard.jsx:159` and `:161`; `HistoryTab.jsx:140` to `:142` | the chip is dropped where it repeats the head (`InstitutionCard.jsx:159`); the History type chip is dropped where the name holds its word |
| 15 | A CONTROL'S GLYPH PRINTED IN A LINE | 525 | 2,139 | "↓ Subordinate (1)"; "Noble Houses ↓ Grand Merchant Oligarchy declining"; "↳ 1 member · first Felix Brauer" (Power tab) | `PowerStrata.jsx:438`, `:452`, `:361` | the glyph gives way to its word ("under", "below"); "first Felix Brauer" lacks its "of" (`PowerStrata.jsx:364`) |
| 16 | A LIST CUT SHORT with "+N more" | 525 | 1,405 | "..., Livestock → leather goods, +2 more"; "..., +4 more"; "Iron ore → tools, ..., +1 more" (an institution's card) | `institutionProfile.js:236` (and `:246`, "Gates production of") | the list printed whole, or "and two more": the app's truncation inside the town's line |
| 17 | A SENTENCE ABOUT THE SCREEN AND THE MACHINERY'S JUDGMENT, inside the town's page | 525 | 525 | "Each bar shows how ready the settlement is for that threat, as judged at the first survey. A longer bar is safer." (Defense tab, every town) | `src/components/new/tabs/DefenseTab.jsx:430` | GONE (N-90 point 1 (c): a sentence about a part of the screen, and the machinery's "first survey"). Not in the census: a template the census did not hold. By hand, "assessed interest rates" and "a locked drawer" (46 lines) are plain English |
| 18 | A DASH FOR A MISSING VALUE | 512 | 850 | "{long-dash}" in a cell of the export's Resources and Production page (496 towns); the same in the people's quick table, its "Member of" cell (354 towns) | `journalPages.js:421` and `:211` | the empty cell left empty, or the row not printed where it has nothing |
| 19 | AN OFFICE PRINTED AS A MEMBERSHIP | 19 | 75 | "Town watch · member of Town Mayor"; "Town watch · member of Feudal Appointee"; "Pack animal trader · member of Feudal Stewardship" (a card) | `npcComponents.jsx:460`, the words from `src/domain/people/cardPowers.js:66` (`member of ${power}`) | where the power is one office, "serves the Town Mayor" (one branch at `cardPowers.js:66`). BY HAND: the rule meets 289 towns, but "member of Merchant Guilds" (a body) is plain English; only the offices count |
| 20 | A LARGE FIGURE WITHOUT ITS COMMA | 84 | 117 | "Population: 21400" (export, Overview); "Settlement cannot cover ~10727 lbs of food per day (25% of needs)" (Viability tab and export) | `journalPages.js:116` (`kv` prints the raw number); `src/generators/economy/foodBalance.js:457` and `:503` | the figure through the app's own number format at those three places |

Below the twenty: a score out of a total ("72/88 isolation-support capacity", Viability tab, 36 towns; it also names
the machinery's quantity) and the 13 sorts at zero. The whole table by sort and place is `town-words-counts.md`.

## THE HAND READING, IN SHORT

- TRUE AS COUNTED: sorts 1, 3, 4, 6, 7, 9, 10, 12, 14, 15, 16, 18, 20. MOSTLY TRUE, the noise named in its row: 2, 13,
  17. TRUE ONLY IN PART, the true count given: 8 (the app's own line, 501 towns), 19 (19 towns, 75 lines). The
  app's own LABEL in a form a person reads easily: 5, 11.
- THE PREDECESSOR'S EVIDENCE (`render-unmatched.tsv`) is met: "Connection: Blacksmith ..." is sort 1 (the
  Institutions tab, 3,104 lines); "Docks/port facilities" and "Military/Guard" sort 9; "member of Feudal Appointee"
  sort 19; "Governed by Household Council · Tense" sort 4.
- A LINE OF THE APP'S OWN, UNCOUNTED BY THE CENSUS, found here: sort 17's sentence (a template). It goes to the
  census's rows by the builder's hand.

## THE WHOLE TABLE BY SORT (part 2)

`town-words-counts.md` holds it whole: every sort with its towns, lines and distinct texts; three examples of each;
the lines of every sort met at least once by every place it prints (21 tabs, their tooltips, 16 export pages); the
lines by place. `town-words.tsv` holds each sort's 60 texts met in most towns, with their places. The whole list of
texts (every text of every sort) is written by the same command outside the repository (`town-words-full.tsv`).

## THE CENSUS'S TWO MIXED SURFACES, SPLIT (the predecessor's RESUME PLAN, point 3)

Every row of the census on DATA and DOMAIN-DISPLAY (34,234) is marked by what the 525 towns print:
PRINTED-IN-A-TOWN when its text is printed as a town's content in at least one town (exactly, or standing inside a
printed line by its longest plain part of twelve letters or more); NOT-SEEN otherwise. Rows:
`census-mixed-split.tsv` (census id, surface, kind by rule, split, file, line).

| surface | printed in a town | not seen | all |
|---|---|---|---|
| DATA | 5,869 | 21,652 | 27,521 |
| DOMAIN-DISPLAY | 651 | 6,062 | 6,713 |
| both | 6,520 | 27,714 | 34,234 |

- PRINTED-IN-A-TOWN is THE TOWN'S: 6,520 rows the builder of the app's surfaces reads no further.
- NOT-SEEN IS NOT THE APP'S BY THAT ALONE: it holds the app's own words of those files, the catalog these 525 towns
  did not draw, and what prints only on a view not read (a player's view, a free account, an edit, a campaign). It is
  the set unit 3 marks.
- THE CENSUS'S RULE MISREADS THE TOWN'S VOICE: all 160 rows of the mixed surfaces that the census's rule classes
  MACHINERY and that a town prints are, read by hand, the town's own lines ("what is left of the debt" read as the
  screen's left; "Find a new source of supply" read as an instruction; "there's always work for us" read as the
  app's "we"). Their MACHINERY mark is withdrawn: they are TOWN.

## NOT REACHED, BY NAME

- THE PDF EXPORT: drawn by `@react-pdf` from the same view model as the Foundry pages (`src/pdf/lib/viewModel.js`);
  not rendered here. Its words are the Foundry pages' in the main, not proved.
- THE FAITH AND WAR AND THE TIMELINE EXPORT PAGES: they print only with a live campaign (the Realm is a closed door).
- A PLAYER'S VIEW, A SHARED PAGE, A FREE OR SIGNED-OUT ACCOUNT: only the owner's premium page was read.
- THE NOTES GROUP (what a person writes) and THE NARRATIVE LAYER'S PROSE (an AI pass, not run).
- THE DOSSIER'S HEADER ROW and its action band (`src/components/dossier/DossierHeaderRow.jsx`), rendered by the page
  around the tabs: the Overview tab's identity line was read; the header itself was not.
- A town after an edit, an event or a crisis applied by a person; a phone's width (the tabs' text does not change by
  width in the source read).
- A text drawn as a picture (an SVG chart's labels) and a tooltip given by a component other than `title`.
