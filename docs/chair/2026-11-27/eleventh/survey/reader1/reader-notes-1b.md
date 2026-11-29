# READER SURVEY-1B — running notes (the second half of the independent read of the survey's first half: S-A, S-B, S-B2, S-C and their merge)

Own cloud container (4 cores, 15 GB). Scratch: the session scratchpad `rs` (outside the repository; linked as /home/user/rs).
Every number below is from my own scripts unless a line says it is the FIRST READER's (marked **[R1]**: theirs, from
`reader-notes.md` at b9f4a4036 and the four at-once findings as the chair ruled them). Hours from `date -u`.

## 0. Setup (2026-11-28, session start 14:11 UTC)
- Brief `prompts/START-READER-SURVEY-1B.txt` on the chair's record `lane/chair-2026-11-08` at ceffec463; my branch
  `lane/reader-survey-1b-2026-11-28` is cut from that tip. First line to the chair 14:13 UTC.
- `npm ci` exit 0; `git fetch --unshallow origin`; `review-fixes-2026-07-08` fetched. `package.json`/`package-lock.json` equal on
  every tree I judge (one `node_modules`, linked into each worktree).
- TREES (detached worktrees beside the repository, each resolved by hash): BASE 777733a2a; TABLE a518d4244 (S-B, S-C, S-B2,
  S-B-3); FINAL b2a9010fe (S-A, S-A-2, S-A-3, S-A-4); S-B ALONE 6fee24b4e; THE MERGE (scratch: a518d4244 with
  `git merge --no-commit --no-ff b2a9010fe`, uncommitted); B5 (scratch: a518d4244 with `owesDebtShown` cut to the stress or the
  tension, byte for byte the function as it stands on the line at a03ba9359: ruling 122-B-5 simulated, to say what it moves at the
  merge); two mutant trees (mutT a518d4244, mutF b2a9010fe).

## Method
- CORPORA C and V (`rmeasure/tools/plan-C.json`, `plan-V.json`, 900 births each; V's config is the tree's DEFAULT_CONFIG with
  `_randomizePriorities`, the same rows the page clash census births), RE-BORN ON EVERY TREE.
