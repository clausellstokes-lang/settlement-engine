# READER 127 running notes (scratch; times from date -u)

## Setup (15:29-15:33)
- base /home/user/base 08bbea4e7; tip /home/user/tip 78bb04c47 (= origin lane/culture-titles-127 tip); chair record /home/user/chair 6c0587773.
- births tool: tools/births.jsx bundled per tree (esbuild), generateSettlementPipeline(birthConfig(row.config), null, {seed, customContent:{}}) then withPublicProse(composePublicProse); plans C/V from the eleventh chair's rmeasure tools.

## Q1 (CONFIRMED, 15:33-15:45)
- base births 1,800/1,800 exits 0 0 0 0 (3.5 min); tip births 1,800/1,800 exits 0 0 0 0.
- born record (publicProse dropped): 1,107 of 1,800 move; 1,062 title phrases only; 2 government name only (V dp-town-134, V dp-town-59: simulationTrace targetId slug faction.church_council -> faction.temple_council); 43 beyond the phrases, every one holds a renamed name; 0 beyond without one; 45 hold a name (all V).
- stamp (publicProse, composed at save): 384 move: 281 Faith-tab words only (U4 "parish churches" -> "houses of worship" in blocks.warFaith:faith.faithTeaser), 92 phrase, 11 other (all among the 45).
- no article/double-article errors in tip births ("a overseer", "an senior", "the the": 0 towns).

## Q4/Q5 FINDING A (CONFIRMED by unit probe and a rendered page): government NAME word classifiers NOT routed through the alias table
- unit probe (tip code) q4/classifiers.mjs: 8 of 13 differ old vs new:
  rulerKindLabel.js :: rulerKindOfLabel  Church Council priest -> Temple Council council; Ecclesiastical priest -> High Temple council
  formPatterns.js :: orderOfLabel  Ecclesiastical lawful -> High Temple none (causalState deriveLawOrder +8 lost; view time: EngineSections, SubstrateTab, WhatChanged)
  factionArchetypes.js :: factionArchetype(string)  Ecclesiastical government -> High Temple religious
  conflicts.js:79 isChurch  Church Council true -> Temple Council false (arbitration venue "the next chapter assembly" -> "the next council session")
  stressFactions.js:364-367 (raw includes('temple'))  Ecclesiastical false -> High Temple true
  narrativeGenerator.js:634-638 govIsSecular  Ecclesiastical true -> High Temple false
  legacyGenerator.js:151  Ecclesiastical false -> High Temple true
  npcGenerator.js:723-729 relFaction words  Ecclesiastical false -> High Temple true (category may mask)
- rendered (tip code), V dp-town-134 Overview: new name prints "…in forest country, and run by civic association. Governed by Temple Council · Stable"; its Church Council twin prints without "run by civic association" (settlementQuickGuide.js :: scopeAgainstRoster NOT_CIVIC_RULE reads facts.rulerKind).
- rulerKindOf reads a stored kind.ruler only after a DM rename (124b); at birth no kind -> label -> 'council' for every newborn Temple/High Temple Council.
- governmentMatchers127.test.js's "closed set" regex sees only `.includes('church'|'ecclesiast')`; misses regex classifiers.

## STOPPER SENT 15:5x UTC (date below)
- gov twin render (tip code, 45 towns x {new, old twin}): 17 of 45 differ beyond the name; non-voices: Law & order band (5 cities, owner+players), "run by civic association" (4 towns), "the law is strong" line (2). Voices quotes re-dealt by name (known 126b class).
- base code on base births vs tip code on tip births (9 towns): V dp-city-134 Adequate->Strained; dp-city-2/-35/-46 Surplus->Adequate (owner and share Foundations); Overview + share Overview "and run by civic association" new on V dp-town-134, dp-town-87, dp-city-136, dp-city-69. Stamps: base 76 towns print the clause (all secular), tip 80.
- Q8: committed bundles (2026-11-19, 319d75ac1) hold NO seat table (formKindOf 0 in all four); output schema 4 surfaces/133 enums, none holds a government name; charter 4 surfaces, no names; grounding of 6 new-named towns equal to old-name twins once the name is a token (possessive "Notables'" vs "Aldermen's" aside).

