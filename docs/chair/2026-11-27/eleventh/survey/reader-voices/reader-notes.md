# READER-VOICES — running notes (scratch; the pushed copy is reader-notes.md on lane/reader-voices-2026-11-28)

## 0. Setup (2026-11-28; every hour from date -u)
- 15:51:54 start. Brief: chair record lane/chair-2026-11-08 at 6e759af7c56f9c2b06e34396944ca46a19d49aec.
- BASE 003fd3b071b340c46b59650f22b63915cf58fd0e (/home/user/base). CODE TIP d54b266abc110af83dea625c27e9f569c72cc075 (/home/user/tip);
  branch tip on origin d3caec7df2fcabef9f2ce05db8462f3b2653f7e3 (docs only after d54b266ab: 2d1fcc287, d3caec7df).
- npm ci exit 0; unshallow exit 0; review-fixes-2026-07-08 fetched. package.json/lock equal base..tip.
- worktrees: ../base ../tip ../chair (ro) ../reader (my branch, cut from 6e759af7c). node_modules linked; npx husky each (exit 0).
- 15:54 first message to the chair (hashes + six-line plan).

## Tools (scratch /home/user/rv -> session scratchpad rv/)
- tools/build.mjs: the record's rmeasure build (same mocks) + entry arg + __HAS_VOICES__ + optional react-pdf mock.
- tools/pages.jsx + boot.mjs + run.sh: born as the page battery births (birthConfig(row.config), {seed, customContent:{}}),
  stamped (withPublicProse), OutputContainer walked (the census walk, my copy) for OWNER, PLAYER SHARE
  (projectShareVeil(toPublicSafe(full:false))) readOnly+playerView, DM SHARE (full:true) readOnly; lines of a clone with
  [data-testid=card-voice] removed; every voice element recorded with its DOM context; the tip's plan serialised; the
  printed map (printedQuotesOf(normalizeSettlement(stamped))). 4 interleaved parts, chunks of 20, fresh process a chunk.