- HARNESS (`tools/hR.jsx`, `buildR.mjs`, `bootR.mjs`, `runR.mjs`; my own, built from the measuring seat's bundle method and the
  122 reader's notes): one esbuild bundle a tree, plain node under jsdom, four niced workers, a fresh process every 30 to 60 births,
  a warm-up dossier discarded in each. Per birth: the born record (sha256 of its JSON); the stamp a save composes
  (`{ ...record, publicProse: composePublicProse(record) }`, as `lib/saves.js` writes it); THE OWNER's DOSSIER (the tree's
  OutputContainer, every group, tab and disclosure, the tree's own `walkDossier`); A FRESH SHARED PAGE
  (`projectShareVeil(toPublicSafe(stamped), writeShareVeil(null, []))`, readOnly, no save id, playerView: `publicDossier` true, as
  PublicDossierView mounts it); A PAGE STAMPED ON THE BASE read on the tip (rendered where the base's stamped JSON differs from the
  tip's; an equal input is the same page); and over the SAVED record (JSON round trip): THE PDF's CHAPTERS (`generateSettlementPDF`
  itself, the worker absent so its own main-thread path runs, `@react-pdf/renderer` mocked to host elements and `pdf()` capturing
  the element; each child of `<Document>` a chapter, each outermost `<Text>`/`<Link>` a line), FOUNDRY (`generateFoundryModule` as
  `SettlementDetail.jsx` calls it: through `printRecordOf` on a tree that holds it; `buildZip` captured; each journal page's
  markdown lines), THE TONIGHT SHEET (`TableView`) and SESSION MODE rendered as components.
- LINES (`scripts/an-diff.mjs`): records by sha256; the stamp block by block; every printed line of every surface, base against
  tip, a pair EXPLAINED only where a unit's own replacement turns the base line into the tip line (S-A: the tree's own
  `institutionDescShown` / hook gate on that town's record, owner audience on the owner's surfaces, reader audience on the
  projection for the share; S-B2: a sentence of one of the four solvency pools replaced by a sentence of the same pool, templates
  of base and tip). Everything else is listed.

## (6) THE MERGE, part 1 — the merge itself and the static closures (CONFIRMED by execution, 14:20 and 14:41 UTC)
- `git worktree add --detach ../rs-merge a518d4244`; `git merge --no-commit --no-ff b2a9010fe`: "Automatic merge went well"; NO
  CONFLICT; the two diffs from 777733a2a share NO file (`comm -12` of the two name lists: empty); 64 files staged, left
  uncommitted in the scratch tree. Nothing resolved by judgement. (The first reader found the same on the old tips **[R1]**.)
- THE STATIC CLOSURES (`scripts/closure.mjs`: esbuild's metafile with the tree as its root, import statements only, a dynamic
  import() not followed; the source bytes of each module; the closure bundled alone and minified beside it: a PROXY, the real
  build is (6) part 2), BASE 777733a2a -> MERGE, every module anew:
  * FIRST PAINT (`src/main.jsx`): 257 -> 257 files, NONE ANEW; `facts/factVocabulary.js` +1,236 B. Minified alone +167 B.
  * THE GENERATION WORKER: 466 -> 467: ANEW `facts/nothingLaidBy.js` 1,200 B; factVocabulary +1,236, factsOf +434. +272 B.
  * THE PDF RENDER WORKER (`utils/pdfRender.worker.js`): 625 -> 626: ANEW `facts/nothingLaidBy.js`; moved the economy desk's
    own files (economy.generated +1,941, factsAnswered +1,176, solvencyShown +208, economyStateProse −2,254) and FINAL's
    `dossier/plotHooks.js` +883 B and NOTHING ELSE of FINAL: no table rides the worker (S-A-2 holds on the merge). +1,032 B.
  * THE ADVANCE WORKER: 735 -> 736: ANEW `facts/nothingLaidBy.js`. +479 B.
  * FOUNDRY's EXPORT (`foundry/generateFoundryModule.js`): 546 -> 547: ANEW `facts/nothingLaidBy.js`; the economy desk's files and
    plotHooks.js +883 (it is handed the gated record by `SettlementDetail.jsx`'s dynamic import of `printRecord.js`). +1,027 B.
  * BESIDE THE FIVE, THE PDF EXPORT ON THE CALLER's THREAD (`utils/generateSettlementPDF.js`, the lazy export chunk): 349 -> 360:
    ELEVEN ANEW, ten of them FINAL's (`printRecord.js`, `institutionDescShown.js`, `storedHookShown.js`, `lineOnFinal.js`,
    `pairPlace.js`, `data/institutionDescVariants.js` 206,152 B, `data/npcData.js` 184,975 B, `data/historyData.js` 114,251 B,
    `data/people/handlerTieLines.js` 17,875 B, `data/historyDescVariants.js` 8,814 B) and TABLE's nothingLaidBy.js; minified alone
    2,205,429 -> 2,548,812 (+343,383). The S-A-4 delta added nothing to any of the five closures (the same picture as the first
    reader's on the old tips **[R1]**, which I re-executed rather than carried).

## (6) THE MERGE, part 2 — the build and the boot (CONFIRMED, 14:43 UTC; in the scratch merge tree; no tracked file changed after)
- `npm run build`: exit 0 ("built in 1m 9s"; the prerender wrote 313 static route documents). `VERIFY_DIST=1 npx vitest run
  tests/build/bootSmoke.test.js`: exit 0; 11 cases: 9 passed, 0 failed, 2 skipped (the FLAGGED-bundle cases, which ask
  VERIFY_ENGINE_REMOTE_DIST=1: the VITE_ENGINE_REMOTE=true artifact was not built or booted by me, as the 122 reader's method).
- THE REAL BUILD, BASE 777733a2a (built the same way, exit 0) -> MERGE, vite's own chunk sizes (kB): FOUR CHUNKS ANEW, all FINAL's
  (`printRecord` 2.48, `lineOnFinal` 1.53, `institutionDescShown` 1.28, `storedHookShown` 1.23); none gone. pdfRender.worker
  3,148.69 -> 3,149.09 (+0.40); advanceInterval.worker +0.48; generation.worker +0.27; customContentPreview.worker +0.27;
  engine-core 320.16 -> 320.34; coherence-lazy +0.09; data-lazy 2,028.35 -> 2,029.74 (+1.39); SettlementsPanel +0.90;
  InstitutionsTab +0.24, DossierSearchResults +0.25, DossierSearchBar +0.17, TableView +0.17, SessionMode +0.19, PlotHooksTab +0.12,
  DefenseTab +0.12; economyStateProse −0.74. FINAL's three tables (institutionDescVariants, npcData, historyData) were ALREADY in
  the shared lazy data chunk on the base: the closure proxy's +343,383 B on the export's caller thread is not what the real build
  ships (+1.39 kB to data-lazy and the four small chunks).

## (1) S-B ALONE (6fee24b4e), part 1 — at the function level, every record of C (CONFIRMED, 14:58 UTC; `scripts/an-sbfn.mjs`)
- On the base's 900 saved records of C, composed by the base's code and by 6fee24b4e's: THE STAMP (`composePublicProse`, every
  desk's drawn rungs as a save writes them) BYTE-EQUAL 900 of 900; THE PDF's WOVEN POSITIONS (`buildPrintProse`) BYTE-EQUAL 900 of
  900. `economyStateProse` called bare differs in 214 towns, and only in the unprinted provenance: the rung unit's
  `pieces[0].vid`/`index` (the base counted the index into SOLVENT_LINES' filtered copy, S-B into the whole pool; e.g. C dp-thorp-2,
  COMFORTABLE v4 printed on both trees, provenance index 1 -> 3; the stamp's `shippedProseOf` drops provenance). A NIT for (10):
  the field is named `vid` and holds an index on both trees. V (16:50 UTC): the stamp 0 of 900, the PDF's prose 0 of 900, provenance only
  in 64. The rendered S-B sample (every sixth town of C and V): below.

## THE DELTAS' AT-ONCE-2 PLANTS on FINAL b2a9010fe (CONFIRMED by render, 14:56 UTC; `tools/hS.jsx`, `bootS.mjs`, `scripts/an-at2.mjs`:
## the owner's page and a fresh shared page through the tree's OutputContainer; the search box typed with each house's own name and
## the result region read; the Institutions and Defense tabs read; each house's three texts (stored, owner re-answer, reader re-answer)
## found or not on each surface)
- V dp-metropolis-105: ONE house re-answered for the owner (Customs house). OWNER: the search card and the tab print the owner's
  re-answer ("Duties are taken here on goods passing through the port or the main roads."), never the stored line. READER: the search
  card and the tab print the stored line (its set reads the roster: not share-safe). Card and tab DISAGREE on 0 houses (they did on
  35faf3361 **[R1]**: the card re-answered by the owner's rule on a reader's page).
- C dp-village-0 with its Ale house re-classed Criminal (hidden whole by the default veil), and again with a planted criminal house
  named "Market" (the catalogue's market's name): the reader's page with the planted house SHOWN (its default-hidden whole eye
  toggled) against the default: the only lines that differ are that house's own card ("Ale houseCriminal" and its line; "MarketCriminal");
  every other house's description, on the tab and on the search card, 0 differ; the Maltster's stored "...supplying the alehouses
  nearby." prints both ways (as stored: its set reads the tavern). The `market` atom does not read the planted "Market" (false before
  and after), and the served stamp moves in 0 blocks on base and merge (C dp-thorp-5, dp-hamlet-3, dp-village-0, dp-village-12).
- A CASE FOR THE RULINGS CHECK (S-A-1's share rule, "a line whose atom reads anything a DM can hide prints AS STORED"): V
  dp-metropolis-105's READER page prints "Duties are taken here on goods passing along the main roads." on the same page that lists
  "Docks/port facilities" (and "Airship docking"): nothing is hidden there that the line leans on, and the reader's own page refutes it.

## (9) THE REGISTERS — the doors in CHECK mode on each tip (CONFIRMED, 15:12 UTC; `scripts/doors.sh`; `sh scripts/gate-tail.sh`)
- TABLE a518d4244: `wiring-census.mjs --check` exit 0; `check-observed-shape-readers.mjs` exit 0 (S-B-3 re-took it by its door:
  frozenAtSha 47595d5 -> 2713591, the manifests and execution-tree digests); `check-writer-reach.mjs --report` exit 0 (LIT 705,
  DARK 1406); the lighting walker and the prose wiring census walker exit 0 (113 cases). EVERY REGISTER TABLE MOVED IS AT ITS DOOR.
- FINAL b2a9010fe: observed-shape exit 0; THREE RED, EACH AS `survey/final/PROOF-registers.md` NAMES IT FOR THE JOIN's DOOR:
  wiring census exit 1 "docs/content/wiring-census.json is stale" (the four new modules: producerIndexFiles); writer-reach exit 1,
  "STALE bank member: religious on stocks is now LIT-NAME" (LIT 705 -> 706, DARK 1406 -> 1405, judged 12,726; pending-surface debt
  none); the lighting walker "the estate's file count moved ... expected 3837 to be 3827" and the prose wiring census walker (the
  same stale file). None re-recorded on the branch, none hidden: as named.
- MY OWN SLIP, SAID: probing `node scripts/wiring-census.mjs --help` in FINAL's scratch worktree ran the census in WRITE mode and
  rewrote `docs/content/wiring-census.json` there (15:15 UTC; local, never committed or pushed). Restored at once from the tip's
  own blob (`git show HEAD:docs/content/wiring-census.json`); `git status` clean after; the door outputs above ran before it.

## THE CHAIR's RULINGS, part 1 — S-A-1's share rule, measured (CONFIRMED, 15:17 UTC; `scripts/an-sharefalse.mjs` with FINAL's own reader
## on the base's saved records, which equal FINAL's: records 0 moved, below)
- The rule: on a reader's page a description whose set reads anything but the terrain or the crisis prints AS STORED
  (`institutionDescShown.js :: SHARE_SAFE_DIMENSIONS`). C: 34,407 described houses, the owner's rule re-answers 0. V: 33,099
  houses; the owner's rule re-answers 42 (FINAL's own figure); the reader's rule re-answers 26 of them (the terrain and crisis sets);
  THE OTHER 16 PRINT AS STORED, and on the PROJECTION THE READER IS SERVED (the default veil) the owner's rule refuses the stored
  line in 16 of 16 and admits it in 0: SIXTEEN READER PAGES OF V PRINT A DESCRIPTION THEIR OWN PAGE REFUTES, all a Customs house
  "by road" in a town whose docks the same page lists (dp-metropolis-4, -19, -29, -32, -43, -44, -49, -56, -62, -71, -82, -96 and
  four more; e.g. dp-metropolis-4: reader "Levies charged on all trade in and out by road, collected by officials of crown or town."
  / owner "...by road or harbour, ..."). A dock is no house a DM can hide whole (only a criminal, clandestine or illegal house has a
  card eye; identity fields carry no eye). Re-answering on the projection would cure all 16 and, by construction, read nothing the
  projection does not show. Ruled on in the report.

## (5) THE NEW SENTENCES, READ COLD — S-A's (CONFIRMED, 15:23 UTC; `scripts/an-coldSA.mjs`: FINAL's own readers on every saved record of
## C and V; each re-answered line read beside the facts it speaks of; the rendered pages below confirm where each prints)
- DESCRIPTIONS, 42 in 41 towns, ALL V (C: 0): THE CHARCOAL BURNER 26: the stored no-forest twin ("Turf-covered kilns ... whenever wood
  can be had") back to its original "Kiln crews in the surrounding woodland supply charcoal ..." in 26 towns whose terrain IS forest
  (`terrain: forest` true 26 of 26): TRUE of each. THE CUSTOMS HOUSE 16: "by road" -> "by road or harbour" / "via the port or main
  roads" / "through the port or the main roads" in 16 towns each holding Docks/port facilities or a Harbour master's office (14 both,
  2 the office alone): TRUE of each. On the READER's page: the 26 charcoal lines re-answered (a terrain set), the 16 customs lines as
  stored (see THE CHAIR's RULINGS, part 1).
- HOOKS, 4 towns: C dp-hamlet-26 and V dp-hamlet-106, "The Guild War" (13 and 27 years ago) in a town with no guild (`guild` false):
  its stored guild hook ("Someone is sabotaging both guilds ..." needs market and guild; "A journeyman denied mastership ..." needs
  guild) DROPPED, nothing admitted in its place; the History tab still names the past war (a past event: it sequences). V dp-town-107
  (a town of 324: population small), the watch captain's loyalty hook "Three guards have gone missing ..." (needs guardPresence and
  population ≥ middling) -> "A prisoner in their custody knows something valuable. So does someone with reason to ensure they never
  speak." (needs guardPresence): TRUE of it. V dp-metropolis-127 (trade route isolated), the senior guild master's "A shipment they
  weren't expecting arrived ..." (excludes route: isolated) -> "A business rival has offered them a partnership with terms so good it
  must be a trap. ..." (declares nothing): TRUE of it. None ungrammatical; none false of its town.

## (3) THE CENSUS's BLIND CLASSES, part 1 — (a) THE NOTES IT COUNTS AS PRINTED WITHOUT CONFIRMING (CONFIRMED, 15:33 UTC)
- METHOD: the census's OWN renderer (`scripts/census/page-clash.render.census.jsx` of a518d4244, in a scratch copy `rs-cen` whose one
  edit also writes each page's notes and claims; `scripts/cen60.mjs` drives the tree's own `renderPlan`) on a FIXED SAMPLE OF SIXTY
  PAGES: seeds 7, 37, 67, 97, 127 of each size, C and V.
- On the sixty: 21,155 notes stand on an atom; 5,833 (27.6 %) unconfirmed (the builder's corpus-wide figure is 23.9 %); by pool the
  unconfirmed are table rows drawn at birth: `trade-list:imports` 2,659, `rareSecrets:deeds` 981, `trade-list:exports` 382,
  `rareSecrets:ties` 256, `DS-GEN-18::BOUGHT-IN` 126, `rareSecrets:natures` 124, ... COUNTED AS PRINTED, THEY STILL MAKE 0 CLASHES
  on the sixty (the census can only over-count by this class).
- READ AGAINST THE FINAL RECORD instead (`scripts/an-cen60.mjs`: every note's atoms answered by `atomHolds` on the desks' facts of the
  final record; the crisis permissions `crisis: any` / `crisis` / `no crisis` read as the kernel reads them, not as atoms): 14 of
  21,155 notes stand on an atom the final record refuses, ALL CONFIRMED PRINTED, ON ROWS THE CENSUS NEVER ANSWERS FROM THE RECORD
  (only a specific row's `recorded` side is): 13 `safetyProfile:SAFETY_LINE_SIBLINGS#1` (`no prosperity: ≤ comfortable`; e.g. "Hired
  swords back the garrison.", "The adventurers' charter hall coordinates emergency response to threats.": the twin drawn at birth on
  `factsOf({ institutions })`, where the rung is unknown), on C dp-city-7, -37, -67, -97, -127, dp-metropolis-7, -37, -67, -97, -127,
  V dp-city-67 and two more; and 1 `npcData:NPC_FACTION_LOYALTY` (V dp-metropolis-127, the loyalty hook FINAL re-answers). READ:
  none is a clash a reader would see (the twins say nothing of money; the hook is S-A's and cured on FINAL). Class (a) hides no
  real clash on the sample; the census's eye on the record is narrower than SURVEY-DESIGN §2's "the record is the only arbiter".

## (7) WHAT 122-B-5 WILL MOVE AT THE MERGE, READ ON a518d4244 (CONFIRMED, 15:30 UTC; `scripts/an-b5.mjs`: TABLE's own code against the
## scratch tree B5, which is a518d4244 with `owesDebtShown` byte for byte the function on the line at a03ba9359 (the stress or the
## tension); every saved record of C and V; the stamp as composed (the owner's desk rungs), as SERVED (a reader's), and the PDF's prose)
- C: `place debt` 88 -> 63 (25 towns stand on the hook leg alone; the first reader's 25 **[R1]**). THE STAMP MOVES IN 24 OF THE 25
  (economy:economics 24, viewModel:viability 13, defense:threat 7), composed and served alike; THE PDF's PROSE 24; OUTSIDE THE 25: 0.
- V: 79 -> 61 (18 hook-only); the stamp 15 of the 18 (economy 10, viability 9, defense 5), the PDF 12; outside: 0. (The chair's
  "about 63 | 61 towns": reproduced.)
- WHAT IT MOVES, read: at a518d4244 these towns print S-B2's debt lines on the owner's tabs AND on the reader's stamped page where,
  by 122-B-5's own words, nothing is owed now. C dp-thorp-8: "Farofundus earns a middling living, and what is left at the year's end
  goes to pay what it owes." -> "With a little left over each year, Farofundus gets by on a farm surplus, and every year people argue
  over how to spend it."; dp-thorp-42: "Mingjin is neither rich nor poor, but it owes money, and the debt takes what a good year leaves
  over." -> "Mingjin pays its way from year to year, and nobody here calls the thorp poor."; dp-thorp-128: the header as dp-thorp-8 and
  the rung "The thorp is comfortable to look at, and it owes money all the same." -> "The thorp lives comfortably from year to year,
  with no money set aside for a bad one.". The first reader's finding (4), ruled 122-B-5: at TABLE's tip as it stands these 24 | 15
  pages are false of their towns; the merge of the line cures them and moves nothing else.

## (7) A DM-ONLY-BY-CLASS THING A STAMPED READER LINE LEANS ON (CONFIRMED, 15:42 UTC)
- STRIPPED BY CLASS (`scripts/an-stamplean.mjs`: TABLE's composer on every saved record of C, the stamp compared AS SERVED, i.e.
  through the share's own projection, so a key the denylist strips (`gmAdvisory`) is never counted): every hook taken off
  (`plotHooks`, `crisisHook`, every key named hook) moves the served stamp in 24 towns of C (economy:economics and viewModel:viability:
  the hook-leg towns of `place debt`, 24 of the 25); every secret taken off: 0; the DM's notes (`dmNote`, `dossierNotes`, `tabNotes`,
  `notes`): 0; all three: 24 (the hooks). V: below.
- THE WIDEST FORM (`scripts/an-pubcompose.mjs`): the stamp composed on the FULL record against the stamp composed on the record's OWN
  PUBLIC PROJECTION (`toPublicSafe`, the draw's seed put back), both served; anything the projection strips (hooks, secrets, the DM's
  notes, a person's goals, ties and corruption, the crisis cast's inputs) would move a block. The composer's static closure does reach
  `domain/crisis/crisisCast.js`. On every fifteenth town of C (60): 4 towns move, ALL hook-leg towns (dp-thorp-105, dp-thorp-135,
  dp-hamlet-45, dp-metropolis-15: "Chernogorod has money in hand, but it is owed elsewhere: ..." on the served stamp, where the
  projection's own composition says "The metropolis could go through a bad season with its arrangements intact, ..."; its "Debt Crisis"
  event carries 2 hooks on the record, 0 on the projection). The full corpora, on the merge: below.

## (1) TABLE a518d4244 AGAINST THE BASE, CORPUS C — CONFIRMED (rendered, 15:52 UTC; `scripts/an-diff.mjs`)
- RECORDS: 900 of 900 equal by sha256. THE STAMP differs in 166 towns (economy:economics 161, defense:threat 27).
- EVERY PRINTED LINE THAT DIFFERS: OWNER 240 lines in 166 towns: S-B2 238 (a sentence of one of the four solvency pools for another
  of the same pool) and S-B2 "slot filled" 2 (C dp-village-5, dp-village-13: the standing-of-living tile printed NOTHING on the base
  and prints COMFORTABLE v6). SHARED PAGE 240 in 166, the same. PDF 242 in 166: S-B2 238 (in the Defense chapter's woven paragraph,
  where the weave speaks the town as "Its"/"The town": "Its accounts have money in hand: the town can buy ..." -> "The town has money
  in hand, but it is owed elsewhere: ...") and 4 "slot filled" (the two tiles, each with its heading "The standing of living").
  FOUNDRY 0, TONIGHT 0, SESSION 0. THE PAGE STAMPED ON THE BASE, read on TABLE: 0 lines differ (TABLE moves nothing at view).
  LINES NO UNIT EXPLAINS: 0.
- THE SIX S-B2 LINES, towns of C that print each (owner = share = PDF): C3 v4 24, C3 v5 45, MODERATE v5 27, COMFORTABLE v5 16,
  COMFORTABLE v6 97, STRONG v14 20: THE BUILDER's OWN PER-LINE COUNTS (`S-B2-MOVED.txt`), reproduced exactly.

## (5) THE NEW SENTENCES, READ COLD — S-B2's on C (CONFIRMED, 16:00 UTC; `scripts/an-coldB2.mjs`, the rendered pages above)
- THE DEBT LINES (C3 v4, C3 v5, MODERATE v5, COMFORTABLE v5, STRONG v14): TRUE where `place debt` stands on the stress or the tension;
  FALSE OF THEIR TOWN where it stands on the hook leg alone (a past Debt Crisis): C3 v5 9 towns, C3 v4 11, COMFORTABLE v5 7, MODERATE v5
  3, STRONG v14 5 (dp-town-48, dp-metropolis-15, -17, -49, -58): the first reader's finding (4), ruled 122-B-5, cured at the merge
  (THE 24 TOWNS of (7) above). None ungrammatical (the tier noun is spoken: "The thorp is comfortable to look at, and it owes money
  all the same."). STRONG v14's "has money in hand, but it is owed elsewhere" reads that the money is owed, not the town: plain enough.
- COMFORTABLE v6 ("... lives comfortably from year to year, with no money set aside for a bad one."): 97 towns, the survival band Weak
  96, Critical 1: TRUE of each; no line on its page claims money put by (the only neighbours a money net catches are FOOD lines: "Food
  is steady here, if not generous, and every household has enough with little left over." 7, "Most households eat well, and what is
  left over is shared or put by." 3: the different thing the chair ruled at S-B-3).
- THE SAME DEBT TWICE ON ONE TAB: no tab prints two S-B2 debt lines (0). 30 TOWNS of C print an S-B2 debt line on a tab that says the
  place's debt in another sentence too: Economics 24 (the crisis line, e.g. dp-thorp-0 "Linyuan earns a middling living, and what is
  left at the year's end goes to pay what it owes." beside "Comfortable before the debt crisis; Moderate while it lasts."), Daily Life
  29 (e.g. dp-thorp-0 "Linyuan's treasury meets the year's costs. It does not meet the debt." beside "Indebted" and "What is owed to
  outsiders, and what happens when it is called in, is spoken of quietly if at all."; the Daily Life lines "The debt owed to an outside
  power is not mentioned in front of visitors." 10 and "Nobody here likes to talk about what the place owes, ..." 9 likewise). Not
  false; a repetition, and on Daily Life a tone against its neighbour (the tile says it outright beside "is not mentioned").

## (7) THE VEIL, BY MY OWN PLANTS — the merge (CONFIRMED, 15:56 to 16:01 UTC; `scripts/an-veil.mjs`, the merge's own code)
- METHOD: for each birth, the curate screen's model (`curateModelFor` on the record's public copy) gives EVERY address it offers
  (each section's groupings, its class switches, each card's whole eye and each depth eye); each is flipped ONE AT A TIME from the
  default veil (`toggleVeilDelta`), the share projected (`projectShareVeil(toPublicSafe(stamped), writeShareVeil(null, deltas))`), and
  against the default projection I compare: (a) every house's description AS A READER's PAGE PRINTS IT (the merge's
  `institutionDescShown`, audience reader; the Institutions tab, the search card and the Defense force card all read it); (b) every
  block of the SERVED STAMP (where S-B2's lines and every other line a reader's desks print live); (c) the two atoms `place debt` and
  `nothing laid by` on the projected record. A change that is not the flipped thing itself (its own description eye, a block
  `VEILED_PUBLIC_PROSE` drops for that very address) is a finding. The record re-stamped by the merge's own composer.
- SIXTY BIRTHS (every thirtieth of C and of V): 16,877 addresses (groupings 720, switches 496, depth eyes 15,567, whole eyes 94):
  FINDINGS 0 (descriptions 0, stamp blocks 0, atoms 0).
- THE 41 TOWNS OF V WHERE FINAL RE-ANSWERS A DESCRIPTION (the charcoal and customs towns): 26,416 addresses: FINDINGS 0. On V
  dp-metropolis-4 the Customs house's reader line moves under exactly two addresses, its own description eye and the class switch
  `class:institution:description` (its description hidden); no address of 796 removes a dock house from the projection.
- PLANT 1, A DM-MADE HOUSE (added as a DM event adds one, `createdByEventId`, carrying the charcoal set's original line verbatim as
  `desc`), ten births of C: 2,745 addresses: FINDINGS 0. (Re-answered by text on both pages: the first reader's established edge
  **[R1]**, named in FINAL's PROOF: a table line copied verbatim is re-answered.)
- PLANT 2, A CRIMINAL HOUSE NAMED "Market" (the catalogue's market's name), ten births of C: 2,755 addresses: FINDINGS 0; the
  `market` atom does not read it, and the served stamp does not move with it (above).
- SO: NO RE-ANSWERED LINE AND NO LINE ADMITTED BY `place debt` OR `nothing laid by` CHANGES WITH A VEIL STATE; neither atom reads
  anything a curate address reaches (the stress, a tension's type on the card's floor, the stored survival score). THE ONE THING A
  STAMPED READER LINE LEANS ON THAT A READER IS NEVER SHOWN is the hook leg of `place debt` (24 | 15 towns), which 122-B-5 takes out.

## (3) THE CENSUS's BLIND CLASSES, part 2 — (b) UNDECLARED DESK ASSERTIONS and (c) CODE-COMPOSED OR OTHER-POOL SENTENCES, corpus C
## (CONFIRMED by reading, 16:05 UTC; `scripts/an-blind2.mjs` on TABLE's 900 rendered owner pages; then every hit read by me)
- METHOD: word nets for the TABLED claims of THE PLACE (money in hand or laid by; a debt now; nothing laid by; poor or rich; its
  guild; a crisis coming beside the same crisis in force), each set against the record's own answer (`place debt` read BOTH as
  TABLE's reader and as 122-B-5's; the survival band; the rung; `guild`; the crises); a hit kept only where its subject is the place
  (the town's name, "the town", "it", "here"), and not on the Relationships, NPCs, Plot Hooks or Notes tabs (a person's own debt; the
  DM's seeds, ruled "a hook is a seed, not a state") nor a History timeline entry (a past event sequences, SURVEY-DESIGN §2). Each hit
  classed (b) if it matches a template of the six state-prose desks, else (c). Fewer than sixty pages hold a hit in each class, so I
  READ EVERY HIT PAGE, not a sample: (b) 21 pages, (c) 43 pages. (A first, wider net of 899 pages was read in part and was almost all
  a person's debt, negations such as "nobody here calls the town poor", and food "put by": the reason for the filters.)
- (b), 21 pages: REAL, the census cannot see them (they declare nothing it reads): DS-ECO-1 C1 v2 "... lives on a farm surplus and
  ends each year with money to spare." beside an outside debt in force, C dp-thorp-113, dp-hamlet-8, dp-village-27, dp-village-94 (4:
  the S-D residue the chair ruled REAL at 13:45, "4 | 3 move"); DS-ECO-8 PROSPEROUS v3 "There is money here and it goes into the town.
  Nobody argues about whether a thing can be afforded, only about whether it should be done." beside a debt in force, C dp-town-16,
  dp-village-94 (2: in TABLE's own later S-D measure, `S-D-MONEY.md` at de588c031, "2 C, 1 V"; not in the 13:45 ruling's text). NOT A
  CLASH: STRONG v14 (S-B2's line that says both, by design) 11; DS-GEN-13 "Townsfolk at X keep their savings at the bank ..." 7 (the
  townsfolk's savings, not the place's); one siege line drawn on the siege.
- (c), 43 pages: NO REAL CLASH: "Families lie in rows by household, whatever their ..." (a graveyard; "rich and poor") 34; "The ailing
  poor are nursed here" 3; Overview quotes of a past Debt Crisis 2; "A distant lord's officer, set here to watch the settlement and
  remit what it owes." 2 (dues to a lord, in towns that owe no outside debt: soft); "Wealthy families paying poorer ones to send sons
  in their place." and "A handful of rich merchant houses monopolise power here" beside a Poor rung 3 (some rich in a poor place).
- SO, ON C: every real clash these nets find is in class (b), all in the money family the chair's S-D has measured; class (c) adds
  none. What no net of mine can read is a clash in other words; the builder's and the first reader's line-by-line readings of the
  desks (29 undeclared money lines **[R1]**) are the wider reading.
- THE WIDEST FORM ON THE MERGE, EVERY RECORD (16:08 UTC): C 900: the served stamp moves ONLY in the hook-leg towns (economy header
  22, rung 12, defense:threat 7). V 900: the hook-leg towns (header 9, rung 6, defense 5) AND TWO FAMILIES OUTSIDE THE SURVEY, NEITHER
  DM-ONLY BY CLASS: `power:governance` 39 towns (the sentence names the seat's holder through an NPC field the public copy of a person
  drops: V dp-town-7 "Donal Murphy, the mayor, holds its seat." where the projection's own composition says "No one is named to its
  seat."; the same reader page prints "Connection: Lord Mayor Donal Murphy" and his NPC card) and `viability.isolationSupply` 57
  (it reads a stripped internal field; "People at Rotwalde make do with what they have; ..." prints on owner and reader pages alike).
  Both are the chair's A23 (stamped reader prose composed on the full record), the veil lane's; neither moves with these branches.

## (8) A DM's OWN WORDS — S-A-4's DELTA: AT-ONCE FINDING (sent 16:15 UTC by date -u; its first line said 16:24 in error, corrected by message) — CONFIRMED by render (`tools/hP.jsx`, `bootP.mjs`; the tree's
## own OutputContainer, generateSettlementPDF and generateFoundryModule, as harness A; each tree its own bundle)
- C dp-town-0 (Xiaxian, gates), its Town watch: NO EDIT: every surface prints the stored "...hold the gates."; A DESCRIPTION TYPED BY
  HAND ("Our own words: the watch walks the lanes at dusk and knows every door."): printed as typed on the owner's and the reader's
  Institutions and Defense tabs, the PDF's Institutions and Defense chapters and Foundry's two pages; AN EDIT EQUAL TO THE OTHER TWIN
  ("...keep the peace.", admitted there): as typed everywhere, on the born record and on the saved one.
- C dp-town-10 (Yuguan, NO GATES), its Town watch (stored "...keep the peace."), EDITED TO THE TABLE LINE THE FINAL RECORD REFUSES
  ("Part-time guards who walk the night and hold the gates.", needs `gate`): b2a9010fe and the merge print the DM's words on the
  Institutions tab (owner, reader), the reader's Defense tab, the PDF's Institutions chapter and Foundry's Institutions page, BUT
  "...keep the peace." (re-answered) on THE PDF's DEFENSE CHAPTER and FOUNDRY's "Defense & Security" PAGE (born and saved) and on THE
  OWNER's DEFENSE TAB of the SAVED record. 777733a2a and 35faf3361: the DM's words on all 16 readings. NEW WITH S-A-4 (2).
- WHY (read, then checked): `institutionDescShown.js :: editedDescsOf` is built from `walkUserEdits(settlement)` (its walk found
  `institution:desc:house` only); in a born record the row in `defenseProfile.institutions.<kind>[]` IS the house (one object), so the
  guard holds; after a save (a JSON round trip) it is a separate object that carries its own `_userEdits`, the ledger's walk does not
  visit it, and `printRecord.js` (its defence copies) and `DefenseTab.jsx :: ForceCard` re-answer it by its text.
- THE CHAIR's RULING (its message of 16:16 UTC, read 16:17): S-A-5 (record 7398db67d): "a house's copy is the same house; whether a
  description is the DM's is asked of the house through the ledger's one reader, and an edited description prints as typed on every
  surface"; SURVEY-FINAL cures it on top of its merge of the line (points 122 and 123 landed: 14f4acfd7); a short delta read to come.
  Kept as a numbered finding with its plant.

## (9) THE TESTS — MUTANTS, one edit of one cure each, in scratch copies of the tips (CONFIRMED, 15:56 to 16:17 UTC; `scripts/mutants.mjs`,
## `mutants.json`; the named test files run by vitest with the json reporter; each file restored after; baselines 0 red)
TABLE a518d4244 (baseline 50 cases | 105 cases in six files, 0 red):
- HELD: T1 S-B, COMFORTABLE v1 without `no place debt`: 4 new reds (viabilityTruePage x3, claimExclusions.walker); T2 the desks' door
  answers `place debt` false: 7; T3 `nothing laid by` false: 5; T5 S-B2, STRONG v1 without `no place debt`: 2; T7 S-B-3 reverted ("keeps
  nothing back"): 2; T8 S-C, the table without its `place debt` row: 4; T9 the walker's words without "pays its (own )?way": 3; T10 the
  census's keyed pools without the Weak survival pool: 1.
- HELD BY NOTHING (a finding, sent 16:17 UTC): the `place debt` NEED of each of S-B2's FIVE debt lines: T4 STRONG v14, T6 COMFORTABLE v5,
  T11 C3 v4, T12 C3 v5, T13 MODERATE v5, each with the mark removed: 0 new reds of 105. A debt line printing where nothing is owed would
  land green: the walker reads `said` words on the money side only, and the census cannot see a line that declares nothing.
FINAL b2a9010fe (baseline 39 cases in nine files, 0 red):
- HELD: F1 no description re-answered: 8 reds; F2 no hook re-answered: 6; F3 the PDF handed the stored record: 1 (the gate walker's ARM
  2); F4 S-A-3 removed: 1; F6 the search card told "owner" on every page: 2; F7 the force card printing `i.desc`: 2 (its component test
  and the house-description walker); F8 the shared page re-answering a roster set: 4.
- HELD BY NONE OF THE NAMED FILES: F5 the reader's default failing OPEN (no audience -> owner): 0 (the walker reds a CALLER that states
  none, ARM 1; the default's own direction is pinned by no behaviour test); F9 the Tonight sheet composed from the stored record
  (`TableView.jsx` without `printRecordOf`) and F10 the owner's Plot Hooks tab ungated: 0 in the named files; re-run against every test
  that touches the Tonight sheet (39 files) and the Plot Hooks tab (11): below.
THE MERGE: the survey's walkers and tests on the scratch merge (pageClashCensus.walker, claimExclusions.walker, claimExclusions,
finalLinesPrintGate.walker, houseDescReader.walker): 16 passed, 1 RED, the one the first reader foresaw **[R1]**:
`pageClashCensus.walker.test.js` "the fixed sample ... prints exactly the register's rows": "SAMPLE C:dp-hamlet-26: register ["guild"],
now []" (FINAL's hook gate cures the guild clash the sample pins); the sample's prosperity row prints 1 (C dp-hamlet-33). The register
is to be re-taken by its door at the join.
- THE CHAIR's RULING (its message of 16:18 UTC): S-B-4: "a line that says a tabled claim declares it, and the walker holds both sides
  of every row that has words (the debt's own words require `needs: place debt`, "nothing laid by" and its kin require `needs: nothing
  laid by`), with a case per new line that your five mutants red"; SURVEY-TABLE builds it on top of its merge of the line; a short
  delta read with FINAL's S-A-5 to come.
- F9 and F10 RE-RUN AGAINST EVERY TEST THAT TOUCHES THEM (16:30 UTC): F9b the Tonight sheet composed from the stored record, against
  the 39 files that name TableView, composeTonightSheet or SessionMode (583 cases; baseline 4 red, all `writerReach.walker`, FINAL's
  named red for the join): NEW REDS 0. F10b the owner's Plot Hooks tab ungated, against the 11 component and dossier files that name
  the tab (102 cases): NEW REDS 0. SO FOUR OF FINAL's PRINT-SITE CURES ARE HELD BY NO TEST: the Tonight sheet's and the Plot Hooks
  tab's gates (and, by the same walker rule, Session Mode's, which calls the same two), and the reader's fail-closed default (held only
  at the callers, by the walker's source scan). The finalLinesPrintGate walker knows a gate by the string `printRecordOf(` **[R1]** and
  lists neither TableView nor the Plot Hooks tab among the callers it holds.

## (1) FINAL b2a9010fe AGAINST THE BASE, CORPUS C — CONFIRMED (rendered, 16:38 UTC; `scripts/an-diff.mjs`)
- RECORDS 900 of 900 equal; THE STAMP 900 of 900 equal (FINAL works at view). ONE TOWN MOVES, C dp-hamlet-26 (its "Guild War" hook
  dropped, no guild): owner Plot Hooks 2 lines, PDF 9, Foundry 3, Session 2; SHARED PAGE 0 (no hook rides a share), TONIGHT 0, THE
  BASE-STAMPED PAGE 0. Every line is that one hook and what it carried: the hook; its card's heading "Economic Event" (FINAL's PROOF
  names it); the counts ("Ten hooks to pull; most of them belong to its history and its tensions (9)." -> "Nine ... (8).", "10 hooks"
  -> "9", "9" -> "8 hooks"); the PDF card's number "09" and priority "Low"; AND THE PDF's HISTORY CHAPTER LOSES ONE "Still relevant
  today" (the Guild War's): `domain/display/historyOpenThreads.js :: eventHasOpenThread` calls an event open while it carries any
  stored hook, the PDF reads the gated record, and THE OWNER's HISTORY TAB, which reads the record as stored, still draws that event's
  open dot ("· still relevant today" in its title). Screen and PDF disagree on that one mark (C dp-hamlet-26; V dp-hamlet-106 by the
  same hook): not said by the commits (10). LINES NO UNIT EXPLAINS: 0 (all twelve are the one dropped hook's own).

## (10) WHAT THE COMMITS CHANGE THAT THEIR MESSAGES DO NOT SAY (by reading the diffs, each item executed where it prints)
- TABLE 6cb01c881 (S-B, "the two missing claims are atoms; ...; SOLVENT_LINES retired") ALSO EDITS THE BUILD: `vite.config.js ::
  FIRSTPAINT2_LAZY_DOMAIN` gains `/src/domain/facts/nothingLaidBy.js` (the new leaf kept out of eager engine-core; the file's own comment
  says why, the message does not). The real build: engine-core +0.18 kB, first paint's closure unmoved but for factVocabulary.
- TABLE S-B: the economy desk's rung unit's unprinted provenance (`pieces[0].vid`/`index`) moves in 214 of C's 900 (an index into the
  whole pool, not into SOLVENT_LINES' copy); nothing printed moves (the stamp and the PDF's prose byte-equal 900/900). A nit.
- TABLE S-B (6cb01c881): COMFORTABLE v2's only mark `colour` is replaced by the two atoms (its test says "no longer colour").
- FINAL S-A-2: `TableView.jsx` and `SessionMode.jsx` call `printRecordOf(settlement)` whatever page they sit on, and `printRecordOf`
  states the OWNER's audience for every house; on a shared page the Table View is handed the projection (OutputContainer's
  `activeSettlement`). Harmless today (a reader's record carries no stored hook, and the Tonight sheet prints no house description),
  but S-A-4 (1)'s rule ("every caller states its audience") does not reach `printRecordOf`'s callers.
- FINAL S-A (site 2): the PDF's History chapter drops "Still relevant today" for an event whose only stored hook the gate drops, while
  the owner's History tab keeps its open dot (C dp-hamlet-26, V dp-hamlet-106; above).
- FINAL S-A-4 (2) (d2ca58a45, "one reader for a house's description") ALSO RE-ANSWERS THE DEFENCE PROFILE's COPIES in `printRecord.js`
  (the message says "one reader"; the copies are its new reach): the at-once finding (8) above.

## THE DELTAS ON THE LINE (asked 16:49 UTC; the line 14f4acfd7, points 122 and 123 landed): TABLE 41d8aa4f0, FINAL 56dafd580 (CONFIRMED)
- BOTH HOLD THE LINE (`git merge-base --is-ancestor 14f4acfd7`); `package.json`/lock equal to the base on the line and both tips.
- THE MERGE OF THE TWO MERGED TIPS (scratch `rs-merge2`: 41d8aa4f0 with `git merge --no-commit --no-ff 56dafd580`): "Automatic merge
  went well"; NO CONFLICT; 67 files staged (52 added, 15 modified). Nothing resolved by judgement.
- S-A-5, THE YUGUAN PLANT (C dp-town-10, the Town watch edited to "...hold the gates.", the record refusing it), every surface as before,
  born and saved: FINAL 56dafd580: 16 of 16 readings print the DM's words, 0 re-answered; the merge of the merged tips: 16 of 16.
- S-B-4, MY FIVE MUTANTS on a scratch copy of 41d8aa4f0 (the same finds, all five matched once; the same six files, now 123 cases,
  baseline 0 red): T4 STRONG v14 3 new reds; T6 COMFORTABLE v5 4; T11 C3 v4 4; T12 C3 v5 4 (each: the new per-line case in
  viabilityTruePage "each of S-B2's five debt lines prints where the place owes, and is refused by `place debt` where it does not",
  T13 MODERATE v5 3 (the same three): ALL FIVE RED NOW (0 of 105 red on a518d4244);
  the walker's both-sides case and its "THE READER'S FIVE MUTANTS" case; T11 and T12 also the 122-B-2 innocent town C dp-village-19).

## (1) TABLE AGAINST THE BASE, CORPUS V — CONFIRMED (rendered, 17:07 UTC)
- RECORDS 900 of 900 equal. THE STAMP differs in 83 towns (economy:economics 76, defense:threat 18). OWNER 118 lines in 83 towns: S-B2
  100, "slot filled" 18 (the 18 empty standing tiles of V now speak); SHARED PAGE the same 118; PDF 136: S-B2 100, filled 34, and 1 pair
  my explainer did not take (V dp-hamlet-116: the filled tile's line woven in front of its neighbour in the PDF: "The hamlet lives
  comfortably from year to year, with no money set aside for a bad one. Feeding Polako costs it. ..."): S-B2's, by reading. FOUNDRY,
  TONIGHT, SESSION, THE BASE-STAMPED PAGE: 0. LINES NO UNIT EXPLAINS: 0.
- THE SIX LINES, towns of V (owner = share = PDF): C3 v4 16, C3 v5 18, MODERATE v5 15, COMFORTABLE v5 10, COMFORTABLE v6 39, STRONG
  v14 15: the builder's own counts, reproduced exactly.

## (5) S-B2's LINES READ COLD ON V (CONFIRMED, 17:08 UTC)
- FALSE OF THEIR TOWN ONLY IN THE HOOK-LEG TOWNS (122-B-5's): C3 v4 6, C3 v5 3, MODERATE v5 3, COMFORTABLE v5 3, STRONG v14 3; else true.
  COMFORTABLE v6: 39 towns (Weak 38, Critical 1), true of each; beside it only food lines ("... shared or put by." 2, "... with little
  left over." 1). No tab prints two S-B2 debt lines; 18 towns print one beside another sentence of the place's debt (Economics 13,
  Daily Life 15).

## (3) THE BLIND CLASSES ON V (CONFIRMED by reading every hit page, 17:09 UTC): (b) 18 pages, (c) 50
- (b) REAL, all three in TABLE's later S-D measure (`S-D-MONEY.md`, de588c031): C1 v2 "... lives on a broad base of trades and ends each
  year with money to spare." beside a debt in force (1); PROSPEROUS v3 "There is money here ..." beside a debt in force (1); WEALTHY v1
  "Naglholm has reserves deep enough to ride out most of what could happen to it." beside its outside debt and STRONG v14, V dp-city-126.
  NOT A CLASH: STRONG v14 (10), "anyone with money to spare could buy their goodwill" (3, others' money), the townsfolk's bank savings
  (2), two siege lines drawn on the siege.
- (c) NO REAL CLASH: the graveyard's "whatever their standing" (23), "Wealthy families paying poorer ones ..." (13), the lord's officer
  who "remit[s] what it owes" (5), "rich merchant houses" (2), "the ailing poor" (2), arrival scenes whose "short of coin" is a buyer's
  (3), a past guild compact in History (1), a past Debt Crisis quote (1).
- RECORDS AGAINST THE LINE (`tools/hB.jsx`, `bootB.mjs`: every birth of C and V on the line 14f4acfd7, on 41d8aa4f0 and on
  56dafd580, sha256 of each born record): TABLE 900 of 900 equal on C and 900 of 900 on V; FINAL 900 of 900 on C and on V: RECORDS MOVED 0
  ON EACH MERGED BRANCH. (The line itself differs from 777733a2a in 261 | 226 births: point 123's birth cures, as landed.)
- THE MERGE OF THE MERGED TIPS against the line (17:21 UTC): every birth of C and V: 900 of 900 equal on each: records moved 0.
- Sent to the chair 17:17 UTC (the merge-of-merged-tips births after it, in the report); the chair accepted the deltas at 17:21 UTC.

## (1) FINAL AGAINST THE BASE, CORPUS V — CONFIRMED (rendered, 17:33 UTC)
- RECORDS 900 of 900 equal; THE STAMP 900 of 900 equal. OWNER 44 towns, 46 lines: descriptions 42, hooks re-answered 2 (V dp-town-107,
  dp-metropolis-127), dropped 1 (V dp-hamlet-106) and its card's heading "Economic Event". SHARED PAGE 26 towns, 26 lines: the charcoal
  descriptions (terrain sets), nothing else. PDF 44 towns, 56 lines: the 42, the hooks, and dp-hamlet-106's card, counts and "Still
  relevant today". FOUNDRY 44 towns: the 42 descriptions (11 of them with the apostrophe escaped, "A collier&#39;s kilns ...", which my
  explainer missed) and the hooks. TONIGHT 1 town (V dp-town-107, the loyalty hook). SESSION 3 towns, 4 lines (the hooks; dp-hamlet-106's card). THE PAGE STAMPED ON THE BASE, read on
  FINAL: 26 towns, 26 lines, the charcoal re-answers (made at view, so they reach a page saved before the change). LINES NO UNIT
  EXPLAINS: 0 (the explainer's 39 misses, each read: dp-hamlet-106's knock-ons 15 (its card, counts, priority, "## History",
  "Still relevant today"), Foundry's &#39; forms of the same re-answers 24 (11 charcoal towns x 2, the dp-metropolis-127 hook x 2)). With C: owner 45 towns, shared 26, PDF 45, Tonight 1: FINAL's own PROOF figures, reproduced.
- RE-READ WITH THE EXPLAINER TAUGHT FOUNDRY's ESCAPES (`&#39;`, markdown `\(`; 17:48 UTC): FINAL V's unexplained lines 39 -> 15, every
  one dp-hamlet-106's knock-ons (its card's heading, the hook counts and the sentence that counts them, the priority, "## History",
  "Still relevant today", the session card's heading). Foundry now: 44 towns, descriptions 42, hooks 3, dropped 1, as the owner page.
- FINDING 7 AND FINDING 3 AT 56dafd580 (by reading, 17:45 UTC): `HistoryTab.jsx`, `historyOpenThreads.js` and `HistoryFounding.jsx` are
  byte-equal on b2a9010fe and 56dafd580 (finding 7 stands there); no test the delta adds names TableView, SessionMode, the Plot Hooks
  tab or the reader's default (the new `dmEditDefenseCopies.test.jsx` calls `printRecordOf` itself; `viabilityTruePage.test.js` calls
  `collectPlotHooks` itself). Mutants F5b (the default, against all 12 files that name FINAL's readers), F9b, F10b and F11 (Session
  Mode's own gate, `SessionMode.jsx:201`, which F9 never touched) are queued at 56dafd580 after the render chain (scratch `rs-mutF4`).
- 122-B-5 AT 41d8aa4f0 (by reading): `owesDebtShown` is byte for byte the line's (14f4acfd7) and my b5 tree's; the file differs from
  the line's only by S-B's move of `nothingLaidByShown` to `facts/nothingLaidBy.js` and its comment. So the hook-leg towns' moves
  measured on b5 (stamp 24 | 15 towns, `place debt` 88 -> 63 | 79 -> 61) are 41d8aa4f0's.

## (3) THE CENSUS BY ITS DOOR AT TABLE a518d4244, C AND V — CONFIRMED (17:33 to 17:59 UTC; `node scripts/page-clash-census.mjs
## --workers=4 --out=...` in the tree, read-only mode; `scripts/census-cmp.mjs` against `scripts/.page-clash-census.json`)
- EXIT 0; 1,800 pages; 26.3 min. EVERY ROW OF THE REGISTER REPRODUCED, TOWN BY TOWN (13 rows equal, 0 differ); the fixed sample
  equal. prosperity 29 (C 23, V 6), guild 3 (C dp-hamlet-26, V dp-hamlet-106, V dp-hamlet-84), presence 1 (V dp-metropolis-136,
  unconfirmed), every other row 0. 629,688 notes stand on an atom; 150,287 (23.9 %) could not be confirmed printed and are counted.
- READ, EACH NON-PROSPERITY PAGE: presence V dp-metropolis-136 is a goal line drawn on `terrain: forest` beside the Charcoal burner's
  no-forest twin (a charcoal late write; FINAL re-answers it). guild C dp-hamlet-26 and V dp-hamlet-106 are the guild-conflict
  hooks FINAL's gate drops. guild V dp-hamlet-84 is a History entry ("... the major farming families and the guilds negotiated a
  formal compact ... It held for a generation.") beside "No guild keeps a house at Staroev's market": a past event, which by
  SURVEY-DESIGN §2 sequences; the census counts it as a present claim (an over-count, not a blind spot).

## (8) S-A-5's REACH — A DM's EDIT MADE AFTER A REOPEN (CONFIRMED by render, 18:20 UTC; `tools/bootP2.mjs`: born, stamped, saved and
## reopened (JSON round trip), THEN the roster house's description edited by `applyUserEdit` with free words, re-stamped, saved, reopened;
## the tree's own owner page, `generateSettlementPDF` and `generateFoundryModule`; at 56dafd580 (`bundleP-finalM`) and at the base)
- S-A-5 matches a copy to its house by identity, catalogue id + name (`institutionDescShown.js :: identityOf`). In the corpora no two
  houses share one (0 of 900 | 900 towns), but 214 C | 265 V Defense copies (7 | 9 %) belong to houses with NO catalogue id
  (Barracks, Citadel, Town walls, Palisade, Household levy, Citizen militia: each the same name and text as its roster house).
- C dp-town-10 Town watch (`town_watch`), edited after the reopen: at 56dafd580 the DM's words print on all six surfaces (owner
  Institutions and Defense, PDF Institutions and Defense, Foundry Institutions and Defense & Security); AT THE BASE the three
  Defense surfaces print the generated words. S-A-5 cures more than its regression.
- C dp-town-2 Barracks (no catalogue id), edited after the reopen: at 56dafd580 AND at the base the three Defense surfaces print the
  generated "Housing for guards or small garrison."; the Institutions surfaces print the DM's words. Edited BEFORE the first save,
  it prints typed on all six at 56dafd580 (the copy carries its own edit record after the save).
- SO: NOT A REGRESSION (the base does the same) and not a landing-stopper; but S-A-5's "the DM's words print as typed on every
  surface" does not hold for a Defense house with no catalogue id edited after a reopen. A cure would match by the roster's own
  identity for these (name and kind), or have the edit reach the copy.

## (6) THE MERGE (a518d4244 + b2a9010fe) AGAINST THE BASE, CORPUS C — CONFIRMED (rendered 17:59 to 18:25 UTC; `scripts/an-diff.mjs C merge`)
- RECORDS 900 of 900 equal. THE STAMP 166 towns differ (economy:economics 161, defense:threat 27): TABLE's own 166, nothing more.
- LINES ARE THE SUM OF THE TWO UNITS, SURFACE BY SURFACE: owner 167 towns, 242 lines (TABLE 240 + FINAL 2); shared 166, 240 (TABLE's);
  PDF 167, 251 (242 + 9); Foundry 1, 3 (FINAL's); session 1, 2 (FINAL's); Tonight 0; the base-stamped page 0. Explained: S-B2 238,
  S-B2 slot filled 2 | 4 (PDF), S-A hook dropped 1. Unexplained: 12, ALL C dp-hamlet-26's knock-ons of the dropped guild hook, the
  same 12 as on FINAL alone. NO INTERACTION: no S-B2 line differs between the owner page and the PDF (the PDF is handed the gated
  record, and no hook FINAL's gate drops or re-answers in C is a debt hook, so TABLE's hook leg answers the same on both).

## (6) THE MERGE AGAINST THE BASE, CORPUS V — CONFIRMED (rendered 18:25 to 18:50 UTC; `scripts/an-diff.mjs V merge`)
- RECORDS 900 of 900 equal. THE STAMP 83 towns differ (economy:economics 76, defense:threat 18): TABLE's own 83.
- LINES ARE THE SUM OF THE TWO UNITS ON EVERY SURFACE: owner 127 towns, 164 lines; shared 109, 144; PDF 127, 192; Foundry 44, 49;
  Tonight 1, 1; session 3, 4; the base-stamped page 26, 26 (TABLE V + FINAL V, town for town and line for line). Unexplained 17:
  V dp-hamlet-106's 15 knock-ons (FINAL's own) and V dp-hamlet-116's 2 (TABLE's own: COMFORTABLE v6 woven at the head of a PDF
  paragraph, the slot filled). NO INTERACTION ON C OR V. With C: THE MERGE MOVES NOTHING THE TWO BRANCHES DO NOT EACH MOVE ALONE.

## (6) THE CENSUS BY ITS DOOR AT THE MERGE — CONFIRMED (18:50 to 19:16 UTC; the scratch merge `rs-merge`, a518d4244 with b2a9010fe
## merged and nothing resolved; `node scripts/page-clash-census.mjs --workers=4 --out=...`, read-only; `scripts/census-cmp.mjs merge`)
- EXIT 0 (shrink-only: no row rose); 25.7 min. AGAINST TABLE's REGISTER: presence 1 -> 0 (V dp-metropolis-136 gone: FINAL's
  charcoal re-answer); guild 3 -> 1 (C dp-hamlet-26 and V dp-hamlet-106 gone: FINAL's hook gate; V dp-hamlet-84 stays, the past
  compact in History); prosperity 29 -> 29, the same 29 towns (none cured by S-A, as ruled S-A-1 (1)); every other row 0 -> 0.
  The fixed sample drifts in one town only: "C:dp-hamlet-26: register ["guild"] now []", the walker's red at the join [R1].
  Notes 629,687 (one fewer than TABLE: the dropped hook's); unconfirmed 150,287 (23.9 %), unchanged.
- SO THE REGISTER RE-TAKEN BY ITS DOOR AT THE JOIN reads presence 0, guild 1, prosperity 29, the sample's C:dp-hamlet-26 []; nothing
  else in it moves (the walker re-run on a re-taken register: not done, the register is the door's to write).
- A SLIP OF MINE (19:16 UTC): my chain's step wrapper redirects to `logs/mutants-mutT.log`, the file whose "done" line
  `scripts/mutants.mjs` reads to skip, so it truncated the first run's log and TABLE's and FINAL's first mutant sets re-run
  (scratch trees `rs-mutT`, `rs-mutF`; about 11 min). The first run's per-mutant results are kept (`out/mut-first/`) and recorded
  above; the re-run is compared with them below.
- THE RE-RUN OF TABLE's MUTANTS (19:16 to 19:19 UTC, scratch `rs-mutT` at a518d4244): baseline 50 cases 0 red; every count the
  same as the first run (T1 4, T2 7, T3 5, T4 0, T5 2, T6 0, T7 2, T8 4, T9 3, T10 1). REPRODUCED.
- THE RE-RUN OF FINAL's MUTANTS (19:19 to 19:23 UTC, scratch `rs-mutF` at b2a9010fe): baseline 39 cases 0 red; every count the
  same as the first run (F1 8, F2 6, F3 1, F4 1, F5 0, F6 2, F7 2, F8 4, F9 0, F10 0). REPRODUCED.
- THE CHAIR's FACT (19:27 UTC): SURVEY-TABLE found `tests/ui/economicsTabFlow.test.js` red at load from S-B2 on (plain `factsOf`
  answers `place debt` UNKNOWN since S-B), cured in f48d6ed9b. By ancestry f48d6ed9b comes AFTER both my TABLE tips (a518d4244 and
  41d8aa4f0 are its ancestors; it is not theirs). None of my named test runs held that file. To be run by name on both tips when
  the chain is idle.

## (1) S-B ALONE (6fee24b4e), part 2 — RENDERED, a sample (CONFIRMED, 19:23 to 19:29 UTC; `plan-C6.json`: 150 towns of C, 25 of each size)
- C: records 150 of 150 equal; the stamp 150 of 150 equal; 0 lines differ on every surface (owner, shared, PDF, Foundry, Tonight,
  session, the base-stamped page). With part 1 (every record of C and V, stamp and PDF prose byte-equal 1,800 of 1,800).
- V (19:29 to 19:35 UTC, `plan-V6.json`, 150 towns, 25 a size): records 150 of 150 equal; the stamp 150 of 150; 0 lines on every
  surface. S-B ALONE MOVES NOTHING THAT PRINTS: CONFIRMED rendered on 300 towns and at the function level on all 1,800.

## (9) FINAL's UNHELD CURES AT 56dafd580 — MUTANTS (CONFIRMED, 19:35 to 19:47 UTC; scratch `rs-mutF4` at 56dafd580; `mutants.json` mutF4)
- BASELINE 60 files, 672 cases, 6 red: `writerReach.walker` 4 (FINAL's named red for the join, as on b2a9010fe) and
  `ruinFilterRoster.walker` 2 ("every `.institutions` reader is COMPLIANT or EXEMPT"): S-A-5's new roster read in `editedDescsOf`,
  which its commit message does not mention; FINAL's 07b024fd8 (AFTER 56dafd580, the chair's aea954408 names it) exempts it, the
  reader count 115 -> 116.
- F5b the reader's default failing OPEN, against all 12 files that name FINAL's readers (87 cases): NEW REDS 0. F9b the Tonight sheet
  from the stored record (496 cases): 0. F10b the Plot Hooks tab ungated (110): 0. F11 SESSION MODE's own gate removed
  (`SessionMode.jsx:201`, a second site F9 never touched; 496 cases): 0. FINDING 3 HOLDS AT 56dafd580, ALL FOUR BY EXECUTION.
- THE CHAIR's NAMED FILE, by name (`sh scripts/gate-tail.sh npx vitest run tests/ui/economicsTabFlow.test.js`, 19:47 UTC): a518d4244
  EXIT 1 and 41d8aa4f0 EXIT 1, each "drawnMember: NOTHING DRAWS at DS-ECO-1 :: COMBINATION C3: the middle rungs · seed
  "forge_town-b"" at load (0 tests run). FOUND, AND CURED AFTER BOTH TIPS in f48d6ed9b, as the chair says.
- A CORRECTION OF MINE: F9b's own run is 496 cases (the "583" above is the mutF2 baseline across F9b's and F10b's files together);
  F10b's is 102 on b2a9010fe and 110 on 56dafd580.

## THE REPORT: `SECOND-READER-SURVEY-1.txt` (499 words), written 19:48 UTC from these notes; every figure in it is above.

# THE S-D DELTA READ (asked 19:56 UTC by the chair: "YOUR NEXT READ: S-D, as a DELTA ... Start with FINAL's S-D now")

## FINAL's S-D: base 07b024fd8 (56dafd580 + two test/manifest commits), tip dd944d83b (11 commits, 23 files: F1, F2, F3, Y2, Y1, Y1-b)
- SCRATCH: `rs-sdA` (07b024fd8), `rs-sdB` (dd944d83b), `rs-mutSD` (dd944d83b, mutants), `rs-joinSD` (41d8aa4f0 with dd944d83b merged,
  `--no-commit --no-ff`: "Automatic merge went well", 84 files, defense.generated.js and RECEIPT_POOLS auto-merged, nothing resolved).
- FULL RENDERS of C and V, base and tip, every surface (chain from 19:57 UTC); then the censuses by their door on `rs-merge2`
  (41d8aa4f0 + 56dafd580, S-D's base joined) and `rs-joinSD` (S-D's tip joined); then one mutant per cure.

## THE VEIL AND THE CRIME WAVE (CONFIRMED, 20:05 UTC; `bundleX-sdB`, the tree's own `curateModelFor`, `toggleVeilDelta`,
## `projectShareVeil`, `crimeWaveStands`)
- A TENSION CARD HAS NO WHOLE ADDRESS. The crime wave's card in the curate model is `{"kind":"tension","id":"tension.crime-wave",
  "whole":null, "eyes":[description, lastingEffects]}`; the History section's switches are event descriptions, lasting effects,
  tension descriptions. This is the veil's own doctrine (`galleryVeil.js` header, X-21b): "a card is never hidden whole ... the
  card's identity fields stay. ONE EXCEPTION (X-21e)": a criminal or clandestine house.
- EXECUTED: in all 122 V towns with a crime wave, EVERY History address hidden at once (each switch, each card eye): the wave
  STILL STANDS on the projection, 122 of 122 (`crimeWaveStands(projection)`).
- SO S-D-Y1's FLOOR PREMISE IS WRONG FOR THE WAVE ("a tension card by card" hideable, `verySafeLineShown.js`'s header; the floor's
  "every tension out", the chair's 18:55 read): the wave's existence is public, the reader's line may read it on the projection
  with no tell. Y1-b's claim-free words are needed for the HOUSE (hideable whole, X-21e), not for the wave: on a wave town's
  reader page the owner's (i), "The {force} keeps order in the streets, but crime is rising all the same.", is true and tells
  nothing the page does not show.
- SENT TO THE CHAIR 20:07 UTC (an early note, not a stopper); RULED 20:07 UTC as S-D-Y1-d: a wave town's reader page prints the
  owner's (i) (the wave is public, X-21b); every other Very Safe town keeps the claim-free sentence (the organised house is hideable
  whole, X-21e); the reader's tension floor keeps identity fields. FINAL builds it with Y1-c; to be read in the S-E delta.

## PAUSED (20:24 UTC; the owner's word to pause all work, via the chair at 20:22 UTC)
- Stopped: FINAL's S-D tip render on C (`rs-sdB`, 89 of 900 pages), and the two queued chains (FINAL's V renders; the join's renders,
  its census and both mutant sets). No mutant had run, so no scratch tree is left mutated. Started nothing new.
- DONE in S-D before the pause: FINAL's base render on C (07b024fd8; records equal 56dafd580's births, 900 of 900); the veil check
  of the crime wave (public, X-21b; 122 of 122; ruled S-D-Y1-d); both joins made (84 files, nothing resolved); the explainers and
  the 18 mutants defined; the chair's S-D rulings read. The state, the exact commands and what comes next: `PAUSE-STATE.md`.

# THE SECOND SEAT (the twelfth chair's reader, session start 22:06 UTC on 2026-11-28 by `date -u`; a new account, a new container)

The first seat's container and its scratch are lost; every tool below was written again by me. Every number is from my own
execution unless a line says whose it is. Hours from `date -u`. The chair is session_01ACmDYYKmPYRrgSezWjBisz.

## 0. Setup (22:06 to 22:17 UTC)
- Read: `PAUSE-STATE.md` whole, these notes from "THE S-D DELTA READ" on (and the method sections), `SECOND-READER-SURVEY-1.txt`; on the
  chair's record (`lane/chair-2026-11-08` at 19de1b8f1, a read-only worktree outside the tree): `START-READER-SURVEY-1B.txt`,
  `START-READER-SURVEY-1.txt`, `survey/RULINGS-SURVEY-BRANCHES.md` whole, `SURVEY-DESIGN.md`.
- `npm ci` exit 0; `npx husky`. The checkout is shallow, and every named commit is present (the merge base of the two tips is the line,
  14f4acfd7). `package.json` and `package-lock.json` are byte-equal on every tree below (one `node_modules`, linked into each).
- TREES (detached worktrees in the scratchpad, each by hash): TA 110c28820 and TB 436129b01 (TABLE's S-D base and tip); FA 07b024fd8,
  FD dd944d83b and FB c76b07c6d (FINAL's S-D base, its S-D tip, and its newest code tip when I started: Y1-c and S-E-1, 2, 4, 5);
  THREE SCRATCH JOINS, each `git merge --no-commit --no-ff` on a detached worktree, each "Automatic merge went well", NOTHING resolved by
  hand, `RECEIPT_POOLS_DOSSIER_STATE.md` and `defense.generated.js` auto-merged: JD = 436129b01 + dd944d83b (84 files staged: the first
  seat's count), J = 436129b01 + c76b07c6d (89), JB = 110c28820 + c76b07c6d (89).
- THE LATER COMMITS ARE DOCS AND TOOLS ONLY: `git diff --name-only 436129b01 cc39b20c6` is six files under
  `docs/chair/2026-11-27/eleventh/survey/table/`; `git diff --name-only c76b07c6d d543e078d` is eight under `.../survey/final/`.
- HARNESS (mine; `tools/build.mjs`, `hR.jsx`, `boot.mjs`, `runR.mjs` in the scratchpad): one esbuild bundle a tree, plain node under
  jsdom, four niced workers, a fresh process every 60 births with a warm-up dossier discarded. Per birth of `plan-C.json` and
  `plan-V.json` (the measuring seat's, 900 each): the born record's sha256; the stamp a save composes; THE OWNER's DOSSIER through the
  tree's OutputContainer and the tree's own `walkDossier`; A FRESH SHARED PAGE (`projectShareVeil(toPublicSafe(stamped),
  writeShareVeil(null, []))`, readOnly, playerView, as `lib/gallery.js :: sanitizeDossier` projects a party link); A PAGE STAMPED ON THE
  BASE read on the tip (where the stamps differ); and over the SAVED record (a JSON round trip): THE PDF's CHAPTERS (the tree's own
  export wrapper cut verbatim from its `SettlementDetail.jsx`, no Worker so its main-thread path runs, `@react-pdf/renderer` mocked to
  host elements; each child of `<Document>` a chapter, each outermost `<Text>`/`<Link>` a line), FOUNDRY (the tree's own wrapper;
  `buildZip` captured; each journal page's markdown lines), THE TONIGHT SHEET (TableView, the owner's, and a reader's on the
  projection with the audience the tree's OutputContainer states) and SESSION MODE.

## (1) RECORDS 0 ON TABLE's S-D, U1 FIRST — CONFIRMED (22:17 to 22:25 UTC)
- BIRTHS of all 1,800 on TA 110c28820 and on TB 436129b01 (four runs, exit 0 each, 900 of 900, 0 errors): RECORDS MOVED C 0 of 900,
  V 0 of 900 (sha256 of the born record's JSON, town by town).
- WHY U1 CANNOT MOVE A RECORD HERE, EXECUTED (`scripts/an-u1guard.mjs`: `keptGuardLine` and `purseWordOfBand` of 110c28820 against
  436129b01's, each tree's own bundle): 86,850 combinations of (5 leads) x (386 rosters of up to four of ten defence houses) x (the four
  bands and none) x (the seven prosperity words, none, an unknown word): 772 DIFFER, ALL OF THEM WITH NO BAND AND NO KNOWN WORD (the
  charter hall's lead: the old tree says "...but the coin for bounties runs short.", the new "...as far as the purse runs."); with a
  band handed, 0 of 69,480 differ; with no band and one of the seven words, 0. `economicSurvivalBandOf` answers one of four words or
  null, and its one caller (`assembleSettlement.js :: withGuardPaidFromDefence`) runs after the defence profile is written: NULL BAND
  0 of 1,800 on the finished records. So the stored guard line moves only for a record born with no defence score and no prosperity
  word, which no birth of the corpora is. NAMED, not a finding: the corner exists (a caller that hands neither).
- THE STAMP (`composePublicProse`, each tree's own): C 37 towns, 41 slots (prosperityRung 35, prosperityHeader 6); V 41 towns, 44 slots
  (rung 40, header 4).
- EVERY MOVED SLOT BY UNIT (`scripts/an-tableSD.mjs`: the tree's own ledger, `withPresumptionLedger(() => economyDeskRead(s))`, gives
  each slot's pool and vid on both trees): U2 C 33 | V 25; U3 C 8 | V 19; UNEXPLAINED 0. THE BUILDER's COUNTS (33 | 25, 8 | 19),
  REPRODUCED. Empties 0 | 0; one tile that printed nothing now speaks (V dp-village-58, WEALTHY v4: "Ioannotion is rich, and spends
  what it has as fast as it comes in."). A moved U2 town holding neither `place debt` nor `nothing laid by`: none. One U2 move is not a
  refused line but a new line outranking an admitted one (V, WEALTHY v2 to v5, a town that owes).

## FINAL's DELTA AT THE FUNCTION LEVEL, EVERY RECORD OF C AND V — CONFIRMED (22:30 to 22:43 UTC; `scripts/an-finalfn.mjs`: the 1,800
## saved records, FA 07b024fd8's own code against FB c76b07c6d's, each through its own bundle; `scripts/an-facts.mjs` for the facts)
- THE FACTS THE UNITS READ (the join's own readers on the saved records): Very Safe towns C 0 | V 75 (3 thorps, 5 hamlets, 10 villages,
  16 towns, 25 cities, 16 metropolises; 3 name no force); a crime wave C 119 | V 122; Very Safe with a wave V 5; Very Safe with an
  organised criminal house on the live roster and no wave V 15. `storesMonthsOf(record) >= 3` against the atom `stores: ≥ 3`: 0 of
  1,800 disagree (450 | 450 hold it): F1's tail reads the reading COMFORTABLE#4 declares. `crimeWaveStands` against the atom: 0 disagree.
- THE STAMP: C 0 towns; V 2 towns (`defense:state.publicOrder`: DS-DEF-3, Y2's Safe#4: the builder's 0 | 2).
- THE SAFETY LINE (`deriveSafetyLine`): the owner's moves in C 0 | V 20 (5 with the wave, 15 with the house: the builder's 5 and 15);
  the reader's in C 0 | V 75 (every Very Safe town; "in the streets" from a village up, "here" in the 3 thorps and 5 hamlets: Y1-c).
- A READER's HOUSE DESCRIPTION (default veil): C 0 | V 16 towns, 16 lines, all the Customs house of a metropolis ("...in and out by
  road..." to "...by road or harbour..."; "...by the main roads." to "...via the port or main roads."; "...along the main roads." to
  "...through the port or the main roads."): S-E-2's 16. The owner's descriptions 0; the Defense copies 0.
- DAILY LIFE (`deriveDailyLife`): the fare C 24 | V 28 (F2), recent changes C 1 | V 3 (Y2's C3): the builder's counts. THE READER's
  SLOTS EQUAL THE OWNER's eight public slots in all 1,800 at the default veil (the tab derives them live from the record it is handed).
- THE HISTORY TAB's OPEN THREADS THE GATE CLOSES (S-E-4): 1 event in C dp-hamlet-26, 1 in V dp-hamlet-106; nowhere else.
- THE DEFENSE COPIES (S-E-5): C 3,031 copies, 214 with no catalogue id; V 2,975, 265: every one of the 214 | 265 holds a name exactly
  one roster house holds (0 absent, 0 shared), so each is matched after S-E-5.
- `printRecordOf` with no audience returns the record itself in 1,800 of 1,800 (S-E-1's default).

## AT ONCE (sent 22:53 UTC): A DM's OWN WORDS ARE REPLACED ON THE SHARED PAGE BY S-D-Y1-b — CONFIRMED BY RENDER
- `src/domain/display/defenseDisplay.js :: deriveSafetyLine` (through `verySafeLineShown.js`, audience reader).
- THE PLANT (`tools/hP.jsx`, `bootP.mjs`: the tree's own OutputContainer, the owner's page and a fresh shared page with the default
  veil): V dp-city-8 born, stamped, saved and reopened (a JSON round trip); the safety sentence edited through the ledger
  (`applyUserEdit(settlement, 'economicState.safetyProfile.safetyDesc', ...)`, an editable field of `EDITABLE_FIELDS.settlement`); saved
  again. Typed: "Visitors can walk anywhere at any hour, and there is little crime; the garrison and city watch sees to that. Everyone
  comes in by the gates, where the guard sees them. The adventurers' charter hall handles threats the watch cannot. At our table the
  lamps are lit all night."
- BASE 07b024fd8: the owner's Defense tab AS TYPED; the reader's AS TYPED. dd944d83b AND c76b07c6d: the owner's AS TYPED; the reader's
  "The garrison and city watch keeps order in the streets. Everyone comes in by the gates, ... At our table the lamps are lit all
  night.": the DM's first sentence replaced. The same with the stored sentence retyped verbatim and nothing added.
- CAUSE, EXECUTED: `isEdited(record, path)` is true on the record and FALSE on `projectShareVeil(toPublicSafe(record), ...)`: the
  settlement's own ledger does not reach the projection, so on a shared page the "a DM's own line is returned as written" branch never
  runs. Nothing rewrote this sentence for a reader before Y1-b.
- REACH: a Very Safe town (V 75; C 0) whose DM edits the sentence and keeps its first sentence. An edit that does not keep it prints as
  typed on both pages. Y1-d adds a second reader branch on the same text match.
- NOT S-E-2 (`scripts/plant-descedit.mjs`): a HOUSE's ledger reaches the projection (the projected house keeps `_userEdits`). V
  dp-metropolis-4's Customs house, its stored "...by road..." line retyped through the ledger (verbatim, and with words added), prints
  AS TYPED on the reader's page at c76b07c6d; unedited it prints "...by road or harbour...".

## THE CHAIR's THREE MESSAGES OF 22:20, 22:50 AND 22:57 UTC REACHED ME AT 22:58 (my turn's end). What they add, and what I executed.

## AT ONCE (sent 23:00 UTC), THE CHAIR's (2): THE ORIGINAL TRAVELS — CONFIRMED (`scripts/plant-ledger.mjs`, `plant-ledger-veil.mjs`; on
## c76b07c6d AND on THE LINE 14f4acfd7, the same counts: older than the survey, the share lane's)
- THE PLANT: V dp-city-8, saved and reopened; every editable kind edited through `applyUserEdit`, each generated line first marked so the
  ledger's original is recognisable; saved again. An edit record is `<entity>._userEdits[path] = { value, originalValue, editedAt }`.
- WHAT TRAVELS, identical on `toPublicSafe` (default), a fresh share / the party link (`projectShareVeil`, default veil) and
  `galleryPayloadFor` (a snapshot): 4 `_userEdits`, 4 `originalValue`, 4 `editedAt`: a HOUSE (`institutions[i]._userEdits.desc`), a
  POWER (`powerStructure.factions[i]._userEdits.desc`), an EVENT (`history.historicalEvents[i]._userEdits.description`), a TENSION
  (`history.currentTensions[i]._userEdits.description`): each with the generated words the DM replaced, and the date.
- WHAT DOES NOT: a PERSON's ledger (role, secret.what, goal.short planted: 0 of 3; the NPC allowlist drops it) and the SETTLEMENT's own
  (root `_userEdits`: 0 of 5 planted; the top-level allowlist drops it: why a reader's page cannot know a settlement field was
  edited). With `full: true` everything travels (12 originals).
- THE SERVER's SANITIZER, BY READING ONLY (SQL): `supabase/migrations/210_public_prose_text_projection.sql ::
  _gallery_sanitize_public_json`'s deeper-level denylist has no token matching `_userEdits`, `originalValue` or `editedAt`; nor has the
  client's `PRIVATE_KEY_RE`.
- THE VEIL DOES NOT STRIP IT: with the edited description HIDDEN (its own eye or its class switch), the projection drops the field
  and KEEPS the card's `_userEdits`: the DM's typed words AND the original are on the projected record in 7 of 7 addresses tried (a
  house's, a power's, an event's and a tension's description eye; the three class switches). No page I rendered prints a ledger.

## THE CHAIR's (1): IS IT OLDER THAN Y1-b? YES — CONFIRMED ON THE LINE 14f4acfd7 (`scripts/an-rootledger.mjs`: the line's own code,
## every saved record of C and V, the stored line against what the owner's page and a fresh shared page print; then THE PLANT wherever
## the reader's page rewrites the stored line: the DM retypes the stored line VERBATIM through the ledger on a reopened record)
- THE DISPLAY GUARDS THAT ASK THE SETTLEMENT's OWN LEDGER, by `grep` of `isEdited(`, `walkUserEdits(`, `_userEdits` over `src/`: TWO,
  both in `domain/display/defenseDisplay.js`: `guardLineAsPrinted` (the guard assessment, `deriveGuardAssessment`) and
  `deriveSafetyLine`. The other view-time guards ask a ledger that DOES reach the projection: `tensionDescriptionShown.js` (the
  tension's own), `institutionDescShown.js` and `InstitutionsTab.jsx` (a house's). (`crisisCast.js` asks the stress entry's: the
  Crisis tab, never a reader's. `historyPreservation.js` reads the root ledger at an advance, not at view.)
- THE GUARD ASSESSMENT ON THE LINE: a fresh shared page rewrites the stored line in C 84 | V 136 towns (the owner's in 85 | 145). THE
  PLANT on each: the owner's AS TYPED 84 | 136; THE READER's REPLACED 84 of 84 | 136 of 136. C dp-thorp-5, typed "There is no watch.
  The old families keep the peace, and anyone who breaks it answers to all the neighbours at once; ..."; the reader's page: "There
  is no watch. The neighbours keep the peace, and anyone who breaks it answers to all of them at once; ...". C dp-thorp-12: "A quarrel
  goes to the heads of the oldest families, though many come to blows first." becomes "A quarrel no longer goes to the heads of the
  oldest families; it is settled by whoever is stronger."
- THE SAFETY LINE ON THE LINE: rewritten for a reader in C 4 | V 25 towns; THE PLANT: the owner's as typed 4 | 25; THE READER's REPLACED
  4 of 4 | 25 of 25 (C dp-hamlet-43: "Those holding the place keep order, and more harshly as the food runs down. ..." becomes
  "Those holding the place hold out, but order among the people has gone, ...").
- SO: THE HOLE IS THE LINE's; Y1-b widened the safety line's reach by the Very Safe towns (V 75). On 3e182ebc9 the guard assessment
  and C's safety line read the same as on the line (C 84 and 4); V on 3e182ebc9: below when run.

## THE CHAIR's (b) 1: THE PLAYER VARIANT OF A PRINTED DOCUMENT — CONFIRMED (`scripts/plant-worldbook.mjs`, on 3e182ebc9)
- THERE IS ONE: the World Book's `mode: 'player'` (`utils/generateWorldBook.js`). The settlement PDF always builds its view model
  with `dmView: true` and its four variants are all the DM's; the campaign book and Foundry have no player mode.
- WHAT IT PRINTS FOR A HOUSE: ITS NAME ONLY. The model (`collectWorldBook`) holds per town `id, name, tier, population, culture,
  overview, institutions (names), npcs (name, role), hooks ([] for players)`; the painter prints the names in a clamped list.
  RENDERED: the model in both modes on three towns of V (dp-metropolis-4, whose Customs house the owner's gate re-answers; dp-city-8;
  dp-hamlet-106), handed the saves gated for the owner as `CampaignFolder.jsx` hands them and handed them as stored; and the pages
  as painted, jsPDF replaced by a recorder of every `text()` call (player: 6 pages, 74 text calls; DM: 96).
- THE PLAYER BOOK HANDED THE OWNER's GATED SAVES EQUALS THE PLAYER BOOK HANDED THE STORED SAVES (the model byte-equal): nothing the
  owner's gate moves is printed there (0 descriptions painted; no hook). So no re-answered line can differ with a hidden house in it.
- ASIDE, THE SHARE LANE's, OLDER THAN THE SURVEY (`scripts/plant-worldbook2.mjs`): the player World Book projects through
  `toPublicSafe` alone, never the veil, so it NAMES houses a fresh share's default veil hides: of the 76 towns of C and V with at
  most 22 houses and a house the default veil hides, I painted 40: the hidden house is named on the pages in 40 of 40 (V dp-thorp-24
  "Local fence"; V dp-thorp-25 "Outlaw shelter"). On a large roster the four-line clamp cuts the list first (V dp-metropolis-4: 7 hidden
  houses in the model, none on the painted pages).

## THE CHAIR's (b) 2: "THE PLAYER VIEW" — CONFIRMED BY RENDER AT 3e182ebc9, BEFORE S-E-4-b (`tools/hH.jsx`, `bootH.mjs`: the tree's
## OutputContainer mounted four ways; every tab's lines, the History tab's dot titles and open cards, the search's result region)
- NO PAGE OF THE APP IS IN THAT STATE. `grep '<OutputContainer\|<PublicDossierView' src`: six mounts. `playerView` is true in ONE,
  `PublicDossierView.jsx` (`readOnly playerView={!shareDm}`, no save id), where `publicDossier` is true as well (the party link, the
  gallery detail and the campaign world view all go through it). The owner's own pages (`GenerateWizard.jsx`,
  `SettlementDossierHero.jsx`) never pass it. The DM screen's "Player view" and the curate screen's "Preview as visitor" draw their
  own cards, not this container. So `playerView` true with `publicDossier` false is reached only by a test that passes the props.
- THE HAND MOUNT ON THE OWNER's RECORD (playerView, a save id), C dp-hamlet-26: History's dots marked "still relevant today" 2 (the
  owner's gated count) against the shared page's 0; the search "guild" prints 2 lines more than the shared page (the Defense row "...books
  record no gang, guild or racket..."); and 30 lines differ in 6 tabs FOR A REASON THAT IS NOT THE GATE: it is handed the record,
  not the projection (a Plot Hooks tab of 16 lines; Defense +5; NPCs +4). V dp-metropolis-4: 680 lines differ in 10 tabs.
- THE HAND MOUNT ON THE PROJECTION (playerView, a save id): History's open dots 0, equal to the shared page's; the search equal
  (0 lines differ on "guild", "Guild War", "Customs"); the 55 | 44 | 94 lines that differ are the stamp against live composition
  (a public page prints the stamped prose; a page with a save id composes it on the record it holds) and a Faith tab.
- S-E-4 ITSELF, RENDERED: the owner's History tab of C dp-hamlet-26 marks 3 dots on 07b024fd8 (Economic 13y, Political 30y, Religious
  56y) and 2 on 3e182ebc9 (the Economic one, the Guild War, closed); V dp-hamlet-106: 0 on 3e182ebc9. A shared page: 0 on both.

## THE VEIL BY PLANTS, THE S-D AND S-E DELTA — CONFIRMED (22:47 to 23:24 UTC; `scripts/an-veil.mjs`, each tree's own code)
- METHOD (the first seat's, written again): per birth, the curate model of the record's public copy gives EVERY address (groupings,
  class switches, each card's whole eye and each depth eye); each is flipped ONE AT A TIME from the default veil, then ALL AT ONCE,
  then every History address at once and every house address at once; the share is projected; against the default projection I
  compare every line a reader's page COMPOSES AT VIEW: each house's description as a reader's page prints it (the roster's and the
  Defense copies', `institutionDescShown`, reader); the reader's safety line (`deriveSafetyLine`, reader); the eight public Daily Life
  slots (`deriveDailyLife` on the projection, as the tab derives them); the stores reading F1's tail reads; the crime wave; and
  every block of the served stamp. A line that is itself gone from the page is not counted; a line that CHANGES is listed.
- c76b07c6d (Y1-b, Y1-c, S-E-2): V 170 towns (the 41 where a reader's description is re-answered, the 75 Very Safe, every town a unit
  moves, every thirtieth), 64,263 addresses (groupings 2,040, switches 1,459, depth eyes 60,454, whole 310); C 55 towns, 11,504.
  FINDINGS ON THE DELTA's LINES: 0. A house's description (roster or copy) 0; the Very Safe sentence 0; the fare and the recent
  change 0; the stores reading 0; the wave 0 (it stands under every address and under all at once).
- 3e182ebc9 (Y1-d): V 105 towns (the 75 Very Safe and 30 other wave towns), 43,190 addresses; C 30 wave towns, 15,344: THE READER's
  VERY SAFE LINE 0 findings: the five wave towns print (i) under every address, with every History address hidden at once, and
  with each criminal house shown or hidden. `TENSION_IDENTITY` equals `CARD_KINDS.tension.floor` (read).
- WHAT DOES MOVE WITH THE VEIL, ALL OF IT OLDER THAN THE DELTA (the base 07b024fd8 on 45 of the same towns: 98 findings, the SAME 98
  as the tip's, 0 new, 0 gone): the Daily Life "unspoken" line goes when its tension's description is hidden; the "outsider" line
  CHANGES when a house's services are hidden (V dp-thorp-21: "...Nothing about the place strikes a visitor as out of the way."
  becomes "...Care for the sick is short here, and people know better than to fall ill." with the parish church's services hidden);
  and outside the Very Safe towns the safety line's foothold clause reads the shown roster (V dp-town-100: "organized crime has found
  no foothold" with the Underground network hidden, "has a limited foothold" with it shown). Named for the veil lane; not a unit's.

## S-E-5, THE FIRST SEAT's AFTER-REOPEN PLANT RE-RUN — CONFIRMED BY RENDER (23:24 UTC; `tools/hQ.jsx`, `bootQ.mjs`)
- C dp-town-2, born, stamped, saved and reopened; THEN the Barracks' description edited through `applyUserEdit` ("The barracks as our
  table plays it: a hall of drill and grumbling."), re-stamped, saved, reopened. Its Defense copy holds no catalogue id.
- 07b024fd8: the DM's words on the Institutions surfaces only; THE STORED WORDS ("Housing for guards or small garrison.") on the
  owner's Defense tab, a shared page's Defense tab, the PDF's "Defense & Security" chapter and Foundry's "Defense & Security" page.
- 3e182ebc9: THE DM's WORDS ON ALL OF THEM (owner and shared: Institutions and Defense; the PDF and Foundry: both chapters); the stored
  words print nowhere.

## THE SAFETY FAMILY READ COLD: WHAT Y1 AND Y2 LEAVE ON THE PAGES THEY MOVED (23:00 to 23:22 UTC; `scripts/an-verysafe.mjs`,
## `an-calmwave.mjs`; from the stamps and the tip's own readers; the rendered tip pages confirm below when rendered)
- THE VERY SAFE POOL (`DS-DEF-3::Very Safe`, seven lines): Y2 declared #5 `no crime wave` (it prints on NO page of C or V) and #6;
  #1, #2, #3 and #4 declare nothing of crime. The Defense tab prints this pool's line beside the safety sentence. IN ALL 5 VERY SAFE
  WAVE TOWNS OF V the tip's owner page prints Y1's (i) "The garrison and city watch keeps order in the streets, but crime is rising
  all the same." BESIDE #3 "The city's record of crimes at X is short: enforcement far outweighs the criminals, and there is little to
  write down." (dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8) or #2 "You can walk Naranjoahau at any hour without trouble, and
  the people who live there do the same without a second thought." (dp-metropolis-89). The 15:45 ruling's own reason for (i) was that
  "walk anywhere at any hour" no longer holds beside a wave.
- #4 "There is money at X and chances to take it, but no gang has formed: the watch is too strong to be worth crossing." prints in V
  dp-city-147 (a Smuggling network, a Thieves' guild chapter, Front businesses on its live roster) and dp-metropolis-120 (a Smuggling
  network, a Thieves' guild (powerful)), beside Y1's (ii) "...though what crime there is keeps to the back rooms...".
- THE CALM POOL (`recentChanges.js`, seven lines): Y2 gave C3 `excludes: crime wave`. THE WAVE TOWNS WHOSE RECENT CHANGE IS A CALM
  LINE: C 17 of 119 | V 22 of 122, BEFORE AND AFTER. The four pages Y2 moved now print a sibling that says the same: C
  dp-metropolis-22 and V dp-city-133 "Nothing much has changed here lately; the days go on as they always have." (C1), V dp-thorp-24
  "Little has changed of late, and nobody is asking for it to." (C4), V dp-metropolis-107 "Life goes on as usual, and nobody can point
  to anything new." (C2). By line at the tip: C1 2 | 1, C2 1 | 5, C4 2 | 5, C5 5 | 5, C6 4 | 5, C7 3 | 1. Four lines moved; no page cured.
- Y2's Safe#4: its two pages (V dp-town-100, dp-metropolis-96) now print Safe#3 "...is still short, but it grows longer each season,
  and enforcement is not keeping pace.": true of a wave.
- THE WORDS (the chair's, for the owner's veto): 46 of the 75 reader lines read "The garrison and city watch keeps order in the
  streets." or "The garrison and town watch keeps...": two bodies and a singular verb (the stored clause "the garrison and city watch
  sees to that" had it too; the new sentence makes it the subject).
- THE BUILDER's CENSUS (`S-D-CENSUS.md`) SAYS THE PDF PRINTS NONE OF "the Economics tail, the fare, the recent changes or the safety
  line". RENDERED ON 07b024fd8, C: the tail: the owner's and a shared Economics tab 465 towns, the PDF 0, Foundry 0 (true). THE FARE's
  S4: the PDF's "Identity & Daily Life" chapter prints it in 30 towns, as the tab does. THE RECENT CHANGE C3: the PDF prints it in 18,
  as the tab does. So F2 and Y2's C3 move PDF lines the census did not count. (Counts by unit: with the tip's render.)

## THE MONEY FAMILY READ COLD (TABLE's U2, at 436129b01; `scripts/an-tipprint.mjs`, `an-admit.mjs`)
- WEALTHY v5 "X is wealthy, but it owes a great deal." prints in 3 towns of V (dp-village-133, dp-city-126, dp-metropolis-121): each
  holds the live tension "The settlement owes a heavy debt to an outside power, and the power is preparing to collect": true.
- WEALTHY v4 "X is rich, and spends what it has as fast as it comes in." prints in the 9 Wealthy towns of V whose survival row reads
  Weak or Critical; in each it is the ONLY line of its pool the door admits.
- U2 took `nothing laid by` off PROSPEROUS v1 ("...has money to spend, and spends it on the town's buildings and their upkeep.") and
  v3. THE TOWNS THAT MOVED LANDED ON v5 "Nothing at X is left to fall into disrepair for want of money." OR v7 "Money keeps going
  into what X has built, and the upkeep never waits on it." in C 15 of 22 | V 6 of 7: the same claim beside the same row. At the
  tip v5 and v7 print beside `nothing laid by` in C 22 + 27 | V 5 + 14 towns. Either v1 needed no exclusion or v5 and v7 need it too.
- WEALTHY v1 "...has reserves deep enough to ride out most of what could happen to it." excludes `place debt` (S-E-6) and declares
  `stores: ≥ 3` (the food stores); it does not exclude `nothing laid by`. On the corpora no Wealthy town holds both (0 pages); 6 | 3
  towns of other rungs do hold stores of three months beside a Weak or Critical row, so the pair is reachable.

## THE CHAIR's MESSAGES OF 23:03, 23:10 AND 23:15 UTC (read at 23:34 by `ReadNotifications`; they had waited in the queue while my turn ran)
- 23:03: I AM ASKED TO BE THE RULING READER OF S-D-Y1-e's CURE (the ruling's text: the last-but-two section of
  `RULINGS-SURVEY-BRANCHES.md`, "P2 WITH FIVE CONDITIONS"); FINAL builds nothing until I have judged it. Five questions: the closed
  list and any guard FINAL's measure missed; condition 4's direction; the veil and the stamp's travel; P1 or P3; the count of what
  a reader could recover from the ledgers that travel.
- 23:10: the same ledger plant on PRODUCTION's tree, `origin/master` db832c892: is the leak live.
- 23:15: S-E-4-b WITHDRAWN on my execution (S-E-4-c in its place); the older hole recorded as the line's; S-D-Y2-b and Y2-c ruled
  from my read of the safety family. The order asked: the Y1-e judgement; the plant on master; then my renders.
- LESSON FOR THE NEXT SEAT: a message reaches a seat only when its turn ends, OR when the seat calls `ReadNotifications`. Call it
  every quarter of an hour while runs are in flight; the 23:03 ask waited 31 minutes.

## THE LEDGER PLANT ON PRODUCTION's TREE (sent 23:46 UTC; scratch `scripts/plant-master.mjs`, `tools/hM.jsx`, `out/plant-master-M.json`)
- THE TREE: `origin/master` at db832c892 (2026-11-06), a scratch worktree `t/M`; `package-lock.json` byte-equal to this branch's
  (sha1 af810597f120 on both), so the same `node_modules`. Master has `domain/display/galleryVeil.js`, `publicSafe.js`,
  `userEdits.js`; it has NO `publicProse.js` (no stamp) and its `defenseDisplay.js` (583 lines) has no `guardLineAsPrinted`, no
  `safetyLineAsPrinted`, no `deriveSafetyLine` and no `isEdited`: PRODUCTION PRINTS THE TWO SAFETY FIELDS AS STORED, FOR EVERYONE.
- THE RUN: 60 towns (every 30th of plan-C and of plan-V) born by master's own `generateSettlementPipeline(birthConfig(config), null,
  { seed, customContent: {} })`; every editable string field of every entity (master's own `EDITABLE_FIELDS`) first marked in
  place (so the ORIGINAL the ledger stores is recognisable), then typed over through master's own `applyUserEdit`; the record
  saved (a JSON round trip). Planted: house `desc` 2,213, person `role` 582, `goal.short` 580, `secret.what` 580, power `desc` 226,
  event `description` 289, tension `description` 103, the settlement's own 14 paths (60 each where the town holds the field).
- (i) WHAT EACH CHANNEL SERVES (ledger entries; every one with `value`, `originalValue`, `editedAt`):
  | channel | house desc | power desc | event description | tension description | person | settlement root | planted ORIGINAL words readable |
  |---|---|---|---|---|---|---|---|
  | `toPublicSafe` | 2,213 | 226 | 289 | 103 | 0 | 0 | 2,831 |
  | a fresh share (`projectShareVeil`, default veil) | 2,115 | 226 | 289 | 103 | 0 | 0 | 2,733 |
  | `galleryPayloadFor` | 2,213 | 226 | 289 | 103 | 0 | 0 | 2,831 |
  | `toPublicSafe` with `full: true` (the DM share) | 2,213 | 226 | 289 | 103 | 1,742 | 681 | 5,254 |
  | master's SQL sanitizer in PGlite (20 of the 60) | 722 | 75 | 92 | 36 | 0 | 0 | 925 |
- (ii) master's curate screen offers a description eye on houses (2,213), powers (226), events (289), tensions (103) (and on
  relationships and conflicts, which hold no editable field). EACH CLOSED ALONE ON AN EDITED CARD, 2,630 addresses: the field
  leaves the payload in 2,626; ITS LEDGER ENTRY STAYS IN 2,630 OF 2,630, typed words and original both. C dp-thorp-0,
  `field:institution:subsistence-farming:description`: the field undefined, the ledger `{"value":"The DM's own words 14.",
  "originalValue":"Each household farms ~12-16 acres for survival. ...","editedAt":...}`. (The 4 where the field stayed: not read.)
- (iii) THE SERVER's SANITIZER RUNS HERE: `tests/security/gallerySanitize.pglite.test.js` loads the net-current
  `_gallery_sanitize_public_json` into PGlite with no stub; my script does the same with the tree's own migrations (master's
  net-current body is migration 189's). NOT RUN: the deployed database; the RPCs around the sanitizer; any server-side veil.

## THE MUTANTS, FIRST RESULTS (FINAL at c76b07c6d; `scripts/mutants.mjs F`, `scripts/mut-msgs.mjs` prints each new red's failure)
- EVERY NEW RED IS READ FOR ITS MESSAGE: an assertion counts, a timeout would not (the machine is loaded). So far all are assertions.
- F1 (the Economics tail without `storesHeld`): 1 new red, `tests/components/economicsFoodTail.test.jsx`, a RENDERED case
  ("expected 'Comfortable Subsistence with surplus…' to contain ', though little of it is kept for a b…'"). HELD BY BEHAVIOUR.
- F2 (S4 without `stores: ≥ 3`): 2 new reds in `tests/domain/foodSharedOrPutBy.test.js`: the declaration, and C:dp-thorp-27's
  fare. HELD BY BEHAVIOUR.
- F3 (WAR-2 without `stores: < 3`): 1 new red, `tests/domain/warGranaryLighter.test.js`, THE DECLARATION ONLY ("expected
  [ 'institution: granary' ] to include 'stores: < 3'"); no town's page reds. Held by a pin of the mark, not by a page.
- Y2a (C3 without `crime wave`): 2 new reds in `tests/domain/safetyCrimeWaveExcludes.test.jsx`: the three rows' declaration, and
  C:dp-metropolis-22's recent-changes line. HELD BY BEHAVIOUR.

## THE RULING READER's JUDGEMENT OF S-D-Y1-e's CURE ("P2 WITH FIVE CONDITIONS", the chair's ruling of 23:00 UTC): AMEND
Everything below is EXECUTED on FINAL at 3e182ebc9 unless it says READ. Scratch: `tools/hE.jsx` + `bootE.mjs` (every editable field
planted and rendered), `scripts/an-E.mjs`, `scripts/an-ownwords.mjs`, `scripts/an-saidonce.mjs`; outputs `out/E/FE-b.json`,
`out/E/LN-b.json`, `out/ownwords-FE.json`.

### (1) THE CLOSED LIST, AND WHAT FINAL's MEASURE MISSED
- THE RUN: 14 towns (V dp-city-8, dp-thorp-41, dp-town-100, dp-thorp-22, dp-village-58, dp-thorp-66, dp-metropolis-89; C dp-thorp-12,
  dp-hamlet-26, dp-town-2, dp-village-0, dp-thorp-19, dp-thorp-13, dp-city-10). EVERY editable string field of every entity
  (`EDITABLE_FIELDS`; 1,665 fields) typed over through `applyUserEdit` as the stored words plus one marker token a field; saved
  again (re-stamped), reopened. Rendered: the owner's tabs, a FRESH shared page, the owner's PDF chapters, Foundry, the Tonight
  sheet and a reader's Tonight. A field passes where the WHOLE typed sentence prints (the marker alone is not enough: the
  rewrites keep the tail and replace the head).
- THE SETTLEMENT's 14 PATHS, the whole typed sentence on the shared page of the towns that hold the field: `arrivalScene` 14/14,
  `pressureSentence` 14/14, `prominentRelationship.phrasing` 6/6, `history.historicalCharacter` 14/14, `history.founding.reason`
  11/11, `.initialChallenge` 14/14, `.overcoming` 14/14, `.foundedBy` 14/14, `.stressNote` 7/7; `economicViability.summary`
  prints on NO surface, typed or stored (the owner's page neither); `economicDragDesc` prints on the owner's Economics tab in 1
  of 2 and on no shared page. REWRITTEN FOR A READER: `safetyDesc` in 5 of 14 (V dp-city-8, dp-thorp-41, dp-thorp-66,
  dp-metropolis-89; C dp-thorp-13) and `guardEffectivenessDesc` in 4 of 14 (V dp-thorp-41, dp-thorp-66; C dp-thorp-12,
  dp-thorp-19: "The old families keep the peace..." becomes "The neighbours keep the peace..."). SO THE TWO PATHS ARE THE RIGHT TWO.
- THE ENTITIES: a house's `desc` whole on the shared page 415/415 (where served), a power's `desc` 38/38, an event's `description`
  56/56, a tension's 24/24, a person's `role` 302/302: no typed line of an entity is rewritten for a reader.
- **MISSED BY FINAL's MEASURE: A THIRD REWRITE OF `safetyDesc` THAT ASKS NO LEDGER.** `guardLineUnderTheLaw.js :: safetyLineSaidOnce`
  (called at `DefenseTab.jsx:362` around `deriveSafetyLine`; on the line too, the tenth chair's WORDS-2 and RULING CURE-118-6 (6b):
  "the function needs to know neither who wrote the line nor which page prints it"). C dp-thorp-13 (Caerby, politically
  fractured): typed "No stable governing authority; whoever holds sway decides what rules apply, and that changes. Zq9zq.";
  THE OWNER's OWN Defense tab prints "Whoever holds sway decides what rules apply, and that changes. Zq9zq.", and the shared
  page the same. The record's ledger marks the field; nothing asks it. REACH (`an-saidonce.mjs`): the towns whose stability says
  no stable governing authority and whose stored safety line holds the engine's sentence: C 28 | V 25. It is the red-first's own
  shape (the DM keeps the engine's first sentence and adds their own), so after P2 as worded these 53 towns still do not print
  an edited field as typed, for the owner or for a reader. EITHER the helper stands in front of it, OR the chair rules that
  CURE-118-6 stands against 122-A-3 for an edited field and says so in Y1-e.
- THE CRISIS CAST (`castRoles`, unmeasured by FINAL): the stress entry's ledger TRAVELS WHOLE in the projection (3 of 3 planted: C
  dp-thorp-19, V dp-thorp-22, C dp-city-10) and a reader sees the DM's cast (the shared page's and the reader's Tonight's lines
  change with the owner's: "In the raids, Khutulun Jadaran of Household Council holds the key to it: the DM's word."). The DM's
  cast LIVES ONLY IN THE LEDGER (`crisisCast.js :: effectiveCastOf` reads `_userEdits.castRoles.value`).
- **THE FOUR GUARDS THAT WORK FOR A READER ONLY BECAUSE AN ENTITY's LEDGER TRAVELS WHOLE** (READ, with the cast EXECUTED): a house's
  `desc` (`institutionDescShown.js:100,139`), a house's `backs` (`InstitutionsTab.jsx:142`, `powerSupport.js:218`), a tension's
  `description` (`tensionDescriptionShown.js:72`), the crisis cast. The day VEIL-56 strips the ledgers from a served record, each
  goes blind exactly as the settlement's two did, and the cast is lost outright. Y1-e's helper should be the one they move to.

### (2) CONDITION 4's DIRECTION (an old stamp prints as stored)
- RIGHT, and for a reason the ruling does not give: PRODUCTION HAS NEITHER RE-ANSWER (master db832c892: `defenseDisplay.js` holds
  no `guardLineAsPrinted`, no `deriveSafetyLine`; READ and by the master worktree). "As stored" is what every share in existence
  prints today, so an old stamp moves nothing against production; the cost the ruling names is against the line only.
- BLIND TO ONE CASE: `isOwnWords(record, path)` = "the record's own ledger OR the stamp's list" cannot tell AN OWNER's RECORD with an
  old stamp and no edit (which must re-answer, as today: 1,800 of 1,800 owner pages would otherwise lose BAR5, BAR6 and Y1 until
  the next save) from a projection with an old stamp (which must not). The arm needs the page's AUDIENCE; `deriveSafetyLine` has
  it (S-D-Y1), `guardLineAsPrinted(text, settlement)` has not. And on the owner's page the "OR the stamp" holds a REVERTED edit
  as own words until the next save: the owner's page should ask the ledger alone, a reader's the stamp alone.

### (3) THE VEIL AND THE STAMP's TRAVEL
- THE PLANT: 60 towns (every 30th of C and of V); both fields edited through the ledger; the stamp drawn; `publicProse.ownWords`
  planted as the ruling words it (a list of the two paths).
- CLIENT CHANNELS, the list byte-equal and the two typed values byte-equal: `toPublicSafe` 60/60, a fresh share
  (`projectShareVeil`, default veil) 60/60, `galleryPayloadFor` 60/60, its `shareDm` form 60/60, `toPublicSafe` full 60/60. The
  settlement's root ledger: 0 in the three public channels (60 in the two DM forms).
- EVERY CURATE ADDRESS ALONE: 16,877 addresses: the list moved 0, a typed value moved 0; all addresses at once: 0 of 60.
  So both paths are served, as typed, under every veil state: A MARK ON THEM TELLS A READER NOTHING THE VEIL HIDES. (On all 1,800,
  default veil: the two typed values served 1,800 of 1,800. `arrivalScene` is served in 1,771 of 1,800: a path the veil can take
  away must never join the list.)
- THE SERVER's SANITIZER (the tree's net-current SQL, migration 210's body, in PGlite; 20 of the 60): the list kept 20/20, the
  typed values 20/20. The key name `ownWords` clears `PRIVATE_KEY_RE` on both twins (a name like `dmWords` is stripped on both).
  NO SQL CHANGE IS NEEDED: CONFIRMED. NOT RUN: the party link's and the gallery's RPCs, the stored snapshot, the deployed database.
- **BUT A LIST OF PATH STRINGS IS MASKED TEXT.** The projection masks every hidden power's NAME in every string value at any depth,
  `publicProse` included (`publicSafe.js :: maskHiddenNames` / `maskProse`; SQL 210's leaf walk); only `name` at the root, any
  `id`, and `publicProse.v` are exempt (R11, 2026-11-10: "a hidden power named "1" rewrote every id and `publicProse.v`").
  EXECUTED on V dp-city-8 with a hidden power named "Desc": the list becomes `["economicState.safetyProfile.safetyan unseen
  interest", "economicState.safetyProfile.guardEffectivenessan unseen interest"]` on the client AND through the SQL; named
  "safety", "guard" or "e" likewise. The key is then present and matches nothing: the page re-answers and the DM's words are
  replaced, the fault being cured. THE SAME FACT AS KEYS WITH `true` (`{ safetyDesc: true, guardEffectivenessDesc: true }`)
  comes through both twins untouched (keys are never masked; a boolean is not text).

### (4) P1, P2 OR P3
- P2 now: it is small, needs no SQL (executed), and its old-stamp arm equals production. P1 buys nothing for its migration. P3
  (the owner's save draws the reader's line and ships it as text) is the stamp's own law (`publicProse.js`: "a public page
  cannot re-draw a sentence: it can only print one drawn owner-side"): nothing about an edit would travel and no audience would
  need plumbing; it is the cleaner end and the wider build. A judgement, not an execution.

### (5) WHAT A READER COULD RECOVER (all 1,800 of C and V; every editable string field typed over; a default fresh share)
- Ledger entries served, EACH WITH ITS `originalValue`: houses 64,587 (of 67,506 planted; 2,919 sit behind the default veil),
  powers 6,670 (of 6,678), events 9,440 (of 9,440), tensions 3,072 (of 3,072): **83,769 generated sentences a DM replaced, each
  readable in the served record.** Persons: 0 of 160,684. The settlement's own: 0. Through the SQL sanitizer (20 towns): the same
  four kinds (719, 72, 94, 35). The crisis entries: 594 in the corpora, every one served with its `cast`; a cast ledger, where a
  DM made one, travels too (3 of 3).

### THE SAME PLANT ON THE LINE 14f4acfd7 (`out/E/LN-b.json`), AND THE PLANT's LIMIT
- The same 14 towns: `safetyDesc` whole for a reader 13/14 (only C dp-thorp-13, the owner's page too: `safetyLineSaidOnce`);
  `guardEffectivenessDesc` 10/14 (the same four thorps as on FINAL's tip). So the guard line's four and the said-once are THE
  LINE's; V dp-city-8, dp-thorp-41, dp-thorp-66 and dp-metropolis-89's safety lines are Y1-b's, Y1-c's and Y1-d's. The cast's
  ledger travels on the line as well (3 of 3).
- THE LIMIT: this plant APPENDS a marker to the stored words. A rewrite that recognises the stored sentence only when it is the
  WHOLE field (the tension's scarcity sentence, `STORED.has(description)`; a house's declared line; BAR6's foothold clause: V
  dp-town-100's safety line prints whole on both trees under this plant, though a VERBATIM retype of it is replaced for a reader,
  see "the chair's (1)" above) is not exercised by it. The verbatim plant of every field is the next run.

### THE ANSWER AS SENT (23:51 UTC, 249 words)
RULING READER Y1-e: amend. (1) the two paths are right; `safetyLineSaidOnce` missed (C dp-thorp-13; C 28 | V 25); the cast's
ledger travels. (2) the direction is right (production has neither re-answer) but the helper needs the audience. (3) the list
travels byte-equal (60/60 a channel; 16,877 addresses; SQL 20/20); no tell; path strings are masked text ("Desc"); keys survive.
(4) P2 now, P3 the cleaner end, P1 nothing. (5) 83,769 originals readable. IN PLACE OF CONDITIONS 1, 3, 4: "1.
`publicProse.ownWords`: fixed keys set `true` (`safetyDesc`, `guardEffectivenessDesc`), never strings. 3. `isOwnWords(record,
path, audience)`: an owner's page asks the ledger alone, a reader's the stamp alone; every view-time rewrite of the two fields
stands behind it, `safetyLineSaidOnce` included. 4. The no-key arm is the reader's alone." VEIL-56 must leave the four entity
guards their fact.

## S-E-3's MEASURE, CHECKED BY MY OWN EXECUTION ON A SAMPLE (`se3/run.mjs`, `se3/cmp.mjs`; TABLE's own instrument, its text unchanged, its paths re-pointed to a scratch tree)
- THE SAMPLE: TABLE's 50 refused pages and 40 control pages (90 of the 1,800).
- ON TABLE's TIP 436129b01: 90 of 90 pages run; 245,117 printed notes; 111 with a context atom left out; REFUSED 55 NOTES ON 50
  PAGES, TABLE's file on the same pages 55 on 50, pages whose count differs 0. THE FIGURE REPRODUCES. By pool: the Charcoal
  burner's description (`no terrain: forest`) 26, the Customs house's (`no institution: docks`) 16, STRESS_TYPE_SIBLINGS
  (`institution: temple`) 8, the guild_conflict hooks 2, HISTORY_DESC_SIBLINGS (`guild`) 1, NPC_FACTION_LOYALTY 2 (V
  dp-metropolis-127 `no route: isolated`; V dp-town-107 `population: ≥ middling`). The 40 controls: 0.
- ON THE JOIN (436129b01 + 3e182ebc9), THE SAME 90 PAGES: REFUSED 9 NOTES ON 5 PAGES. The 42 descriptions are gone (FINAL's gate
  re-answers them); the two guild hooks and THE TWO NPC LOYALTY HOOKS ARE NO LONGER PRINTED (the pages' printed notes fall by
  one: V dp-town-107 1,017 to 1,016, V dp-metropolis-127 3,384 to 3,383, C dp-hamlet-26 562 to 561): FINAL's hook gate drops
  them already. LEFT: the 8 stress lines on 4 pages (C dp-hamlet-58, C dp-thorp-147, V dp-hamlet-58, V dp-thorp-147: "The
  contested religious authority has left a gap in the institutions t...", two a page) AND ONE HISTORY DESCRIPTION, V dp-hamlet-84
  ("After years of disputed grain prices, the major farming families and the guilds negotiated a formal compact...", `guild`
  refused): the census's own guild row.
- AGAINST THE TWELFTH CHAIR's S-E-3 CURE (its count: 45 of the 55 are FINAL's, the 42 descriptions and the 3 guild lines of the
  census's own row; "the 10 left are 8 stress lines on 4 pages and 2 NPC loyalty hooks"; on the join "expected 0 ... outside the
  census's own rows"): ON THE JOIN TODAY, OF THE TEN, THE 2 NPC LOYALTY HOOKS ARE ALREADY NOT PRINTED (the gate holds them: S-E-3-a's
  first question answered by execution) AND THE 8 STRESS LINES STAND, printed and refused, on their 4 pages. Of the 45, 44 are
  gone and one stands, V dp-hamlet-84's history sentence: it is the census's `guild` row (1). So the join's figure before
  S-E-3-a's cure is 8 outside the census's rows, 1 inside. The ruling's count is RIGHT.
- THE LIMIT OF MY CHECK: the other 1,710 pages were not run on the join (TABLE's file says 0 refused on them at its tip; FINAL's
  code could in principle print a refused note there; not measured).

## THE JOIN AT THE FUNCTION LEVEL, ALL 1,800 (`scripts/an-joinfn.mjs`; the join 436129b01 + 3e182ebc9 against each side alone)
- AGAINST TABLE's TIP ALONE: the economy desk differs in C 0 | V 0 towns; the defence desk C 0 | V 2 (V dp-town-100 and
  dp-metropolis-96, `state.publicOrder.beside`: Y2's Safe#4 to Safe#3, FINAL's own two); the PDF's prose C 0 | V 2 (the same two,
  `defense.defense.publicOrder`); the guard assessment 0 | 0.
- AGAINST FINAL's TIP ALONE: the economy desk C 308 | V 145 (TABLE's whole); the PDF's prose C 188 | V 111 (`standingOfLiving`
  167 | 99, `prosperityHeader` 55 | 29, `threatAssessment` 20 | 13: TABLE's pools); daily life 0 | 0; the safety line 0 | 0; the
  guard assessment 0 | 0.
- So at the function level the join holds each side's own moves and nothing of its own. (The rendered join and the census by
  its door: below, when run.)

## THE VERBATIM PLANT (sent 00:00 UTC; closes the limit of the Y1-e judgement; `out/E/FE-v.json`, `scripts/an-Ev.mjs`)
- THE RUN, at 3e182ebc9: 16 towns (the 14's small ones, V dp-town-100, V dp-metropolis-4, C dp-city-10, and four with the engine's
  scarcity sentence: C dp-thorp-32, C dp-hamlet-33, V dp-thorp-4, V dp-thorp-108). EVERY editable string field retyped AS STORED
  through `applyUserEdit` (the ledger marks it: 21 to 414 marks a town), saved, reopened. Read: does the STORED sentence print
  whole on the base page and on the retyped page, for the owner and for a reader.
- THE SETTLEMENT's OTHER TWELVE PATHS: whole on base and retyped alike, owner and reader (`arrivalScene` 16>16 | 16>16;
  `pressureSentence` 16>16 | 16>16; `phrasing` 7>7 | 7>7; `historicalCharacter`, the four `founding` fields, `stressNote`: the
  same). No view-time re-answer of any of them exists. `economicViability.summary`: 0 everywhere, again.
- `guardEffectivenessDesc`: owner 11>16 (the base page re-answers 5; the ledger stops all 5), reader 11>11 (the same 5 rewritten
  in both states: V dp-thorp-41, dp-thorp-66, dp-thorp-108; C dp-thorp-12, dp-thorp-19); the owner's PDF 11>16.
- `safetyDesc`: owner 13>15 (the sixteenth: C dp-thorp-13, the said-once), reader 12>12. V dp-town-100, BAR6's foothold clause:
  the OWNER's base page prints "...organized crime has a limited foothold." for the stored "...has found no foothold.", and a
  READER's page prints the stored clause (its projection holds no criminal house under the default veil): the reader's line
  claims the absence of a thing a DM can hide whole, and moves when the DM shows the house. The line's, BAR6's; it is the
  variance my veil walk listed as older than the survey ("the foothold clause outside Very Safe towns").
- A TENSION's `description`: owner 21>24, reader 21>24: the engine's scarcity sentence is re-answered on the base page of C
  dp-thorp-32, C dp-hamlet-33 and V dp-thorp-108 (the good is named), and the retyped sentence prints AS TYPED for owner and
  reader: the tension's ledger travels and `tensionDescriptionShown.js:72` reads it. A HOUSE's `desc`: owner 451>452, reader
  432>433: V dp-metropolis-4's Customs house, base "by road or harbour", retyped "by road" as typed for both.
- SO: the closed list of two stands; the two entity guards work for a reader by the travelling ledger alone.

## S-D-Y2-b AND Y2-c (1), SIMULATED BEFORE THEY ARE BUILT (sent 23:59 UTC; `scripts/an-y2b.mjs`, `logs/y2b.log`)
- THE RUN: a scratch tree `t/sim` of 3e182ebc9; in `docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`, DS-DEF-3 Very Safe #2 and #3
  given ` · no crime wave`, #4 ` · no organised crime`; `node scripts/generate-dossier-state-prose.mjs` (3,183 variants, the
  defence table alone moved); the defence desk read live (`defenseDeskRead`) on all 1,800 records, the tip against the scratch.
- C: 0 towns move. V: 13 towns move.
- **THE FIVE WAVE TOWNS ALL LAND ON #1** (V dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8 from #3; dp-metropolis-89 from #2):
  "Nothing much happens to people at {settlement}. The watch is heavier than anything working against it, by a margin the town
  does not have to think about." `[street · watch · crisis: any · no crisis: threat, unrest]`: no wave excluded. It stands
  beside the same tab's "...but crime is rising all the same." Y2-b AS RULED IS STILL TOO NARROW: the pattern of U2 (PROSPEROUS
  v1 and v3 to v5 and v7) a third time: a line is excluded and the town draws its sibling that says the same.
- With #1 excluded too, a Very Safe wave town with a watch can draw only #4 ("...no gang has formed..."), and where an organised
  house or power stands, nothing: the slot needs a line that says a wave under a strong watch. The chair's words, not a seat's.
- Y2-c (1): `no organised crime` on #4 moves 8 towns of V (dp-city-3, -82, -90, -126, -147, dp-metropolis-31 and two more; the two
  I had named, dp-city-147 and dp-metropolis-120, are 2 of the 8: the atom reads the power roster as well as the house names):
  5 land on #3, 3 on #1; no slot empties.

## ONE THING OF MINE (23:56 UTC)
- I launched a push when there was nothing to push: the push before it (`push-3`) had carried the newer commit as well (git read
  the branch after its hook), and I started `push-4` in the same command that printed "ahead: 0". The hook runs THE WHOLE CHECK
  on an empty push (`npm run check`). I have not stopped it (the chair's rule to FINAL: a hook is not stopped) and it can publish
  nothing. FROM HERE: the count is read in one command, the push launched in the next, and only above 0.

### THE VERBATIM PLANT ON THE LINE 14f4acfd7 (`out/E/LN-v.json`), the same 16 towns
- `guardEffectivenessDesc`: owner 11>16, reader 11>11 (the same five thorps blind): THE LINE's. `safetyDesc`: owner 14>15, reader
  15>15 (only C dp-thorp-13's said-once): the reader's four on FINAL's tip are Y1-b's, Y1-c's and Y1-d's. A tension's scarcity
  sentence 21>24 for both (the line has that guard and the travelling ledger). A house's `desc` 452>452 | 433>433: the line
  re-answers no description (S-A is the survey's).
- PRODUCTION, READ on the master worktree: `DefenseTab.jsx:477` prints `sp.safetyDesc` itself and `deriveGuardAssessment` returns
  `guardEffectivenessDesc` "verbatim" (`DefenseTab.jsx:230`); no `guardLineUnderTheLaw.js` exists. Both fields print as stored.

## WHAT THE COMMITS CHANGE AGAINST WHAT THEIR MESSAGES SAY (question (4); READ: `git show --stat` of every commit of both deltas, the non-doc files)
- FINAL 07b024fd8..3e182ebc9, sixteen commits with code: each touches the files its message names (F1 `EconomicsTab.jsx`; F2
  `foodCulture.js`; F3 `warFaith.generated.js`; Y2 `recentChanges.js`, `defense.generated.js`; Y1 `DefenseTab.jsx`,
  `defenseDisplay.js`, `verySafeLineShown.js`; Y1-c and Y1-d `data/verySafeLines.js`; S-E-1 `printRecord.js` and its seven
  callers; S-E-2 and S-E-5 `institutionDescShown.js`; S-E-4 `HistoryTab.jsx`). Test cases added 38, removed 5, `.skip` / `.only`
  / `.todo` added 0. THE FIVE REMOVED are S-A-1's "a roster set prints AS STORED on the shared page" cases (V dp-metropolis-105's
  search card, V dp-metropolis-4's customs house, the 62-birth walk, the control plant): the rule S-E-2 withdrew; its new
  shown-against-hidden arm replaces the control (and my veil walk found 0 on the descriptions).
- UNSAID IN S-E-2 (d5c3601e8): `institutionDescShown.js` keeps `SHARE_SAFE_SIBLINGS` and `readsOnlyShareSafe` as dead code, and
  its header still states the withdrawn rule (a shared page prints a roster set as stored).
- TABLE 110c28820..436129b01: U1 (`factLayers.js`, `factVocabulary.js`, `factsOf.js`, `nothingLaidBy.js`, `safetyProfile.js`,
  `assembleSettlement.js`), U2 and U3 (`economy.generated.js` and the prose walkers' counts), the registers by their doors
  (`.page-clash-census.json`, `.observed-shape-readers-baseline.json`). ONE COMMIT IN THE RANGE IS NOT AN S-D UNIT: f497ce65d
  "fix(merge 122 and 123)": `factLayers.js`'s `placeDebt` row now names `['history', 'stress']` (122-B-5's reader) where it named
  the withdrawn hook reader's ten strata; a walker's table, no behaviour; its `layer: 5` was set by the conflicts it no longer
  reads (not re-derived; the walker's own check not run by me).

## THE MUTANTS, CONTINUED (FINAL at c76b07c6d; the Very Safe family first on the two files that name the leaf, `tests/security/verySafeLineFloor.test.jsx` and `tests/lint/ruinFilterRoster.walker.test.js`: 22 cases, baseline red 0)
- Y2b (DS-DEF-3 Safe#4 without `no crime wave`): 2 new reds in `tests/domain/safetyCrimeWaveExcludes.test.jsx`: the rows'
  declaration, and V:dp-town-100's Defense tab ("expected 'Defensive posture…' not to contain 'Visitors feel safe at
  Ioannochori…'"). HELD BY BEHAVIOUR.
- Y2c (Very Safe#5 without `no crime wave`): 1 new red, THE DECLARATION ONLY (the line prints on no page of C or V).
- Y1 (the stored sentence never recognised): 8 new reds. Y1-b (the reader's arm removed): 5. Y1-tab (the Defense tab tells every
  page `owner`): 4. Y1c-streets (the reader's "streets" loses `tier: ≥ village`): 1. Y1c-wave (the owner's wave "streets" loses
  it): 1. ALL HELD, in `verySafeLineFloor.test.jsx`.
- **Y1-open (no audience stated reads as the owner's): 0 NEW REDS on the two files.** Run again on the wide set (twelve files that
  name `deriveSafetyLine`, the safety mounts and the BAR5 to BAR7 safety files); the result below when it is in.
- THE REDS ALREADY THERE BEFORE ANY MUTATION, on the files these runs touch (c76b07c6d): the shift register's two
  (`dossierStateProseProjection.contract`), `proseComposed` A0b, `proseWiringCensus`'s two (the dry read; the committed census
  against a fresh build): each named by the chair for the join or the owner's signing. ALSO RED BEFORE MUTATION:
  `tests/property/dossierProseManifest.test.js` (three cases) and `tests/ui/safetyReaderBytes.test.jsx` ("each town's every
  reader surface hashes as pinned"). I first wrote that nobody names them: WRONG, CORRECTED. Run on 07b024fd8 they are red
  there too (the manifest's drift arm 1,050 rows, its mixed-pool arm 213 against 214; the reader bytes 3,139 hashes), and the
  chair's record lists both among THE LINE's own reds (`CHAIR-HANDOFF-ELEVENTH.md:1066`; `ci/run-14f4acfd7.tsv` rows 51 to 53,
  63, 71). Not the delta's. One remark only: while the reader-bytes pin stands red on the line it cannot show what a unit moves
  for a reader (Y1-b's 75 lines pass under it unseen); the veil walk and the render are what hold that here.

## F1's FIGURES ON THE RENDERED BASE (07b024fd8, all 1,800; `scripts/an-f1.mjs`, `scripts/grep-surfaces.mjs out/r-FA-V`)
- THE TAIL "...with some to put by against a bad year" prints on the owner's Economics tab in C 465 | V 296 towns (a shared page
  the same; the PDF 0; Foundry 0): the record's stores are UNDER THREE MONTHS IN C 408 | V 283 (three or more: 57 | 13; no figure:
  0 | 0). On the same page as COMFORTABLE#4 "nobody here keeps more in store than the coming season needs": C 183 | V 55, every
  one under three months. THE 15:45 RULING's FOUR FIGURES (408 | 283; 183 | 55) REPRODUCE EXACTLY.
- THE PDF ON THE BASE, V (C was above): the fare's S4 in 32 towns ("Identity & Daily Life"), the calm C3 in 14, and the DS-DEF-3
  lines in its "Defense & Security" chapter (Very Safe #2 14, #3 13, #4 15; Safe#4 11). FOUNDRY PRINTS NONE OF THEM. The stored
  Very Safe sentence: the Defense tab alone, owner 75 | reader 75; no PDF, no Foundry. So `S-D-CENSUS.md`'s "the PDF and Foundry
  print none of these lines" is right for the tail and the safety sentence, right for Foundry, and WRONG FOR THE PDF's fare,
  recent change and public-order lines in both corpora.

## THE EMPTY PUSH's HOOK, WHAT IT DID (for the record; nothing of mine stopped it)
- Its `npm run check` reached `test:ratchet` at about 00:05 UTC and stands in `scripts/gate-mutex.sh --run`, which waits out any
  Vitest already running on the machine (40 polls of 30 seconds, then "GAVE UP", exit 3). My own named-file Vitest runs (the
  mutants; two named files on 07b024fd8 and 3e182ebc9) are such runners. If it gives up, the whole suite never runs here and
  the push ends with nothing published; either way I do not touch it.

## THE CHAIR's RULINGS, JUDGED WITH MY NUMBERS (question (3); each: RIGHT, WRONG, TOO WIDE, TOO NARROW or BLIND)
- **13:45, PROSPERITY ("a line declares the atom its reader actually reads"; U1):** RIGHT. The guard line: 86,850 combinations, 0 of
  the 69,480 with a band differ; records 0 of 1,800. `deep reserves` has one reader on the final record
  (`nothingLaidBy.js :: deepReservesShown`, the Economic Survival row read Strong) and the assembly hands that same band to the
  purse lines (`withSurvivalBand`); TABLE's own S-E-3 instrument finds 0 refused purse notes on its tip, and my 90-page sample agrees.
- **13:45, MONEY:** C1#2, MODERATE#4, STRUGGLING#5, WEALTHY#3 and its fill line: RIGHT (v4 is the only line its nine towns admit; v5
  is true in its three). **PROSPEROUS#1 AND #3: THE EXCLUSION DOES NOT CURE, TOO NARROW AS BUILT:** the towns it moved landed on v5
  or v7, which say the same thing beside the same row, in C 15 of 22 | V 6 of 7; v5 and v7 print beside `nothing laid by` in C 49
  | V 19 towns. (Or it was never needed: v1 says the money is SPENT, which a Weak row does not refuse.) BLIND to one pair:
  WEALTHY v1 says "reserves deep enough" and declares the FOOD stores (`stores: ≥ 3`), not the new atom; 0 pages, reachable.
- **15:45, FOOD:** RIGHT. F1's figures reproduce on the rendered base (408 | 283; 183 | 55); the stores reading agrees with the
  atom in 1,800 of 1,800. "The PDF and Foundry do not print the tail": true; the builder's census stretched it to lines the PDF
  does print (S4, C3, DS-DEF-3).
- **15:45, SAFETY Y2:** TOO NARROW, twice. (a) DS-DEF-3 Very Safe: #2 and #3 beside a wave in all five V wave towns, #4 beside
  organised crime (now Y2-b and Y2-c); and Y2-b as ruled leaves #1 (simulated: five of five land on it). (b) THE CALM POOL: C3
  alone was excluded; a wave town prints a calm recent-change line in C 17 of 119 | V 22 of 122, before and after; the four pages
  Y2 moved print a sibling that says the same.
- **15:50, Y1's CONDITION (a tension hideable card by card):** WRONG in its premise (Y1-d, from my note of 20:06: 122 of 122).
- **18:55 and 19:03, Y1-b:** BLIND to a DM's edit (the at-once of 22:53; Y1-e). Its words, for the owner's veto: 46 of 75 reader
  lines read "The garrison and city watch keeps...".
- **19:55, S-E-1 to S-E-6:** S-E-2 RIGHT (16 V descriptions; the veil walk 0 on them). S-E-4 RIGHT (C dp-hamlet-26: 3 open dots
  to 2 on the owner's tab; a shared page 0). S-E-5 RIGHT (C dp-town-2 on eight surfaces; the 214 | 265 copies with no id are all
  name-unique). S-E-6 RIGHT. S-E-3: the measure is the property ruled, for declared atoms the record alone answers, on the
  OWNER's tabs (not a reader's page, not the PDF, not the 1,725 notes with a context atom); it reproduces. S-E-1: by the mutants,
  below.
- **19:56, Y1-c; 20:06, Y1-d:** RIGHT (the small places print "...keeps order here." / "Order holds here."; the five wave towns'
  reader pages print (i); the veil walk 0).
- **22:14, S-E-3's CURE:** RIGHT, and its count is right (8 stress lines stand on the join; the 2 NPC hooks are already held).
- **22:18 and 22:32, S-E-4-b:** WRONG (no page mounts the state it cured); withdrawn at 23:13.
- **23:00, S-D-Y1-e (P2):** AMEND (my answer of 23:51 and 00:00).
- **23:13, Y2-b:** STILL TOO NARROW (#1). **Y2-c:** RIGHT in its two parts; its reach is 8 towns of V, not 2.

## THE CONTAINER WAS RESTARTED WHILE MY TURN WAS ENDED (00:20 to 00:33 UTC), AND WHAT THAT COST
- I ended my turn at 00:20 UTC with a wake-up twelve minutes on (the hourly rule) and every run in the background. At 00:33 the
  machine read `up 0 min`: EVERY PROCESS WAS GONE (last file written 00:25:23); the disk was whole (the repository, the scratch
  trees, every output). Lost: about nine minutes of the render, the census and the mutants, and whatever was mid-flight.
- RESTARTED 00:34 UTC: the render resumes by chunk (`runR.mjs` drops an incomplete part and keeps a whole one: FE-C 7 of 15
  chunks were whole); the census resumes by row (`page-clash-census.mjs` skips a row file that exists: 581 of 1,800, each parsed
  again, 0 truncated); the two mutant trees restored with `git checkout -- .` and both chains run again from their heads.
- **FOR THE NEXT SEAT: IN THIS CONTAINER A TURN END OF MORE THAN A FEW MINUTES KILLS THE BACKGROUND RUNS.** While runs are in
  flight, do not end the turn: call `ReadNotifications` every quarter of an hour instead (it delivers the chair's messages), and
  end the turn only between runs.
- THE EMPTY PUSH's HOOK ENDED BY ITSELF at 00:22:54: `husky - pre-push script failed (code 3)`: the gate mutex gave up after its
  bounded wait (a Vitest of mine was running throughout); the whole suite never ran here; nothing was published.

## THE MUTANTS: THE ONE NOT HELD (FINAL at c76b07c6d)
- **Y1-open: `display/verySafeLineShown.js:79`, "an audience not stated returns the line as handed (fails closed)". THE MUTANT reads
  no audience as the owner's (`: null` to `: 'owner'`). NEW REDS: 0 of the 22 cases of the leaf's own two files, AND 0 OF THE 136
  CASES OF THE TWELVE FILES** that name `verySafeLine`, `deriveSafetyLine`, `safetyAudienceOf`, the safety mounts and the BAR5 to
  BAR7 safety files (737 s; the one red there before and after is the line's `safetyReaderBytes`). It is S-E-1's F5 over again
  ("the default's own direction is pinned by no behaviour"), on the leaf S-D-Y1 added: S-E-1 held the description reader's
  default and `printRecordOf`'s, not this one.

## THE CHAIR's CHECK OF 00:36 UTC (read 00:57; answered 01:07): DOES A DEFAULT SHARED PAGE PRINT A LINE THAT NEEDS ORGANISED CRIME WHILE THE CRIMINAL HOUSE IS HIDDEN
Scratch: `scripts/an-orgtell.mjs` (function level, all 1,800), `tools/hYcore.jsx` with `hYline.jsx` / `hYmaster.jsx` and `bootY.mjs`
(a fresh shared page rendered, every view walked; the served record searched string by string); `out/Y-run-LN.json`, `out/Y-run-M.json`.
- THE LINES (the line's pools): DS-ECO-6 v5 `[street · organised crime]` "The shadow trade at {settlement} is small, but it is not
  casual: somebody organises it."; v4 `[ledger · crime: ≥ organized]` "Little of {settlement}'s trade goes unrecorded, but what
  does goes through the same organised hands each time."; v0 `[no organised crime ...]` "...It is a nuisance, nothing more.";
  DS-DEF-4 semi-organized v3 `[... rival rings ...]` "Rival crews at {settlement} are fighting over who runs the streets...".
- THE LINE 14f4acfd7, THREE TOWNS WHOSE ONE HIDDEN HOUSE IS CRIMINAL (C dp-hamlet-76 Smuggling waypoint; C dp-village-30 Underground
  network; C dp-city-3 Front businesses), each in three states:
  | state | still hidden whole | the page (18 or 19 views) | the served record |
  |---|---|---|---|
  | as born | yes | none of the lines; the house named nowhere | `publicProse.blocks["economy:economics"].shadowEconomy.sentence`: v5 (hamlet-76, village-30), v4 (city-3) |
  | the house given a non-criminal category | yes | the same | the same |
  | the house off the roster, stamped again | (gone) | the same | v0 "a nuisance, nothing more" (hamlet-76, village-30); v5 (city-3) |
  So the Economics tab does not draw the shadow-economy block for a reader, the stamp ships its rung all the same, and the
  rung moves with the hidden house in 3 of 3: the PAGE tells nothing; the PAYLOAD tells.
- THE COUNT ON THE LINE (function level; a house hidden whole by the default veil and no criminal house shown): v5 C 230 | V 107
  (337); v4 C 91 | V 41 (132): 469 payloads; FINAL's two figures exactly. DS-DEF-4 semi v3 C 37 | V 28 (FINAL's 65), v5 1 | 0, v6
  4 | 9: in the OWNER's stamp, NOT in the default share's payload (the veil removes that block's rung): 0 served. v0 is served in
  C 79 | V 192 payloads (13 + 7 of them with a hidden house that is not an organised one). Towns with a house hidden whole by
  default: C 402 | V 363 (exactly one: 94 | 77).
- `origin/master` db832c892 (its own births; 180 scanned: a house hidden whole in 136, exactly one in 23; rendered: C dp-town-15
  Front businesses, C dp-town-60 Smuggling operation, C dp-city-20 Black market): no stamp exists, the page prints none of the
  desk lines, the payload holds none. Master's shared page prints, the same in all three states (stored economy fields): "Black
  market / Criminal economy / Operational" (dp-town-15, Economics); "Smuggling Network Revenue: An estimated 12% of economic
  activity flows through unofficial channels: smuggling margins, contraband networks, and protection rackets..." (dp-town-60),
  "Merchant Guilds vs Thieves' Guild" (Overview), "Backs: Thieves' Guild ..." (Institutions). The line's page prints the like (C
  dp-city-3's chain row; "the criminal network" among dp-hamlet-76's powers; "Criminal opportunity: Elevated").
- NOT RUN: any server path. A first run of the count ended after C with exit 0 and no V (not explained); V was run again alone.

## THE MUTANTS OF TABLE's S-D (436129b01; `scripts/mutants.mjs T`; each cure's own files: 7 files, 397 cases for U2 and U3, baseline red 1, the line's; 4 files, 44 cases for U1, baseline red 0). TEN OF TEN HELD, EACH BY A CASE ON A TOWN OR ON THE GENERATOR's PRINTED LINE
| mutant | the edit | new reds | the case that holds it |
|---|---|---|---|
| U2a | PROSPEROUS v3 loses `no place debt` (S-E-6) | 4 | `viabilityTruePage.test.js`: the declarations, and C dp-village-94's page |
| U2b | WEALTHY v1 loses `no place debt` (S-E-6) | 5 | the declarations; V dp-city-126's page; WEALTHY#5's case |
| U2c | C1 v2 loses `no place debt` | 4 | the declarations; C dp-thorp-113's page |
| U2d | WEALTHY v5 loses `place debt` | 3 | WEALTHY#5's case |
| U2e | WEALTHY v4 loses `nothing laid by` | 4 | WEALTHY#4's case and WEALTHY#5's (the town draws #4 where #3 stood) |
| U2f | PROSPEROUS v1 loses `no nothing laid by` | 4 | the declarations; C dp-thorp-143's page |
| U3 | STRUGGLING v5 back to colour | 3 | "printed on V dp-thorp-88 (owes), refused by `place debt` on C dp-..." |
| U1a | the guard line resolved without the band | 5 | `upkeepHired.test.js`: the paid line; the charter hall's two; the purse lines |
| U1b | `deep reserves` never answered | 3 | `census5bOffCensusDeclarations`; the charter hall's lead |
| U1c | the short lines back on the prosperity rung | 4 | `upkeepHired.test.js`: the four purse lines |
(Two of every U2 and U3 count are `proseWiringCensus`'s register cases, which red on any regenerated pool: not counted as holding.)

## THE MUTANTS OF S-E-1 (FINAL at c76b07c6d), first on the gate's own three files (`finalGatesHeld.test.jsx`, `printRecord.test.js`, `finalLinesPrintGate.walker.test.js`: 14 cases, baseline red 0)
- HELD: E1-F5 (`printRecordOf`, no audience read as the owner's) 1 new red; E1-F5b (the description reader's default) 1; E1-F9 (the
  Tonight sheet from the stored record) 1; E1-F10 (the Plot Hooks tab ungated) 1; E1-F11 (Session Mode from the stored record) 1;
  E1-session (Session Mode states no audience) 1.
- **0 NEW REDS ON THE THREE FILES: the five callers that drop their stated audience** (so `printRecordOf` hands back the record AS
  STORED and the gate is silently off on that surface): E1-pdf (`generateSettlementPDF.js`), E1-foundry (`SettlementDetail.jsx`),
  E1-campaign (`CampaignFolder.jsx`, the campaign book and the world book), E1-search (`DossierSearchResults.jsx`,
  `DossierSearchBar.jsx`), E1-table (`OutputContainer.jsx` hands `TableView` no audience). Each is being run on every test file
  that names `printRecordOf` or its surface before I call it unheld.
- E2-proj (a reader's description re-answered on the projection, not the floor): 2 new reds (13 files, 75 cases). HELD.

## THE CENSUS BY ITS OWN DOOR ON THE SCRATCH JOIN OF THE TWO TIPS (436129b01 + 3e182ebc9, nothing resolved; `cd t/JE && node scripts/page-clash-census.mjs --workers=N --out=<scratch>`, read-only; finished 01:33 UTC, exit 0)
| row | banked (TABLE's register) | the join | the pages |
|---|---|---|---|
| presence | 1 | **0** | (V dp-metropolis-136 banked: now clear) |
| guild | 3 | **1** | V dp-hamlet-84 (C dp-hamlet-26 and V dp-hamlet-106: clear) |
| prosperity | 0 | **0** | |
| band, crisis, place debt, nothing laid by, the indebted crisis is a place debt, the four in-force / coming rows, empty solvency slot | 0 | 0 | |
- 629,812 notes stand on an atom over the 1,800 pages; 150,200 (23.8 %) could not be confirmed printed and are counted as printed.
- THE FIXED SAMPLE (`--sample --from=<the run>`): "SAMPLE C:dp-hamlet-26: register ["guild"], now []": DIFFERS, so the walker that holds
  the sample exactly reds on the join until the register is re-taken by its door; the other seven sample births equal the register.
- THE CHAIR's EXPECTATION (presence 0, guild 1, prosperity 0; C:dp-hamlet-26 `[]`): EXACTLY.
- RECORDS ON THE JOIN, ALL 1,800: each census row carries the hash of the record the join bore; against the record hashes of TABLE's
  tip (my `b-TB` run): equal in C 900 of 900 | V 900 of 900. THE JOIN MOVES NO RECORD.
- The run was interrupted twice by restarts of this container (rows 581 and 1,672) and resumed by row (the door skips a row file
  that exists; each file parsed again before it was trusted: 0 truncated).

## THE SECOND RESTART (about 01:23 UTC, DURING A RUNNING TURN)
- At 01:25 the machine read `up 0 min` again, this time while a command of mine was waiting (exit 137): every background run gone,
  the disk whole. The first restart followed an ended turn; this one did not. The likeliest cause I can name, not proved (no
  kernel log survives the restart): MEMORY, as the render's three workers and the census's two all reached the metropolises
  together with a mutant's Vitest and a push hook. From here: the census finished ALONE; the renders run in chunks of 6 to 12
  towns (a restart costs a few towns); an interrupted run's whole lines are salvaged (`scripts/salvage.mjs`,
  `scripts/merge-parts.mjs`) instead of rendered again.

## FINAL's DELTA ON RENDERED PAGES, C (07b024fd8 against 3e182ebc9; all 900 births, every surface; `scripts/an-diff.mjs out/r-FA-C out/r-FE-C C final FB`)
- RECORDS MOVED 0 of 900. A PAGE STAMPED ON THE BASE AND READ ON THE TIP: the stamp is the same in 900 of 900 (nothing to read again).
- LINES THAT DIFFER, BY SURFACE AND BY UNIT:
  | surface | F1 (the Economics tail) | F2 (the fare's S4) | Y2 (the calm C3) | anything else |
  |---|---|---|---|---|
  | the owner's tabs | 408 lines / 408 towns | 24 / 24 | 1 / 1 | 0 |
  | a fresh shared page | 408 / 408 | 24 / 24 | 1 / 1 | 0 |
  | the PDF's chapters | 0 | 24 / 24 | 1 / 1 | the cover's date, 900 (the base was rendered on the 28th, the tip on the 29th: the clock, not the code) |
  | Foundry, the Tonight sheet, a reader's Tonight, Session Mode | 0 | 0 | 0 | 0 |
- **LINES NO UNIT EXPLAINS: 0.** (C holds no Very Safe town and no Customs house beside docks: Y1, Y1-b, Y1-c, Y1-d and S-E-2 move
  nothing here; S-E-4's open dot is not a text line of the walk and was read by its own render above; S-E-1 and S-E-5 move no
  line on an unedited birth.)
- THE TIP's C PAGES: the new tail "..., though little of it is kept for a bad year." in 408 towns and the old one in 57 (the stores
  three months or more); S4 in 6 towns (30 less 24); C3 in 17 (18 less 1).
- THE C RENDER WAS INTERRUPTED TWICE; its 900 rows are 773 from the interrupted run's whole lines and 127 rendered after
  (`scripts/salvage.mjs`, `scripts/merge-parts.mjs`): every row parsed, 0 truncated, 0 errors.

## FINAL's DELTA ON RENDERED PAGES, V (07b024fd8 against 3e182ebc9; all 900 births, every surface; `scripts/an-diff.mjs out/r-FA-V out/r-FE-V V final FB`; the tip's render finished 02:31 UTC, 0 errors)
- RECORDS MOVED 0 of 900. THE STAMP MOVES IN 2 TOWNS (dp-town-100, dp-metropolis-96: Y2's Safe#4); in the other 898 a page stamped on
  the base is the tip's own.
- LINES THAT DIFFER, BY SURFACE AND BY UNIT (lines / towns):
  | surface | F1 | F2 | Y2 C3 | Y2 Safe#4 | Y1 (owner (i) and (ii)) | the reader's Very Safe line | S-E-2 | else |
  |---|---|---|---|---|---|---|---|---|
  | the owner's tabs | 283 / 283 | 28 / 28 | 3 / 3 | 2 / 2 | 20 / 20 | | | 0 |
  | a fresh shared page | 283 / 283 | 28 / 28 | 3 / 3 | 2 / 2 | | 75 / 75 (70 Y1-b and Y1-c; 5 Y1-d, the wave towns reading (i)) | 16 / 16 | 0 |
  | the PDF's chapters | 0 | 28 / 28 | 3 / 3 | 2 / 2 | 0 | | 0 | the cover's date (884: the clock) |
  | a page stamped on the base, read on the tip (the 2 towns) | | | | 0 (the base's stamp prints) | | | 1 / 1 | 0 |
  | Foundry, Tonight, a reader's Tonight, Session Mode | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
- **LINES NO UNIT EXPLAINS: 0.** With C: F1 408 | 283, F2 24 | 28, C3 1 | 3, Safe#4 0 | 2, Y1 owner 0 | 20, the reader's line 0 | 75,
  S-E-2 0 | 16: FINAL's figures, every one, on rendered pages.
- THE 75 VERY SAFE TOWNS ON THE TIP (`scripts/an-vsafe-render.mjs`). The owner's Defense tab: the stored sentence 55, (ii) 15, (i) 5. A
  fresh shared page: "The {force} keeps order in the streets." 60, "...keeps order here." 7, "Order holds in the streets." 2, "Order
  holds here." 1 (the eight small places: Y1-c), and (i) "...but crime is rising all the same." 5 (dp-city-8, -104, -143,
  dp-metropolis-8, -89: Y1-d).
- THE POOL LINE BESIDE THE OWNER's SENTENCE ON THE SAME TAB, RENDERED: (i) beside DS-DEF-3 Very Safe #3 "...and there is little to
  write down." in dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8; (i) beside #2 "...at any hour without trouble..." in
  dp-metropolis-89: FIVE OF FIVE. (ii) beside #4 "...no gang has formed..." in dp-city-147 and dp-metropolis-120; (ii) beside #1
  "Nothing much happens to people..." in 8 towns, #2 in 2, #3 in 3. The stored sentence beside #4 in 13 towns (five of them hold
  an organised criminal POWER and no house: dp-city-3, -82, -90, -126, dp-metropolis-31).

## TABLE's S-D DELTA ON RENDERED PAGES (110c28820 against 436129b01; EVERY town TABLE's S-D moves at the stamp, C 37 | V 41, and every twentieth town as a control: 82 | 87 births, every surface; `scripts/an-diff.mjs out/s-TA-<P> out/s-TB-<P> <P> table`)
- RECORDS MOVED 0 of 82 | 0 of 87 (and 0 of 1,800 by the full births above).
- LINES THAT DIFFER (lines / towns):
  | surface | U2 | U3 | else |
  |---|---|---|---|
  | the owner's tabs | C 33 / 29, V 25 / 22 (one of V's the sentence of dp-village-58's tile, empty on the base) | C 8 / 8, V 19 / 19 | 0 |
  | a fresh shared page | the same | the same | 0 |
  | the PDF's chapters | the same, and the heading "The standing of living" that comes with dp-village-58's sentence | the same | 0 |
  | Foundry, Tonight, a reader's Tonight, Session Mode | 0 | 0 | 0 |
- THE CONTROLS (45 | 46 towns no unit moves): 0 lines differ. Every moved town shows its line; no moved town is silent.
- **LINES NO UNIT EXPLAINS: 0.** TABLE's figures (U2 33 | 25, U3 8 | 19, empties 0, dp-village-58's tile filled) on every surface
  that prints them. Where they print: the Daily Life tab (the standing of living) and the Economics tab's prosperity header, the
  PDF's "Identity & Daily Life" chapter.
- (A note on my own tool: the function-level sentences carry the word "town" where a page prints the tier's own word; the
  explainer first listed 81 | 64 such lines as unexplained until it matched them by tier word. Every one was in a town already on
  the moved list.)

## THE JOIN ON RENDERED PAGES, AGAINST BOTH SIDES (the scratch join 436129b01 + 3e182ebc9; the same 82 | 87 births; every surface; `scripts/an-join3.mjs <P> out/s-JE-<P> out/s-TB2-<P> out/r-FE-<P>`)
- For every town and every view (6,313 | 6,757 views): A LINE OF THE JOIN's PAGE THAT NEITHER SIDE PRINTS: 0 | 0. A LINE BOTH SIDES
  PRINT THAT THE JOIN LACKS: 0 | 0. Records differing among the three: 0 | 0. (Of the join's lines, 154 | 154 are on TABLE's side
  alone and 107 | 81 on FINAL's alone: each side's own work.) THE JOIN PRINTS EACH SIDE's LINES AND NOTHING OF ITS OWN.
- A FAULT OF MY OWN TOOL, FOUND AND CURED BEFORE THE NUMBER WAS USED: my first bundles of TABLE's two trees were built two minutes
  before I changed the build's mocks; their pages lack two things every later bundle prints (the Power tab's "Patron deity"
  prompt; "Elder," in an NPC's line). TABLE's base against TABLE's tip was like against like and stands; the join against
  TABLE's tip was not, and first read 6,293 | 7,568 "FINAL-only" lines. TABLE's tip was rendered again with a fresh bundle
  (`out/s-TB2-*`); the two zeroes above were zero both times.

## THE MUTANTS, THE WHOLE TALLY (one edit a cure; the tests each cure's own files, then every file that names the leaf or the surface; every new red read for its message: an assertion counts, a timeout does not)
- TABLE's S-D and S-E-6 (436129b01): 10 of 10 HELD, each by a town's page or the generator's printed line.
- FINAL's S-D (c76b07c6d; Y1-d at 3e182ebc9): F1, F2, Y2's C3, Y2's Safe#4, Y1, Y1-b, the Defense tab's audience, Y1-c's two, Y1-d
  (the reader ignores the wave: 4 of 13 cases red, among them the five wave towns and the shown-against-hidden arm): HELD BY A PAGE.
  F3 and Y2's Very Safe#5: held by a pin of the mark alone (no page prints them). **NOT HELD: the leaf's own default (0 of 136).**
- FINAL's S-E (c76b07c6d): S-E-1's two defaults, its three gates (Tonight, Plot Hooks, Session Mode) and Session Mode's audience;
  S-E-2's two; S-E-4's two (C dp-hamlet-26 "expected 3 to be 2"); S-E-5's two (the Barracks; two houses of one name): 12 HELD.
- **NOT HELD, FIVE OF S-E-1's CALLERS, each run on every test file that names `printRecordOf` or its surface, with a test timeout
  of 300 s (the S-A census cases time out at 20 s on a loaded machine, which would have hidden a red):**
  | the caller drops `{ audience: 'owner' }` | files | cases | reds before | NEW REDS |
  |---|---|---|---|---|
  | `utils/generateSettlementPDF.js` (the PDF) | 20 | 273 | 4 (`writerReach`, the register named for the join) | **0** |
  | `components/SettlementDetail.jsx` (Foundry) | 15 | 94 | 0 | **0** |
  | `components/settlements/CampaignFolder.jsx` (the campaign book and the world book) | 20 | 168 | 0 | **0** |
  | `dossier/DossierSearchResults.jsx` and `DossierSearchBar.jsx` (the owner's search) | 14 | 528 | 0 | **0** |
  | `components/OutputContainer.jsx` (hands `TableView` no audience) | 21 | 167 | 0 | **0** |
  WHAT THE MUTANT DOES, RENDERED (the PDF's, V dp-metropolis-4, 3,950 lines): the unmutated PDF and the owner's tab print "Levies
  charged on all trade in and out by road or harbour, collected by officials of crown or town."; with the audience dropped the PDF
  prints "...in and out by road, collected..." (the stored line the final record refuses): one line, and no test reds. `printRecordOf`
  with no audience hands back the record AS STORED (it "fails closed" for the veil and OPEN for the gate), and
  `finalLinesPrintGate.walker` does not red a caller that states none. THE 19:55 RULING's S-E-1 SAYS "the walker reds a caller that
  states none": for `printRecordOf`'s callers it does not: TOO NARROW AS BUILT.

### THE REPORT SENT; THE CHAIR'S NARROW ASK (written 03:20 UTC by `date -u`)

- The report (`DELTA-READER-SURVEY.txt`) was pushed at e42f9040d (push 14, hook green, EXIT 0 03:12:36) and sent to the chair at
  03:13. The chair's answer (queued 03:14:23, read 03:19): taken; findings 1 and 3 built by FINAL as S-D-Y1-e (6a62f9f4f), 2 to
  FINAL (the default fails closed, one test per caller), 4 the leak lane's and the share lane's, 5 built at 034b34f99, 6 to TABLE,
  7 and 8 to FINAL, 9 measured by FINAL first, 10 listed.
- THE NARROW ASK: FINAL's commits after 3e182ebc9 (b4d31fc43 S-E-4-c, 7cef7df5d S-E-3-a, 6a62f9f4f S-D-Y1-e, 034b34f99 S-D-Y2-b
  with Y2-c (1)); rendered pages, owner and reader, C and V; V dp-city-8 and C dp-thorp-13 first; S-D's verdict again in one line;
  at least four Y1-e mutants of my own (the stamp's key dropped; `isOwnWords` always false; always true; the audience ignored);
  at most 300 words; a stopper at once. Carried by this seat (answered 03:19); begun at 03:13 before the ask.
- THE METHOD HERE: worktree `t/FG` at 034b34f99; `plan-GV.json` = the 75 V Very Safe towns (by the rendered sentence forms of
  my full render of 3e182ebc9) + S-E-3-a's two + the Y1-e fixtures + every twentieth (124 towns); `plan-GC.json` = S-E-3-a's two,
  dp-thorp-13, dp-hamlet-26, dp-town-2, dp-village-94 + every twentieth (51). Base = my FULL renders of 3e182ebc9 (`r-FE-C`,
  `r-FE-V`). The render row's STALE page (the base's stamp on the tip's code) is here the reader's page of a save stamped
  BEFORE S-D-Y1-e (no `ownWords` key): the fail-closed arm, measured. Then the plants (`tools/hE.jsx`: every editable field
  typed over, appended and verbatim, saved by the tree's own stamp, every surface) on 19 towns; then the mutants (set G of
  `scripts/mutants.mjs`, tree `t/mutG`).
- THE JOIN, FIRST THING FOUND (executed 03:18): `git merge --no-commit 034b34f99` on 436129b01 CONFLICTS in three files, all
  count pins: `tests/lint/proseComposed.walker.test.js` (3191 against 3184), `proseEntryContradiction.walker.test.js` (3659
  against 3652; 2951 against 2944, twice), `proseWiringCensus.walker.test.js` (3191 against 3184, three times; the histogram).
  The join with 3e182ebc9 merged clean. By sum the join's numbers are 3192 / 3660 / 2952 and the histogram TABLE's with
  7: 33, 8: 10; resolved so in the scratch join `t/JG` (staged, not committed) and to be run. Sent to the chair 03:19.

### THE NARROW READ, FIRST RESULTS: RENDERED PAGES AND THE FIRST PLANTS (written 03:27 UTC by `date -u`)

RENDERED (034b34f99 against my full renders of 3e182ebc9; `scripts/an-diffG.mjs`; every surface: owner, a fresh shared page, PDF,
Foundry, Tonight, a reader's Tonight, Session):
- V 124 towns, C 51 towns: RECORDS MOVED 0 | 0. LINES NO UNIT EXPLAINS 0 | 0.
- S-D-Y2-b with Y2-c (1): 13 V towns, the same on the owner's Defense tab, the shared page and the PDF; C 0. #4 to #1: dp-city-3,
  dp-city-90, dp-city-147. #4 to #3: dp-city-82, dp-city-126, dp-metropolis-31, dp-metropolis-48, dp-metropolis-120. #3 to #8:
  dp-city-8, dp-city-104, dp-city-143, dp-metropolis-8. #2 to #8: dp-metropolis-89. Exactly FINAL's list. The other 62 Very Safe
  towns and the 49 | 51 controls: 0.
- V dp-city-8's public-order block as printed at the tip, OWNER: "Very safe day to day; the law is stretched but standing, and
  crime is rising faster than those in charge can answer it." / "The garrison and city watch keeps order in the streets, but
  crime is rising all the same. ..." / "Erdenbulag is still a safe place by any fair count, but there has been more theft and
  trouble of late than people here are used to." READER: the second and third of those. One telling, no line against another.
- S-E-3-a: C and V dp-hamlet-58 and dp-thorp-147, each on the owner's Crisis tab, PDF page 2 and Foundry's Overview page: the twin
  ("With the faith in dispute, nobody here is sure any more whose word settles a burial, an oath or a marriage. ..."). The old
  hook prints on NO surface of the four; a shared page prints none. Each town holds a burial ground and no house of the faith.
- THE PRE-CURE STAMP (the render's "stale" page: the stamp of 3e182ebc9, which has no `ownWords` key, read by the tip's code;
  this is a reader opening a share saved before S-D-Y1-e): 85 of 124 V pages and 7 of 51 C pages differ from the freshly stamped
  page, all on Systems/Defense. What a reader then reads: ALL 75 V Very Safe towns print the STORED sentence ("Visitors can walk
  anywhere at any hour, and there is little crime; the militia sees to that."); the guard line's re-answers are off (V dp-hamlet-10:
  "A quarrel goes to the heads of the oldest families, though many come to blows first." where the fresh page prints "A quarrel
  no longer goes to the heads of households; it is settled by whoever is stronger."); "No stable governing authority; " prints
  untrimmed. V dp-city-8's stale reader page: "...there is little crime; the garrison and city watch sees to that." and the old
  stamp's "...enforcement far outweighs the criminals, and there is little to write down." beside its History's "Crime Wave: Crime
  is rising faster than those in charge can answer it". THIS IS THE ARM AS RULED (no key: both fields as stored until stamped
  again; production prints the stored line today, master has neither re-answer), now with its number: until an owner saves again,
  none of the line's reader re-answers of these two fields reaches a share already made. The count on all 1,800 follows.

THE PLANTS (`tools/hE.jsx`, every editable field typed over and saved by the tree's own stamp; the first 10 of 19 towns):
- V dp-city-8, the DM's safety line (stored words + a marker): the OWNER's Defense tab and the READER's both print it whole:
  "Visitors can walk anywhere at any hour, and there is little crime; the garrison and city watch sees to that. Everyone comes in
  by the gates, where the guard sees them. The adventurers' charter hall handles threats the watch cannot. Zq9zq." (at 3e182ebc9
  the reader's page printed "The garrison and city watch keeps order in the streets, but crime is rising all the same. ...").
- C dp-thorp-13: "No stable governing authority; whoever holds sway decides what rules apply, and that changes. Zq9zq." whole on
  the owner's page and the reader's (at 3e182ebc9 both printed it trimmed).
- Both fields, whole as typed, owner and reader: 10 of 10 towns (at 3e182ebc9: the safety line 13 of 14 owner, 9 of 14 reader;
  the guard line 10 of 14 reader). The stamp's keys: v, blocks, ownWords. The settlement's own ledger is served on 0 of 10.
- THE VERBATIM PLANT (the stored sentence retyped through the ledger): the only fields flagged are the two, and each prints the
  DM's retyped sentence where the unedited page prints the re-answer: the cure, seen from the other side.

READ (no run):
- `defense.generated.js` is byte-equal to a fresh regeneration from the annex (0 files change); its diff is the five mark edits,
  v8 and the pool's meta (count 7 to 8).
- S-E-4-c: three `<OutputContainer>` mounts in src/ (PublicDossierView, GenerateWizard, SettlementDossierHero), all under that
  name, no spread: the walker sees every one.
- S-E-3-a: every surface that prints a stress entry's hook calls `crisisHookFor` (the Crisis page, Summary twice, Overview, the
  Quick Guide, the PDF's three chapters; Foundry through the view model); `generationReceiptJudgments.js` reads the stored hook
  twice, for presence only.
- `lib/saves.js`: every persisting path stamps from the record it writes (`publicProseForRow`); a compose that throws writes the
  row WITHOUT a stamp, and a reader's page then takes the fail-closed arm (as stored).

### THE NARROW READ, SECOND RESULTS: ALL 19 PLANTS, THE SERVER, THE VERY SAFE POOL, THE CALM POOL (written 03:35 UTC by `date -u`)

- THE PLANTS, ALL 19 TOWNS (V dp-city-8, dp-thorp-41, dp-town-100, dp-thorp-66, dp-thorp-4, dp-thorp-108, dp-metropolis-4,
  dp-thorp-22, dp-village-58, dp-metropolis-89; C dp-thorp-12, dp-hamlet-26, dp-town-2, dp-village-0, dp-thorp-19, dp-thorp-13,
  dp-thorp-32, dp-hamlet-33, dp-city-10), every editable field typed over, saved by the tree's own stamp, every surface:
  the safety line WHOLE as typed on 19 of 19 owner pages and 19 of 19 reader pages; the guard line 19 | 19, and 19 of 19 PDFs.
  THE VERBATIM PLANT (the stored sentence retyped through the ledger): "as typed for the owner, rewritten for a reader" 0 (at
  3e182ebc9: 5); "rewritten on the owner's page though the ledger marks the field" 0. No other field of the fourteen settlement
  paths or of an NPC, a house, a power, an event or a tension changes class against 3e182ebc9 (the Foundry's escaped apostrophes
  and the Tonight sheet's shortened NPC goal are as before; a hidden criminal power's description and `economicDragDesc` are
  not served to a reader, as before).
- THROUGH THE SERVER (`scripts/an-serverown.mjs`: every twentieth saved record of C and V, 90 towns, both fields edited, saved by
  the tree's stamp, six channels (the saved row, the gallery payload, a fresh share, the party link, the DM share, the full
  projection), each run through `_gallery_sanitize_public_json` of `210_public_prose_text_projection.sql` in PGlite and then
  read as a reader): `publicProse.ownWords` kept 90 of 90 on every channel; the safety line as typed 90 of 90 and the guard line
  90 of 90, before the server and after it; the settlement's own ledger served after the server on 0.
- THE VERY SAFE POOL AT THE TIP (the 75 V towns, rendered): one DS-DEF-3 line on every owner page and every reader page, the same
  on both: #1 23, #2 13, #3 14, #4 7, #6 7, #7 6, #8 5; none empty. The five wave towns (dp-city-8, dp-city-104, dp-city-143,
  dp-metropolis-8, dp-metropolis-89) all print #8, owner and reader.
- THE CALM POOL, RE-MEASURED AT THE TIP (`an-calmwave` on the tip's own code, all saved records): `recentChanges.js` is not in
  the four commits, and a wave town still prints a calm recent-change line in C 17 of 119 | V 22 of 122 (C1 2 | 1, C2 1 | 5,
  C4 2 | 5, C5 5 | 5, C6 4 | 5, C7 3 | 1): the second half of my finding 5 is NOT BUILT. Rendered at the tip, V dp-city-143 (one
  of the five), owner, reader and PDF alike: Daily Life "The place has gone about its business without upset for some while now."
  and Defense "Jingang is still a safe place by any fair count, but there has been more theft and trouble of late than people
  here are used to." (the new #8) and History "Crime is rising faster than those in charge can answer it". The new line makes
  the old clash plainer on that page; it does not make it.

### THE OWNER's WORD ON FINDING 9; THE CALM POOL ON SHARED PAGES (written 03:39 UTC by `date -u`)

- THE CHAIR, queued 03:23 (read 03:35): on my finding 9 (BAR6's foothold clause: a reader's page "organized crime has found no
  foothold", the owner's "a limited foothold", V dp-town-100) THE OWNER HAS SPOKEN: a shared page speaks as the surveyor, who
  knows only what is not hidden; a claim of absence answered from the reader's record is right, and the two pages may differ BY
  DESIGN. Not a fault; the chair's rule against asserting an absence is withdrawn. What remains a finding in this read: A
  SHARED PAGE THAT CONTRADICTS ITSELF.
- BY THAT MEASURE, COUNTED ON RENDERED SHARED PAGES (`scripts/an-calm-share.mjs` over my full renders of 3e182ebc9; the calm
  pool is untouched since): the reader's page prints the wave's own sentence ("Crime is rising faster than those in charge can
  answer it", History) on C 119 | V 122 pages, and on C 17 | V 22 of them Daily Life prints a calm recent-change line ("Nothing
  much has changed here lately; the days go on as they always have." / "The place has gone about its business without upset for
  some while now." / "There is no news to speak of; things go on much as before." ...). The owner's page the same 17 | 22; the PDF
  prints both in 17 | 22. The reader's towns, C: dp-thorp-62 dp-hamlet-75 dp-town-20 dp-city-0 dp-city-18 dp-city-48 dp-city-97
  dp-city-123 dp-city-128 dp-metropolis-22 dp-metropolis-52 dp-metropolis-84 dp-metropolis-101 dp-metropolis-102
  dp-metropolis-110 dp-metropolis-117 dp-metropolis-135; V: dp-thorp-24 dp-thorp-103 dp-hamlet-12 dp-town-101 dp-city-0
  dp-city-24 dp-city-94 dp-city-109 dp-city-127 dp-city-133 dp-city-143 dp-metropolis-2 dp-metropolis-4 dp-metropolis-28
  dp-metropolis-34 dp-metropolis-35 dp-metropolis-52 dp-metropolis-94 dp-metropolis-101 dp-metropolis-102 dp-metropolis-107
  dp-metropolis-143.
- THE CENSUS IS BLIND TO IT: the page-clash census on the join counted 0 on every row but the guild's one. Six of the seven calm
  lines declare nothing (C2 needs `crisis: calm`, which reads the stress entries, not the tensions; C3 alone excludes a crime
  wave), so no row of the table of exclusions can stand on them.
- A SAVE STAMPED BEFORE THE CURE IS THE OTHER CASE OF THE SAME KIND: V dp-city-8's reader page then prints "...there is little
  crime; the garrison and city watch sees to that." and the old stamp's "...little to write down." beside its own History's
  "Crime is rising faster than those in charge can answer it" (the five V wave towns among the Very Safe). It is what
  production prints today (master re-answers neither field), and it lasts until the owner saves again.

### THE NARROW READ: THE MUTANTS; THE ANSWER SENT; FINAL's NEWER TIP (written 04:00 UTC by `date -u`)

THE MUTANTS (set G of `scripts/mutants.mjs`, scratch tree at 034b34f99, one edit each, the named test files by vitest's json
reporter, the file restored after; NEW REDS = failing cases not failing on the clean tree; the Y1-e set on the three files that
name the leaf, 447 cases, 0 red on the clean tree):
| mutant | new reds | held by |
|---|---|---|
| `isOwnWords` always false | 6 | V dp-city-8, dp-town-100, dp-thorp-41, dp-city-104, C dp-thorp-13; the helper's case |
| `isOwnWords` always true | 4 | V dp-town-100 and dp-thorp-41 (their not-vacuous arms), the unedited V dp-city-104; the helper |
| the audience ignored (the ledger for every page) | 6 | the same five towns; the helper |
| a stamped reader page never knows the DM's words | 6 | the same five towns; the helper |
| the save stamps no key | 7 | the same five towns; the closed list; the helper |
| no key fails OPEN for a reader | 1 | the helper's own case ALONE (no page: a fresh save never takes the arm) |
| `deriveSafetyLine` drops the audience (the old fault) | 3 | V dp-city-8, dp-town-100, dp-city-104 |
| the guard line drops the audience | 1 | V dp-thorp-41 |
| `safetyLineSaidOnce` asks nobody | 1 | C dp-thorp-13 |
| the Defense tab hands the guard line no audience | 1 | V dp-thorp-41 (the tab's own page) |
| the Defense tab hands `safetyLineSaidOnce` no audience | 1 | C dp-thorp-13 (the tab's own page) |
| a reader's compose carries an empty `ownWords` | 0 of 447 | NOT HELD: but the arm has no caller under src/ (`lib/saves.js` composes without the flag, twice; nothing else calls `composePublicProse`) |
| Y2-b: #1 loses `no crime wave` | 2 | the five V wave towns; the declarations |
| Y2-b: #2 loses it | 2 | the five V wave towns; the declarations |
| Y2-b: #3 loses it | 2 | the five V wave towns; the declarations |
| Y2-b: #4 loses it | 1 | the declarations ALONE (as FINAL says: on #4 it moves no town) |
| Y2-c (1): #4 loses `no organised crime` | 1 | V dp-city-147 and dp-metropolis-120 |
| Y2-b: #8 loses its need of a crime wave | 1 | the declarations ALONE (no page says a calm Very Safe town must not print it) |
Y1-e 11 of 12 (10 by a town's page); Y2-b and Y2-c (1) 6 of 6 (4 by a town). S-E-3-a's and S-E-4-c's follow.

THE ANSWER (299 words) was sent to the chair at 04:00 UTC: S-D STANDS on a save the tip stamps; no stopper; three things for the
chair's eye (the pre-cure stamp; the calm pool on shared pages; the join's three conflicts).

FINAL's NEWER TIP: the branch holds 9ba05e9cb (03:05, S-E-1-b with the Y1-e default: `isOwnWords` with no audience answers
TRUE; the PDF's guard line states `owner`; two source lines) and eadebcbe2 (03:09, three test timeouts) after 034b34f99; the
chair's ask names neither. Checked here only so far: the plants on V dp-city-8, C dp-thorp-13, V dp-thorp-41, V dp-town-100 at
eadebcbe2: both fields whole as typed on the owner's page and the reader's, 4 of 4, and the guard line in the PDF 4 of 4; the
verbatim retype rewritten for a reader 0. THE FIXTURE (`tests/fixtures/surveyFinalTowns.json`, 38 rows at 034b34f99): every
row's birth config equals the corpus plan's (38 of 38); four added since 3e182ebc9 (C dp-hamlet-58, C dp-thorp-13, V
dp-city-147, V dp-metropolis-120).

### THE NARROW READ: S-E-3-a's AND S-E-4-c's MUTANTS (written 04:07 UTC by `date -u`)

| mutant | new reds | held by |
|---|---|---|
| S-E-3-a: the print gate off (`crisisHookFor` hands the stored hook) | 3 of 59 | C dp-hamlet-58: the one reader, the Crisis tab, the PDF |
| the PDF cover reads the stored hook (`viewModel.js:242`) | 1 | C dp-hamlet-58's PDF, by its printed strings |
| the PDF crisis chapter reads it (`:346`) | 1 | the same case |
| the PDF daily chapter reads it (`:663`) | 1 | the same case |
| the Overview card reads it (`OverviewTab.jsx:378`) | 0 of 59 | NOT HELD in the seven files that name the reader |
| the Summary card reads it (`SummaryTab.jsx:215`) | 0 of 59 | NOT HELD there |
| the Quick Guide reads it (`settlementQuickGuide.js:1123`) | 0 of 59 | NOT HELD there |
| S-E-4-c: the wizard's mount passes `playerView` | 1 of 3 | the walker |
| S-E-4-c: `publicDossier` from `readOnly` alone | 4 of 97 | the pin, and three ROUTER cases (tests/ui/defenseTabFlow, economicsTabFlow, generalDeskTabFlow) |
S-E-3-a 4 of 7; S-E-4-c 2 of 2. THE THREE NOT HELD are callers that already read the hook through the one reader before this
commit (for the holder's name), and none of the three prints the hook on the four pages as walked (the Overview card stands
down where the Crisis tab exists; the rendered twin is on the Crisis tab, PDF page 2 and Foundry's Overview page only). They
are the same kind as my finding 2: the cure lives in one reader, and a caller that goes round it is held by no case that names
it. Not yet run on every file that names the three surfaces.
ALSO, a word more exact than the table above for Y2-b's #4 and #8: "the declarations alone" is in the two files that name the
unit (`verySafeWaveLine`, `safetyCrimeWaveExcludes`); the prose walkers were not in that run.

### THE NARROW READ, ITS TAIL: ALL 1,800 AT THE FUNCTION LEVEL; THE NEW JOIN (written 04:17 UTC by `date -u`)

ALL 1,800 SAVED RECORDS, 3e182ebc9 AGAINST 034b34f99, EACH TREE'S OWN CODE (`scripts/an-laterfn.mjs`, `tools/hN.jsx`; the
records are the births already on disk, equal by hash to my rendered tip's in 900 | 900; rows with an error 0 | 0):
- UNEDITED: the Defense tab's safety line (said once) and guard line moved 0 | 0 on the owner's page and 0 | 0 on each of three
  reader pages (a fresh projection, the party link, the gallery payload). THE STAMP, but for its new `ownWords` key ({} on all
  1,800; it rides to the party link on all 1,800), moves in C 0 | V 13 towns, the two keys of DS-DEF-3's line
  (`blocks.defense:state.publicOrder.beside` and `.rung.sentence`): #4 to #1 three, #3 to #8 four, #4 to #3 five, #2 to #8
  one: the rendered list. The owner's defense desk and the reader's move in the same 13. CRISIS HOOKS as printed: C 2 of 297
  entries | V 2 of 297 (dp-thorp-147, dp-hamlet-58, religious conversion); a reader's party link carries a hook for 0 entries.
- EDITED (each field in turn: stored + one sentence, and the stored sentence retyped verbatim; saved by the tree's own stamp):
  | NOT as typed | at 3e182ebc9 (C | V) | at 034b34f99 |
  |---|---|---|
  | the safety line, owner's page | 28 | 25 | 0 | 0 |
  | the safety line, a fresh projection / the party link / the gallery payload | 32 / 32 / 32 | 145 / 125 / 145 | 0 | 0 |
  | the guard line, owner's page | 0 | 0 | 0 | 0 |
  | the guard line, the same three reader pages | 85 / 84 / 85 | 145 / 136 / 145 | 0 | 0 |
  (the verbatim retype gives the same counts). At the tip the stamp says {safetyDesc: true} or {guardEffectivenessDesc: true}
  on 900 | 900 and the settlement's own ledger is served on 0. MY FINDING 1 ON THE WHOLE CORPUS: 157 party links rewrote a DM's
  safety line and 220 a DM's guard line at 3e182ebc9; 0 at the tip. FINDING 3: 53 owner pages; 0.
- THE VEIL ON AN EDITED SAFETY LINE (every twentieth town, 45 | 45; every curate address alone, then all at once): 12,790 |
  11,938 addresses, the reader's line still as typed on every one; all at once 45 | 45.
- A SAVE STAMPED BEFORE THE CURE, read by a reader at the tip: both lines AS STORED on 900 | 900; against the freshly stamped
  party link the safety line differs in C 32 | V 125 towns and the guard line in C 84 | V 136; either in C 114 | V 248: 362
  of 1,800 shared pages wait for their owner's next save to get the line's re-answers.

THE NEW SCRATCH JOIN (436129b01 + 034b34f99; the three conflicts resolved by sum; nothing committed):
- THE FIVE COUNT-PINNED PROSE WALKERS (`scripts/join-walkers.mjs`; 318 cases a tree): TABLE's tip 4 red, FINAL's tip 5, the join
  7. With the summed numbers the conflicted pins are GREEN on the join (`proseComposed` 3192; `proseEntryContradiction` 3660,
  2952, 2952; `proseWiringCensus` 3192 three times, the histogram TABLE's with 7: 33, 8: 10).
- TWO SILENT MIS-MERGES (both lanes changed one line the same way, 718 to 719, each for its own +1 line of DS-DEF: TABLE's S-B2
  at 4c0d73d1c, FINAL's Y2-b v8; git shows no conflict and takes 719; the join's truth is 720): (i) the header of
  `src/data/dossierStateProse/defense.generated.js`: a fresh generation on the join writes "12 blocks, 720 variants", and
  `tests/data/dossierStateProseProjection.contract.test.js` ("... is not stale against the two authored annexes") reds on the
  join ALONE; one run of the generator cures it (one line). (ii) `tests/lint/proseWaveGate.walker.test.js`: the pin merges to
  719; the join fails "the units actually compared: expected 720 to be 719".
- TABLE's TIP IS RED THERE ALREADY: on 436129b01, and on its S-D base 110c28820, `proseWaveGate.walker` fails "expected 719 to
  be 718" (S-B2 added the line and left the pin; the line holds 718 and 718). No survey document of either lane names it.
- INHERITED, unchanged by the join: the shift register's two cases (both tips), `proseComposed` A0b "expected 20 to be less
  than or equal to 19" (both tips), `proseWiringCensus`'s committed census ("stale-bytes") and its dry read (FINAL's tip only).
  Sent to the chair 04:09.
- TABLE's S-E-3 INSTRUMENT on the new join (seven pages): C and V dp-hamlet-58 and dp-thorp-147 refuse 0 notes each (2 each on
  the earlier join); V dp-hamlet-84 keeps its one (the guild sentence, the census's row); the controls C dp-hamlet-26 and V
  dp-city-8 0. So 9 on 5 became 1 on 1.
- THE CENSUS BY ITS DOOR on the new join (`node scripts/page-clash-census.mjs --workers=2 --out=...`; the 17 pages the later
  commits move rendered on the join, the other 1,783 row files carried from the earlier join, whose records and pages do not
  move by the count above): presence banked 1, now 0; guild 3, now 1 (V dp-hamlet-84); prosperity 0; every other row 0;
  629,814 notes, 150,200 (23.8 %) unconfirmed.

### AHEAD OF THE TIP: FINAL's S-E-1-b (9ba05e9cb) AND eadebcbe2, PRE-READ (written 04:39 UTC by `date -u`)

Not asked yet (the chair's narrow ask named four commits; these two are after them). Done so the tip's read is short when it comes.
- THE CHANGE (two source lines): `display/ownWords.js :: isOwnWords` answers TRUE for an audience that is neither `owner` nor
  `reader` (the default fails closed: as stored); the PDF's guard line (`pdf/lib/viewModelBodySlices.js:198`) states `owner`.
  A walker arm (`tests/lint/houseDescReader.walker.test.js` ARM 3): every call under src/ of `isOwnWords`, `deriveSafetyLine`,
  `deriveGuardAssessment`, `safetyLineSaidOnce` must hold the word `audience`. eadebcbe2: three test timeouts only.
- READ: the Defense tab is mounted once (`OutputContainer.jsx:738`, both props always passed) and `safetyAudienceOf` answers
  `owner` only when both are exactly false, else `reader`: no page reaches the default.
- FUNCTION LEVEL, EVERY SIXTH SAVED RECORD (150 | 150), 034b34f99 against eadebcbe2 (`scripts/an-laterfn-H.mjs`): unedited
  safety and guard lines moved 0 on the owner's page and three reader pages; the stamp 0; the desk 0; crisis hooks 0; each
  field edited and saved: NOT as typed 0 at both tips. No page moves.
- THE PLANTS at eadebcbe2 (V dp-city-8, C dp-thorp-13, V dp-thorp-41, V dp-town-100): as at 034b34f99, both fields whole as
  typed for owner and reader, the guard line in the PDF 4 of 4.
- MUTANTS (set H, scratch tree at eadebcbe2):
  | mutant | new reds | held by |
  |---|---|---|
  | `isOwnWords` with no audience answers FALSE | 1 of 451 | "THE DEFAULT FAILS CLOSED" (ownWordsStamp) |
  | ... reads the ledger (the old default) | 1 of 451 | the same case |
  | the PDF's guard line states NO audience | 1 of 63 | the walker's ARM 3 ALONE (no case reads the PDF's line) |
  | the PDF's guard line states `reader` | 0 of 63 | NOT HELD: the walker asks that a caller say an audience, not which |
  | the Very Safe leaf reads no audience as the owner's | 1 of 41 | F5-b (finalGatesHeld), V dp-city-104 and dp-city-26: my unheld mutant of the report is now held |
  | the Defense tab hands `{ audience: undefined }` | 7 of 495 | verySafeLineFloor, by its towns (the walker itself would pass it) |
  5 of 6. The one not held is small and of finding 2's kind: the owner's PDF would read the stamp of the last save in place
  of the ledger.

### THE CHAIR's WORD OF 04:21 (read 04:39): RUN NOTHING; ONE LAST READ WHEN THE JOIN's HASH EXISTS (written 04:39 UTC by `date -u`)

- TAKEN by the chair at b6f338598: S-D stands; an edited field prints as typed on 1,800 of 1,800; the three unheld callers of
  the stress hook go to FINAL as a guard; the 362 pre-cure party links go to the share lane's list; the join's two silent
  mis-merges and TABLE's own `proseWaveGate` red went to TABLE, which also built U2-b for my finding 6 at 66758188f (PROSPEROUS
  v5/v7 and WEALTHY v1 exclude `nothing laid by`; C 49 to 0, V 19 to 0 by its render). NOT READ BY ME.
- THIS SEAT: runs nothing now. The wide run of the three unheld caller mutants (every file that names the Overview tab, the
  Summary tab, the Quick Guide) was started at 04:38, before the word was read, and STOPPED at 04:39 with no result; the
  scratch tree is clean. Nothing is in flight.
- THE LAST READ, WHEN ASKED (the join = TABLE's tip with FINAL's "TIP?" merged), FOR THIS SEAT OR A FRESH ONE. Everything is in
  the scratch directory of this container (`/home/user/rs`, lost if the container is replaced; the scripts are small and are
  described in these notes):
  1. RECORDS: a births run of the join on both plans (`plan-C.json`, `plan-V.json`: the survey's 900 + 900) against the saved
     record hashes (`out/b-TA-{C,V}/all.stamp`); expect 0 moved, or exactly the towns a unit names.
  2. RENDERED PAGES: `tools/build.mjs <tree> out/bundle-X.mjs` then `tools/runR.mjs --tree --bundle --plan --out [--base]`; my
     full renders of FINAL at 3e182ebc9 are `out/r-FE-{C,V}`, the samples at 034b34f99 `out/s-FG-{C,V}` (`plan-G{C,V}.json`), of
     TABLE's tip `out/s-TB2-{C,V}` (`plan-S{C,V}.json`); the line-by-line diff `scripts/an-diffG.mjs` (each moved line to
     one unit, or listed); the three-way check of a join against both sides `scripts/an-join3.mjs`.
  3. THE PLANTS: `tools/hE.jsx` by `tools/bootE.mjs` (absolute paths), read by `scripts/an-E.mjs` and `an-Ev.mjs`; V dp-city-8 and
     C dp-thorp-13 first.
  4. FUNCTION LEVEL ON ALL SAVED RECORDS: `tools/hN.jsx` bundled for each tree, `scripts/an-laterfn.mjs <C|V>` (about 50
     minutes a corpus on this container; every sixth record in 9), read by `an-laterfn-read.mjs`.
  5. THE SERVER: `scripts/an-serverown.mjs` (the tree's net-current `_gallery_sanitize_public_json` in PGlite).
  6. THE JOIN's OWN CHECKS: `scripts/join-walkers.mjs` (the five count-pinned prose walkers on both sides and the join: expect
     the pins at 3192 / 3660 / 2952 / 2952 / 3192 and the wave gate's at 720, plus whatever TABLE's U2-b adds; the generator's
     `--check` green); TABLE's S-E-3 instrument `se3/run.mjs <tree> <tag> 1 <pages>` (expect 1 note on 1 page, V dp-hamlet-84);
     the census by its door (`node scripts/page-clash-census.mjs --workers=2 --out=<dir>`, rows resumable: expect presence 0,
     guild 1, prosperity 0).
  7. MUTANTS: `scripts/mutants.mjs <F|T|G|H> [ids]` (sets F and T the first report's; G the four commits of the narrow read; H
     S-E-1-b), each on a scratch worktree, named files only.
  8. STILL OPEN IN THE RECORD, for that read to re-measure: the calm recent-change pool beside a wave (C 17 | V 22 shared
     pages; `scripts/an-calm-share.mjs`, `an-calmwave.mjs`); the three callers of the stress hook and the PDF's audience
     (not held by a case); the 362 pre-cure party links (as ruled).