## Q4 / Q5 more (CONFIRMED by execution, ~15:56-16:05)
- title twins (tip code; base-saved record vs tip record; 60 towns stratified, owner+players): 0 differing lines once phrases canonicalised (471 raw lines differ in 47 towns: only the phrases). 0 errors (no crash).
- SAVED TOWN MIX: 37 of 60 base-saved towns print the same person as the NEW honorific (resolved at read: "Senior Priest X", "Overseer X", "Granary Keeper X") and the OLD stored title ("the dean"...), owner and players' pages; inside ONE card (role row over the voice byline) on 3: C dp-town-118 "Senior Priest" / "Adel ibn Battuta, the dean"; C dp-city-10 "Chief Priestess" / "Yax Koh, the bishop"; C dp-town-108 "Senior Priestess" / "Chandravathi Bhat, the dean".
- worldPulse/npcAgency.js :: inferRoleArchetype (ensureNpcStates, the pulse kernel; NOT re-pointed): 1,493 of 52,333 cards in 937 of 1,755 non-gov towns move: dean civic->religious 840(+4), bishop religious->RULER 302 ("chief"), reeve/granary reeve/peat-reeve ruler->civic 346 (+1 ->criminal). The repo's own law (tests/generators/roleCategory.test.js "setting-agnostic role renames are mechanically inert", five classifiers) is not applied to 127's forms.
- hookEscalation.js :: deriveHookOrigin reads hook text words (priest/reeve/chief): unmeasured, minor.
- re-pointed matcher inputs: cultureTrueFaceOfRole(tip) === base role on 52,333/52,333 cards; crisisHolderAdmits 523,330 checks (10 holders), 0 differ. faceOfRole(tip) != base role on 1,229 cards (older forms: the lady->the lord, the chief->the headman ...): the general re-point feeds the OLD forms' faces too.
- sovereignOf base vs tip: 1 town differs: C dp-hamlet-2 false -> true (the face read beside role/title).
- woman headman "the chief": 7 births (C dp-hamlet-119; V dp-hamlet-10, -105, -2, -52, -67, -79) CONFIRMED. Same class, pre-existing: woman boat-headman "the boat-master" (73 cards; crisisHolderAdmits({roles:HEAD_WORDS}) false vs true under her face, V dp-hamlet-1). And 127 made rareSecrets' ELDER_OFFICE (re-pointed to faceOfRole) count the woman headman as an elder (false at base, true at tip) while crisisHolderAdmits keeps her no head: inconsistent.
- Q6: door --check at tip fresh 0 stale 0 exit 0; proofs re-run on my births: 1,620 form cards 0 exceptions; High Temple Council 8 towns 8 with a church.

## Q7 (CONFIRMED 16:02-16:06): builds exit 0; first paint +962 raw / +383 gzip / +440 br (data +772, engine-core +189, index +1); workers advanceInterval +1,262, customContentPreview +1,971, generation +1,971, pdfRender +1,458. Budgets already exceeded on base (1,211,785 > 1,175,492).
## Q8 (CONFIRMED): bundles 319d75ac1 have no seat table at all; 133 schema enums hold no name; grounding equal on 6 twins.
## Q2/Q3 FINDING (CONFIRMED rendered): players' page drops gender (toPublicSafe allowlist: id,name,role,title,category,personality,physical,presentation,influence,institution,memberships) -> a gendered pool prints its MAN's form for women. 127 made neutral pools gendered: dean "Dean" -> {Senior Priest, Senior Priestess}; priest Pastor/Vicar/Reverend(+Father/Mother) -> {Priest, Priestess}; bishop "Bishop"/"Lord Bishop" -> {Chief Priest(ess)}. On 105 rendered tip pages: owner "Senior Priestess" / players "Senior Priest" 27 women; "Chief Priestess"/"Chief Priest" 7; "Priestess"/"Priest" 5 (e.g. C dp-village-0 "Connection: Priestess Wilhelmina Huber" owner vs "Connection: Priest Wilhelmina Huber" players). Corpora: women deans 496 cards, priests 140, bishops 177. Pre-existing class members (line's): innkeeper Landlady/Landlord, Merchant Princess/Prince, abbess/abbot, ferry keeper/ferryman, madam/Master, chief/headman, foundling Mother/Keeper.
## Q2 FINDING (CONFIRMED rendered): woman priest prints "the priest" (card byline, Crisis, Traditions) and "the priestess" (Relationships, U2's styledTitleOf) on one page: 6 of 8 women priests on the rendered pages (C dp-village-103 "Zolzaya Ongirad, the priest" | "the priestess · crushing · the charter master"; C dp-village-111 Crisis "Rand al-Hassan, the priest" | "the priestess · genuine · the fishmonger"). Base: both "the priest".