- tools/sites.jsx + boot-sites.mjs: the REAL generateSettlementPDF with @react-pdf/renderer mocked (the main-thread path's
  element captured; props kept; tree walked with every function component executed, a line a top-level Text, the twin
  recognised by shape); SessionMode rendered; the owner's and the player share's search (a query typed into
  "Search this dossier": each quoted card's label and speaker, at most 4).
- tools/an-tip.mjs (plan vs DOM, caps, once rules, place/style, shares, speakers, manner, printed map);
  tools/an-truth.mjs ((2)/(3): atoms re-asked one by one, card words off the record, speaker relation, slot fills, the
  cause of a crisis voicing it, the liar by house); tools/cardwords.mjs; tools/catalog.mjs; tools/dumplines.mjs.

## Findings as they come
- F? THE DOUBLED ARTICLE. `display/crisisStoppedRow.js :: CRISIS_NOUN` gives "the siege", "the outbreak", "the famine",
  "the war"; 20 templates of saidLines.js say "the {crisisNoun}" (18) or "The {crisisNoun}" (2). Every quote with that slot
  prints "the the …": dp-thorp-117 institution:shepherd_collective "The the siege could keep things shut for a long while
  yet."; dp-hamlet-91 founding.feast "Some say it shouldn't be held during the the siege."; dp-thorp-126 "The old songs
  sound better this year, with the the war on."; dp-hamlet-117 "Customers buy less with the the famine on everyone's mind."
  (8 of 417 quotes in the first 230 towns of C). No test of the leaf fills {crisisNoun}; the builder's docs show none.
- F? lodging holds post_relay_station ("Maintains a team of horses for rapid message relay out of the coaching inn": no
  beds by the catalogue's own line): 8 versions with `card: lodging` can print there ("Snoring through every wall.").
  Count on C/V pending.
- (7) the importer guard names only saidLines/liarLines (`NAMES = /voices\/(saidLines|liarLines)…/`) while the walker's
  speaker exemption is the whole `src/data/voices/` prefix: plant pending.
- (3) V-2's case seen at d54b266ab: the occupying governor voices the occupation's crisis card (dp-thorp-81, dp-hamlet-12,
  dp-thorp-87); dp-thorp-101 the Independent Bloc's speaker (the fracture's gainer) voices the fractured seat's crisis card.

## (1) by construction: the static closures (tools/closure.mjs; esbuild metafile, a dynamic import() cut; CONFIRMED)
- UNCHANGED, file for file and byte for byte, base 003fd3b07 against d54b266ab (so nothing they print can move): src/main.jsx
  (259 files: the first paint's static graph); foundry/generateFoundryModule.js (543); domain/aiGrounding.js (217);
  domain/summary/tonightSheet.js (206); components/TonightSheet.jsx (212); components/TableView.jsx (225);
  components/new/SummaryTab.jsx (269, its clipboard copy composed from the record); domain/dossier/dossierSearch.js (271:
  the search INDEX); lib/gallery.js (221); store/galleryImportSettlement.js (232); lib/accountImport.js (37);
  display/publicSafe.js (7); display/galleryVeil.js (206); new/publicProseCompose.js (377: the stamp); workers
  generation.worker.js (466) and advanceInterval.worker.js (733).
- CHANGED: OutputContainer.jsx 520 -> 521 (CardVoice.jsx anew; voicePlan.js only as CardVoice's dynamic import);
  PublicDossierView.jsx the same; SessionMode.jsx 399 -> 401 (+CardVoice, +cardIds); DossierSearchResults.jsx 577 -> 579
  (the five card components changed); pdfRender.worker.js 622 -> 624 (+pdf/primitives/CardVoice.jsx 2,971 B,
  +voices/cardIds.js 1,908 B; six chapters changed; NOTHING under src/data/voices/); utils/generateSettlementPDF.js (the
  caller, lazy) 347 -> 377: thirty modules anew, the lines (saidLines 133,956 B, liarLines 24,748 B), the plan, and what
  cardsOf pulls: publicSafe, galleryVeil, the traditions' genesis/corpus/description, worldPulse/simulationRules
  (103,541 B), worldState, concludedWarRecord, warCoalitionLedger …: +709,433 source bytes in the PDF caller's closure.

## (3)/(4) plants over the SAVED records of C (tools/plans.mjs; the tip's own voicePlanOf; 542-645 towns as the run grew)
- a person RENAMED (every name + " Junior"): towns whose quotes move (line, speaker) 0 of 542. A town RENAMED: 0 of 542.
  CONFIRMED (both key on ids: npc.id, the town's id).
- the ruling power RENAMED (roster, structure and memberships rewritten): 320 of 542 towns move, 645 cards. The leaf's head
  says a power's rename "re-deals that one card's quote"; it re-deals OTHER cards too (dp-thorp-8: the tension's quote goes,
  the renamed power's card speaks with another line; dp-thorp-20: the power's quote goes, the feast speaks) through the
  spent mouths, the caps and the floor. PLAUSIBLE as a rename the product does (point 124's), CONFIRMED as a plant.
- the record's id deleted (a save from before ids): 531 of 542 re-deal (the key falls to _seed); through normalizeSettlement
  (which mints idFromSeed(_seed) again) 0 move. saves.js normalizes every loaded save, so the screen holds the id: no finding.
- THE PDF's PLAN (normalizeSettlement first, as printedQuotesOf runs) against the screen's: 0 of 542 differ (fresh births).
- A DM's CUSTOM TRADITION (one, `customContent.traditions`, as the dossier's store passes it to every slot): 217 of 542 towns'
  plans differ from the plan without it (323 cards). The screen's plan carries customTraditions (OutputContainer's
  VoicesAudience); the PDF's (`printedQuotesOf(normalizeSettlement(s))`) and the session's (`sessionVoices = { audience,
  settlement }`) do not: so for a DM with one custom tradition the PDF and the session print other quotes than the screen
  (dp-thorp-48: the PDF's Power chapter would print the seat's floor quote "Repairs get done, and paid for, without
  arguing." — Rajani Balan; the screen gives Rajani's mouth to the custom procession instead). Surface count: pending.
- A PERSON THE DM MARKS DEAD (or exiled; `set-npc-status`, NPC_STATUS_VALUES active/dead/exiled/jailed/missing/removed/
  retired): every quoted person given status 'dead': 2,502 of 2,502 quotes still signed by them (645 towns); 'exiled' the
  same. `cardsOf.js :: isLawfulSpeaker` reads name, id, ousted and the house's veil, never `npc.status`. CONFIRMED.
- stand-ins (npc_temp_…, crisis cast): 31 towns of 641 hold one; quoted 0 (isHousePublic false: not lawful). Good.

## 16:27 UTC (date -u just after; the message itself said "16:3x" in error): the stop-class message sent to the chair (A infiltrated/trust; B any-house lines on halls, temples, watches; C the doubled article)

## C, ALL 900 ON THE TIP (16:54 UTC done; tools/an-tip.mjs, an-truth.mjs, q-*.mjs; CONFIRMED unless said)
- 900 towns, 0 errors. Quotes 4,788: thorp 161, hamlet 275, village 606, town 1,083, city 1,315, metropolis 1,348.
  By kind: crisis 201, institution 1,053, power 1,063, person 1,194, tradition 784, tension 493.
- THE DOM AGAINST THE PLAN: every planned quote printed once on its tab with its words and signature, 4,788 of 4,788; no
  card-voice element outside the plan; the printed map (PDF) == the plan less the liar, 900 of 900.
- CAPS: no tab over 3 (max 3 on Institutions, Power, NPCs, Traditions, History; 2 on Crisis). A person twice 0; a line twice
  0; the same text twice 0. Every speaker is a person of the record, on the NPCs tab, of the temper their stored
  disposition gives (0 mismatches; 0 without a disposition). Stand-ins (npc_temp_) 0; ousted 0.
- THE LIAR quoted in 318 towns (village 1, town 46, city 123, metropolis 148): EVERY town holding a lawful tied person whose
  house card can speak; the liar's card is a winner by construction (`voicePlan.js :: composePlan`, `c === liarCard ||`).
- THE FLOOR: 46 towns (thorp 24 of 150, hamlet 22 of 150), in each the floor's quote is the page's ONLY quote; every one of
  those pages holds 4+ speakable cards (the floor never forces a page's only card); it lands on the ruling power 31, the
  crisis 11, a tradition 3, a house 1.
- SHARES: the player share and the DM share of all 900: no card-voice element, no quote text, no signature, no DM note,
  no "DM In truth," prefix; the served projection (pub JSON) and the stamped record JSON hold no quote and no note
  (tools/q-dmnote.mjs: 0 hits). (46 lines matching /in truth/i on the DM share are the surveyor's own: "plain truth".)
- ADMISSION RE-DERIVED (every declared atom of every printed version asked of the record one by one, the card words against
  the house's catalogue id and the power's factionArchetype read by me): refused 0, card-word failures 0, speaker-rule
  failures 0 (4,788).
- THE TEXT: 46 quotes print "the the" (every {crisisNoun} fill; 10 line ids).

## THE COLD READ OF C (430 quotes: 12 a kind and size where held, by a fixed hash; out/read-C.txt) — the faults found
1. INFILTRATED (`cardsOf.js :: CRISIS_GROUP` infiltrated -> 'trust', the pool `crisis.trust` declares no crisis kind):
   11 of 11 infiltrated crisis quotes on C report a KNOWN betrayal where the card says "… and nobody there knows it":
   dp-town-33, dp-metropolis-53 "Whatever was given away, everyone is paying for it."; dp-village-38, dp-town-13 "Trust used
   to cost nothing here. Now it's gone."; dp-town-46 "Old friends who stayed loyal are closer than ever."; dp-town-95 "People
   choose their words carefully, even at home."; dp-city-149 "Old friends are sticking together, at least."; dp-hamlet-52
   "Old partners have stopped doing business with each other."; dp-village-102 "Some new faces are being followed.";
   dp-city-66 "Everyone's paying for new bolts on their doors."; dp-city-115 "Hard to know who to trust now."
2. POLITICALLY FRACTURED (`CRISIS_GROUP` politically_fractured -> 'seat' with succession_void; no kind declared): 5 of 16
   fractured crisis quotes say nobody is in charge where the card says "Two or three powers each run part of <town>", some
   in the SEAT HOLDER's mouth: dp-city-117 the governor (holds the seat) "Old grudges are coming out, with nobody to stop
   them."; dp-city-44 and dp-town-124 the seat-holding guild master "Somehow the work still gets done, without anyone in
   charge."; dp-village-68 "Thieves are taking what they can while nobody's in charge."; dp-town-42 "… until someone's in
   charge."
3. THE RULERS SPEAK THE RULED's LINES: `voicePlan.js :: speakerAdmits` case 'depends' returns false, so the writer's mouth
   "one who depends on it" admits no one and its lines fall to 'anyone'; `cardsOf.js` gives a secure seat
   `tiers = [members, others]`, so the ruling power's own members are asked first. 59 of 101 seat-secure power quotes on C
   are lines written for the governed signed by a MEMBER of the governing power: dp-thorp-141 (the head shepherd, the Elder
   Council's one member) "The ones in charge turn up when someone is sick or grieving."; dp-thorp-6 the Elder Council's head
   "People grumble, but nobody would swap the Elder Council for anyone else."; dp-thorp-28 "What they say goes."; dp-hamlet-141
   "Their visits cost nothing, but everyone sends a gift after."; dp-thorp-42 "The ones in charge are teaching the next ones
   the work." (by its only member). The floor lands on these cards in 31 of its 46 towns.
4. THE OCCUPIER VOICES THE OCCUPATION (V-2's case, at d54b266ab): 6 on C (dp-thorp-81, dp-thorp-87, dp-hamlet-12,
   dp-hamlet-140, dp-village-67, dp-metropolis-132); the fracture's instigator dp-thorp-101 "Nobody's collecting the dues,
   and nobody's paying for repairs." 30 crisis quotes in all are signed by a member of a power the crisis says GAINS.
5. ANY-HOUSE LINES ON HOUSES WITH NO TRADE (`institution.any-crisisunmarked` / `-crismarked`, no card word): "Customers buy
   less …" on dp-city-50 Garrison and dp-hamlet-117 Informal elder consensus; "Nobody knows how long the orders will keep
   coming." on dp-town-78 Parish churches, dp-metropolis-114 Elder Grove Council, dp-city-52 Professional city watch;
   "Still open." / "Staying open through …" on a city watch (3) and an elder grove; "Every coin earned now gets put away
   …" on dp-city-124 Multiple courthouses and a town watch.
6. THE LIAR's OFFICE LINES ON HOUSES OF ANOTHER OFFICE (`liarOf` picks the group by tie and FAMILY: hall or watch ->
   office.hall; temple, care or learning -> office.faith; the lines inside assume one office): LIE.office.hall.1 (loads,
   tolls, inspectors; "waves the criminal house's loads through") on Multiple courthouses, Town crier, Veteran's lodge, City
   watch; .2 (permits) on Mercenary quarter x2, Veteran's lodge, Garrison; .5 (the tax lists) on Garrison x2, Veteran's
   lodge x2, Mercenary quarter, Citadel, Workhouse x2; office.faith.1/.2/.4 (alms for the poor; night prayers; the store
   room for the needy) on Academy of magic x3, Scroll scribe x3, Enchanter's shop.
7. FOOD IN PLENTY UNDER A SIEGE: dp-town-89 (under_siege) "Food left over from the feast feeds families for days."
   (SAID.trad.feast.4 T declares nothing; G1-3 (2) hand-read only the walker's 14 hits, and this has no class word).
8. NO ONE BODY GIVEN MEMBERS: "Grain Holders … It is no one body": "Their people always turn out …" (dp-thorp-70), "Their
   meetings go on late, behind closed doors." (dp-village-120) (merchant archetype holds "a body with members and meetings").
9. WATCH LINES ON HIRED FORCES: the watch pool (rounds, night duty, the alarm, lost children walked home, "The watch keeps
   an eye on …") on Mercenary quarter 79, Hired blades 16, Adventurers' charter hall 15, Free company hall 12,
   Multiple adventurers' guilds 6 (of 300 watch-pool prints on C).
10. HALL LINES ON HOUSES WITH NO OFFICE: papers, records, lights burning late on dp-thorp-43 Informal elder consensus
   ("Old records here have a way of going missing."), village headman, village reeve, town crier.
- (7) the 14 speaker hits: the walker's own scanner on the tip finds the same 14 (G1-8 added none); by my reading all 14
  are a person's judgment or a lie; the one material claim ("Plenty of drink goes round") carries its exclusion.

## (4) the custom tradition, counted on all of C (tools/plans.mjs plain vs custom-trad)
- one DM-authored custom tradition (`customContent.traditions`): the screen's plan moves in 478 of 900 towns; in 45 towns a
  card the PDF prints (power or tension; person cards 0) carries a different quote or none on the screen while the PDF and
  the session plan without it (`generateSettlementPDF.js :: printedQuotesOf(normalizedSettlement)`, `SessionMode.jsx ::
  sessionVoices` carry no customTraditions; `OutputContainer.jsx :: voicesAudience` does): dp-hamlet-74 great_flood: PDF
  "Every small sign gets talked over for days." / screen "Every spare coin goes on getting ready for it."; dp-thorp-48 the
  Elder Council: PDF "Repairs get done, and paid for, without arguing." / screen: no quote. CONFIRMED (plan level; the
  PDF's chapters print the map they are handed).

## (9) the tests, by reading the diff of tests/ (CONFIRMED)
- Every changed test FILE is new but presumptionClasses.walker.test.js and stablePickIds.walker.test.js, which only GAIN
  cases; every removed line under tests/ is a register stamp, a helper extended or an import line. No case dropped, no
  matcher loosened. The registers moved: .tuning-inventory.json (stamp, two dependents, the new table), .tuning-register.json
  (the VOICES_TUNING row: status draft, signedAt null), stablePickIds.baseline.json (+373 lines: the voices' ids). The
  presumption-classes register, its ceiling, every golden and every other baseline: untouched. The id guard and the tuning
  walker green on the tip (113 tests).

## V-2 AS A DELTA (45f4bc31a on origin, read 17:05 UTC; worktree ../v2; tools/q-v2*.mjs over C's saved records; CONFIRMED)
- THE CODE: a crisis card's `exclude` = members of the powers its stakes name with reason gainsOccupier or leadsRevolt,
  plus its cast's instigators, plus EVERY POWER THE INSTIGATORS BELONG TO and all their members.
- C: 84 of 297 crisis cards carry a cause set; 28 of the tip's crisis quotes are now refused (the six occupiers; the
  instigators of fractures, voids, betrayals, an infiltration, an insurgency); no V-2 crisis quote is signed by its cause (0).
  28 towns move, 64 cards.
- TOO WIDE: 32 of the 84 cause sets take in 103 people of a power the crisis says LOSES, because the instigator also sits on
  it: dp-village-98 religious_conversion: the TARGET Soha al-Isfahani (Elder Council, "its own people feel the crisis
  first") may not voice it, because the instigator Jana al-Aziz is of Elder Council and Merchant Guilds; dp-city-69
  recently_betrayed: four of the losing Noble Governorship; dp-city-1 infiltrated: five of the City Council and the church.
- A KNOCK-ON: the occupying governor, no longer spent on the crisis card, is the first mouth of his own power's card, a
  lesser contender, whose lines are the aggrieved outsider's: dp-thorp-81 Sharif al-Din, the occupying governor: "We do more
  of the work, so we should have more say."; dp-thorp-87 Brynjar Eriksson: "Every decision made without us costs us
  something."; dp-village-67 Sorghaghtani Tayichi'ud: "Not everyone on our side wants to say so openly." (the brief's own
  example: an occupier aggrieved at his own occupation). The old contender versions carry no `power: not an occupier`.
- Unchanged by V-2: findings 1 (infiltrated), 2 (nobody in charge on a fracture: dp-town-38 now "Old grudges are coming out,
  with nobody to stop them." in another mouth), 3 (the rulers' own lines), 5-10, the doubled article.

## (8) SAMENESS ON C (tools/an-same.mjs; CONFIRMED)
- 4,788 quotes, 1,097 distinct sentences. The most printed: "The older ones are proud of how keen the young ones are."
  31 towns (3.4% of 900); then "More people join us every season." 30, "Some in charge are watching us more closely lately."
  30, "Not everyone on our side wants to say so openly." 24, "The neighbours get small repairs for free, for their
  patience." 24, "The apprentices get the easy work first, so they don't lose heart." 24, "We'll see how things stand after
  the next change." 24 … the 30th at 16 (the full thirty in out/same-C.json). Eighteen of the thirty are power lines.
- By kind (towns printing the kind; distinct sentences; the top sentence's share of those towns): crisis 198, 107, 4.5%
  ("There may not be much left when it ends."); institution 575, 402, 1.7%; power 654, 153, 4.7%; person 578, 295, 3.3%;
  tradition 525, 171, 2.5%; tension 395, 180, 3.0%.
- What the pools can print, by state and manner: every line has its four manners, so a state's pool prints 5 or 8
  sentences a manner (institution 16 pools, 404 templates; power 6, 168; tension 12, 252; crisis 11, 220; tradition 7,
  176; the person's own pool 5 lines, 20). The highest pool top shares: crisis.war 32% (9 of 28 towns), tension.crime 28%,
  the liar's office.hall 23%, crisis.raids 23%.
- THE SAME REMARK TWICE ON ONE PAGE (pairs by word overlap, read by me): dp-town-84 "Purses are empty for weeks after the
  fair." (the fair) and "Purses are empty." (the outside-debt tension); dp-town-42 "Someone always reads the papers aloud
  for those who can't." (the town hall) and "Whoever can read takes the new rules round to those who can't." (the
  leadership vacuum); dp-village-41 "People walk the children home before it gets dark." and "Better to be home before dark
  these days." The line-once rule is by line id, so a near-twin in another pool prints beside it.

## 17:16 UTC: the chair's message: V-4 ruled (eleven cures, chair's record 17cd85c6b); V-3 and V-4 to be read as one delta from
## d54b266ab at the builder's next "TIP?"; judge V-4 itself, (D) above all (the occupier's people silent on EVERY card).
### V-4 (D)'s width, measured on C now (tools/q-occupier.mjs; the tip's saved plans and the V-2 plan; CONFIRMED)
- 12 occupied towns of 900; 31 members of an occupier power (a stake gainsOccupier), 19 of whom keep a house of the town
  (a town watch's captain, two city watches' commanders, a waystation keeper, a gaoler, a blade captain).
- At V-2 they sign 15 quotes: 8 on the occupier's OWN power card (contender lines: "We do more of the work, so we should have
  more say.", "Some in charge are watching us more closely lately.", "Waiting costs us, but we can afford to wait.": absurd,
  rightly silenced) and 7 elsewhere: dp-town-32 the town watch (its captain, of the occupation): "Better to be home before
  dark these days."; dp-metropolis-132 the city watch: "Just keep working."; dp-city-23 the city watch (the LIAR, LIE.office.
  hall.2: "Fair permits only."); dp-village-86 the waystation keeper's own card: "Nobody arriving late is ever turned away.";
  dp-city-23 the governor's own card: "News gets held back until the right moment."; dp-thorp-1 the governor on the hunt
  offering: "Nobody counts the offering aloud, but everyone knows."; dp-metropolis-132 the blade captain on the feast.
- So (D) moves 15 of 4,788 quotes on C: its eight on the occupier's card are the fault itself; of the seven elsewhere, two
  (the governor on a local rite and on the town's feast by a blade captain) read as an outsider's, and five are locals of the
  occupation speaking of their own house or trade, where the ruling's reason (an occupier aggrieved at his occupation) does
  not reach. TOO WIDE in that part: five of the fifteen quotes on C (V pending).

## (12) more readings measured on C (CONFIRMED)
- RULING 9 AS BUILT OUTRANKS THE CARD's OWN PEOPLE: `voicePlan.js :: chooseSpeaker` sorts by "temper not yet heard on the
  tab" BEFORE the tier. 190 quotes are signed from a later tier; in 64 of them (traditions 48, powers 15, a tension) a
  first-tier person (the rite's keeper, the power's member) stood unspent all page long: dp-city-32 the Noble Families'
  card signed by Karl Keller, a banker of the Merchant Guilds, while its three members Adelinde Roth, Thecla Theis and
  Arnold Forster stood unquoted; dp-city-0 two fairs signed by outsiders while their keeper Nawal al-Bukhari stood unquoted.
  The design's order is the subject's own house first; ruling 9 asked only that a second same-temper quote yield where
  another temper stands.
- THE LIAR ALWAYS SPEAKS (said in no commit message and no ruling): `composePlan` makes the liar's card a winner outside
  the odds and the tab budget and sorts it first under the cap: 318 of the 318 towns of C that hold a tied lawful keeper
  print the lie. Ruling 11 and the design say "at most one a place".
- THE LINES AGAINST L-2/L-3 (all 1,452 versions): none holds "I", "me" or "my"; none says "you"; the longest is 14 words;
  41 versions are two sentences (29 said, 12 liar); 61 said versions speak as "we/us/our" (a power's members).
- cards won and silent for want of a line ('no-line'): 13 on C, all inn pools (6 houses, 7 persons), every one a WELCOMING
  speaker of the card's own first tier: all eight welcoming versions of `institution.inn-ordinary` carry a card word
  (lodging, company, food and drink), so a welcoming keeper of a stable master, a toll bridge, a carriers' hall or guild, a
  caravaneer's post, or of a DM's custom inn (no catalogue id: 7 of the 13) has no version and the card stays silent.

## (4) STABLE, on all of C (CONFIRMED)
- TWO COLD RUNS: the plan computed in the page harness (after the renders) and again from the saved JSON in another
  process: 900 of 900 identical. ANOTHER MACHINE: the builder's TEN-TOWNS.md (d3caec7df, for d54b266ab) lists 24 quotes
  for its six C towns: 24 of 24 are mine, word for word. TAB ORDER: the plan is one call for the whole page, memoised on
  the record (`voicePlanOf`), so no tab's opening order can move it (by reading; the walk opens them in one order).
  PDF and session against the screen: the printed map == the plan less the liar, 900 of 900 (the sites runs check the
  printed pages); with a custom tradition, see above (45 towns).
- PLANTS (tools/plant-lines.py: each alone in the scratch copy, the plans of C's saved records recomputed):
  a line ADDED to power.seat-secure: 8 towns move, all 8 drew it; the rest 0; speakers moved 0; outcomes moved 0.
  a line's words EDITED (SAID.power.lesser-contender.5, welcoming): 30 towns move, all 30 print that version; rest 0.
  a line REMOVED (SAID.power.lesser-contender.5): 76 towns move, all 76 had drawn it; rest 0; speakers 0; outcomes 0.
  a TUNING leaf (odds.lesser 0.25 -> 0.3): 116 towns move (speakers in 116; card outcomes in 141).
  every person RENAMED: 0 of 900 move (but the signature). The town RENAMED: 0 of 900.
## (6) THE DM's NOTE (by reading, then the counts)
- `inTruth` is read in src by liarLines.js (data), voicePlan.js (the plan's `liar`) and CardVoice.jsx alone; CardVoice prints
  it only for the owner's audience and `dm` true (the owner's tabs; the owner's search rows reuse the tab cards). The
  session passes `dm={false}` (the liar's card shows nothing); `printedQuotesOf` skips every liar quote, so the PDF's map
  never holds one (900 of 900 on C). The voices modules log nothing and throw nothing. Foundry, the AI grounding, Tonight,
  the search index, the Summary's clipboard copy and the JSON/account export are closures unchanged byte for byte (above).
  On C's 1,800 share pages, the served projection and the stamped record: no note, no prefix, no liar text.

## V, ALL 900 ON d54b266ab (17:47 UTC done; the same tools as C; CONFIRMED unless said)
- 900 towns, 0 errors. Quotes 4,580: thorp 158, hamlet 244, village 582, town 1,012, city 1,249, metropolis 1,335. By kind:
  crisis 197, institution 994, power 969, person 1,224, tradition 747, tension 449.
- DOM == plan 4,580 of 4,580; no card-voice element outside the plan; the printed map == the plan less the liar 900 of 900.
- CAPS: max 3 a tab (Crisis 2). A person twice 0, a line twice 0, a text twice 0; temper == stored disposition 0 mismatches.
- THE LIAR in 249 towns (hamlet 4, village 1, town 36, city 104, metropolis 104): every one signed with the DM mark (249).
- THE FLOOR: 69 towns (thorp 47, hamlet 20, VILLAGE 2), each the page's only quote.
- SHARES (player and DM, 1,800 pages): 0 voice elements, 0 quote text, 0 signature, 0 DM note (tools/q-dmnote.mjs: 0 hits);
  the 45 /in truth/ lines on the DM share are all the generator's own secret "Tells the whole plain truth when drunk".
- ADMISSION RE-DERIVED: refused 0, card-word failures 0, speaker-rule failures 0 (4,580).
- THE FAULT CLASSES OF C, ON V: infiltrated 13 crisis quotes, all `crisis.trust` (known betrayal: "Trust used to cost nothing
  here. Now it's gone." x3); "the the" 38 quotes (C 46); the governed's lines in a member's mouth: 53 of 79 seat-secure
  quotes (C 59 of 101; every one of V's 79 seat-secure quotes is signed by a member); the watch pool on hired forces 123 of
  362 (mercenary quarter 71, hired blades 30, free company hall 11, adventurers' charter hall 4, hireling hall 3,
  adventurers' guilds 2, two custom); hall lines on houses with no office (informal elder consensus 7, town crier 5,
  head-of-household consensus 4, village headman 4, household elder 4, village reeve 1); office lies on another office's
  house (office.hall on mercenary quarter 3, garrison 2, veteran's lodge, citizen militia, custom Citadel, town crier,
  village headman; office.faith on mages' guild 2, wizard's tower, teleportation circle, scroll scribe, great library);
  a crisis voiced by a member of a power it says GAINS 21 (C 30).
- RULING 9 OUTRANKS THE TIER on V too: 149 quotes signed from a later tier, 58 while a first-tier person stood unspent all
  page (power 20, tradition 38): dp-village-116 the Occupation Authority's card signed by Pradeep Goswami (later tier) while
  Amitabh Jha (first tier) stood unquoted. no-line 13 (all inn pools, welcoming first-tier speakers).
- V-2 ON V (45f4bc31a): 79 of 297 crisis cards carry a cause set; 27 tip quotes refused; 0 V-2 crisis quotes by the cause;
  27 towns move (66 cards). TOO WIDE: 33 of 79 cause sets take in 128 people of a power the crisis says LOSES
  (dp-city-85 recently_betrayed: 39 of the losing Merchant City Council; dp-metropolis-110 insurgency: three of the losing
  Grand Guild Consortium).
- V-4 (D) ON V: 9 occupied towns, 24 occupier members (15 hold a house). At V-2 they sign 7 quotes: 4 on the Occupation
  Authority's OWN card (dp-thorp-132 the occupying governor "Not everyone on our side wants to say so openly."; dp-village-
  105 "Some in charge are watching us more closely lately."; dp-thorp-53 "The older ones are proud of how keen the young ones
  are."; dp-village-67), 2 on the town's watch held by the occupation (dp-town-32 the watch captain "Certain doors never get
  a knock, however late it is."; dp-metropolis-132 "Just keep working."), 1 the governor's own person card (dp-city-23 "News
  gets held back until the right moment.").
- C + V AT V-2: (D) moves 22 quotes: 12 on the occupier's own card (the fault: rightly silenced), 2 on the town's rites (an
  outsider's mouth on an insider's line: rightly), 8 of the occupation's people on their OWN house or person card (watch
  x4 incl. the liar, the waystation, the governor's own card x2, a blade captain's feast is the 2nd rite). None of those 8 is
  false. SO: (D) is right where it bites and wider than its reason by 8 of 22 (whether those cards then fall silent or are
  re-signed: to measure on the V-4 tip).
- A DM's CUSTOM TRADITION on V: the screen's plan moves in 496 of 900 towns (C 478); a card outside the Traditions tab moves
  in 49 (C 47): tension 31, power 7, institution 7, crisis 4, person 2. (F) carries it to the PDF and the session.

## (10) THE COST, the real builds (npm run build in my base and tip trees; tools/sizes.mjs, fpdiff.mjs, ecx.mjs; CONFIRMED)
- Builds exit 0 (base 46.9 s, tip 52.6 s); the boot smoke (VERIFY_DIST=1 tests/build/bootSmoke.test.js) 9 passed 2 skipped
  on each, exit 0.
- FIRST PAINT (the entry and its static closure, 8 files): raw 1,196,447 -> 1,196,443 (-4), gzip -16, br +102; no module
  anew. With chunk hashes normalised two files differ: the entry's preload table loses `relationshipState` (that chunk is
  gone), and engine-core gains one export (511 -> 512). Nothing of the voices is on the first paint.
- GENERATION WORKER and ADVANCE WORKER: byte for byte the same file (same name, same hash).
- PDF RENDER WORKER: +1,334 raw, +578 gzip, +342 br (the twin and cardIds; no line).
- THE LINES ride the shared lazy data chunk `data-lazy`: 2,028,350 -> 2,154,274 (+125,924 raw, +28,750 gzip, +23,477 br).
  That chunk is imported STATICALLY by ~150 lazy chunks (LandingBelowFold, SignInPage, RegisterPage, AuthModal, GalleryPage,
  every dossier tab, the engine chunks …): the lines are fetched with the first of those, not when a card speaks. The
  builder's U4a message says "The plan and its lines are ONE dynamic import"; the plan is (voicePlan chunk: 21,277 raw,
  8,810 gzip, 7,934 br; CardVoice's dynamic import and generateSettlementPDF's static one), the lines are not.
- UNSAID CHUNK MOVE: `relationshipState` (8,287 B, its own chunk on the base) is merged into `worldState` on the tip
  (22,656 -> 30,887, +8,231): cardsOf imports worldState.
- Other changed chunks: SettlementPDF +1,131; OutputContainer +265; SessionMode +296; DossierSearchResults +22; the tabs
  +22 to +99 each; CardVoice 3,385 B and cardIds 322 B anew.

## (1)/(5)/(6) THE PDF, THE SESSION AND THE SEARCH ON C, base 003fd3b07 against d54b266ab (tools/sites.jsx, an-sites.mjs; 17:58 UTC)
- The REAL `generateSettlementPDF` (canon_dossier; react-pdf mocked, the element tree walked), SessionMode, the owner's and
  the player share's dossier search, on the same 900 saved records, base and tip: lines outside the quotes that differ:
  PDF 0 towns, session 0, search 0 (owner and player). The PDF prints 3,226 quotes, every one the screen's (text and
  signature); the session 698 (person cards), every one the screen's; the owner's search rows 674; the player share's
  search 0 quotes, 0 notes. Liar text in the PDF 0, in the session 0. Every /in truth/ hit (PDF 44 lines, session 1) is the
  generator's own "plain truth" secret, the same on the base; the PDF props hold it in the same 46 towns on base and tip.
- The PDF's variants (pdf/variants.js): draft_brief, canon_dossier, timeline_packet, campaign_state: all the DM's documents,
  the same chapter components gated by a table; there is no player variant. Only canon_dossier was rendered.
## (12) more rulings checked (CONFIRMED)
- RULING 3: 491 of C's 1,542 tension cards (V 480 of 1,530) carry the named power's exclusion set (6,457 | 6,840 people);
  173 | 167 of those are quoted; 0 tension quotes signed by an excluded person.
- RULING 6: no page without a quote where one can speak (pagesNoQuote 0 on C and V); the floor touches 46 C / 69 V towns
  (V: 2 villages; ruling 6 is for any town).
- RULING 9 AS WORDED: "no two quotes on one TAB in the same temper where another lawful speaker of another temper stands for
  one of them" puts any other-tempered speaker of ANY tier before the card's own people; the build does exactly that. The
  price (64 C / 58 V quotes signed by an outsider while a first-tier person stood unspent) is the RULING's, not a slip.
- L-2/L-3 (said versions, 1,240): "I/me/my" 0; opens on "I" 0; over 12 words 14 (max 13); under 4 words 140 (fragments);
  two sentences 29. L-5 (no formula opens more than a third of a temper's versions in a pool): two pools over:
  `institution.field-ordinary` welcoming (the warm opener 2 of 5), `tension.neighbours` cautious (the guarded hint 2 of 5).
- THE {seat} SLOT (A-keys' addendum: "the seat's power, as an object only"): 5 versions print a power's name, 41 quotes on C,
  52 on V ("People grumble, but nobody would swap the Elder Council for anyone else."). LINES-2's brief (the owner's rules
  read back) says a line names no power by name; the old slot predates it. For the chair, not a fault of the build.

## 18:08 UTC: stop-class note sent: (K) reaches further than its one version (tools/q-hunger.mjs; CONFIRMED on d54b266ab)
- Every quote naming food, eating or drink in a town where `crisis: hunger` holds: C 34 towns, 13 quotes; V 49 towns, 19.
  FALSE OF THE TOWN: `SAID.trad.feast.4` cautious "Some children eat too much and are sick by morning." at dp-thorp-70 (V,
  FAMINE); feast.4 transactional "Food left over from the feast feeds families for days." under FAMINE at dp-hamlet-107 (V,
  famine+wartime) and dp-village-117 (V), besides dp-town-89 (C, siege). The other 30 read true (the hunger pool's own lines;
  "Neighbours lend each other pans and dishes for the feast."; "Anyone is welcome at our table, as long as they behave.").
## THE CURES' TARGETS ON d54b266ab, the baseline for V-4 (tools/q-cures.mjs; out/cures-*-tip.txt)
- V-3 (A) infiltrated quotes all `crisis.trust`: C 11, V 13. V-4 (E) a fractured crisis saying nobody rules: C 7, V 6; a
  void's such quote by a member of the seat's power: C 1 (dp-metropolis-128, the Grand Council's exchange master: "Somehow
  the work still gets done, without anyone in charge."), V 1. (I) watch pool on hired houses: C 131 of 300, V 123 of 362;
  hall pool on houses with no office: C 26 of 106, V 25 of 102; lodging on the post relay station: 0 (no prints).
  (J) dp-village-120's Grain Holders: "Their meetings go on late, behind closed doors."; dp-thorp-70's: "Their people always
  turn out to help when something's needed." (K) plenty under hunger: C 1, V 3 (above).

## 18:09 UTC: the chair's answer: (K) already ruled at 17:59 (c6c9e6015): feast.4 C and T, feast.1 D, grain-ordinary.2 D,
## care-ordinary.5 W, fair.5 W exclude hunger AND siege; feast.4 T needs food >= secure; my three towns red-first cases.
## V-4 PARTIAL (ed5a32253: A 1764a9292, C 3fc238910, D 47bb00e97, J d1fbbb428, F ed5a32253), replanned over all 1,800 saved
## records (tools/replan.mjs; out/C-v4p, V-v4p; out/cures-*-v4p.txt, dwidth-*, v2d-*). Sent to the chair (the hour was 18:15,
## not 18:22 as the message said: corrected at once).
- (C) A REGRESSION: `cardsOf.js :: cause` is now the members of the cause POWERS only, so a cast instigator person whose power
  is neither the cast's faction row nor a `gains` stake voices their own crisis as a sufferer: C 5, V 9 (V-2 0; d54b266ab
  22 on C): dp-village-68 the instigator priest "Thieves are taking what they can while nobody's in charge."; dp-village-83
  (recently_betrayed) the instigator "People are helping the ones who lost the most."; V dp-metropolis-39 the instigator dean
  "Old friends who stayed loyal are closer than ever."; dp-village-55 "Neighbours on different sides still look out for each
  other."
- V-2 NARROWED: cards whose cause set takes a LOSING power's people: C 32/103 -> 25/53, V 20/44: every one left a double member
  (cause power and losing power), e.g. dp-city-69 four of the Noble Governorship also of the Merchant Guilds. A reading.
- (D) AS BUILT: of the cards V-2 gave to an occupier's member (C 15, V 7): the occupier's own card silent 11; re-signed by a
  local 2 (C); a liar card not drawn 1 (dp-city-23); fallen SILENT for want of any other mouth 8: the occupation-held town/city
  watch x4, the waystation keeper's own card, the occupying governor's own person card x2, a local rite (dp-thorp-1). 0 still
  signed by an occupier. JUDGEMENT: right on the occupier's card and the rites; wider than its reason in 7 of 22, none false.
- (J) as built reads the WORDS "no one body" of one row's leaderless sentence (`stressPowerRowOf(s, r.faction)?.leaderless`,
  `data/stressPowerFaces.js`: only the hoarders' row says it; the others say "no one captain / leader / head / priest"): a
  re-wording of that one sentence would silently undo (J). Fragile, not wrong today.
- (F): the PDF callers SettlementDetail, ExportDraftButton, SettlementCard pass the store's custom traditions;
  SingleDossierSuccessPage (the anonymous success page) passes none (no account, so no custom content: by reading).
- Partial measures (C | V): infiltrated quotes all `crisis.infiltrated` (11 | 13); E fractured "nobody rules" 6 | 7 and void
  by a seat member 4 | 2 (E not yet built); watch on hired 128 | 122 (I not yet built); K 1 | 3 (K not yet built).
## 18:17 UTC: the chair ruled all three at 4cf88d455: C-2 the instigator PERSONS stay in the cause (my four towns red-first);
## the double members stay silent (accepted as built); D-2 MY NARROWER RULE TAKEN: an occupier's member voices only a house
## card of a house they belong to and their own person card; never a power's card, the crisis, a rite, a tension, or another
## house's card ("your seven print again"). To read on the V-4 tip.

## (1) C, BASE 003fd3b07 AGAINST d54b266ab, all 900 (tools/an-diff.mjs; 18:52 UTC; CONFIRMED)
- The born record (sha256) differs in 0 towns; the stamped record 0; the served share projection (pub) 0; the DM share's 0;
  a record written into by a render or the plan 0.
- Every line of every panel snapshot, tab for tab, with the card-voice elements removed: OWNER pages 0 towns differ, PLAYER
  SHARE 0, DM SHARE 0. Not vacuous: the first 60 towns of a part print 23,155 owner lines, 20,690 player-share and 21,846
  DM-share lines on each side, over 23 owner tabs; voice elements base 0, tip 71.
- So for C: records 0, every line outside the slots 0, share quotes 0, base-stamped share = tip-stamped (the stamp is equal).

## V-4 AT 67d59853d (through C-2 and D-2), replanned over all 1,800 saved records (18:54 to 18:59 UTC; CONFIRMED; sent 18:59)
- CURED (C | V): admission refused 0 | 0; speaker rule 0 | 0 (with (B)'s 'depends', read independently: DEPENDS_V4);
  infiltrated quotes all `crisis.infiltrated` 11 | 13; (E) a fracture saying nobody rules 0 | 0, a void's by a seat member
  0 | 0; (K) food claims under hunger 0 | 0 (dp-town-89, dp-thorp-70, dp-hamlet-107, dp-village-117 cured); C-2 a crisis
  signed by its own instigator 0 | 0; D-2 quotes by an occupier's member 5 | 5, all on their own house or person card, the
  occupier's power card spoken 0; (A) every quoted person marked dead: 0 still signed (C); "the the" 0 | 0; ruling 3 holds
  (0 of 493 | 449); the PDF's normalised plan == the screen's 900 of 900; every V-4 card-word id is in the catalogue.
- (I) holds as ruled: the watch lines still on hired houses are the unrestricted .2 C, .3 T, .4, .5 (true of any armed
  house); learning houses take only office.faith.3. Hall lines on the elders, headman, reeve, crier: the unrestricted ones
  (waiting, quarrels), as the chair named. V-3 (B)'s any-house re-wordings read true on watch/temple/hall houses but for
  "Staying open through all this gets a place talked about." on a watch (C 3).
- QUOTES: C 4,761 (was 4,788), V 4,558 (4,580). V-4 moves 379 of 900 C towns (526 cards) against d54b266ab.
- FOR THE CHAIR (sent): (B)'s measure misses: seat-secure.5 is 88 of 103 (85%) | 63 of 79 (80%); in 81 | 61 of those cards no
  governed person stands (everyone named is of the seat's power). "We know a lot of the families here by name." 30 towns (C).
  (I) raises sameness: V's top sentence 26 -> 34 towns (2.9% -> 3.8%, "Not every weapon on the rack would last a real
  fight."); the person kind's top share 3.3 -> 5.0% (C), 3.7 -> 5.2% (V). C's top stays 31 (3.4%).
  D-2: 6 of my 7 print again; dp-village-86's waystation keeper (own person card) is 'no-line': `speakerAdmits` gives an
  occupier's member only 'own-person' on a person card, and the house's lines carry 'keeper'/'works-there'.
- V-2 as narrowed by C-2: crisis cards whose cause set takes a losing power's people: 4 | 3 (the instigators themselves, or
  double members), and the occupier rule's 12 | 6.
- (12) RULING 7 ON V-4: the ruling power RENAMED (roster, structure, memberships): 639 of 900 C towns move; in 263 (355 cards)
  a card OTHER than the renamed power's own moves (dp-thorp-8: the external-threat tension's quote goes; dp-thorp-20 the
  feast; dp-thorp-40 a person card). The leaf's head says "a power's rename re-deals that one card".
- THE LIAR ON V-4 prints in every town whose liar has a speaking house card: C 314 of 314, V 243 of 243 (unsaid; ruling 11
  says "at most one a town").
- no-line on V-4 C: 43 cards won a speaker and found no line (d54b266ab 13): crisis.seat 25 (the fractured crisis has no
  welcoming version, as (E) named for the writers), crisis.rising 4, the inn pools 14. The speaker is spent either way.
- V-4 (G) by reading: the importer guard now resolves every relative import and reds an unnamed file under src/data/voices/,
  a non-plan importer of the root, and the plan importing an unnamed file; the walker's exemption reads the named list
  (`inVoices = VOICES_FILES.includes`). vite.config.js has no alias, so relative imports are the only door. Plants pending.
- V-4 (J) reads the words "no one body" of one row's sentence, but the builder's test asserts a town still holds such a
  power, so a re-wording reds it: guarded.
- The in-app player view (d54b266ab; the owner's record, playerView on, not read-only), 30 towns of C whose owner plan holds
  149 quotes: 0 voice elements, 0 DM notes (tools/pview.jsx). CONFIRMED.
## 19:01 UTC: the chair ruled at ec545a2f7: B-2 six member lines for seat-secure from writer A; I-2 five hired-force lines
## from writer B with a card word `hired force` (the person kind's rise named, measured again after the import); D-2b an
## occupier's own person card takes his own house's lines (dp-village-86 red first). The voices TIP comes with D-2b; the
## lines' import a small delta after it.

## V-4 (67d59853d) RENDERED: a sample of C, every 5th row (180 towns), on the V-4 tree (tools/run.sh; an-tip; an-diff-seed.mjs)
- Against C's base pages, seed by seed: record 0, stamp 0, share projections 0; lines outside the slots that differ: owner 0,
  player share 0, DM share 0 towns. DOM == plan 912 of 912 (none missing, none extra); printed map == plan less the liar 180
  of 180; shares 0 voice elements, 0 quote text; speakers clean; tab cap held; the floor 11 towns, each its only quote.
- The rendered plan == the replanned plan (tools/replan.mjs) in 180 of 180: the replan method is exact.
## V-4 (G) BY PLANTS on a scratch worktree of 67d59853d (tools/g-plants.py; each plant alone, restored by git; CONFIRMED)
- A surveyor line ("Plenty of grain is laid by here for every winter.") in a NEW file under src/data/voices/, imported and
  printed by TraditionsTab: the walker RED, the importer guard RED, the slot test RED (at d54b266ab all three were green).
- The same file outside the voices (src/data/townNotes.js): the walker RED; the other two green (rightly).
- A said version printed as the surveyor's by TraditionsTab: the importer guard RED; the slot test RED for an unslotted
  version of four words or more, green for a slotted one (the slot test skips versions with a slot unless the plan filled
  them: the importer guard alone covers that case); the walker green (rightly: the line sits in its named file).

## THE FINAL CODE TIP 732fd8451 (D-2b), 19:11 UTC on: replans of C and V, a 60-town rendered sample, the tests, the plants,
## the mutants, the lint directory (tools/final.sh; jobs 20-27)
- The builder's voices tests on 67d59853d: 14 files, 143 tests, exit 0 (one worker).
- C on 732fd8451: quotes 4,762; refused 0, card words 0, speaker rule 0 (with V-4's 'depends'); liar 314; every V-3/V-4 cure
  target as at 67d59853d; D-2b: dp-village-86's waystation keeper's own card prints again ("Nobody arriving late is ever
  turned away."): all seven of D-2 print; occupier members sign 6 quotes, all on their own house or person card.
- THE COLD READ OF WHAT V-4 CHANGED (tools/moved-sheet.mjs: 474 of C's quotes changed against d54b266ab; every 6th read, 79):
  no quote false of its town. The doubled article gone ("The siege could keep things shut for a long while yet."); the
  occupation's crisis now in a local's mouth (dp-thorp-87 the head shepherd: "Nothing left to give."); the infiltrated card
  notices without knowing ("Talk seems to travel faster than it used to."). MILD: "Staying open through all this gets a place
  talked about." on parish churches and an elder grove (C 3 on watches, more on temples); a black-market lie on a house that
  sells nothing (dp-city-100, the Mercenary quarter: "Everything here is sold in the open, where people can see.": 1 C, and
  V's large prison "Cheap goods here are just cheap, nothing more."): marked lies, (H) moving them off the office lines.
- THE SECURE SEAT on the final tip still prints `seat-secure.5` in 85% | 80% (B-2's six lines are the import after the TIP).
- THE FINAL TIP 732fd8451, rendered (60 towns of C, every 15th): DOM == plan 311 of 311; printed map 60 of 60; shares 0;
  caps held; against C's base pages: records, stamps, projections 0, lines outside the slots 0 (owner, player share, DM
  share). The builder's voices tests: 14 files, 145 tests, exit 0. (G)'s plants as on 67d59853d. V on the final tip: the same
  as at 67d59853d (refused 0, speaker rule 0, every cure target 0; occupier quotes 5, all allowed); top sentence V 34 (3.8%),
  C 31 (3.4%); same-remark pairs C 6, V 7.

## (9) THE MUTANTS ON THE FINAL TIP 732fd8451 (tools/mutants4.py on a scratch worktree, each alone, restored by git; the
## builder's 14 voices test files, 145 tests, three workers; 19:23 to 19:52 UTC; CONFIRMED)
- 57 applied: 35 RED, 22 survive.
- RED (a test holds the rule): person once, line once, the door's needs / excludes / crisis kinds, card words, ineligible,
  the speaker rule, the plan's audience, the page's audience, the slot's reader default, the DM gate, the liar never
  printed, the liar's group order, the liar forced, the liar's rank, the floor, weighty first, the key on the id, lodging's
  ids, power words, one card a thing; V-4: A status and missing, B depends (none / anyone), B the secure seat's flip, C-2 the
  instigators, D "occupier nowhere", D-2's mouths, the occupier liar, F the PDF's and the session's custom traditions,
  H the line's own card words, I the town watch's ids.
- SURVIVE, BY DESIGN: the six tuning values (odds weighty and lesser, the size factor, the tab budget, the TAB CAP 3 -> 99,
  the PERSON CAP 1 -> 2): the tests read VOICES_TUNING, so the ruled caps are pinned by no test until the owner signs the row.
- SURVIVE, PLAUSIBLY EQUIVALENT: the session without dm={false} (the liar's quote sits only on a house card; the session
  shows person cards); the occupier's power card given pools (it stays silent: `silent: 'occupier'`); a losing power kept in
  the cause (none enters it by construction); V-1 (a)'s gainers off a doubted seat (D-2 already keeps occupiers off it).
- SURVIVE, NO TEST HOLDS THE RULE (the build obeys each on all of C and V, by my counts): RULING 3's exclusion of the
  named power's officers; RULING 8 the crisis first; RULING 9's variety key; the tier order; the temper read from the
  disposition (always the default: green); criminal-family and hideable houses silent; an unfillable slot refused
  (`filled` returning the text anyway); the liar's mouth spent; the floor's give-back (U3d); D-2's "never another card"
  (occupiers free everywhere: green); (J)'s body (draw-dependent). The engine's brief asked for tests of "the variety rule".

## 19:57 UTC: the chair ruled V-5 at e8543c21a: each unheld rule gets a behaviour case that reds on my mutant of it
## ("criminal and hideable houses silent" first, in tests/security); the tuning survivors named for the owner's signing.
## THE TWELVE (criminal and hideable are two, my 19:54 message had them as one) AND THE FOUR JUDGED EQUIVALENT, each mutant's
## exact edit on 732fd8451 (old -> new; ⏎ a line break), so the engine can match them:
  UNHELD - `tension-officers-off` (src/domain/voices/cardsOf.js): `const exclude = new Set(npcs.filter((n) => named.some((/** @type {string} */ p) => holdsMembership(n, p))).map((n) => str(n.id)));⏎    if (group === '` → `const exclude = new Set();`
  UNHELD - `crisis-not-first` (src/domain/voices/cardsOf.js): `export const VOICE_TABS = Object.freeze(['crisis', 'institutions', 'power', 'npcs', 'traditions', 'history']);` → `export const VOICE_TABS = Object.freeze(['institutions', 'power', 'npcs', 'traditions', 'history', 'crisis']);`
  UNHELD - `variety-off` (src/domain/voices/voicePlan.js): `pool.sort((a, b) => (Number(tempers.has(temperOf(a.npc))) - Number(tempers.has(temperOf(b.npc)))) || (a.tier - b.tier) || (a.rank - b.rank));` → `pool.sort((a, b) => (a.tier - b.tier) || (a.rank - b.rank));`
  UNHELD - `tier-order-off` (src/domain/voices/voicePlan.js): `pool.sort((a, b) => (Number(tempers.has(temperOf(a.npc))) - Number(tempers.has(temperOf(b.npc)))) || (a.tier - b.tier) || (a.rank - b.rank));` → `pool.sort((a, b) => (Number(tempers.has(temperOf(a.npc))) - Number(tempers.has(temperOf(b.npc)))) || (a.rank - b.rank));`
  UNHELD - `temper-fixed` (src/domain/voices/voicePlan.js): `return TEMPERS.includes(d) ? d : DEFAULT_TEMPER;` → `return DEFAULT_TEMPER;`
  UNHELD - `criminal-house-speaks` (src/domain/voices/cardsOf.js): `if (!family || ['criminal', 'works', 'exotic', 'access'].includes(family))` → `if (!family || ['works', 'exotic', 'access'].includes(family))`
  UNHELD - `hideable-speaks` (src/domain/voices/cardsOf.js): `if (isHideableHouse(inst)) return { family, silent: 'hideable', pools: [], state: '', fill: {}, marked: false };` → `(deleted)`
  UNHELD - `slot-fill-off` (src/domain/voices/voicePlan.js): `return ok ? out : null;` → `return out;`
  UNHELD - `liar-mouth-not-spent` (src/domain/voices/voicePlan.js): `if (liarId) spoken.set(liarId, T.personCap);` → `(deleted)`
  UNHELD - `floor-no-giveback` (src/domain/voices/voicePlan.js): `giveBack(ck(c)); // the card printed nothing: its mouth is given back for the next` → `(deleted)`
  UNHELD - `D-occupier-anywhere` (src/domain/voices/cardsOf.js): `exclude: new Set([...(c.exclude || []), ...[...occupierPeople].filter((id) => !own.has(id))]),` → `exclude: new Set([...(c.exclude || [])]),`
  UNHELD - `J-body-off` (src/domain/voices/cardWords.js): `if (w.body && body === false) return false;⏎` → `(deleted)`
  EQUIVALENT - `session-dm-on` (src/components/session/SessionMode.jsx): `<CardVoice kind="person" id={personCardId(n)} dm={false} />` → `<CardVoice kind="person" id={personCardId(n)} />`
  EQUIVALENT - `D-own-card-speaks` (src/domain/voices/cardsOf.js): `pools: criminal || occupierPowers.has(name) ? [] : [`power.${state}`],` → `pools: criminal ? [] : [`power.${state}`],`
  EQUIVALENT - `C-losers-kept` (src/domain/voices/cardsOf.js): `for (const p of losesPowers) causePowers.delete(p);⏎` → `(deleted)`
  EQUIVALENT - `occupier-rule-off` (src/domain/voices/cardsOf.js): `const exclude = ['seat-doubted', 'seat-captured'].includes(state)⏎      ? new Set(npcs.filter((n) => [...gainers].some((p) => holdsMembership(n, p))).` → `const exclude = new Set();`
  Why the four look equivalent: the liar's quote sits only on a house card and the session prints person cards; the
  occupier's power card stays silent by `silent: 'occupier'` whatever its pools; no losing power enters causePowers (only the
  cast's faction row, gainsOccupier and leadsRevolt do); D-2 keeps an occupier off any doubted or captured seat already.

## 19:58 UTC, SENT AT ONCE: A RED GATE. `tests/lint/tuningRegister.walker.test.js` › "the measured tree matches the committed
## inventory exactly": RED on 732fd8451, 67d59853d and V-2 45f4bc31a, GREEN on d54b266ab (each file run alone; CONFIRMED).
- Received: "src/domain/crisis/crisisCast.js#CRISIS_CAST_TUNING: dependents moved". V-2 added
  `import { STAKE_REASONS } from '../crisis/crisisCast.js'` to cardsOf.js; the inventory was never refrozen by its door. No
  tuning value moved, only the dependents list.
## 20:01 UTC, SENT: TWO MORE RED GATES (each file alone on base / d54b266ab / 732fd8451: green / red / red; CONFIRMED)
- `tests/lint/domainAnyCastBaseline.test.js`: any-cast debt grew (new files' allowance 0): voicePlan.js 22, cardsOf.js 13,
  cardWords.js 1 any-holes; four cases red.
- `tests/lint/moduleScopeCwdRatchet.test.js` (A4): tests/build 31 module-scope cwd roots (banked 30), tests/lint 18 (17): the
  new tests' `const ROOT = process.cwd()` at module scope (voicesLinesImporters.test.js; one under tests/build).
- Pre-existing on the base too (not the voices'): siteCoherenceRatchet.test.js, proseCorpusBytes.test.js.

## 20:17 UTC, SENT: THE LINT DIRECTORY base against tip. On 732fd8451 `npx vitest run tests/lint`: 20 files red of 232
## (27 tests). Every red file run on 003fd3b07: 17 pass there (NEW), 3 fail on both (proseComposed, proseCorpusBytes,
## siteCoherenceRatchet). The 17 new, each traced to the voices: tuningRegister (CRISIS_CAST_TUNING dependents),
## domainAnyCastBaseline (voicePlan 22, cardsOf 13, cardWords 1 any-holes), moduleScopeCwdRatchet (tests/build 31>30,
## tests/lint 18>17), arcaneClassifierCensus (houseFamily.js:29), defenceFactReaders (voicePlan.js), drawDeclaredKeys
## (voicePlan.js#270, #337), factLayers (cardsOf.js, voicePlan.js), mutationCoverageManifest (voicesLines.test.js,
## voicesLinesImporters.test.js), negativeAssertionAnchor (voicesShareSilent.test.jsx:78, 85, +1), noLegacyFactionReaders
## (cardsOf.js:364 `factions`), proseNumerics (OutputContainer 986->995, npcComponents 165->167, 171->173: the slots shift an
## exact baseline), proseWiringCensus (register not current), ruinFilterRoster (cardsOf.js reads raw `.institutions`: a razed
## house could be planned a quote in a campaign town; not visible on fresh births), seedLoopTotality (6 bare seed loops, e.g.
## cardVoiceSession.test.jsx:40), sovereigntyLightingContract (file count 3841 vs 3827), styleLaw ("a stranger" in
## saidLines.js 0->2), writerReach (npc.presentation.disposition read, not in the frozen surfaceReach).

## V-6 JUDGED (the chair, 20:00 UTC: "a card draws its speaker only from those who could say one of its lines"), by my own
## emulation on a scratch copy of 732fd8451 (chooseSpeaker's pool filtered to those `chooseLine` admits; not the engine's code)
- C | V: quotes 4,762 -> 4,791 | 4,558 -> 4,583; no-line 42 -> 0 | 34 -> 0; the fractured crisis speaks in 0 -> 13 | 2 -> 12
  towns; ripple: 39 | 22 other cards change in 21 | 16 towns (9 | 4 lose their quote).
- THE COST (tools/plant-add2.py): ONE line added to `crisis.seat` (speaker anyone, four versions): on the tip as built, 0
  speakers change on cards quoted before and after (25 no-line cards now print it); under V-6, 31 cards change speaker in 24
  towns (13 lose their quote). An 'anyone' line added to `power.seat-secure` moves none either way (no one was filtered).
- JUDGEMENT: right in its aim, TOO WIDE in reach: it makes who speaks depend on what the pools hold, so every line import
  (B-2, I-2) re-deals speakers, against E28's "a line added to a pool moves no 'speaks' and no speaker" (the builder's
  pool-edit test must change). Narrower: keep the line-blind draw and give back the mouth of a card that finds no line
  (the waste cured, stability kept); the price is the fractured crisis's welcoming-temper silence (13 | 12 quotes).
## (1) V: THE PDF, THE SESSION, THE SEARCH base 003fd3b07 against d54b266ab, all 900 (an-sites.mjs; 20:19 UTC; CONFIRMED)
- Lines outside the quotes that differ: PDF 0, session 0, search 0 (owner and player). The PDF prints 3,145 quotes, every
  one the screen's; the session 737; the owner's search 650; the player share's search 0. Liar text 0; every /in truth/ hit
  is the generator's "plain truth" secret.
- THE FINAL BUILD of 732fd8451: exit 0; boot smoke 9 passed 2 skipped; first paint -4 B raw (8 files); generation and
  advance workers byte-identical; PDF worker +1,334 B; data-lazy +130,117 raw / +29,512 gzip; voicePlan chunk 25,542 B
  (9,809 gzip); CardVoice 3,385 B.
- 20:20 UTC, SENT: two more mutants on 732fd8451 SURVIVE: `lawful-no-veil-4` (isLawfulSpeaker without `isHousePublic`: a
  veiled face could sign) and `lawful-ousted-4` (without `!n.ousted`). Totals: 59 applied, 35 red, 24 survive (6 tuning, 4
  equivalent, 14 unheld rules).

## 20:18 UTC: the chair ruled V-7 (the 17 by kind: code cures for the ruin filter, the legacy faction read, the draw keys,
## the arcane tokens, the two "a stranger" versions; sanctioned or banked reads; test hygiene; the registers by their doors).
## Asked: what is STILL UNSAFE, the ruin filter and the draw keys weighed most. My reading (CONFIRMED where said):
- THE RUIN FILTER, UNSAFE: `cardsOf.js` reads the raw `.institutions` roster (no `liveInstitutions`, no `_worldPulseInactive`
  guard). PLANT on C's replanned records (732fd8451's lib): every house whose card is quoted marked ruined, once by
  `_worldPulseInactive: true` and once by `status: 'ruined'`: 1,005 of 1,045 stay quoted either way (dp-thorp-104's ruined
  shepherd collective: "Every broken fence costs a day of work."; dp-hamlet-2's ruined charter hall: "Nobody knows how long
  this place can keep going."). In a played world (the world pulse ruins houses) a flattened house would speak as if open,
  and its keeper's mouth is spent on it. No dossier component under src/components names the ruin filter; whether the tab
  shows a ruined house was NOT rendered.
- THE DRAW KEYS, SAFE: in ranked mode `drawDeclared` reads only `options.rankKey` (`drawRanked` -> `rankRendezvous(domain,
  options.rankKey, …)`); the voices' rankKeys lead with `pickKeyOf(settlement)` (the town's id), so every draw is keyed on the
  town (two cold runs 900/900, another machine 24/24). The walker greps the call text for `key:`; a form, not a fault.
## (1) V, base against d54b266ab, a sample of 180 (every 5th; tools/an-diff-seed.mjs; 20:28 UTC): records, stamps,
## projections 0; lines outside the slots 0 on owner, player share and DM share. CONFIRMED.
## The runner stopped after this; the d54b266ab mutants and the full V base run were not run (the sample and the final tip's
## mutants answer them).