## Q3 (CONFIRMED, 16:07-16:10): surfaces harness (tools/surfaces.jsx, tip code) on the 60 title towns + 12 DM-edit plants: 72 rows, 0 errors (Foundry 17 pages, PDF text by element walk, Tonight, AI grounding, voices bylines, session screen, search rows per name).
- 1,791 cards: old face word beside a name 0; old honorific (Dean/Bishop/Vicar/Reeve/Goodman...) beside a name 0. One mismatch, not 127's: Foundry and PDF print "Name, the healer" for 3 cards stored "the apothecary".
- plants (title+role set to "the lamp-warden" on a dean/reeve/peat-reeve card): the edit prints on Foundry 12/12, PDF where it prints titles (reeves, peat-reeves 7/12), voices bylines where quoted; form 0, face 0 on every surface. The honorific is the face's (owner "Connection: Senior Priest X"), so it does not follow the DM's edit (pre-existing design).
- arm B's "players 26/26" broken on sex: players' page prints the man's honorific for women (STOPPER 2).
## Q2 cold read: 141 distinct clergy/civic combinations (251 cards) read whole; plus mechanical sweep of 2,933 cards on 105 pages. The pick is pinned per card id (every town's card id per face is one: npc_midwife, npc_small_hospital, npc_parish_church ...): all 553 midwives print "Birth-Attendant" (women never "Midwife"; base: women Goodwife, men Goodman); all 28 hospitallers "Infirmarian" (never "Keeper of the Sick"); all non-culture priests: base "Vicar" everywhere, tip "Priest"/"Priestess". Arabic woman headman "Sheikh" (culture pool string; line's), woman "Imam"/"Purohit" (line's).

## A SLIP, RECORDED (16:15 UTC)
My first commit on this branch (9c3b54bbd) was made with `git -c core.hooksPath=.husky commit`, which pointed git at the
raw hook files (not executable), so the pre-commit hook (lint-staged: eslint --fix on staged scripts) did NOT run. I then
ran the hook's own program over that commit's 27 script files (`npx eslint --fix <files>`): exit 0, 0 errors, 3 "file
ignored" warnings, no file changed (`git status` clean but the node_modules link). Every later commit uses the
configured `.husky/_` path, no override.

## Q6 end (16:2x-16:31)
- mutants (targeted): 15/18 killed; survivors M12, M14, M15 broad (every importing test): reds equal to the unmutated tip's control (bar8People, generationForkCensus, espionageDormancyFence, generatorGoldenMaster, resolveCrisisCast) => survive.
- control at base (08bbea4e7): bar8People PASS, resolveCrisisCast PASS, generationForkCensus FAIL. At tip: bar8People FAIL (:98, /granary reeve/ on the printed role; the stores secret still dealt to Yong Deng, "the granary keeper"), resolveCrisisCast FAIL (:162 TypeError: no healer by the printed role; crisisHooks.js rosterRoleOf reads card.role against /hospitallers?/).

## DELTA on e0b8bb8fa (19:27-20:00 UTC; tools `*2.mjs`, results `results/delta/`)
- 19:27 tip received; worktrees /home/user/tip2 and /home/user/mut2 (e0b8bb8fa); births tip2 1,800, exits 0 0 0 0 (19:27:43-19:30:52).
- D1 births: base->tip2 born 1,115 / phraseOnly 1,070 / govOnly 2 / beyond 43 (all gov) / beyondNoGov 0; tip->tip2 157 (140 the priestess mint, C 70 V 70; 17 beyond, all gov); stamp base->tip2 392 (281 faith, 95 phrase, 16 other = 8 gov + 8 non-gov villages).
- 19:43 STOPPER sent (cardHatsOf, "the priestess and Elder Priest", 8 V villages, base and 78bb print "the priest"; rendered vbase/vtip/gov2 vill rows). Chair: RULING 127-20 (19:45).
- gov twins on tip2 (98 rows incl. 8 villages, 19:35-19:38): 1/45 differs beyond the name (V dp-town-41 crisis quote; 13 names rendered: hash re-deal, "Council of Quills" drops it too).
- base9 vs tip2: law & order bands equal on 9; civic clause 0 on 4; stamps civic 76/80/76.
- title twins on tip2 (120 rows, 19:43-19:46): honorifics folded 55/60 equal; 5 = saved woman priest "Priest" vs born "Priestess".
- savedhon.mjs (all 53,538 cards): born owner!=players 702 (all on the named list), line 1,855; saved owner moved 1,201 (127-reworded pools); women priests saved Vicar->Priest 69, Gydja->Godi 8.
- repointed2: sovereignOf 0 differ; crisisHolder 523,320 checks 0 differ; archetype2: 0/52,332; picks: 20 face|sex rows differ, all 127 pools.
- F9 at tip2: bar8People + resolveCrisisCast 22/22 exit 0.
- mutants (runmut2.mjs on /home/user/mut2, each file restored): M12 M14 M15 GC0 GG0 MH killed; GC1 GC2 GG1 survive.
- surfaces on tip2 (72 rows, 19:59): 1,791 cards, old title/honorific 0; plants form 0 face 0.
